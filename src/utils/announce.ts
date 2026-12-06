import { html, nothing } from "lit";
import { getCollectionItems, isRtl, linkHref, localizedString, unwrapValue } from "./config.js";

const COPIES = 12;
const ROTATE_MS = 4200;

/**
 * Each page draws its header strips in its own shape:
 * drop = teardrop + star (perfume), seal = octagon + ring (dates),
 * frame = landscape frame + rule (furniture), pill = capsule + soft dot (beauty).
 */
export type AnnLook = "drop" | "seal" | "frame" | "pill" | "lens" | "blob" | "paw" | "crumb" | "gem" | "page" | "pot" | "leaf" | "wheel" | "screen" | "petal" | "tent" | "comb" | "dial" | "cloud" | "pixel" | "tag" | "clip" | "bubble" | "mortar" | "cup" | "plug" | "gear" | "flame" | "stamp" | "note" | "moon" | "blade" | "hook" | "cleaver";

/** Thumbnail box per look, in CSS pixels. The suggested upload is four times this box, for sharp phones. */
export const ANN_THUMB: Record<AnnLook, { w: number; h: number }> = {
  drop: { w: 28, h: 28 },
  seal: { w: 28, h: 28 },
  frame: { w: 36, h: 27 },
  pill: { w: 40, h: 24 },
  lens: { w: 38, h: 24 },
  blob: { w: 30, h: 30 },
  paw: { w: 28, h: 28 },
  crumb: { w: 30, h: 30 },
  gem: { w: 24, h: 24 },
  page: { w: 24, h: 30 },
  pot: { w: 34, h: 26 },
  leaf: { w: 30, h: 30 },
  wheel: { w: 28, h: 28 },
  screen: { w: 40, h: 26 },
  petal: { w: 30, h: 30 },
  tent: { w: 34, h: 28 },
  comb: { w: 30, h: 26 },
  dial: { w: 28, h: 28 },
  cloud: { w: 38, h: 26 },
  pixel: { w: 28, h: 28 },
  tag: { w: 38, h: 24 },
  clip: { w: 26, h: 32 },
  bubble: { w: 28, h: 28 },
  mortar: { w: 34, h: 26 },
  cup: { w: 34, h: 26 },
  plug: { w: 22, h: 34 },
  gear: { w: 30, h: 30 },
  flame: { w: 22, h: 32 },
  stamp: { w: 30, h: 34 },
  note: { w: 30, h: 30 },
  moon: { w: 30, h: 30 },
  blade: { w: 40, h: 22 },
  hook: { w: 28, h: 32 },
  cleaver: { w: 38, h: 26 },
};

