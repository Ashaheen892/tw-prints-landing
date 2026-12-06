import { localizedString, t } from "./config.js";

export type ContactAction = { kind: "tel" | "wa" | "mail"; kicker: string; value: string; href: string };

function digits(value: unknown): string {
  const raw = typeof value === "string" ? value : localizedString(value);
  return raw.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\D/g, "");
}

function telHref(value: unknown): string {
  const raw = (typeof value === "string" ? value : localizedString(value)).trim();
  const num = digits(raw);
  if (!num) return "";
  if (raw.startsWith("+")) return `tel:+${num}`;
  if (num.startsWith("00")) return `tel:+${num.slice(2)}`;
  return `tel:${num}`;
}

/** Call, WhatsApp and email buttons from the quick-contact settings. Empty numbers hide their button. */
export function contactActions(cfg: Record<string, any>): ContactAction[] {
  const phone = digits(cfg.phone);
  const wa = digits(cfg.whatsapp);
  const email = String(cfg.email || "").trim();
  const message = localizedString(cfg.whatsapp_message);
  const out: ContactAction[] = [];
  if (phone) out.push({ kind: "tel", kicker: localizedString(cfg.phone_label) || t({ ar: "اتصال", en: "Call" }), value: localizedString(cfg.phone_text) || phone, href: telHref(cfg.phone) });
  if (wa) out.push({ kind: "wa", kicker: localizedString(cfg.whatsapp_label) || t({ ar: "واتساب", en: "WhatsApp" }), value: localizedString(cfg.whatsapp_text) || t({ ar: "واتساب", en: "WhatsApp" }), href: `https://wa.me/${wa}${message ? `?text=${encodeURIComponent(message)}` : ""}` });
  if (email.includes("@")) out.push({ kind: "mail", kicker: localizedString(cfg.email_label) || t({ ar: "البريد", en: "Email" }), value: email, href: `mailto:${email}` });
  return out;
}
