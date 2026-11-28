/* Lunavera — الربط مع قاعدة البيانات المشتركة (Supabase)
   الصقي هون رابط المشروع ومفتاح anon public من Supabase → Project Settings → API.
   هالمفتاح عام ومسموح يكون بالموقع؛ الحماية بقواعد قاعدة البيانات. */
window.LV_DB = {
  url: "https://sdfgtdiimgqefddahhdu.supabase.co",
  key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNkZmd0ZGlpbWdxZWZkZGFoaGR1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4OTEyNjksImV4cCI6MjExMTQ2NzI2OX0.4HiFtqrHn9X-ktFdDfgrEBcd3uKPJl8hEt_oTR0IuC8"  // anon public
};

window.LV_API = (() => {
  const on = () => !!(LV_DB.url && LV_DB.key);
  const call = async (path, body, extra = {}, ms = 8000) => {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
    try {
      return await fetch(LV_DB.url.replace(/\/$/, "") + path, {
        method: "POST", signal: ctl.signal,
        headers: { apikey: LV_DB.key, ...(LV_DB.key.startsWith("eyJ") ? { Authorization: "Bearer " + LV_DB.key } : {}), "Content-Type": "application/json", ...extra },
        body: JSON.stringify(body)
      });
    } finally { clearTimeout(t); }
  };
  return {
    on,
    /* returns "ok" | "taken" | "fail" */
    async addOrder(o) {
      if (!on()) return "fail";
      try { const r = await call("/rest/v1/orders", o, { Prefer: "return=minimal" }); return r.ok ? "ok" : r.status === 409 ? "taken" : "fail"; }
      catch { return "fail"; }
    },
    /* returns order | null (not found) | undefined (no connection) */
    async track(no) {
      if (!on()) return undefined;
      try { const r = await call("/rest/v1/rpc/track_order", { p_no: no }); if (!r.ok) return undefined; const a = await r.json(); return a[0] || null; }
      catch { return undefined; }
    }
  };
})();