const lookCss = (p: string, look: AnnLook) => {
  const box = ANN_THUMB[look];
  const size = `.${p}-ann__media { width: ${box.w}px; height: ${box.h}px; }`;
  if (look === "drop") return `${size}
.${p}-ann__media { border-radius: 50% 0 50% 50%; box-shadow: 0 0 0 1px color-mix(in srgb, currentColor 40%, transparent); }
.${p}-ann__label { letter-spacing: .04em; }
.${p}-ann__item .${p}-ann__text::after { content: "✦"; width: auto; height: auto; border-radius: 0; background: none; font-size: .62rem; opacity: .75; }`;
  if (look === "seal") return `${size}
.${p}-ann__media { border-radius: 0; clip-path: polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%); }
.${p}-ann__item .${p}-ann__text::after { width: .5rem; height: .5rem; background: none; border: 1.5px solid currentColor; opacity: .7; }`;
  if (look === "frame") return `${size}
.${p}-ann__media { border-radius: 0; outline: 1px solid currentColor; outline-offset: 2px; }
.${p}-ann__label { text-transform: uppercase; letter-spacing: .08em; font-size: .78rem; }
.${p}-ann__item .${p}-ann__text::after { width: 1.4rem; height: 1px; border-radius: 0; opacity: .55; }`;
  if (look === "crumb") return `${size}
.${p}-ann__media { border-radius: 34%; outline: 2px dotted currentColor; outline-offset: 3px; }
.${p}-ann__item .${p}-ann__text::after { content: "•••"; width: auto; height: auto; border-radius: 0; background: none; font-size: .6rem; letter-spacing: .15em; opacity: .7; }`;
  if (look === "gem") return `${size}
.${p}-ann__media { border-radius: 4px; transform: rotate(45deg); box-shadow: 0 0 0 1.5px currentColor; margin-inline: 4px; }
.${p}-ann__item .${p}-ann__text::after { width: .45rem; height: .45rem; border-radius: 1px; transform: rotate(45deg); opacity: .7; }`;
  if (look === "page") return `${size}
.${p}-ann__media { border-radius: 2px 8px 2px 2px; clip-path: polygon(0 0, 72% 0, 100% 22%, 100% 100%, 0 100%); }
.${p}-ann__label { font-style: italic; }
.${p}-ann__item .${p}-ann__text::after { content: "§"; width: auto; height: auto; border-radius: 0; background: none; font-size: .8rem; opacity: .7; }`;
  if (look === "pot") return `${size}
.${p}-ann__media { border-radius: 4px 4px 14px 14px; border-top: 3px solid currentColor; }
.${p}-ann__item .${p}-ann__text::after { width: 1rem; height: .3rem; border-radius: 0 0 6px 6px; opacity: .6; }`;
  if (look === "leaf") return `${size}
.${p}-ann__media { border-radius: 0 50%; }
.${p}-ann__item .${p}-ann__text::after { width: .6rem; height: .6rem; border-radius: 0 50%; opacity: .7; }`;
  if (look === "wheel") return `${size}
.${p}-ann__media { border-radius: 50%; box-shadow: 0 0 0 3px currentColor, 0 0 0 5px color-mix(in srgb, currentColor 25%, transparent); }
.${p}-ann__label { text-transform: uppercase; letter-spacing: .06em; font-weight: 800; }
.${p}-ann__item .${p}-ann__text::after { width: 1.1rem; height: .3rem; border-radius: 0; transform: skewX(-25deg); opacity: .7; }`;
  if (look === "petal") return `${size}
.${p}-ann__media { border-radius: 50% 0; transform: rotate(45deg) scale(.86); }
.${p}-ann__media img { transform: rotate(-45deg) scale(1.3); }
.${p}-ann__item .${p}-ann__text::after { content: "❀"; width: auto; height: auto; border-radius: 0; background: none; font-size: .8rem; opacity: .75; }`;
  if (look === "tent") return `${size}
.${p}-ann__media { border-radius: 0; clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.${p}-ann__label { letter-spacing: .03em; font-weight: 700; }
.${p}-ann__item .${p}-ann__text::after { width: .7rem; height: .5rem; border-radius: 0; clip-path: polygon(50% 0, 100% 100%, 0 100%); opacity: .7; }`;
  if (look === "comb") return `${size}
.${p}-ann__media { border-radius: 0; clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); }
.${p}-ann__item .${p}-ann__text::after { width: .6rem; height: .52rem; border-radius: 0; clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); opacity: .7; }`;
  if (look === "dial") return `${size}
.${p}-ann__media { border-radius: 50%; border: 2px solid currentColor; box-sizing: border-box; }
.${p}-ann__label { font-variant-numeric: tabular-nums; letter-spacing: .05em; }
.${p}-ann__item .${p}-ann__text::after { width: .55rem; height: .55rem; background: none; border: 1.5px solid currentColor; box-shadow: inset 0 0 0 1.5px transparent; opacity: .7; }`;
  if (look === "cloud") return `${size}
.${p}-ann__media { border-radius: 60% 60% 40% 40% / 70% 70% 30% 30%; }
.${p}-ann__item .${p}-ann__text::after { width: .5rem; height: .5rem; box-shadow: .45rem .05rem 0 -.05rem currentColor; opacity: .55; margin-inline-end: .5rem; }`;
  if (look === "pixel") return `${size}
.${p}-ann__media { border-radius: 0; clip-path: polygon(0 20%, 20% 20%, 20% 0, 80% 0, 80% 20%, 100% 20%, 100% 80%, 80% 80%, 80% 100%, 20% 100%, 20% 80%, 0 80%); }
.${p}-ann__label { text-transform: uppercase; letter-spacing: .1em; font-weight: 800; }
.${p}-ann__item .${p}-ann__text::after { width: .5rem; height: .5rem; border-radius: 0; box-shadow: .6rem 0 0 currentColor; opacity: .8; margin-inline-end: .6rem; }`;
  if (look === "tag") return `${size}
.${p}-ann__media { border-radius: 3px; clip-path: polygon(22% 0, 100% 0, 100% 100%, 22% 100%, 0 50%); }
.${p}-ann__item .${p}-ann__text::after { width: .9rem; height: .5rem; border-radius: 1px; clip-path: polygon(30% 0, 100% 0, 100% 100%, 30% 100%, 0 50%); opacity: .7; }`;
  if (look === "clip") return `${size}
.${p}-ann__media { border-radius: 2px; box-shadow: 3px 3px 0 currentColor; transform: rotate(-4deg); }
.${p}-ann__label { font-weight: 600; }
.${p}-ann__item .${p}-ann__text::after { width: .3rem; height: .9rem; border-radius: 999px; background: none; border: 1.5px solid currentColor; opacity: .7; }`;
  if (look === "bubble") return `${size}
.${p}-ann__media { border-radius: 50%; box-shadow: inset -3px -3px 0 color-mix(in srgb, #fff 45%, transparent), 0 0 0 1.5px color-mix(in srgb, currentColor 45%, transparent); }
.${p}-ann__item .${p}-ann__text::after { width: .55rem; height: .55rem; background: none; border: 1.5px solid currentColor; box-shadow: .5rem -.35rem 0 -.12rem currentColor; opacity: .7; margin-inline-end: .5rem; }`;
  if (look === "mortar") return `${size}
.${p}-ann__media { border-radius: 2px 2px 50% 50% / 2px 2px 70% 70%; border-top: 3px double currentColor; }
.${p}-ann__item .${p}-ann__text::after { content: "✲"; width: auto; height: auto; border-radius: 0; background: none; font-size: .75rem; opacity: .75; }`;
  if (look === "cup") return `${size}
.${p}-ann__media { border-radius: 4px 4px 50% 50% / 4px 4px 60% 60%; box-shadow: 6px -2px 0 -3px currentColor; }
.${p}-ann__item .${p}-ann__text::after { content: "☕"; width: auto; height: auto; border-radius: 0; background: none; font-size: .78rem; opacity: .8; }`;
  if (look === "plug") return `${size}
.${p}-ann__media { border-radius: 8px; box-shadow: inset 0 0 0 2px currentColor; }
.${p}-ann__label { letter-spacing: .04em; font-weight: 700; }
.${p}-ann__item .${p}-ann__text::after { width: .9rem; height: .45rem; border-radius: 2px; background: currentColor; box-shadow: .25rem 0 0 -.1rem currentColor; opacity: .7; }`;
  if (look === "gear") return `${size}
.${p}-ann__media { border-radius: 50%; outline: 3px dashed currentColor; outline-offset: 1px; }
.${p}-ann__item .${p}-ann__text::after { content: "⚙"; width: auto; height: auto; border-radius: 0; background: none; font-size: .85rem; opacity: .8; }`;
  if (look === "flame") return `${size}
.${p}-ann__media { border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%; transform: rotate(0); }
.${p}-ann__item .${p}-ann__text::after { width: .45rem; height: .7rem; border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%; opacity: .75; }`;
  if (look === "stamp") return `${size}
.${p}-ann__media { border-radius: 2px; outline: 2px dotted currentColor; outline-offset: 2px; }
.${p}-ann__item .${p}-ann__text::after { width: .6rem; height: .7rem; border-radius: 1px; background: none; outline: 1.5px dotted currentColor; opacity: .75; }`;
  if (look === "note") return `${size}
.${p}-ann__media { border-radius: 50%; box-shadow: 0 0 0 2px currentColor; }
.${p}-ann__item .${p}-ann__text::after { content: "♪"; width: auto; height: auto; border-radius: 0; background: none; font-size: .9rem; opacity: .8; }`;
  if (look === "moon") return `${size}
.${p}-ann__media { border-radius: 50%; -webkit-mask: radial-gradient(circle at 72% 30%, transparent 34%, #000 35%); mask: radial-gradient(circle at 72% 30%, transparent 34%, #000 35%); }
.${p}-ann__item .${p}-ann__text::after { width: .6rem; height: .6rem; background: none; box-shadow: inset .18rem -.1rem 0 currentColor; opacity: .8; }`;
  if (look === "blade") return `${size}
.${p}-ann__media { border-radius: 3px 12px 12px 3px; clip-path: polygon(0 0, 88% 0, 100% 50%, 88% 100%, 0 100%); }
.${p}-ann__label { font-weight: 700; letter-spacing: .06em; }
.${p}-ann__item .${p}-ann__text::after { width: .9rem; height: .3rem; border-radius: 0 99px 99px 0; opacity: .75; }`;
  if (look === "hook") return `${size}
.${p}-ann__media { border-radius: 50% 50% 50% 50% / 30% 30% 70% 70%; }
.${p}-ann__item .${p}-ann__text::after { width: .45rem; height: .7rem; background: none; border: 1.5px solid currentColor; border-top: 0; border-radius: 0 0 99px 99px; opacity: .8; }`;
  if (look === "cleaver") return `${size}
.${p}-ann__media { border-radius: 2px 2px 10px 2px; clip-path: polygon(0 0, 100% 0, 100% 100%, 22% 100%, 0 70%); }
.${p}-ann__item .${p}-ann__text::after { width: .8rem; height: .5rem; border-radius: 1px; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 60%); opacity: .75; }`;
  if (look === "screen") return `${size}
.${p}-ann__media { border-radius: 6px; box-shadow: 0 0 0 2px currentColor; }
.${p}-ann__item .${p}-ann__text::after { content: "▸"; width: auto; height: auto; border-radius: 0; background: none; font-size: .7rem; opacity: .8; }`;
  if (look === "lens") return `${size}
.${p}-ann__media { border-radius: 50%; box-shadow: 0 0 0 2px currentColor, 0 0 0 4px color-mix(in srgb, currentColor 20%, transparent); }
.${p}-ann__item .${p}-ann__text::after { width: .9rem; height: .45rem; border-radius: 50%; background: none; border: 1.5px solid currentColor; opacity: .7; }`;
  if (look === "blob") return `${size}
.${p}-ann__media { border-radius: 38% 62% 55% 45% / 45% 40% 60% 55%; transform: rotate(-6deg); }
.${p}-ann__label { font-weight: 700; }
.${p}-ann__item .${p}-ann__text::after { content: "★"; width: auto; height: auto; border-radius: 0; background: none; font-size: .7rem; opacity: .85; }`;
  if (look === "paw") return `${size}
.${p}-ann__media { border-radius: 50%; outline: 2px dashed color-mix(in srgb, currentColor 55%, transparent); outline-offset: 2px; }
.${p}-ann__item .${p}-ann__text::after { width: .42rem; height: .42rem; box-shadow: .55rem -.3rem 0 currentColor, -.55rem -.3rem 0 currentColor; opacity: .6; margin-inline: .7rem; }`;
  return `${size}
.${p}-ann__media { border-radius: 999px; box-shadow: 0 0 0 2px color-mix(in srgb, currentColor 25%, transparent); }
.${p}-ann__item .${p}-ann__text::after { width: .5rem; height: .5rem; opacity: .55; }`;
};

