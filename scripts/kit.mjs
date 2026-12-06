import crypto from "node:crypto";
import fs from "node:fs";

/** Field builders for the Salla component schema, shared by this bundle's manifest. */
export const L = (ar, en) => ({ ar, en });
export const px = (id, w = 900) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

/** A stable UUID v4 built from a seed, so keys stay the same between builds. */
export function kid(seed) {
  const h = crypto.createHash("sha1").update(String(seed)).digest("hex").slice(0, 32).split("");
  h[12] = "4";
  h[16] = "89ab"[parseInt(h[16], 16) % 4];
  const s = h.join("");
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20, 32)}`;
}

export const text = (id, label, value, o = {}) => ({
  id, type: "string", format: o.format || "text", label, icon: o.icon || "sicon-format-text-alt",
  multilanguage: o.multilang !== false, required: false, description: o.desc ?? null,
  minLength: 0, maxLength: o.max ?? (o.format === "textarea" ? 800 : 180), value,
});
export const area = (id, label, value, desc = null) => text(id, label, value, { format: "textarea", icon: "sicon-paragraph", desc, max: 800 });
export const plain = (id, label, value, desc = null) => text(id, label, value, { multilang: false, desc });
export const color = (id, label, value = "", desc = null) => ({
  id, type: "string", format: "color", inputType: "color", label, icon: "sicon-format-fill", required: false, description: desc, value,
});
export const sw = (id, label, value, desc = null) => ({
  id, type: "boolean", format: "switch", label, icon: "sicon-toggle-off", required: false, description: desc, value, selected: value,
});
export const image = (id, label, desc, value = "") => ({
  id, type: "string", format: "image", label, icon: "sicon-image", required: false, description: desc, value,
});
export const when = (id, label, value, desc) => ({
  id, type: "string", format: "text", label, icon: "sicon-calendar-time", multilanguage: false, required: false,
  description: desc, placeholder: "2026-12-31 23:59", minLength: 0, maxLength: 40, value,
});
export const url = (id, label, value = "", desc = null) => ({
  id, type: "string", format: "text", label, icon: "sicon-link", multilanguage: false, required: false,
  description: desc || "رابط داخل الصفحة مثل #product، أو رابط كامل يبدأ بـ https.", minLength: 0, maxLength: 500, value,
});
export const line = (id) => ({ id, type: "static", format: "line" });
export const num = (id, label, value, min, max, desc = null) => ({
  id, type: "number", format: "number", inputType: "number", label, icon: "sicon-calculator",
  required: false, description: desc, minimum: min, maximum: max, value,
});
export const icon = (id, label, value) => ({ id, type: "string", format: "icon", label, icon: "sicon-star2", required: false, value });

/** Options are `[value, label]`; keys come from the field id and the value. */
export const drop = (id, label, options, selected, desc = null) => {
  const opts = options.map(([value, name]) => ({ label: name, value, key: kid(`${id}|${value}`) }));
  const picked = opts.filter((item) => item.value === selected);
  return { id, type: "items", format: "dropdown-list", source: "Manual", label, icon: "sicon-list", required: false, description: desc, options: opts, selected: picked, value: picked };
};
/** The saved value of a dropdown inside a collection row. */
export const choice = (id, value, name) => [{ label: name, value, key: kid(`${id}|${value}`) }];

export const collection = (id, itemLabel, fields, value, min, max) => ({
  id, type: "collection", format: "collection", required: min > 0, minLength: min, maxLength: max, item_label: itemLabel,
  fields: fields.map((field) => ({ ...field, id: String(field.id).includes(".") ? field.id : `${id}.${field.id}` })),
  value: value.map((row) => {
    const out = {};
    for (const [key, val] of Object.entries(row)) out[key.startsWith(`${id}.`) ? key : `${id}.${key}`] = val;
    return out;
  }),
});

export const scheme = () => drop("color_scheme", "وضع الألوان", [["auto", "حسب رأس الصفحة"], ["light", "فاتح دائماً"], ["dark", "داكن دائماً"]], "auto",
  "حسب رأس الصفحة يتبع زر الفاتح والداكن. الفاتح أو الداكن يثبت القسم ولا يتأثر بالزر.");

export const buyHint = "في صفحة منتج يفتح الشراء السريع. في صفحة العروض يتبع رابط زر الصفحة، أو هذا الرابط إن وضعته.";

const icon64 = (inner, bg, ink) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${bg}"/>${inner.replaceAll("INK", ink)}</svg>`)}`;
export function payIcons(bg, ink, accent) {
  return {
    mada: icon64(`<rect x="12" y="20" width="40" height="24" rx="4" fill="none" stroke="INK" stroke-width="2.5"/><rect x="12" y="26" width="40" height="6" fill="INK"/>`, bg, ink),
    card: icon64(`<rect x="10" y="18" width="44" height="28" rx="4" fill="none" stroke="INK" stroke-width="2.5"/><rect x="16" y="24" width="10" height="8" rx="1" fill="${accent}"/>`, bg, ink),
    wallet: icon64(`<rect x="14" y="20" width="36" height="26" rx="4" fill="none" stroke="INK" stroke-width="2.5"/><path d="M14 28h36" stroke="INK" stroke-width="2.5"/>`, bg, ink),
    split: icon64(`<circle cx="20" cy="32" r="4" fill="INK"/><circle cx="32" cy="32" r="4" fill="${accent}"/><circle cx="44" cy="32" r="4" fill="INK"/>`, bg, ink),
  };
}

const SOCIAL = [["instagram", "إنستغرام"], ["snapchat", "سناب شات"], ["tiktok", "تيك توك"], ["whatsapp", "واتساب"], ["x", "إكس"], ["youtube", "يوتيوب"]];
const social = (value) => choice("network", value, SOCIAL.find((item) => item[0] === value)[1]);

const MEDIA = [["none", "بدون"], ["icon", "أيقونة"], ["image", "صورة مصغرة"]];
const MOTION = [["right", "متحرك لليمين →"], ["left", "متحرك لليسار ←"], ["still", "ثابت"]];

/** Header: strips, logo, brand, links, font, sticky, mode toggle. */
export function headerFields(o) {
  return [
    collection("bars", "شريط", [
      text("text", "نص الشريط", L("", ""), { max: 140 }),
      drop("media", "بجانب النص", MEDIA, "icon", "اختر أيقونة من مكتبة سلة أو صورة صغيرة لمنتج أو شعار."),
      icon("icon", "الأيقونة", "sicon-megaphone"),
      image("image", "الصورة المصغرة", o.thumbDesc),
      drop("motion", "حركة الشريط", MOTION, "right", "المتحرك يمرّ الجملة باستمرار في الاتجاه المختار ويتوقف عند مرور المؤشر. الثابت يُبقيها في الوسط."),
      url("link", "رابط الشريط", "", "اختياري. يفتح عند الضغط على الشريط."),
      color("bg", "خلفية هذا الشريط", "", "اتركه فارغاً ليأخذ لون الشريط العام."),
      color("ink", "كتابة هذا الشريط", "", "اتركه فارغاً ليأخذ لون الكتابة العام."),
    ], o.bars.map(([ar, en, media, iconName, img, motion]) => ({
      text: L(ar, en),
      media: choice("media", media, MEDIA.find((m) => m[0] === media)[1]),
      icon: iconName || "sicon-megaphone",
      image: img || "",
      motion: choice("motion", motion, MOTION.find((m) => m[0] === motion)[1]),
      link: "", bg: "", ink: "",
    })), 0, 5),
    drop("bars_layout", "عرض الأشرطة", [["stack", "كل شريط في سطر"], ["rotate", "شريط واحد يتبدل"]], o.barsLayout || "rotate",
      "كل شريط في سطر يعرض الأشرطة فوق بعضها. شريط واحد يتبدل يعرض شريطاً كل ٤ ثوانٍ ويتوقف عند مرور المؤشر."),
    color("announce_bg", "خلفية الشريط في الفاتح", "", "اتركه فارغاً ليأخذ لون المتجر الأساسي."),
    color("announce_ink", "كتابة الشريط في الفاتح", "", "اتركه فارغاً ليأخذ لون الكتابة المقابل للون الأساسي."),
    color("announce_bg_dark", "خلفية الشريط في الداكن", "", "اتركه فارغاً ليبقى لون المتجر الأساسي في الداكن."),
    color("announce_ink_dark", "كتابة الشريط في الداكن", "", "اتركه فارغاً ليبقى لون الكتابة المقابل في الداكن."),
    line("hd-announce"),
    image("logo", "شعار", "اتركه فارغاً ليظهر اسم المتجر. المقاس المقترح 280×80 بكسل."),
    image("logo_dark", "شعار للوضع الداكن", "يظهر عندما تكون الصفحة داكنة. بدونه يُستخدم الشعار الأساسي."),
    text("brand", "اسم المتجر", L(...o.brand)),
    text("mark", "سطر صغير تحت الاسم", L(...o.mark)),
    url("home_url", "رابط الشعار", "#"),
    line("hd-brand"),
    collection("links", "رابط", [text("label", "النص", L(...o.links[0][0])), url("url", "الرابط", o.links[0][1])],
      o.links.map(([label, link]) => ({ label: L(...label), url: link })), 0, 6),
    line("hd-links"),
    sw("use_kit_font", "خط المجموعة", false, o.fontDesc),
    sw("sticky", "تثبيت الرأس عند التمرير", true, "يبقى الشعار ظاهراً أثناء نزول الزائر."),
    sw("show_mode_toggle", "زر الفاتح والداكن", true, "أيقونة في الرأس تتبدل بين القمر والشمس، وتبدّل الأقسام المضبوطة على حسب الصفحة، وتتذكر اختيار الزائر."),
    drop("default_mode", "وضع الصفحة عند الفتح", [["light", "فاتح"], ["dark", "داكن"], ["system", "حسب جهاز الزائر"]], "light"),
    color("bg_color", "لون الخلفية"),
  ];
}

/** Footer: bottom strip, brand, about, payments, two link columns, social, fixed WhatsApp and back-to-top. */
export function footerFields(o) {
  const pay = payIcons(o.payBg, o.payInk, o.payAccent);
  const sides = [["start", "بداية السطر"], ["end", "نهاية السطر"]];
  return [
    text("announce", "الشريط الإعلاني", L(...o.announce), { desc: "يظهر فوق الفوتر. اتركه فارغاً لإخفاء الشريط." }),
    drop("announce_mode", "حركة الشريط", [["move", "متحرك"], ["still", "ثابت"]], "move", "المتحرك يمرّ الجملة باستمرار. الثابت يُبقيها في الوسط."),
    color("announce_bg", "خلفية الشريط في الفاتح", "", "اتركه فارغاً ليأخذ لون المتجر الأساسي."),
    color("announce_ink", "كتابة الشريط في الفاتح", "", "اتركه فارغاً ليأخذ لون الكتابة المقابل للون الأساسي."),
    color("announce_bg_dark", "خلفية الشريط في الداكن", "", "اتركه فارغاً ليبقى لون المتجر الأساسي في الداكن."),
    color("announce_ink_dark", "كتابة الشريط في الداكن", "", "اتركه فارغاً ليبقى لون الكتابة المقابل في الداكن."),
    line("ft-announce"),
    image("logo", "شعار", "اتركه فارغاً ليظهر اسم المتجر. المقاس المقترح 280×80 بكسل."),
    image("logo_dark", "شعار للوضع الداكن", "يظهر عندما تكون الصفحة داكنة. بدونه يُستخدم الشعار الأساسي."),
    text("brand", "اسم المتجر", L(...o.brand)),
    text("mark", "سطر صغير تحت الاسم", L(...o.mark)),
    area("about", "نبذة", L(...o.about)),
    collection("payments", "وسيلة دفع", [
      image("image", "أيقونة 64×64", "المقاس: 64×64 بكسل، بصيغة PNG وخلفية شفافة."),
      text("label", "الاسم", L("مدى", "mada"), { max: 20 }),
    ], [
      { image: pay.mada, label: L("مدى", "mada") },
      { image: pay.card, label: L("بطاقة", "Card") },
      { image: pay.wallet, label: L("محفظة", "Wallet") },
      { image: pay.split, label: L("تقسيط", "Split pay") },
    ], 0, 8),
    line("ft-cols"),
    text("col1_title", "عنوان العمود الأول", L(...o.col1Title)),
    collection("col1", "رابط", [text("label", "النص", L(...o.col1[0][0])), url("url", "الرابط", o.col1[0][1])],
      o.col1.map(([label, link]) => ({ label: L(...label), url: link })), 0, 6),
    text("col2_title", "عنوان العمود الثاني", L("المساعدة", "Help")),
    collection("col2", "رابط", [text("label", "النص", L("الأسئلة", "Questions")), url("url", "الرابط", "#faq")],
      o.col2.map(([label, link]) => ({ label: L(...label), url: link })), 0, 6),
    text("col3_title", "عنوان العمود الثالث", L("تابعنا", "Follow us")),
    collection("social", "حساب", [
      drop("network", "الأيقونة", SOCIAL, "instagram", "تظهر الأيقونة بجانب الرابط."),
      url("url", "الرابط", "https://instagram.com/"),
    ], [
      { network: social("instagram"), url: "https://instagram.com/" },
      { network: social("snapchat"), url: "https://snapchat.com/" },
      { network: social("tiktok"), url: "https://tiktok.com/" },
      { network: social("x"), url: "https://x.com/" },
    ], 0, 6),
    text("copyright", "سطر الحقوق", L(...o.copyright)),
    text("legal", "السجل والرقم الضريبي", L("س.ت ١٠١٠٠٠٠٠٠٠ — الرقم الضريبي ٣٠٠٠٠٠٠٠٠٠٠٠٠٠٣", "CR 1010000000 — VAT 300000000000003")),
    line("dock-line"),
    sw("show_whatsapp", "زر واتساب ثابت", true, "يبقى ظاهراً أثناء تمرير الصفحة."),
    text("whatsapp_number", "رقم واتساب", "201153958512", { multilang: false, desc: "بالصيغة الدولية بدون + أو مسافات." }),
    text("whatsapp_message", "رسالة واتساب الجاهزة", L(...o.waMessage)),
    color("whatsapp_bg", "خلفية زر واتساب", o.waBg),
    color("whatsapp_ink", "لون أيقونة واتساب", o.waInk),
    drop("whatsapp_side", "جهة زر واتساب", sides, "start", "إذا اخترت الجهة نفسها لزر الرجوع، يُرفع واتساب فوقه حتى لا يتداخلا."),
    sw("show_top", "زر العودة للأعلى", true, "يبقى ثابتاً أثناء التمرير، في الجهة المقابلة لواتساب."),
    text("top_label", "نص زر العودة", L("العودة للأعلى", "Back to top"), { max: 24 }),
    color("top_bg", "خلفية زر العودة", o.topBg),
    color("top_ink", "لون زر العودة", o.topInk),
    drop("top_side", "جهة زر العودة", sides, "end", "الافتراضي نهاية السطر، مقابل زر واتساب."),
    color("bg_color", "لون الخلفية"),
  ];
}

export const videoHint = "رابط ملف MP4 أو يوتيوب أو فيميو. يعمل بلا صوت، والصورة تظهر قبل تحميله.";

/** Reels: short vertical clips. o.items = [[video, poster, [nameAr, nameEn], [detailAr, detailEn], [btnAr, btnEn], url]] */
export function reelsFields(o) {
  return [
    text("kicker", "السطر العلوي", L(...o.kicker)),
    text("title", "العنوان", L(...o.title)),
    area("text", "النص", L(...(o.text || ["", ""]))),
    collection("items", "مقطع", [
      url("video", "رابط الفيديو", "", videoHint + " الأفضل مقطع طولي ٩:١٦."),
      image("poster", "صورة الغلاف", "المقاس المقترح 720×1280 بكسل (طولية)."),
      text("name", "العنوان", L("", ""), { max: 50 }),
      text("detail", "سطر صغير", L("", ""), { max: 70 }),
      text("button", "نص الزر", L("", ""), { max: 30 }),
      url("url", "رابط الزر", "", buyHint),
    ], o.items.map(([video, poster, name, detail, button, link]) => ({ video, poster, name: L(...name), detail: L(...detail), button: L(...button), url: link || "" })), 1, 12),
    color("bg_color", "لون الخلفية"),
  ];
}

/** Discount window before the footer, optionally also shown as a pop-up. */
export function offerFields(o) {
  return [
    text("kicker", "السطر العلوي", L(...o.kicker)),
    text("title", "العنوان", L(...o.title)),
    area("text", "النص", L(...o.text)),
    text("percent", "الخصم بخط كبير", L(...o.percent), { max: 12 }),
    plain("code", "كود الخصم", o.code, "يظهر مع زر نسخ. اتركه فارغاً لإخفائه."),
    plain("ends", "ينتهي في (اختياري)", "", "بالصيغة 2026-12-31 23:59 . اتركه فارغاً لإخفاء العداد."),
    text("note", "سطر الشروط", L(...o.note), { max: 120 }),
    image("image", "صورة (اختيارية)", "المقاس المقترح 800×800 بكسل.", o.image || ""),
    text("button", "نص الزر", L(...o.button)),
    url("url", "رابط الزر", "", buyHint),
    line("of-popup"),
    sw("popup", "إظهارها كنافذة منبثقة أيضاً", true, "تظهر مرة واحدة لكل زيارة بعد عدد الثواني أدناه، ويستطيع الزائر إغلاقها. لا تظهر داخل محرر سلة."),
    plain("delay", "بعد كم ثانية تظهر النافذة", "8"),
    color("bg_color", "لون الخلفية"),
  ];
}

const headFields = (o) => [
  text("kicker", "السطر العلوي", L(...o.kicker)),
  text("title", "عنوان القسم", L(...o.title)),
];

export function statsFields(o) {
  return [
    ...headFields(o),
    collection("items", "رقم", [text("value", "الرقم", L("١٠٠٠", "1,000"), { max: 20 }), text("label", "الوصف", L("عميل", "customers"), { max: 60 })],
      o.items.map(([value, label]) => ({ value: L(...value), label: L(...label) })), 1, 6),
    sw("count_up", "عدّ الأرقام عند الظهور", true, "تبدأ الأرقام من الصفر وتعدّ حتى قيمتها أول مرة يظهر القسم."),
    color("bg_color", "لون الخلفية"),
  ];
}

export function brandsFields(o) {
  return [
    ...headFields(o),
    collection("items", "علامة", [
      text("name", "الاسم", L(...o.items[0][0]), { max: 60 }),
      text("note", "سطر صغير", L(...o.items[0][1]), { max: 80 }),
      image("logo", "الشعار أو الصورة", "المقاس المقترح 240×240 بكسل، أو شعار PNG بخلفية شفافة."),
      url("url", "الرابط (اختياري)", ""),
    ], o.items.map(([name, note, img]) => ({ name: L(...name), note: L(...note), logo: img || "", url: "" })), 1, 12),
    color("bg_color", "لون الخلفية"),
  ];
}

export function partnersFields(o) {
  return [
    ...headFields(o),
    area("text", "النص", L(...o.text)),
    collection("items", "شريك", [
      text("name", "اسم الشريك", L(...o.items[0][0]), { max: 60 }),
      text("role", "دوره", L(...o.items[0][1]), { max: 80 }),
      image("logo", "الشعار", "المقاس المقترح 320×160 بكسل، PNG بخلفية شفافة. بدونه يظهر الاسم."),
      url("url", "الرابط (اختياري)", ""),
    ], o.items.map(([name, role]) => ({ name: L(...name), role: L(...role), logo: "", url: "" })), 1, 12),
    color("bg_color", "لون الخلفية"),
  ];
}

export function contactFields(o) {
  return [
    ...headFields(o),
    area("text", "النص", L(...o.text)),
    plain("phone", "رقم الاتصال", "01153958512", "يظهر زر اتصال. اتركه فارغاً لإخفائه."),
    text("phone_label", "عنوان زر الاتصال", L("اتصال", "Call")),
    text("phone_text", "نص زر الاتصال", L(...o.phoneText)),
    plain("whatsapp", "رقم واتساب", "201153958512", "بالصيغة الدولية بدون + أو مسافات."),
    text("whatsapp_label", "عنوان زر واتساب", L("واتساب", "WhatsApp")),
    text("whatsapp_text", "نص زر واتساب", L(...o.waText)),
    text("whatsapp_message", "رسالة واتساب الجاهزة", L(...o.waMessage)),
    plain("email", "البريد", "hello@saji-tech.com", "يظهر زر بريد. اتركه فارغاً لإخفائه."),
    text("email_label", "عنوان زر البريد", L("البريد", "Email")),
    text("hours", "ساعات الرد", L(...o.hours)),
    color("bg_color", "لون الخلفية"),
  ];
}

/** Writes the bundle, the page templates, and the public and dist copies. */
export function writeBundle(meta, components, templates) {
  const KNOWN = { "sicon-layers": "sicon-list", "sicon-chart": "sicon-star", "sicon-shopping-bag": "sicon-box", "sicon-chat-bubbles": "sicon-chat", "sicon-award": "sicon-star2", "sicon-users": "sicon-store", "sicon-phone": "sicon-chat" };
  for (const component of components) {
    component.icon = KNOWN[component.icon] || component.icon;
    if (component.name.endsWith("-footer")) component.icon = "sicon-footer";
    component.key = component.key || kid(`component|${meta.slug}|${component.name}`);
    component.image = component.image || "";
    if (!component.fields.some((field) => field.id === "color_scheme")) component.fields.push(scheme());
  }
  const root = new URL("../", import.meta.url);
  const bundlePath = new URL("twilight-bundle.json", root);
  let previous = { templates: [] };
  if (fs.existsSync(bundlePath)) previous = JSON.parse(fs.readFileSync(bundlePath, "utf8"));
  const saved = new Map((previous.templates || []).map((item) => [item.path, item]));
  const bundle = {
    name: meta.name,
    description: meta.description,
    author: { name: "Saji", email: "sajispprt@gmail.com", url: "https://saji-tech.com/" },
    author_email: "sajispprt@gmail.com",
    support_url: `https://github.com/Ashaheen892/${meta.slug}`,
    repository: `https://github.com/Ashaheen892/${meta.slug}`,
    features: ["landing-page-templates"],
    components,
    templates: templates.map((template) => {
      const path = `templates.${template.name}`;
      const old = saved.get(path) || {};
      return {
        id: kid(`template|${meta.slug}|${template.name}`),
        path,
        category_id: old.category_id || "",
        primary_color: template.primary_color,
        thumbnail: old.thumbnail || "",
        is_default: template.is_default,
        ...(old.public_preview_url ? { public_preview_url: old.public_preview_url } : {}),
      };
    }),
  };
  const json = `${JSON.stringify(bundle, null, 4)}\n`;
  fs.writeFileSync(bundlePath, json);
  for (const dir of ["templates", "public", "dist"]) fs.mkdirSync(new URL(`${dir}/`, root), { recursive: true });
  fs.writeFileSync(new URL("public/twilight-bundle.json", root), json);
  fs.writeFileSync(new URL("dist/twilight-bundle.json", root), json);
  const byName = new Map(components.map((component) => [component.name, component]));
  for (const template of templates) {
    const missing = template.order.filter((name) => !byName.has(name));
    if (missing.length) throw new Error(`${template.name}: unknown ${missing.join(", ")}`);
    const list = template.order.map((name) => structuredClone(byName.get(name)));
    fs.writeFileSync(new URL(`templates/${template.name}.json`, root), `${JSON.stringify({ id: kid(`template|${meta.slug}|${template.name}`), components: list }, null, 2)}\n`);
  }
  console.log("pages:", templates.map((template) => `${template.name}(${template.order.length})`).join(", "));
  console.log("sections:", components.map((component) => component.name).join(", "));
}
