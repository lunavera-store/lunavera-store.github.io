/* ============================================================
   لونافيرا — بيانات المتجر
   عدّلي هذا الملف فقط لتغيير المنتجات أو بيانات التواصل والدفع.
   ============================================================ */

const CONFIG = {
  storeName: "Lunavera Store",
  storeNameAr: "لونافيرا ستور",
  whatsapp: "963995683567",              // للروابط (بدون + أو مسافات)
  whatsappDisplay: "+963 995 683 567",   // للعرض
  instagram: "lunavera_store",
  instagramUrl: "https://www.instagram.com/lunavera_store/",
  depositNote: "تُطلب دفعة مقدّمة (عربون) لطلبات المناسبات لتثبيت الموعد.",
  // رقم/معرّف حساب شام كاش — إن تُرك فارغاً يُرسل للعميل عبر واتساب عند تأكيد الطلب
  shamCash: "",
  pickupAddress: "استلام من مقر لونافيرا — يُرسل الموقع عند تأكيد الطلب",
  timeSlots: ["10:00 – 12:00", "12:00 – 14:00", "16:00 – 18:00", "18:00 – 20:00"],
  governorates: ["دمشق", "ريف دمشق", "حلب", "حمص", "حماة", "اللاذقية", "طرطوس", "إدلب", "دير الزور", "الرقة", "الحسكة", "درعا", "السويداء", "القنيطرة"]
};

const CATEGORIES = [
  { id: "all",      name: "الكل" },
  { id: "notebooks",name: "دفاتر وبلانر" },
  { id: "packages", name: "باكجات الهدايا" },
  { id: "favors",   name: "توزيعات وستيكرات" },
  { id: "cards",    name: "قصاصات ودعوات" },
  { id: "print",    name: "طباعة وهدايا" }
];

/* المقاسات الحقيقية بالسنتيمتر (عرض × ارتفاع) — تستخدم في المعاينة الواقعية */
const SIZES = {
  "A6": [10.5, 14.8], "A5": [14.8, 21], "A4": [21, 29.7],
  "30×40": [30, 40], "40×50": [40, 50], "50×70": [50, 70],
  card: [10, 15], favor: [9, 13], topper: [7, 10], std: [12.7, 17.8],
  mug: [8.2, 9.5], bottle: [7, 22], box: [30, 22]
};

/* preview: notebook | card | mug | frame | box
   lead: أيام التجهيز الأدنى   min: أقل كمية   cardSize: مقاس البطاقة */