/** Full-width announcement strips. Empty merchant colors fall through to the store primary. */
export function announceCss(prefix: string, look: AnnLook = "pill"): string {
  const p = prefix;
  return `
.${p}-ann.${p}-ann {
  --ann-fill: var(--ann-bg-light, var(--ann-bg, var(--color-primary)));
  --ann-text: var(--ann-ink-light, var(--ann-ink, var(--color-primary-reverse, #fff)));
  overflow: hidden;
  padding-block: 5px;
  border: 0;
  font-family: var(--font-main, inherit);
  background: var(--ann-fill);
  color: var(--ann-text);
}
html.${p}-mode-dark .${p}-ann.${p}-auto, .${p}-ann.${p}-dark {
  --ann-fill: var(--ann-bg-dark, var(--ann-bg-light, var(--ann-bg, var(--color-primary))));
  --ann-text: var(--ann-ink-dark, var(--ann-ink-light, var(--ann-ink, var(--color-primary-reverse, #fff))));
}
.${p}-ann__still {
  display: flex;
  justify-content: center;
  padding: 5px 1.5rem;
  text-align: center;
  font-size: 15px;
  font-weight: 500;
  line-height: 26px;
}
.${p}-ann__list {
  display: flex;
  align-items: center;
  margin: 0;
  padding: 5px 0;
  list-style: none;
  white-space: nowrap;
}
.${p}-ann__item {
  flex: none;
  display: flex;
  align-items: center;
  font-size: 15px;
  font-weight: 500;
  line-height: 26px;
  animation: ${p}-ann-ltr var(--ann-speed, 18s) linear infinite;
}
.${p}-ann.is-rtl .${p}-ann__item { animation-name: ${p}-ann-rtl; }
.${p}-ann.is-back .${p}-ann__item { animation-name: ${p}-ann-ltr-back; }
.${p}-ann.is-rtl.is-back .${p}-ann__item { animation-name: ${p}-ann-rtl-back; }
.${p}-ann__list:hover .${p}-ann__item { animation-play-state: paused; }
.${p}-ann__text {
  display: inline-flex;
  align-items: center;
  gap: .6rem;
  padding-inline: 1.5rem;
}
.${p}-ann__item .${p}-ann__text::after {
  content: "";
  width: .35rem;
  height: .35rem;
  margin-inline-start: .9rem;
  border-radius: 50%;
  background: currentColor;
  opacity: .55;
  flex: none;
}
.${p}-ann__still .${p}-ann__text { padding-inline: 0; }
.${p}-ann__link { display: inline-flex; align-items: center; gap: .6rem; color: inherit; text-decoration: none; }
.${p}-ann__link:hover .${p}-ann__label { text-decoration: underline; text-underline-offset: 3px; }
.${p}-ann__link:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.${p}-ann__media {
  flex: none;
  display: inline-grid;
  place-items: center;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 16%, transparent);
}
.${p}-ann__media img { display: block; width: 100%; height: 100%; object-fit: cover; }
.${p}-ann__media i { font-size: 15px; line-height: 1; }
.${p}-ann__media.is-hint {
  width: auto;
  padding-inline: .45rem;
  border: 1px dashed currentColor;
  background: color-mix(in srgb, currentColor 10%, transparent);
  clip-path: none;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  direction: ltr;
}
.${p}-anns { display: grid; }
.${p}-anns.is-stack > .${p}-ann + .${p}-ann { box-shadow: inset 0 1px 0 color-mix(in srgb, currentColor 18%, transparent); }
.${p}-anns.is-stack > .${p}-ann:nth-child(even):not(.is-own) { background-color: color-mix(in srgb, var(--ann-fill) 84%, #000); }
.${p}-anns.is-rotate > .${p}-ann { grid-area: 1 / 1; opacity: 0; visibility: hidden; transition: opacity .45s ease, visibility 0s linear .45s; }
.${p}-anns.is-rotate > .${p}-ann.is-on { opacity: 1; visibility: visible; transition: opacity .45s ease; }
@keyframes ${p}-ann-ltr { to { transform: translateX(-100%); } }
@keyframes ${p}-ann-rtl { to { transform: translateX(100%); } }
@keyframes ${p}-ann-ltr-back { from { transform: translateX(-100%); } to { transform: translateX(0); } }
@keyframes ${p}-ann-rtl-back { from { transform: translateX(100%); } to { transform: translateX(0); } }
@media (prefers-reduced-motion: reduce) {
  .${p}-ann .${p}-ann__item { animation: none !important; }
  .${p}-ann__item[aria-hidden="true"] { display: none; }
  .${p}-ann__list { justify-content: center; }
  .${p}-ann__item .${p}-ann__text::after { display: none; }
  .${p}-anns.is-rotate > .${p}-ann { transition: none; }
}
${lookCss(p, look)}
`;
}

