/* ============================================================
   Lunavera Store — app logic
   ============================================================ */
(() => {
"use strict";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const imgs = p => Array.from({ length: p.images }, (_, i) => `assets/img/${p.id}/${i + 1}.jpg`);
const byId = id => PRODUCTS.find(p => p.id === id);
const catName = id => (CATEGORIES.find(c => c.id === id) || {}).name || "";
const cm = n => (Math.round(n * 10) / 10).toString();
const waUrl = text => `https://wa.me/${CONFIG.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600);
}

const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const isoDate = d => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
const arDate = s => new Date(s + "T12:00").toLocaleDateString("ar", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/* ---------------- modal / drawer helpers ---------------- */
let lastFocus = null;
function openLayer(el) {
  lastFocus = document.activeElement;
  el.classList.add("open"); el.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  setTimeout(() => { const f = $("button, input, select, textarea", el.querySelector("[role=dialog]")); f && f.focus(); }, 50);
}
function closeLayer(el) {
  el.classList.remove("open"); el.setAttribute("aria-hidden", "true");
  if (!$(".modal.open, .drawer.open")) document.body.style.overflow = "";
  lastFocus && lastFocus.focus && lastFocus.focus();
}
document.addEventListener("click", e => {
  const c = e.target.closest("[data-close]");
  if (c) closeLayer(c.closest(".modal, .drawer"));
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { const open = $$(".modal.open, .drawer.open").pop(); open && closeLayer(open); }
});

/* ---------------- illustrations (inline SVG) ---------------- */
function art(kind, ink = "#4B2E66", ac = "#B99AD6") {
  const skin = "#F3D3B8";
  const map = {
    girl: `<svg viewBox="0 0 120 120"><path d="M60 14c-20 0-32 15-32 34 0 10 3 18 3 26-6 8-11 18-11 34h80c0-16-5-26-11-34 0-8 3-16 3-26 0-19-12-34-32-34Z" fill="${ac}"/><ellipse cx="60" cy="50" rx="17" ry="20" fill="${skin}"/><path d="M38 120c2-18 10-28 22-28s20 10 22 28Z" fill="${ink}"/><rect x="46" y="94" width="28" height="20" rx="3" fill="#fff" opacity=".9"/><circle cx="54" cy="50" r="2" fill="${ink}"/><circle cx="66" cy="50" r="2" fill="${ink}"/><path d="M55 59q5 4 10 0" stroke="${ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,
    boy: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="50" rx="18" ry="21" fill="${skin}"/><path d="M41 46c0-16 8-24 19-24s21 6 21 22c-4-6-10-9-18-9-8 0-15 4-22 11Z" fill="#3A2A22"/><path d="M30 120c2-20 13-30 30-30s28 10 30 30Z" fill="#fff" stroke="${ac}" stroke-width="2"/><path d="M52 92l8 14 8-14" fill="${ink}"/><circle cx="53" cy="52" r="2" fill="${ink}"/><circle cx="67" cy="52" r="2" fill="${ink}"/><path d="M54 61q6 4 12 0" stroke="${ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,
    kid: `<svg viewBox="0 0 120 120"><circle cx="60" cy="48" r="26" fill="#5A3A2A"/><circle cx="34" cy="62" r="9" fill="#5A3A2A"/><circle cx="86" cy="62" r="9" fill="#5A3A2A"/><ellipse cx="60" cy="54" rx="18" ry="19" fill="${skin}"/><path d="M42 44c6-10 30-10 36 0-10-4-26-4-36 0Z" fill="#5A3A2A"/><path d="M46 30l8 6-8 4Z M74 30l-8 6 8 4Z" fill="${ac}"/><path d="M34 120c2-18 12-26 26-26s24 8 26 26Z" fill="${ac}"/><rect x="44" y="98" width="32" height="18" rx="2" fill="${ink}"/><path d="M60 98v18" stroke="#fff" stroke-width="1.4"/><path d="M53 54q2-2 4 0M63 54q2-2 4 0" stroke="${ink}" stroke-width="1.6" fill="none"/><circle cx="50" cy="60" r="3" fill="#F2A7A7" opacity=".7"/><circle cx="70" cy="60" r="3" fill="#F2A7A7" opacity=".7"/></svg>`,
    grad: `<svg viewBox="0 0 120 120"><path d="M60 22 10 44l50 22 50-22Z" fill="${ink}"/><path d="M30 54v22c0 8 14 14 30 14s30-6 30-14V54L60 67Z" fill="${ink}" opacity=".85"/><path d="M98 48v30" stroke="${ac}" stroke-width="3"/><circle cx="98" cy="82" r="5" fill="${ac}"/></svg>`,
    floral: `<svg viewBox="0 0 120 120"><g transform="translate(60 60)">${[0,72,144,216,288].map(a=>`<ellipse rx="13" ry="30" transform="rotate(${a}) translate(0 -24)" fill="${ac}" opacity=".85"/>`).join("")}<circle r="11" fill="#E8B04B"/></g><path d="M20 112c14-18 30-22 40-22" stroke="#6E8B5E" stroke-width="3" fill="none"/><ellipse cx="30" cy="100" rx="9" ry="4" transform="rotate(-35 30 100)" fill="#8BA77A"/></svg>`,
    bride: `<svg viewBox="0 0 120 120"><circle cx="48" cy="66" r="24" fill="none" stroke="${ac}" stroke-width="6"/><circle cx="74" cy="66" r="24" fill="none" stroke="${ink}" stroke-width="6"/><path d="M74 34l-6-10h12Z" fill="${ac}"/><path d="M60 108c-14-8-22-16-22-24a8 8 0 0 1 22-4 8 8 0 0 1 22 4c0 8-8 16-22 24Z" fill="${ink}" opacity=".15"/></svg>`,
    doctor: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="44" rx="17" ry="20" fill="${skin}"/><path d="M40 40c0-16 9-22 20-22s20 6 20 22c-4-10-12-12-20-12s-16 2-20 12Z" fill="#3A2A22"/><path d="M28 120c2-22 14-34 32-34s30 12 32 34Z" fill="#fff" stroke="${ac}" stroke-width="2"/><path d="M48 88c0 14 4 20 12 20s12-6 12-20" stroke="${ink}" stroke-width="3" fill="none"/><circle cx="60" cy="108" r="4" fill="${ink}"/></svg>`,
    art: `<svg viewBox="0 0 120 120"><path d="M20 90c20-50 60-70 80-60-30 4-50 30-60 60Z" fill="${ac}"/></svg>`
  };
  return map[kind] || map.floral;
}


/* ============================================================
   REALISTIC, TRUE-TO-SCALE PREVIEW
   Every object is laid out in centimetres, then mapped to the scene.
   ============================================================ */
function layoutFor(p, o = {}) {
  if (p.preview === "notebook") {
    const size = o.size || "A5"; const [w, h] = SIZES[size];
    const items = [{ k: "nb", w, h, label: `${size} · <bdi dir="ltr">${cm(w)} × ${cm(h)} cm</bdi>` }];
    if ((o.set || "").includes("طقم")) {
      const small = size === "A4" ? "A5" : "A6"; const [sw, sh] = SIZES[small];
      items.push({ k: "nb", w: sw, h: sh, small: true, label: `${small} · <bdi dir="ltr">${cm(sw)} × ${cm(sh)} cm</bdi>` });
    }
    return items;
  }
  if (p.preview === "card") {
    const [w, h] = SIZES[p.cardSize || "card"];
    return [{ k: p.cardSize === "topper" ? "topper" : "card", w, h, label: `<bdi dir="ltr">${cm(w)} × ${cm(h)} cm</bdi>` }];
  }
  if (p.preview === "mug") {
    const it = o.item || "كوب"; const a = [];
    if (it.includes("كوب")) a.push({ k: "mug", w: SIZES.mug[0] / 0.82, h: SIZES.mug[1], dw: SIZES.mug[0], label: `كوب 330 مل · <bdi dir="ltr">⌀${cm(SIZES.mug[0])} × ${cm(SIZES.mug[1])} cm</bdi>` });
    if (it.includes("مطرة")) a.push({ k: "bottle", w: SIZES.bottle[0], h: SIZES.bottle[1], label: `مطرة 500 مل · <bdi dir="ltr">⌀${cm(SIZES.bottle[0])} × ${cm(SIZES.bottle[1])} cm</bdi>` });
    return a;
  }
  if (p.preview === "frame") {
    const size = o.size || "30×40"; const [w, h] = SIZES[size];
    return [{ k: "frame", w: w + 5, h: h + 5, label: `لوحة <bdi dir="ltr">${cm(w)} × ${cm(h)} cm</bdi> + إطار` }];
  }
  const [w, h] = p.boxSize || SIZES.box;
  return [{ k: p.boxSize ? "pouch" : "box", w, h, label: `<bdi dir="ltr">${cm(w)} × ${cm(h)} cm</bdi>` }];
}

const combos = options => Object.entries(options || {}).reduce((acc, [k, vals]) => acc.flatMap(o => vals.map(v => ({ ...o, [k]: v }))), [{}]);
const gapOf = items => items.length > 1 ? Math.max(...items.map(i => i.h)) * 0.12 : 0;
const rowWidth = items => items.reduce((a, i) => a + i.w, 0) + gapOf(items) * (items.length - 1);

/* scene size in cm, fixed per product so switching sizes visibly grows / shrinks the object */
function sceneCm(p) {
  let maxH = 0, maxW = 0;
  combos(p.options).forEach(o => { const it = layoutFor(p, o); maxH = Math.max(maxH, ...it.map(i => i.h)); maxW = Math.max(maxW, rowWidth(it)); });
  let H = maxH / 0.6, W = H * 0.8;
  if (maxW > W * 0.76) { W = maxW / 0.76; H = W / 0.8; }
  return { W, H };
}

function themeOf(s) { return THEMES.find(x => x.id === s.theme) || THEMES[0]; }

function sceneHTML(p, s) {
  const t = themeOf(s);
  const items = layoutFor(p, s.opts);
  const { W, H } = sceneCm(p);
  const gap = gapOf(items), tw = rowWidth(items);
  const maxH = Math.max(...items.map(i => i.h));
  const bottom = H * 0.5 + maxH / 2;               // bottoms aligned (like objects on a desk)
  let x = (W - tw) / 2, html = "";
  items.forEach(it => {
    const left = W - x - it.w;                       // first item on the right (RTL reading order)
    const top = bottom - it.h;
    const L = left / W * 100, T = top / H * 100, Wp = it.w / W * 100, Hp = it.h / H * 100;
    html += `<div class="obj" style="left:${L}%;top:${T}%;width:${Wp}%;height:${Hp}%">${objHTML(it, p, s, t)}</div>`;
    if (!it.small || items.length === 1) {
      const dw = (it.dw || it.w), dwp = dw / W * 100;
      html += `<div class="dim dim--w" style="left:${L}%;top:${T - 3.2}%;width:${dwp}%"><span>${cm(dw)} cm</span></div>`;
    }
    html += `<div class="dim dim--h" style="left:${L - 2.2}%;top:${T}%;height:${Hp}%"><span>${cm(it.h)}</span></div>`;
    x += it.w + gap;
  });
  // reference pen (14 cm) when it fits in the scene
  const penL = 14;
  if (penL < W * 0.62) {
    const pw = penL / W * 100, ph = 1.1 / H * 100;
    html += `<div class="pen" style="left:6%;top:${(bottom + 0.06 * H) / H * 100}%;width:${pw}%;height:${Math.max(ph, 1.2)}%">${penSVG()}</div>`;
  }
  // ruler in cm
  const step = W > 40 ? 10 : W > 18 ? 5 : 2;
  let nums = "";
  for (let c = step; c < W - 1; c += step) nums += `<span class="ruler__n" style="left:${c / W * 100}%">${c}</span>`;
  const ruler = `<div class="ruler"><div class="ruler__ticks" style="background-size:${100 / W}% 100%"></div>${nums}<span class="ruler__u">cm</span></div>`;
  return `<div class="scene" role="img" aria-label="معاينة ${esc(p.name)} بالمقاس الحقيقي">
    <span class="scene__label">معاينة بالمقاس الحقيقي</span>
    <span class="scene__size">${items.map(i => i.label).join(" + ")}</span>
    ${html}${ruler}</div>`;
}

function penSVG() {
  return `<svg viewBox="0 0 140 11" preserveAspectRatio="none"><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a1a2c"/><stop offset=".45" stop-color="#8e2c45"/><stop offset="1" stop-color="#2a0a14"/></linearGradient><linearGradient id="pgo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e4a8"/><stop offset=".5" stop-color="#c9a961"/><stop offset="1" stop-color="#8a6d2f"/></linearGradient></defs>
  <path d="M0 5.5 12 2.5h0v6L0 5.5Z" fill="#333"/><rect x="12" y="1.5" width="10" height="8" fill="url(#pgo)"/><rect x="22" y="1" width="104" height="9" rx="2" fill="url(#pg)"/><rect x="126" y="1" width="14" height="9" rx="3" fill="url(#pgo)"/><rect x="96" y="0" width="30" height="2.2" rx="1" fill="url(#pgo)"/></svg>`;
}

function objHTML(it, p, s, t) {
  const f = k => esc(s.fields[k] || "");
  const val = k => f(k) || esc(FIELD_DEFS[k]?.ph || "");
  const vars = `--bg:${t.bg};--ink:${t.ink};--ac:${t.accent}`;
  const full = s.photo && s.fit === "full";

  if (it.k === "nb") {
    const title = p.fields.includes("major") ? val("major") : p.fields.includes("subject") ? val("subject") : (f("quote") || (p.id === "planner" ? "وأن سعيه سوف يُرى" : p.id === "dreams" ? "لا تتخلّ عن أحلامك" : "دفتري"));
    const en = p.fields.includes("majorEn") ? val("majorEn") : p.id === "planner" ? "Lunavera Planner" : "";
    const name = `${val("name")}${p.fields.includes("grade") ? ` · الصف ${val("grade")}` : ""}`;
    if (full) return `<div class="nb nb--full" style="${vars}"><img class="nb__bgphoto" src="${s.photo}" alt=""><span class="nb__spiral"></span>
      <div class="nb__band"><div class="nb__title">${title}</div>${en ? `<div class="nb__en">${en}</div>` : ""}<div class="nb__name">${name}</div></div></div>`;
    return `<div class="nb" style="${vars}"><span class="nb__spiral"></span>
      <div class="nb__title">${title}</div>${en ? `<div class="nb__en">${en}</div>` : ""}<div class="nb__line"></div>
      <div class="nb__art"><span class="bubble"></span>${s.photo ? `<img class="nb__photo" src="${s.photo}" alt="صورتك">` : art(p.hero, t.ink, t.accent)}</div>
      <div class="nb__name">${name}</div><div class="nb__brand">LUNAVERA STORE</div></div>`;
  }
  if (it.k === "card" || it.k === "topper") {
    const topper = it.k === "topper";
    const top = p.hero === "grad" ? `Class of ${f("year") || "2026"}` : p.hero === "bride" ? (s.opts.type === "Save the Date" ? "Save the Date" : "Special Edition") : "Lunavera Store";
    const msg = f("message") || (p.hero === "grad" ? "لولا أهلي ما كملت الطريق" : p.hero === "bride" ? (f("name") ? `عروس ${f("name")}` : "أجمل حكايات العمر") : '<bdi dir="ltr">Just one more page…</bdi>');
    const lace = p.hero === "bride" && s.opts.frame !== "حافة ذهبية";
    const pearls = p.hero === "bride" ? [[8, 8], [92, 8], [8, 92], [92, 92]].map(([a, b]) => `<i class="pc__pearl" style="left:calc(${a}% - 1.6cqw);top:calc(${b}% - 1.6cqw)"></i>`).join("") : "";
    const nameLine = `${!p.fields.includes("name") || (p.hero === "bride" && !p.fields.includes("nameEn")) ? "" : `<div class="pc__name">${val("name")}</div>`}${p.fields.includes("nameEn") ? `<div class="pc__en">${val("nameEn")}</div>` : ""}`;
    const cls = `pc ${lace ? "pc--lace" : ""} ${topper ? "pc--topper" : ""}`;
    if (full) return `<div class="${cls} pc--full" style="${vars}"><img class="pc__bgphoto" src="${s.photo}" alt="">
      <div class="pc__band"><div class="pc__top">${top}</div><div class="pc__msg" style="margin:1cqh 0">${msg}</div>${nameLine}</div>${pearls}${topper ? `<span class="stick"></span>` : ""}</div>`;
    const pic = s.photo ? `<img class="pc__photo" src="${s.photo}" alt="">` : `<div class="pc__icon">${art(p.hero, t.ink, t.accent)}</div>`;
    return `<div class="${cls}" style="${vars}"><div class="pc__top">${top}</div>${pic}<div class="pc__msg">${msg}</div>
      ${p.fields.includes("date") ? `<div class="pc__en">${val("date")}</div>` : ""}${nameLine}${pearls}${topper ? `<span class="stick"></span>` : ""}</div>`;
  }
  if (it.k === "mug") {
    const inner = s.photo ? `<img src="${s.photo}" alt="">` : art("doctor", t.ink, "#fff");
    const ink = t.id === "wine" ? "#4A1424" : t.ink;
    return `<div class="mug" style="--ink:${ink};--ac:${t.accent}"><div class="mug__rim"></div><div class="mug__handle"></div>
      <div class="mug__body"><div class="mug__print">${inner}</div><div class="mug__name">${f("nameEn") || "Dr. Tahani"}</div><div class="mug__ar">${val("name")}</div></div></div>`;
  }
  if (it.k === "bottle") {
    const inner = s.photo ? `<img src="${s.photo}" alt="">` : art("doctor", t.ink, "#fff");
    const ink = t.id === "wine" ? "#4A1424" : t.ink;
    return `<div class="bottle" style="--ink:${ink};--ac:${t.accent}"><div class="bottle__ring"></div><div class="bottle__cap"></div><div class="bottle__neck"></div>
      <div class="bottle__body"><div class="bottle__art">${inner}</div><div class="bottle__name">${f("nameEn") || "Doctor Tahani"}</div></div></div>`;
  }
  if (it.k === "frame") {
    const cls = s.opts.frame === "ذهبي" ? "frame--gold" : s.opts.frame === "خشبي" ? "frame--wood" : "";
    const bg = s.photo ? `url(${s.photo})` : `url(assets/img/frames/1.jpg);background-size:300%;background-position:42% 48%`;
    return `<div class="frame ${cls}"><div class="frame__in" style="background-image:${bg}">${f("quote") || "بارك الله لكم في البيت"}</div></div>`;
  }
  // box / pouch
  const ribbonMap = { "زيتي": "#7C8A4F", "عنابي": "#7A2338", "ذهبي": "#C9A961", "زهري": "#E3A5AE" };
  const ribbon = ribbonMap[s.opts.ribbon] || (t.id === "wine" ? "#7A2338" : t.accent);
  const round = it.k === "pouch";
  return `<div class="box ${s.opts.box === "صندوق أبيض" ? "box--white" : ""} ${round ? "box--round" : ""}" style="--ribbon:${ribbon}">
    <span class="box__bow"></span>
    <div class="box__tag" ${round ? 'style="transform:rotate(-5deg) translateY(14cqh);max-width:80%"' : ""}>${s.photo ? `<img src="${s.photo}" alt="">` : ""}<b>${f("message") || f("major") || "هدية من القلب"}</b><small>${f("name") || f("majorEn") || "Lunavera Store"}</small></div></div>`;
}

function shrinkImage(file, max = 900) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const sc = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement("canvas"); c.width = im.width * sc; c.height = im.height * sc;
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL("image/jpeg", .82));
      };
      im.onerror = rej; im.src = r.result;
    };
    r.onerror = rej; r.readAsDataURL(file);
  });
}

/* ---------------- shop grid ---------------- */
let activeCat = "all";
function renderFilters() {
  $("#filters").innerHTML = CATEGORIES.map(c =>
    `<button class="chip" role="tab" data-cat="${c.id}" aria-selected="${c.id === activeCat}">${c.name}</button>`).join("");
}
function renderGrid() {
  const list = PRODUCTS.filter(p => activeCat === "all" || p.cat === activeCat);
  $("#grid").innerHTML = list.map((p, i) => {
    const im = imgs(p);
    return `<article class="card" tabindex="0" data-id="${p.id}" style="animation-delay:${i * 40}ms" aria-label="${esc(p.name)}">
      <div class="card__media">
        ${p.tag ? `<span class="badge">${p.tag}</span>` : ""}
        <img src="${im[0]}" alt="${esc(p.name)}" loading="lazy">
        ${im[1] ? `<img class="alt" src="${im[1]}" alt="" loading="lazy">` : ""}
      </div>
      <div class="card__body">
        <span class="card__cat">${catName(p.cat)}</span>
        <h3>${p.name}</h3>
        <p>${p.short}</p>
        <div class="card__foot">
          <span class="card__ask">${p.min > 1 ? `من ${p.min} قطعة` : "متوفر بقطعة واحدة"}</span>
          <button class="card__btn" tabindex="-1">صمّمي وعايني</button>
        </div>
      </div>
    </article>`;
  }).join("");
}
$("#filters").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  activeCat = b.dataset.cat; renderFilters(); renderGrid();
});
$("#grid").addEventListener("click", e => { const c = e.target.closest(".card"); c && openProduct(c.dataset.id); });
$("#grid").addEventListener("keydown", e => { if (e.key === "Enter") { const c = e.target.closest(".card"); c && openProduct(c.dataset.id); } });

/* ---------------- product modal ---------------- */
let pm = null;
const OPT_LABELS = { size: "المقاس", pages: "عدد الأوراق", set: "الطقم", type: "النوع", box: "التغليف", cards: "عدد البطاقات", ribbon: "لون الشريط", frame: "الإطار", item: "القطعة" };

function defaultTheme(p) {
  if (p.theme) return p.theme;
  if (p.hero === "boy") return "sky";
  if (p.hero === "girl") return "lilac";
  if (p.hero === "kid" || p.hero === "floral" || p.hero === "bride") return "blush";
  return "sand";
}
const firstOpts = p => { const o = {}; Object.entries(p.options || {}).forEach(([k, v]) => o[k] = v[0]); return o; };
const canFit = p => p.preview === "notebook" || p.preview === "card";

function openProduct(id) {
  const p = byId(id); if (!p) return;
  pm = { p, opts: firstOpts(p), theme: defaultTheme(p), fields: {}, photo: null, fit: "circle", qty: p.min, view: p.photoFirst ? "photos" : "preview", img: 0 };
  const im = imgs(p);
  const themeable = p.preview !== "frame";

  $("#pmBody").innerHTML = `
    <div class="pm__gallery">
      <div class="pm__tabs" role="tablist">
        <button role="tab" data-view="preview" aria-selected="true">معاينة تصميمك</button>
        <button role="tab" data-view="photos" aria-selected="false">صور المنتج (${im.length})</button>
      </div>
      <div class="pm__main" id="pmMain"></div>
      <div class="pm__thumbs" id="pmThumbs">${im.map((s, i) => `<button data-img="${i}" aria-label="صورة ${i + 1}"><img src="${s}" alt=""></button>`).join("")}</div>
    </div>
    <div class="pm__info">
      <div><span class="card__cat">${catName(p.cat)}</span><h2 id="pmTitle">${p.name}</h2></div>
      <p class="pm__desc">${p.desc}</p>
      <div class="pm__meta">
        <span>التجهيز: أسبوع من تاريخ التثبيت</span>
        <span>${p.min > 1 ? `الحد الأدنى ${p.min} قطعة` : "متوفر بقطعة واحدة"}</span>
        <span>توصيل إلى ١١ محافظة</span>
      </div>
      ${Object.entries(p.options || {}).map(([k, vals]) => `
        <div class="opt-group"><span>${OPT_LABELS[k] || k}</span>
          <div class="opt-row">${vals.map(v => `<button class="opt" data-opt="${k}" data-val="${esc(v)}">${v}${SIZES[v] ? ` <small dir="ltr">(${cm(SIZES[v][0])}×${cm(SIZES[v][1])} cm)</small>` : ""}</button>`).join("")}</div>
        </div>`).join("")}
      ${themeable ? `<div class="opt-group"><span>لون التصميم: <em id="themeName"></em></span>
        <div class="swatches">${THEMES.map(t => `<button class="swatch" data-theme="${t.id}" title="${t.name}" aria-label="${t.name}" style="background:${t.bg};${t.id === "wine" ? "box-shadow:inset 0 0 0 6px " + t.accent : ""}"></button>`).join("")}</div></div>` : ""}
      <div class="fields">${p.fields.map(f => {
        const d = FIELD_DEFS[f];
        if (d.type === "file") return `<label class="full">${d.label}<input type="file" accept="image/*" data-photo></label>
          ${canFit(p) ? `<div class="opt-group full" id="fitGroup" hidden><span>موضع الصورة</span><div class="opt-row"><button class="opt" data-fit="circle">داخل إطار دائري</button><button class="opt" data-fit="full">تغطي التصميم كاملاً</button></div></div>` : ""}`;
        const full = (f === "message" || f === "quote") ? "full" : "";
        return `<label class="${full}">${d.label}<input data-field="${f}" placeholder="${esc(d.ph)}" maxlength="60" ${f.endsWith("En") || f === "year" || f === "date" ? 'dir="ltr"' : ""}></label>`;
      }).join("")}
        <label class="full">ملاحظات للمصمّمة (اختياري)<textarea data-field="notes" rows="2" placeholder="لون الحجاب، تفاصيل الشخصية، عناصر تحبينها في التصميم…"></textarea></label>
      </div>
      <p class="note">✦ المعاينة بالمقاس الحقيقي (المسطرة والقلم للمقارنة). تُرسم الشخصية يدوياً وتصلك بروفة نهائية على واتساب مع التسعير قبل الطباعة.</p>
      <div class="pm__buy">
        <div class="qty"><button data-q="1" aria-label="زيادة">+</button><input id="pmQty" type="number" min="${p.min}" value="${pm.qty}" aria-label="الكمية"><button data-q="-1" aria-label="إنقاص">−</button></div>
        <span class="card__ask">${p.min > 1 ? "عدد القطع" : "الكمية"}</span>
        <button class="btn btn--wine btn--block" id="pmAdd">أضيفي إلى الطلب</button>
      </div>
    </div>`;
  syncPm(); openLayer($("#productModal"));
}

function syncPm() {
  const root = $("#pmBody"); const { p } = pm;
  $$("[data-view]", root).forEach(b => b.setAttribute("aria-selected", b.dataset.view === pm.view));
  $$("[data-img]", root).forEach(b => b.setAttribute("aria-current", pm.view === "photos" && +b.dataset.img === pm.img));
  $$("[data-opt]", root).forEach(b => b.setAttribute("aria-pressed", pm.opts[b.dataset.opt] === b.dataset.val));
  $$("[data-theme]", root).forEach(b => b.setAttribute("aria-pressed", b.dataset.theme === pm.theme));
  $$("[data-fit]", root).forEach(b => b.setAttribute("aria-pressed", b.dataset.fit === pm.fit));
  const fg = $("#fitGroup"); if (fg) fg.hidden = !pm.photo;
  const tn = $("#themeName"); if (tn) tn.textContent = themeOf(pm).name;
  $("#pmMain").innerHTML = pm.view === "photos" ? `<img src="${imgs(p)[pm.img]}" alt="${esc(p.name)}">` : sceneHTML(p, pm);
}

$("#pmBody").addEventListener("click", e => {
  if (!pm) return;
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.view) { pm.view = t.dataset.view; syncPm(); }
  else if (t.dataset.img) { pm.view = "photos"; pm.img = +t.dataset.img; syncPm(); }
  else if (t.dataset.opt) { pm.opts[t.dataset.opt] = t.dataset.val; pm.view = t.dataset.val === "تصميم الصورة" ? "photos" : "preview"; syncPm(); }
  else if (t.dataset.theme) { pm.theme = t.dataset.theme; pm.view = "preview"; syncPm(); }
  else if (t.dataset.fit) { pm.fit = t.dataset.fit; pm.view = "preview"; syncPm(); }
  else if (t.dataset.q) { pm.qty = Math.max(pm.p.min, pm.qty + (+t.dataset.q) * (pm.p.min > 1 ? 5 : 1)); $("#pmQty").value = pm.qty; }
  else if (t.id === "pmAdd") addCurrentToCart();
});
$("#pmBody").addEventListener("input", e => {
  if (!pm) return;
  const k = e.target.dataset.field;
  if (k) { pm.fields[k] = e.target.value.trim(); if (k !== "notes") { pm.view = "preview"; syncPm(); } }
  if (e.target.id === "pmQty") pm.qty = Math.max(pm.p.min, parseInt(e.target.value) || pm.p.min);
});
$("#pmBody").addEventListener("change", async e => {
  if (e.target.id === "pmQty") e.target.value = pm.qty;
  if (e.target.matches("[data-photo]") && e.target.files[0]) {
    try { pm.photo = await shrinkImage(e.target.files[0]); pm.view = "preview"; syncPm(); toast("أُضيفت صورتك إلى المعاينة"); }
    catch { toast("تعذّر قراءة الصورة"); }
  }
});

/* ---------------- cart ---------------- */
let cart = store.get("lv_cart", []).filter(i => byId(i.id)); // منتجات محذوفة من المتجر تُزال من السلة
const cartCount = () => cart.reduce((a, i) => a + i.qty, 0);
const maxLead = () => Math.max(1, ...cart.map(i => byId(i.id)?.lead || 1));

function saveCart() {
  if (!store.set("lv_cart", cart)) {
    cart.forEach(i => { if (i.photo) { i.photo = null; i.photoDropped = true; } });
    store.set("lv_cart", cart);
  }
  const c = $("#cartCount"); c.textContent = cartCount(); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
  renderCart();
}

function addCurrentToCart() {
  const { p } = pm;
  const req = p.fields.find(f => ["name", "major", "subject", "quote"].includes(f));
  if (req && !pm.fields[req]) {
    const inp = $(`[data-field="${req}"]`, $("#pmBody")); inp.classList.add("invalid"); inp.focus();
    toast(`يرجى كتابة ${FIELD_DEFS[req].label}`); return;
  }
  cart.push(makeItem(p, pm));
  saveCart(); closeLayer($("#productModal")); toast("أُضيف تصميمك إلى الطلب ✦");
  setTimeout(() => openLayer($("#cartDrawer")), 350);
}
function makeItem(p, s) {
  return {
    key: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), id: p.id, name: p.name, img: imgs(p)[0], qty: s.qty,
    opts: { ...s.opts }, theme: p.preview === "frame" ? null : themeOf(s).name, fit: s.fit, fields: { ...s.fields }, photo: s.photo || null,
    size: layoutFor(p, s.opts).map(i => i.label.replace(/<[^>]+>/g, "")).join(" + "), eventDate: s.eventDate || null
  };
}

function describe(i) {
  const bits = [...Object.values(i.opts || {})];
  if (i.theme) bits.push(`لون: ${i.theme}`);
  const fl = Object.entries(i.fields || {}).filter(([k, v]) => v && k !== "notes").map(([k, v]) => `${FIELD_DEFS[k]?.label || k}: ${v}`);
  return [bits.join(" · "), i.size ? `المقاس: ${i.size}` : "", ...fl, i.photo || i.photoDropped ? "مع صورة مرفقة" : "",
    i.eventDate ? `تاريخ المناسبة: ${i.eventDate}` : "", i.fields?.notes ? `ملاحظات: ${i.fields.notes}` : ""].filter(Boolean);
}

function renderCart() {
  const body = $("#cartItems"), foot = $("#cartFoot");
  if (!cart.length) {
    body.innerHTML = `<div class="cart-empty"><b>سلّتك فارغة</b>اختاري منتجاً وصمّمي لمستك الخاصة.</div>`;
    foot.innerHTML = `<a href="#shop" class="btn btn--wine btn--block" data-close>تصفّحي المتجر</a>`; return;
  }
  body.innerHTML = cart.map(i => `<div class="ci" data-key="${i.key}">
      <img src="${i.photo || i.img}" alt="">
      <div><h4>${esc(i.name)}</h4>${describe(i).slice(0, 3).map(d => `<p>${esc(d)}</p>`).join("")}
        <div class="qty"><button data-cq="1" aria-label="زيادة">+</button><input value="${i.qty}" readonly aria-label="الكمية"><button data-cq="-1" aria-label="إنقاص">−</button></div></div>
      <div class="ci__side"><span></span><button class="ci__rm" data-rm>حذف</button></div>
    </div>`).join("");
  foot.innerHTML = `
    <div class="sum-row"><span>عدد القطع</span><b>${cartCount()}</b></div>
    <div class="sum-row"><span>أقرب موعد تسليم</span><span>${arDate(isoDate(addDays(new Date(), maxLead())))}</span></div>
    <p class="note">نرسل لك التسعير النهائي على واتساب بعد استلام الطلب.</p>
    <button class="btn btn--wine btn--block" id="toCheckout">إتمام الطلب</button>`;
}

$("#cartItems").addEventListener("click", e => {
  const row = e.target.closest(".ci"); if (!row) return;
  const i = cart.find(x => x.key === row.dataset.key); const p = byId(i.id);
  if (e.target.closest("[data-rm]")) { cart = cart.filter(x => x !== i); saveCart(); return; }
  const q = e.target.closest("[data-cq]");
  if (q) { i.qty = Math.max(p.min, i.qty + (+q.dataset.cq) * (p.min > 1 ? 5 : 1)); saveCart(); }
});
$("#cartFoot").addEventListener("click", e => { if (e.target.id === "toCheckout") { closeLayer($("#cartDrawer")); startCheckout(); } });
$("#cartBtn").addEventListener("click", () => { renderCart(); openLayer($("#cartDrawer")); });

/* ---------------- checkout ---------------- */
const co = { step: 0, d: {} };
const STEPS = ["بياناتك", "التوصيل والموعد", "الدفع", "المراجعة"];
const PAY_NAMES = { shamcash: "شام كاش", card: "بطاقة مصرفية" };
const govOptions = sel => `<option value="">اختاري المحافظة…</option>` + CONFIG.governorates.map(g => `<option ${g === sel ? "selected" : ""}>${g}</option>`).join("");

function startCheckout(prefill = {}) {
  if (!cart.length) { toast("السلة فارغة"); return; }
  const saved = store.get("lv_customer", {});
  co.step = 0;
  co.d = { method: "delivery", pay: "shamcash", slot: CONFIG.timeSlots[0], ...saved, ...prefill };
  const min = isoDate(addDays(new Date(), maxLead()));
  if (!co.d.date || co.d.date < min) co.d.date = min;
  renderCo(); openLayer($("#checkoutModal"));
}

function renderCo() {
  const d = co.d, b = $("#coBody");
  const head = `<h3>إتمام الطلب</h3><ol class="co-steps">${STEPS.map((s, i) => `<li data-n="${i + 1}" class="${i === co.step ? "active" : i < co.step ? "done" : ""}">${s}</li>`).join("")}</ol>`;
  const nav = (next = "التالي") => `<div class="co-nav">${co.step ? `<button type="button" class="btn btn--line" data-back>رجوع</button>` : "<span></span>"}<button class="btn btn--wine">${next}</button></div>`;

  if (co.step === 0) {
    b.innerHTML = head + `<form class="co-form" data-step novalidate>
      <label>الاسم الكامل<input name="name" required autocomplete="name" value="${esc(d.name || "")}"></label>
      <div class="row2"><label>رقم الجوال (واتساب)<input name="phone" type="tel" inputmode="tel" required autocomplete="tel" dir="ltr" placeholder="09XX XXX XXX" value="${esc(d.phone || "")}"></label>
      <label>المحافظة<select name="city" required>${govOptions(d.city)}</select></label></div>
      <label>ملاحظات على الطلب (اختياري)<textarea name="notes" rows="2">${esc(d.notes || "")}</textarea></label>
      ${nav()}</form>`;
  }
  if (co.step === 1) {
    const min = isoDate(addDays(new Date(), maxLead()));
    b.innerHTML = head + `<form class="co-form" data-step novalidate>
      <div class="choice">
        <label><input type="radio" name="method" value="delivery" ${d.method === "delivery" ? "checked" : ""}><span><b>توصيل إلى ${esc(d.city || "محافظتك")}</b><small>تُؤكَّد أجرة الشحن مع التسعير على واتساب.</small></span></label>
        <label><input type="radio" name="method" value="pickup" ${d.method === "pickup" ? "checked" : ""}><span><b>استلام من المتجر</b><small>${CONFIG.pickupAddress}</small></span></label>
      </div>
      <label ${d.method === "pickup" ? "hidden" : ""}>العنوان بالتفصيل (المنطقة، الشارع، أقرب معلم)<textarea name="address" rows="2" autocomplete="street-address" ${d.method === "delivery" ? "required" : ""}>${esc(d.address || "")}</textarea></label>
      <label>حجز موعد ${d.method === "pickup" ? "الاستلام" : "التسليم"}<input type="date" name="date" min="${min}" value="${d.date}" required></label>
      <p class="note">أقرب موعد متاح: <b>${arDate(min)}</b> (التجهيز أسبوع من تاريخ تثبيت الطلب${d.method === "delivery" ? "، وقد تُضاف مدة الشحن حسب المحافظة" : ""}).</p>
      <div class="opt-group"><span>الفترة المفضّلة</span><div class="slots">${CONFIG.timeSlots.map(s => `<button type="button" class="opt" data-slot="${s}" aria-pressed="${d.slot === s}" dir="ltr">${s}</button>`).join("")}</div></div>
      ${nav()}</form>`;
  }
  if (co.step === 2) {
    b.innerHTML = head + `<form class="co-form" data-step novalidate>
      <div class="choice">
        <label><input type="radio" name="pay" value="shamcash" ${d.pay === "shamcash" ? "checked" : ""}><span><b>شام كاش</b><small>تحويل فوري عبر تطبيق شام كاش.</small></span></label>
        <label><input type="radio" name="pay" value="card" ${d.pay === "card" ? "checked" : ""}><span><b>البطاقات المصرفية المتاحة</b><small>الدفع ببطاقتك المصرفية — نرسل لك تفاصيل الدفع عند تأكيد الطلب.</small></span></label>
      </div>
      <div class="pay-detail">${d.pay === "shamcash"
        ? (CONFIG.shamCash ? `<dl><dt>حساب شام كاش</dt><dd>${esc(CONFIG.shamCash)}</dd></dl><p style="margin:.5em 0 0">حوّلي المبلغ بعد استلام التسعير، وأرسلي صورة الإشعار على واتساب.</p>`
          : `نرسل لك رقم حساب شام كاش مع التسعير النهائي على واتساب <b dir="ltr">${CONFIG.whatsappDisplay}</b>، ثم ترسلين صورة إشعار التحويل.`)
        : `بعد تأكيد التسعير نرسل لك طريقة الدفع بالبطاقة المتاحة على واتساب <b dir="ltr">${CONFIG.whatsappDisplay}</b>.`}</div>
      <p class="note">لا يُطلب أي دفع قبل أن نرسل لك التسعير وتوافقي عليه.</p>
      ${nav()}</form>`;
  }
  if (co.step === 3) {
    b.innerHTML = head + `<form class="co-form" data-step novalidate>
      <div class="review">
        ${cart.map(i => `<div class="ri"><span>${esc(i.name)}</span><span>× ${i.qty}</span></div>`).join("")}
        <div class="ri"><span>العميل</span><span>${esc(d.name)} — <span dir="ltr">${esc(d.phone)}</span></span></div>
        <div class="ri"><span>${d.method === "pickup" ? "الاستلام" : "التوصيل إلى"}</span><span>${d.method === "pickup" ? "من المتجر" : esc(d.city) + "، " + esc(d.address || "")}</span></div>
        <div class="ri"><span>الموعد المحجوز</span><span>${arDate(d.date)} · <span dir="ltr">${d.slot}</span></span></div>
        <div class="ri"><span>طريقة الدفع</span><span>${PAY_NAMES[d.pay]}</span></div>
      </div>
      <label class="agree"><input type="checkbox" name="agree" required> أوافق على أن الطباعة تبدأ بعد موافقتي على التسعير وبروفة التصميم، وأن المنتجات المخصّصة لا تُسترجع بعد الطباعة.</label>
      ${nav("تأكيد الطلب")}</form>`;
  }
  if (co.step === 4) renderSuccess();
}

$("#coBody").addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.back !== undefined) { collect(); co.step--; renderCo(); }
  if (t.dataset.slot) { co.d.slot = t.dataset.slot; $$("[data-slot]").forEach(x => x.setAttribute("aria-pressed", x === t)); }
  if (t.dataset.wa !== undefined) sendWhatsApp(t.dataset.wa);
  if (t.dataset.track !== undefined) { closeLayer($("#checkoutModal")); showTrack(t.dataset.track); location.hash = "#track"; }
});
$("#coBody").addEventListener("change", e => {
  if (e.target.name === "method" || e.target.name === "pay") { collect(); renderCo(); }
});
$("#coBody").addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target;
  let ok = true;
  $$("[required]", f).forEach(i => {
    const bad = i.type === "checkbox" ? !i.checked : !i.value.trim() || (i.type === "tel" && i.value.replace(/\D/g, "").length < 9) || (i.min && i.type === "date" && i.value < i.min);
    i.classList.toggle("invalid", bad); if (bad && ok) { ok = false; i.focus(); }
  });
  if (!ok) { toast("يرجى استكمال الحقول المطلوبة"); return; }
  collect();
  if (co.step === 0) store.set("lv_customer", { name: co.d.name, phone: co.d.phone, city: co.d.city, address: co.d.address });
  if (co.step === 3) {
    const btn = f.querySelector(".btn--wine"); if (btn) { btn.disabled = true; btn.textContent = "جاري تسجيل الطلب…"; }
    await placeOrder();
  }
  co.step++; renderCo();
});

function collect() {
  const f = $("#coBody form"); if (!f) return;
  new FormData(f).forEach((v, k) => { if (!(v instanceof File)) co.d[k] = v; });
}

async function placeOrder() {
  const base = {
    created: new Date().toISOString(), status: 0, customer: { name: co.d.name, phone: co.d.phone, city: co.d.city, address: co.d.address },
    method: co.d.method, date: co.d.date, slot: co.d.slot, pay: co.d.pay, notes: co.d.notes || "",
    hasPhotos: cart.some(i => i.photo || i.photoDropped),
    items: cart.map(i => ({ name: i.name, qty: i.qty, lines: describe(i) }))
  };
  let no = "LV-" + String(Date.now()).slice(-5), synced = false;
  for (let t = 0; t < 4; t++) {
    const r = await LV_API.addOrder({ no, name: base.customer.name, phone: base.customer.phone, city: base.customer.city || "",
      items: base.items.map(i => `${i.name} × ${i.qty}`).join("، ").slice(0, 1500), method: base.method === "pickup" ? "pickup" : "delivery",
      date: base.date || "", slot: base.slot || "" });
    if (r === "taken") { no = "LV-" + (10000 + Math.floor(Math.random() * 89999)); continue; }
    synced = r === "ok"; break;
  }
  const order = { no, synced, ...base };
  const orders = store.get("lv_orders", []); orders.unshift(order); store.set("lv_orders", orders.slice(0, 20));
  co.order = order; cart = []; saveCart(); renderMyOrders();
}

function orderText(o) {
  const L = [];
  L.push(`✦ طلب جديد من موقع لونافيرا ✦`, `رقم الطلب: ${o.no}`, "");
  o.items.forEach((i, n) => { L.push(`${n + 1}) ${i.name} × ${i.qty}`); i.lines.forEach(l => L.push(`   • ${l}`)); });
  L.push("", `الاسم: ${o.customer.name}`, `الجوال: ${o.customer.phone}`, `المحافظة: ${o.customer.city}`);
  L.push(o.method === "pickup" ? "الاستلام: من المتجر" : `التوصيل إلى: ${o.customer.city} — ${o.customer.address || ""}`);
  L.push(`الموعد: ${o.date} (${o.slot})`);
  L.push(`طريقة الدفع: ${PAY_NAMES[o.pay]}`);
  if (o.notes) L.push(`ملاحظات: ${o.notes}`);
  if (o.hasPhotos) L.push("", "📎 سأرسل الصور المرفقة بالتصميم في هذه المحادثة.");
  L.push("", "بانتظار التسعير وبروفة التصميم 🤍");
  return L.join("\n");
}
function sendWhatsApp(no) {
  const o = store.get("lv_orders", []).find(x => x.no === no) || co.order; if (!o) return;
  window.open(waUrl(orderText(o)), "_blank", "noopener");
}

function renderSuccess() {
  const o = co.order;
  $("#coBody").innerHTML = `<div class="success">
    <div class="success__ic">✓</div>
    <h3>تم تسجيل طلبك</h3>
    <p>رقم طلبك</p><div class="order-no">${o.no}</div>
    <p class="note" style="margin:14px 0">الخطوة الأخيرة: اضغطي «إرسال الطلب عبر واتساب» لتصلنا التفاصيل على <b dir="ltr">${CONFIG.whatsappDisplay}</b>${o.hasPhotos ? " وأرفقي صورك في المحادثة" : ""}. نرد عليك بالتسعير وبروفة التصميم خلال 24 ساعة، وتصلك رسالة على واتساب مع كل مرحلة جديدة لطلبك.</p>
    <div class="co-nav" style="justify-content:center;flex-wrap:wrap">
      <button class="btn btn--gold" data-wa="${o.no}">إرسال الطلب عبر واتساب</button>
      <button class="btn btn--line" data-track="${o.no}">تتبّع الطلب</button>
    </div></div>`;
}

/* ---------------- tracking ---------------- */
/* نفس مراحل صفحة الإدارة (admin.html) بالترتيب: 0..7 */
const STAGES = [
  ["تم استلام الطلب", "وصلنا طلبك وحجزنا موعدك."],
  ["التسعير", "نرسل لك السعر النهائي على واتساب."],
  ["بروفة التصميم", "نرسل لك بروفة التصميم لتوافقي عليها."],
  ["الدفع", "عبر شام كاش أو البطاقة المصرفية."],
  ["الطباعة والتجهيز", "بدأنا الطباعة والتغليف بعناية."],
  ["تم الشحن", "طلبك في طريقه إلى محافظتك."],
  ["جاهز للاستلام", "طلبك جاهز تستلميه من المتجر."],
  ["تم التسليم", "وصلك طلبك — شكراً لثقتك بلونافيرا 🤍"]
];
async function showTrack(no) {
  no = (no || "").trim().toUpperCase();
  const box = $("#trackResult");
  const local = store.get("lv_orders", []).find(x => x.no === no);
  box.innerHTML = `<div class="empty">جاري البحث عن طلبك…</div>`;
  const remote = await LV_API.track(no);
  if (!remote && !local) {
    box.innerHTML = remote === null
      ? `<div class="empty">ما لقينا طلب بهالرقم.<br>تأكدي من الرقم، أو راسلينا على واتساب لنخبرك بحالته.</div>`
      : `<div class="empty">ما قدرنا نوصل لحالة الطلب هلق.<br>جربي بعد شوي، أو راسلينا على واتساب برقم الطلب.</div>`;
    return;
  }
  const method = remote?.method || (local?.method === "pickup" ? "pickup" : "delivery");
  const stage = Math.max(0, remote ? remote.stage : 0);
  const steps = STAGES.map((s, i) => ({ s, i })).filter(x => x.i !== (method === "pickup" ? 5 : 6));
  const date = remote?.date || local?.date, slot = remote?.slot || local?.slot || "";
  const items = remote ? esc(remote.items) : local.items.map(i => `${esc(i.name)} × ${i.qty}`).join("، ");
  const city = esc(remote?.city || local?.customer.city || "");
  const done = stage === 7;
  box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div><small style="color:var(--muted)">رقم الطلب</small><div class="order-no" style="font-size:1.5rem">${esc(no)}</div></div>
      ${date ? `<div style="text-align:end"><small style="color:var(--muted)">الموعد المحجوز</small><div><b>${arDate(date)}</b></div><small dir="ltr">${esc(slot)}</small></div>` : ""}</div>
    <ol class="timeline">${steps.map(({ s: [h, d], i }) => `<li class="${i < stage || done ? "done" : i === stage ? "now" : ""}"><b>${h}</b><small>${d}</small></li>`).join("")}</ol>
    <p class="note">${items}${items ? " — " : ""}${method === "pickup" ? "استلام من المتجر" : "توصيل إلى " + city}</p>
    ${remote?.updated_at ? `<p class="note">آخر تحديث: ${new Date(remote.updated_at).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" })}</p>` : ""}
    ${!remote ? `<p class="note">ما قدرنا نجيب آخر حالة هلق، هي الحالة المحفوظة على جهازك.</p>` : ""}
    <p class="note">📲 كمان بتوصلك رسالة واتساب على رقمك مع كل مرحلة جديدة.</p>
    <button class="btn btn--line" style="margin-top:12px" data-wa2="${esc(no)}">مراسلة المتجر بخصوص الطلب</button>`;
}
$("#trackForm").addEventListener("submit", e => { e.preventDefault(); showTrack($("#trackInput").value); });
$("#trackResult").addEventListener("click", e => {
  const b = e.target.closest("[data-wa2]");
  if (b) window.open(waUrl(`مرحباً لونافيرا، أستفسر عن حالة طلبي رقم ${b.dataset.wa2}`), "_blank", "noopener");
});
function renderMyOrders() {
  const o = store.get("lv_orders", []);
  $("#myOrders").innerHTML = o.length ? `<small style="width:100%;color:var(--muted)">طلباتك:</small>` + o.slice(0, 6).map(x => `<button data-no="${x.no}">${x.no}</button>`).join("") : "";
}
$("#myOrders").addEventListener("click", e => { const b = e.target.closest("[data-no]"); if (b) { $("#trackInput").value = b.dataset.no; showTrack(b.dataset.no); } });

/* ---------------- booking (with live scaled preview) ---------------- */
let bk = null;
function initBooking() {
  const sel = $("#bookingProduct"), f = $("#bookingForm"), dateIn = $("#bookingDate");
  sel.innerHTML = PRODUCTS.filter(p => p.booking).map(p => `<option value="${p.id}">${p.name}</option>`).join("");
  $("#bookingCity").innerHTML = govOptions(store.get("lv_customer", {}).city);
  $("#bookingNote").textContent = "نرسل لك التسعير على واتساب قبل أي دفع.";

  const setProduct = () => {
    const p = byId(sel.value);
    bk = { p, opts: firstOpts(p), theme: defaultTheme(p), fit: "circle", photo: bk?.photo || null, fields: { name: f.dname.value.trim(), message: f.dmsg.value.trim() } };
    f.qty.min = p.min; if (+f.qty.value < p.min) f.qty.value = p.min;
    dateIn.min = isoDate(addDays(new Date(), p.lead + 1));
    $("#bookingOpts").innerHTML = Object.entries(p.options || {}).map(([k, vals]) =>
      `<span>${OPT_LABELS[k] || k}</span><div class="opt-row">${vals.map(v => `<button type="button" class="opt" data-bopt="${k}" data-val="${esc(v)}">${v}</button>`).join("")}</div>`).join("")
      + `<span>لون التصميم</span><div class="swatches">${THEMES.map(t => `<button type="button" class="swatch" data-btheme="${t.id}" title="${t.name}" aria-label="${t.name}" style="background:${t.bg};${t.id === "wine" ? "box-shadow:inset 0 0 0 6px " + t.accent : ""}"></button>`).join("")}</div>`
      + (bk.photo && canFit(p) ? `<span>موضع الصورة</span><div class="opt-row"><button type="button" class="opt" data-bfit="circle">إطار دائري</button><button type="button" class="opt" data-bfit="full">تغطي التصميم</button></div>` : "");
    drawBooking();
  };
  const drawBooking = () => {
    $$("[data-bopt]").forEach(b => b.setAttribute("aria-pressed", bk.opts[b.dataset.bopt] === b.dataset.val));
    $$("[data-btheme]").forEach(b => b.setAttribute("aria-pressed", b.dataset.btheme === bk.theme));
    $$("[data-bfit]").forEach(b => b.setAttribute("aria-pressed", b.dataset.bfit === bk.fit));
    $("#bookingPreview").innerHTML = sceneHTML(bk.p, bk);
  };

  sel.addEventListener("change", setProduct);
  f.addEventListener("input", e => {
    if (e.target.name === "dname") { bk.fields.name = e.target.value.trim(); drawBooking(); }
    if (e.target.name === "dmsg") { bk.fields.message = e.target.value.trim(); drawBooking(); }
  });
  f.addEventListener("change", async e => {
    if (e.target.name === "dphoto" && e.target.files[0]) {
      try { bk.photo = await shrinkImage(e.target.files[0]); const o = bk.opts, th = bk.theme; setProduct(); bk.opts = o; bk.theme = th; drawBooking(); toast("أُضيفت صورتك إلى المعاينة"); } catch { toast("تعذّر قراءة الصورة"); }
    }
  });
  $("#bookingOpts").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.bopt) bk.opts[b.dataset.bopt] = b.dataset.val;
    if (b.dataset.btheme) bk.theme = b.dataset.btheme;
    if (b.dataset.bfit) bk.fit = b.dataset.bfit;
    drawBooking();
  });
  f.addEventListener("submit", e => {
    e.preventDefault(); let ok = true;
    $$("[required]", f).forEach(i => { const bad = !i.value.trim() || (i.type === "date" && i.value < i.min) || (i.type === "number" && +i.value < +i.min) || (i.type === "tel" && i.value.replace(/\D/g, "").length < 9); i.classList.toggle("invalid", bad); if (bad && ok) { ok = false; i.focus(); } });
    if (!ok) { toast("يرجى استكمال بيانات الحجز"); return; }
    const p = bk.p;
    const item = makeItem(p, { ...bk, qty: Math.max(p.min, +f.qty.value), eventDate: f.date.value });
    item.opts.occasion = f.occasion.value; item.fields.notes = f.notes.value.trim();
    cart.push(item); saveCart();
    const min = isoDate(addDays(new Date(), maxLead()));
    const deliver = isoDate(addDays(new Date(f.date.value + "T12:00"), -1));
    startCheckout({ name: f.name.value.trim(), phone: f.phone.value.trim(), city: f.city.value, notes: f.notes.value.trim(), date: deliver < min ? min : deliver });
    toast("أضفنا الحجز إلى طلبك — أكملي الخطوات");
  });
  setProduct();
}

/* ---------------- misc ---------------- */
function initMarquee() {
  const all = PRODUCTS.flatMap(p => imgs(p).slice(0, 2));
  const html = all.map(s => `<img src="${s}" alt="" loading="lazy">`).join("");
  $("#marquee").innerHTML = html + html;
}
$$("[data-wa-link]").forEach(a => a.href = waUrl("مرحباً لونافيرا 🤍"));
$$("[data-ig-link]").forEach(a => a.href = CONFIG.instagramUrl);
$("#menuBtn").addEventListener("click", () => $("#nav").classList.toggle("open"));
$("#nav").addEventListener("click", e => { if (e.target.closest("a")) $("#nav").classList.remove("open"); });
$("#year").textContent = new Date().getFullYear();

renderFilters(); renderGrid(); renderCart(); renderMyOrders(); initBooking(); initMarquee();
$("#cartCount").textContent = cartCount();
})();