const PRODUCTS = [
  {
    id: "uni-girls", cat: "notebooks", name: "دفاتر اختصاص جامعي — بنات",
    tag: "الأكثر طلباً", min: 1, lead: 3, images: 4, preview: "notebook", hero: "girl",
    short: "غلاف مرسوم يدوياً بشخصية تشبهك وأدوات تخصّصك.",
    desc: "دفتر سلك بغلاف مقوّى، رسمة كرتونية لطالبة بحجاب أو بدون، وعناصر تخصّصك الجامعي (هندسة، طب، صيدلة، معلوماتية…) مع اسمك بالعربية والإنجليزية.",
    options: { size: ["A5", "A4"], pages: ["100 ورقة", "200 ورقة"] },
    fields: ["name", "major", "majorEn", "photo"]
  },
  {
    id: "uni-boys", cat: "notebooks", name: "دفاتر اختصاص جامعي — شباب",
    min: 1, lead: 3, images: 3, preview: "notebook", hero: "boy",
    short: "تصميم خاص لكل اختصاص جامعي بشخصية شاب.",
    desc: "غلاف مخصّص بطابع أنيق وهادئ يعكس تخصصك (إرشاد نفسي، طب أسنان، هندسة، حقوق…) مع رسومات أيقونية للمجال واسمك.",
    options: { size: ["A5", "A4"], pages: ["100 ورقة", "200 ورقة"] },
    fields: ["name", "major", "majorEn", "photo"]
  },
  {
    id: "hs-girls", cat: "notebooks", name: "دفاتر مواد ثانوي — بنات",
    min: 1, lead: 2, images: 3, preview: "notebook", hero: "girl",
    short: "طقم دفتر كبير وصغير لكل مادة بألوان ناعمة.",
    desc: "دفاتر سلك لكل مادة (لغة عربية، رياضيات، فيزياء، كيمياء…) بشخصية طالبة وألوان بنفسجية ووردية هادئة. متوفّر كدفتر مفرد أو طقم كبير + صغير.",
    options: { set: ["دفتر مفرد", "طقم كبير + صغير"], size: ["A5", "A4"] },
    fields: ["name", "subject", "photo"]
  },
  {
    id: "hs-boys", cat: "notebooks", name: "دفاتر مواد ثانوي — شباب",
    min: 1, lead: 2, images: 3, preview: "notebook", hero: "boy",
    short: "طقم لكل مادة بشخصية شاب ورسومات المادة.",
    desc: "تصاميم زرقاء هادئة لكل مادة دراسية، بشخصية طالب ورموز المادة (معادلات، أدوات مخبرية، خرائط…) مع الاسم والصف.",
    options: { set: ["دفتر مفرد", "طقم كبير + صغير"], size: ["A5", "A4"] },
    fields: ["name", "subject", "photo"]
  },
  {
    id: "school", cat: "notebooks", name: "دفاتر مدرسية للأطفال",
    min: 1, lead: 2, images: 3, preview: "notebook", hero: "kid",
    short: "إملاء، لغة عربية، رياضيات… بألوان مبهجة.",
    desc: "أغلفة مرحة لطلاب المرحلة الابتدائية مع خانة اسم الطالب والصف، رسومات أدوات مدرسية وألوان حيوية تشجّع على الكتابة.",
    options: { size: ["A5", "A4"], pages: ["60 ورقة", "100 ورقة"] },
    fields: ["name", "subject", "grade", "photo"]
  },
  {
    id: "school2", cat: "notebooks", name: "دفاتر مدرسية — موديل ٢",
    min: 1, lead: 2, images: 3, preview: "notebook", hero: "kid",
    short: "تصميم رقيق بحروف عربية وشخصية قارئة.",
    desc: "غلاف بحروف الأبجدية ورسومات كتب وحقيبة، مع شخصية طفلة/طفل تقرأ، وخانات للاسم والصف.",
    options: { size: ["A5", "A4"], pages: ["60 ورقة", "100 ورقة"] },
    fields: ["name", "subject", "grade", "photo"]
  },
  {
    id: "planner", cat: "notebooks", name: "بلانر لونافيرا",
    tag: "حصري", min: 1, lead: 3, images: 3, preview: "notebook", hero: "floral",
    short: "مخطط سنوي بغلاف زهري وعبارة بخط عربي.",
    desc: "بلانر سلك بغلاف زهور الزعفران وعبارة «وأن سعيه سوف يُرى»، صفحات شهرية وأسبوعية وقوائم مهام وصفحات ملاحظات. يمكن إضافة اسمك على الغلاف.",
    options: { type: ["سنوي مؤرّخ", "غير مؤرّخ"], size: ["A5", "A4"] },
    fields: ["name", "quote", "photo"]
  },
  {
    id: "uni-pack", cat: "packages", name: "باكج الاختصاص الجامعي",
    tag: "هدية متكاملة", min: 1, lead: 4, images: 1, preview: "box", hero: "girl",
    short: "دفتر + نوت صغير + كوب + كوب حراري بنفس التصميم.",
    desc: "صندوق كرافت فاخر يضم طقم كامل بتصميم تخصّصك: دفتر كبير، دفتر صغير، كوب سيراميك، وكوب حراري — مغلّف بورق ناعم وشريط عنابي.",
    options: { box: ["صندوق كرافت", "صندوق أبيض"] },
    fields: ["name", "major", "majorEn", "photo"]
  },
  {
    id: "grad-pack", cat: "packages", name: "باكج التخرج",
    min: 1, lead: 5, images: 4, preview: "card", hero: "grad", cardSize: "card",
    short: "بطاقات تخرج بصورتك، اقتباسات، وستيكر Class of.",
    desc: "مجموعة بطاقات مطبوعة على ورق فاخر: بطاقة بصورتك بإطار ذهبي، بطاقة «The End»، بطاقات «I did it» وعبارات تخرج بالعربية والإنجليزية، وتوبر 2026.",
    options: { cards: ["8 بطاقات", "12 بطاقة"] },
    fields: ["name", "nameEn", "year", "message", "photo"]
  },
  {
    id: "grad-favors", cat: "favors", name: "توزيعات التخرج",
    tag: "حجز مسبق", min: 20, lead: 6, images: 5, preview: "card", hero: "grad", cardSize: "favor",
    short: "بطاقات بشوكولا، توبرات، وستاندات تهنئة.",
    desc: "توزيعات تخرج بتصميم خاص: بطاقات تحمل قطعة شوكولا، توبرات بشخصيتك، وستاند «Congratulations» مع اسمك ودفعتك.",
    options: { type: ["بطاقة + شوكولا", "توبر", "مشكّل"] },
    fields: ["name", "nameEn", "year", "message", "photo"], booking: true
  },
  {
    id: "stickers", cat: "favors", name: "ستيكرات وتوبرات التخرج",
    min: 20, lead: 4, images: 3, preview: "card", hero: "grad", cardSize: "topper",
    short: "شخصيتك بروب التخرج كتوبر أو ستيكر.",
    desc: "رسم كرتوني لك بروب وقبعة التخرج وباقة ورد بلونك المفضّل، يُطبع كتوبر على عصا أو ستيكر مقصوص.",
    options: { type: ["توبر بعصا", "ستيكر"] },
    fields: ["name", "year", "message", "photo"], booking: true
  },
  {
    id: "occasion", cat: "favors", name: "توزيعات المناسبات",
    min: 25, lead: 5, images: 3, preview: "box", hero: "floral", boxSize: [9, 9],
    short: "ملبّس بتول وشريط ساتان للخطوبة والمواليد.",
    desc: "توزيعات أنيقة لحفلات الخطوبة، العقد، والمواليد: سلال صغيرة بتول أبيض وشريط ساتان مع ملبّس ولمسة لونية حسب مناسبتك.",
    options: { ribbon: ["زيتي", "عنابي", "ذهبي", "زهري"] },
    fields: ["name", "message", "photo"], booking: true
  },
  {
    id: "eid", cat: "favors", name: "توزيعات العيد",
    min: 20, lead: 3, images: 4, preview: "card", hero: "kid", cardSize: "favor",
    short: "بطاقات عيدية للأطفال بمكان للنقود.",
    desc: "بطاقات «عيد سعيد» بشخصيات أطفال وخراف لطيفة، مع جيب لتثبيت العيدية — فكرة مبهجة لتوزيعها على الصغار.",
    options: { type: ["بنات", "أولاد", "مشكّل"] },
    fields: ["name", "message", "photo"], booking: true
  },
  {
    id: "bride", cat: "cards", name: "قصاصات العروس",
    min: 20, lead: 5, images: 3, preview: "card", hero: "bride", cardSize: "card",
    short: "بطاقات بخط عربي وإطار دانتيل ولؤلؤ.",
    desc: "قصاصات للعروس والمدعوّين بخط عربي أسود، إطار دانتيل أبيض وحبات لؤلؤ: «عروس محمد»، «العروسة غزالة»، وعبارات من اختيارك.",
    options: { frame: ["دانتيل + لؤلؤ", "حافة ذهبية"] },
    fields: ["name", "message", "photo"], booking: true
  },
  {
    id: "cards", cat: "cards", name: "قصاصات ورقية و Save the Date",
    min: 20, lead: 5, images: 3, preview: "card", hero: "bride", cardSize: "std",
    short: "دعوات حفظ الموعد، قصاصات عطور وعبارات.",
    desc: "بطاقات Save the Date، قصاصات عبارات بخط عربي، وقصاصات تُعلّق على عبوات عطر بفيونكة سوداء — تُنسّق مع ألوان حفلك.",
    options: { type: ["Save the Date", "قصاصات عبارات", "قصاصة + عطر"] },
    fields: ["name", "nameEn", "date", "message", "photo"], booking: true
  },
  {
    id: "thermal", cat: "print", name: "طباعة حرارية — كوب ومطرة",
    min: 1, lead: 3, images: 2, preview: "mug", hero: "doctor",
    short: "اسمك ورسمتك على كوب سيراميك أو مطرة معدنية.",
    desc: "طباعة حرارية ثابتة لا تزول بالغسيل، على كوب سيراميك أبيض (330 مل) أو مطرة ألمنيوم (500 مل) مع حلقة تعليق. مثالية كهدية تخرّج أو تخصّص.",
    options: { item: ["كوب", "مطرة", "كوب + مطرة"] },
    fields: ["name", "nameEn", "photo"]
  },
  {
    id: "frames", cat: "print", name: "لوحات حسب الطلب",
    min: 1, lead: 4, images: 1, preview: "frame", hero: "art",
    short: "آية أو عبارة بخط عربي على خلفية من اختيارك.",
    desc: "لوحة مطبوعة بإطار أبيض أو ذهبي أو خشبي، بعبارة أو آية بخط عربي فوق خلفية سجاد شرقي، رخام، أو صورتك الخاصة.",
    options: { size: ["30×40", "40×50", "50×70"], frame: ["أبيض", "ذهبي", "خشبي"] },
    fields: ["quote", "photo"]
  }
];