/** The merchant's own strip colors, used by the footer strip and as the header default. */
export function announceTone(cfg: Record<string, any>): string {
  const paint = (key: string, variable: string) => {
    const value = String(cfg[key] || "").trim();
    return value ? `${variable}:${value}` : "";
  };
  return [
    paint("announce_bg", "--ann-bg-light"),
    paint("announce_ink", "--ann-ink-light"),
    paint("announce_bg_dark", "--ann-bg-dark"),
    paint("announce_ink_dark", "--ann-ink-dark"),
  ].filter(Boolean).join(";");
}

/**
 * `go` is where the words travel on screen. The copies are laid out in the page direction,
 * so travelling against it starts one copy early and slides back to zero, leaving no gap.
 */
function marquee(prefix: string, extraClass: string, style: string, body: unknown, own = false, go: "left" | "right" | "" = "") {
  const rtl = isRtl();
  const back = go === (rtl ? "left" : "right");
  return html`<div class="${prefix}-ann${rtl ? " is-rtl" : ""}${back ? " is-back" : ""}${own ? " is-own" : ""} ${extraClass}" style=${style}>
    <ul class="${prefix}-ann__list">
      ${Array.from({ length: COPIES }, (_, index) => html`<li class="${prefix}-ann__item" aria-hidden=${index ? "true" : "false"}><span class="${prefix}-ann__text">${body}</span></li>`)}
    </ul>
  </div>`;
}

