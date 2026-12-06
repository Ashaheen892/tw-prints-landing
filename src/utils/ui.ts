import { html, nothing, type TemplateResult } from "lit";
import { getCollectionItems, getLocale, linkHref, localizedString, t, unwrapValue } from "./config.js";

export function arDigits(n: number): string {
  return String(Math.max(0, n)).padStart(2, "0").replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
}

/** Digits in the page language: Arabic-Indic in Arabic, Latin in English. */
export function localDigits(value: string | number): string {
  const text = String(value);
  return getLocale() === "en" ? text : text.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
}

export function emptyCopy(): TemplateResult {
  return html`<p class="pr-empty">${t({ ar: "أضف عناصر هذا القسم من الإعدادات", en: "Add this section's items in the settings" })}</p>`;
}

export function textOf(value: unknown): string {
  if (typeof value === "string") return value;
  return localizedString(value);
}

export function linesOf(value: unknown): string[] {
  return localizedString(value).split("\n").map((line) => line.trim()).filter(Boolean);
}

export function numOf(value: unknown, fallback = 0): number {
  const raw = unwrapValue(value);
  const n = typeof raw === "number" ? raw : Number(String(raw ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && String(raw ?? "") !== "" ? n : fallback;
}

export function pickOf(value: unknown, fallback = ""): string {
  return String(unwrapValue(value) || fallback);
}

export function rows<T extends Record<string, any>>(cfg: Record<string, any>, key: string): T[] {
  return getCollectionItems<T>(cfg[key], key);
}

export function heading(cfg: Record<string, any>, extra = ""): TemplateResult | typeof nothing {
  const kicker = localizedString(cfg.kicker);
  const title = localizedString(cfg.title);
  const text = localizedString(cfg.text);
  if (!kicker && !title && !text) return nothing;
  return html`<header class="pr-head ${extra}">
    ${kicker ? html`<p class="pr-kicker">${kicker}</p>` : nothing}
    ${title ? html`<h2 class="pr-h2">${title}</h2>` : nothing}
    ${text ? html`<p class="pr-lead">${text}</p>` : nothing}
  </header>`;
}

export function img(src: unknown, alt: string, extra = ""): TemplateResult | typeof nothing {
  const url = String(src || "").trim();
  if (!url) return html`<span class="pr-ph ${extra}" aria-hidden="true"></span>`;
  return html`<img class=${extra} src=${url} alt=${alt} loading="lazy" decoding="async" />`;
}

export function hrefOf(value: unknown): string {
  return linkHref(value);
}

/** Saudi riyal. A store that already prices in SAR keeps Salla's own formatting. */
export function priceText(amount: number): string {
  const sar = `${localDigits(Math.round(amount).toLocaleString("en-US"))} ${t({ ar: "ر.س", en: "SAR" })}`;
  const api = (window as any).Salla;
  if (api?.money) {
    try {
      const formatted = String(api.money(amount)).trim();
      if (/(?:ر\.?\s?س|\bSAR\b|\bSR\b)/.test(formatted) && !/(?:ج\.?\s?م|EGP|USD|\$|AED|د\.?\s?إ)/.test(formatted)) return formatted;
    } catch { /* preview currency is not SAR */ }
  }
  return sar;
}