const FIELD_DEFS = {
  name:    { label: "الاسم (عربي)", ph: "سارة أحمد" },
  nameEn:  { label: "الاسم (إنجليزي)", ph: "Sara Ahmad" },
  major:   { label: "الاختصاص", ph: "هندسة معلوماتية" },
  majorEn: { label: "الاختصاص (إنجليزي)", ph: "Computer Engineering" },
  subject: { label: "المادة", ph: "اللغة العربية" },
  grade:   { label: "الصف", ph: "الثالث" },
  year:    { label: "سنة التخرج", ph: "2026" },
  date:    { label: "تاريخ المناسبة", ph: "02.05.2026" },
  message: { label: "العبارة / الرسالة", ph: "لولا أهلي ما كملت الطريق" },
  quote:   { label: "العبارة على التصميم", ph: "وأن سعيه سوف يُرى" },
  photo:   { label: "صورتك أو صورة التصميم (اختياري)", type: "file" }
};

const THEMES = [
  { id: "lilac", name: "ليلكي", bg: "#EDE4F3", ink: "#4B2E66", accent: "#B99AD6" },
  { id: "sky",   name: "سماوي", bg: "#E3ECF6", ink: "#1F3B63", accent: "#8FB0D9" },
  { id: "blush", name: "وردي",  bg: "#F7E6E6", ink: "#7A2338", accent: "#E3A5AE" },
  { id: "sand",  name: "رملي",  bg: "#F1E7D8", ink: "#5B4630", accent: "#C9A27A" },
  { id: "wine",  name: "عنابي لونافيرا", bg: "#4A1424", ink: "#F3E3BE", accent: "#E2C77A" }
];