/** Single text strip (footer). */
export function announceBar(cfg: Record<string, any>, prefix: string, extraClass = "", tone = "") {
  const text = localizedString(cfg.announce).trim();
  if (!text) return nothing;
  const moving = String(unwrapValue(cfg.announce_mode) || "move") !== "still";
  if (!moving) {
    return html`<div class="${prefix}-ann ${prefix}-ann__still ${extraClass}" style=${tone}><span class="${prefix}-ann__text">${text}</span></div>`;
  }
  return marquee(prefix, extraClass, tone, text);
}

type Strip = {
  text: string;
  media: "none" | "icon" | "image";
  icon: string;
  image: string;
  link: string;
  still: boolean;
  go: "left" | "right" | "";
  bg: string;
  ink: string;
};

/** Header strips from the `bars` list; a header saved before the list existed keeps its one `announce` line. */
export function readStrips(cfg: Record<string, any>): Strip[] {
  if (!Array.isArray(cfg.bars)) {
    const text = localizedString(cfg.announce).trim();
    if (!text) return [];
    return [{ text, media: "none", icon: "", image: "", link: "", still: String(unwrapValue(cfg.announce_mode) || "move") === "still", go: "", bg: "", ink: "" }];
  }
  return getCollectionItems<Record<string, any>>(cfg.bars, "bars")
    .map((row) => {
      const kind = String(unwrapValue(row.media) || "none");
      const motion = String(unwrapValue(row.motion) || "right");
      return {
        text: localizedString(row.text).trim(),
        media: (kind === "icon" || kind === "image" ? kind : "none") as Strip["media"],
        icon: String(unwrapValue(row.icon) || "").trim(),
        image: String(unwrapValue(row.image) || "").trim(),
        link: linkHref(row.link),
        still: motion === "still",
        go: (motion === "left" || motion === "right" ? motion : "") as Strip["go"],
        bg: String(row.bg || "").trim(),
        ink: String(row.ink || "").trim(),
      };
    })
    .filter((row) => row.text);
}

function stripBody(prefix: string, look: AnnLook, row: Strip) {
  const box = ANN_THUMB[look];
  let media: unknown = nothing;
  if (row.media === "icon" && row.icon) {
    media = html`<span class="${prefix}-ann__media is-icon" aria-hidden="true"><i class=${row.icon}></i></span>`;
  } else if (row.media === "image" && row.image) {
    media = html`<span class="${prefix}-ann__media"><img src=${row.image} alt="" width=${box.w * 2} height=${box.h * 2} loading="lazy" decoding="async" /></span>`;
  } else if (row.media === "image") {
    media = html`<span class="${prefix}-ann__media is-hint ${prefix}-hint" aria-hidden="true">${box.w * 4}×${box.h * 4}</span>`;
  }
  const inner = html`${media}<span class="${prefix}-ann__label">${row.text}</span>`;
  return row.link ? html`<a class="${prefix}-ann__link" href=${row.link}>${inner}</a>` : inner;
}

/** Header strips: stacked one under the other, or one strip that changes every few seconds. */
export function announceStrips(cfg: Record<string, any>, prefix: string, look: AnnLook, extraClass = "", tone = "") {
  const rows = readStrips(cfg);
  if (!rows.length) return nothing;
  const rotate = rows.length > 1 && String(unwrapValue(cfg.bars_layout) || "stack") === "rotate";
  const strips = rows.map((row, index) => {
    const own = Boolean(row.bg || row.ink);
    const style = [row.bg ? `--ann-fill:${row.bg}` : "", row.ink ? `--ann-text:${row.ink}` : ""].filter(Boolean).join(";");
    const body = stripBody(prefix, look, row);
    if (row.still || rotate) {
      const on = rotate && index === 0 ? " is-on" : "";
      return html`<div class="${prefix}-ann ${prefix}-ann__still${own ? " is-own" : ""}${on} ${extraClass}" style=${style} aria-hidden=${rotate && index ? "true" : "false"}><span class="${prefix}-ann__text">${body}</span></div>`;
    }
    return marquee(prefix, extraClass, style, body, own, row.go);
  });
  return html`<div class="${prefix}-anns ${rotate ? "is-rotate" : "is-stack"}" style=${tone} data-ann-rotate=${rotate ? String(rows.length) : "0"} role="region" aria-label=${isRtl() ? "إعلانات المتجر" : "Store announcements"}>${strips}</div>`;
}

const timers = new WeakMap<Element, { id: number; count: number }>();

/** Starts or restarts the rotation of every rotating strip group inside `root`. */
export function rotateStrips(root: HTMLElement, prefix: string) {
  root.querySelectorAll<HTMLElement>(`.${prefix}-anns`).forEach((group) => {
    const count = Number(group.dataset.annRotate || 0);
    const running = timers.get(group);
    if (running && running.count === count) return;
    if (running) window.clearInterval(running.id);
    timers.delete(group);
    if (count < 2) return;
    let index = 0;
    if (!group.dataset.annHold) {
      group.dataset.annHold = "0";
      const hold = (on: boolean) => () => { group.dataset.annHold = on ? "1" : "0"; };
      group.addEventListener("mouseenter", hold(true));
      group.addEventListener("mouseleave", hold(false));
      group.addEventListener("focusin", hold(true));
      group.addEventListener("focusout", hold(false));
    }
    const id = window.setInterval(() => {
      if (group.dataset.annHold === "1" || document.hidden) return;
      const items = [...group.children] as HTMLElement[];
      if (!items.length) return;
      index = (index + 1) % items.length;
      items.forEach((item, at) => {
        item.classList.toggle("is-on", at === index);
        item.setAttribute("aria-hidden", at === index ? "false" : "true");
      });
    }, ROTATE_MS);
    timers.set(group, { id, count });
  });
}

export function stopStrips(root: HTMLElement, prefix: string) {
  root.querySelectorAll<HTMLElement>(`.${prefix}-anns`).forEach((group) => {
    const running = timers.get(group);
    if (running) window.clearInterval(running.id);
    timers.delete(group);
  });
}
