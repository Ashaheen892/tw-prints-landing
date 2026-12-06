/** Editor hints ("add items in the settings") show in the Salla editor and local preview, never on the live page. */
function markEditing(): void {
  const root = document.documentElement;
  const read = () => {
    let on = true;
    try {
      const salla = (window as any).Salla;
      on = window.self !== window.top || salla?.config?.get?.("page.is_landing_page") !== true;
    } catch {
      on = true;
    }
    root.dataset.lpEditing = on ? "1" : "0";
  };
  if (root.dataset.lpEditing) return;
  read();
  try { (window as any).Salla?.onReady?.(read); } catch { /* Salla is not on the page */ }
}

export function injectStyles(id: string, css: string): void {
  markEditing();
  let style = document.getElementById(id) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement("style");
    style.id = id;
    document.head.appendChild(style);
  }
  if (style.textContent !== css) style.textContent = css;
}

const KIT_FONT = "https://fonts.googleapis.com/css2?family=Alkalami&family=Almarai:wght@400;700;800&display=swap";

/** When on, sections use the collection typeface. When off, they inherit the Salla store font. */
export function setKitFont(on: boolean): void {
  document.documentElement.classList.toggle("pr-kit-font", on);
  const current = document.getElementById("pr-fonts");
  if (!on) {
    current?.remove();
    return;
  }
  if (current) return;
  const link = document.createElement("link");
  link.id = "pr-fonts";
  link.rel = "stylesheet";
  link.href = KIT_FONT;
  document.head.appendChild(link);
}

export function injectFonts(): void {
  if (!document.documentElement.classList.contains("pr-kit-font")) return;
  setKitFont(true);
}

export function sectionStyle(cfg: Record<string, any>): string {
  return cfg.bg_color ? `--pr-section-bg:${cfg.bg_color}` : "";
}

export function watchReveal(host: HTMLElement): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) {
    host.querySelectorAll(".pr-rev").forEach((el) => el.classList.add("in"));
    return () => {};
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  const scan = () => host.querySelectorAll(".pr-rev:not(.in)").forEach((el) => io.observe(el));
  const mo = new MutationObserver(scan);
  mo.observe(host, { childList: true, subtree: true });
  scan();
  return () => {
    io.disconnect();
    mo.disconnect();
  };
}

const LIGHT = `--ink:#111111; --ink-soft:#383838; --muted:#7a7a7a; --line:#dedbd3; --page:#faf8f3; --card:#ffffff; --soft:#efece4; --soft-2:#dfdbd0; --accent:#e6007e; --accent-2:#00a3e0;`;
const DARK = `--ink:#f2f2f2; --ink-soft:#d0d0d0; --muted:#999999; --line:rgba(242,242,242,.14); --page:#111111; --card:#1b1b1b; --soft:#242424; --soft-2:#2f2f2f; --accent:#ff3aa3; --accent-2:#33bdf0;`;

export const baseCss = `
html[data-lp-editing="0"] .pr-empty, html[data-lp-editing="0"] .pr-hint { display: none !important; }
.pr-host { display: block; width: 100%; min-width: 0; container-type: inline-size; }
body:has(.pr-host) { background: #faf8f3; }
html.pr-mode-light { ${LIGHT} }
html.pr-mode-dark { ${DARK} }
html.pr-mode-dark body:has(.pr-host) { background: #111111; }
.component-card:has(> .pr-host:not(:empty)) { min-height: 0; }
.pr-root {
  ${LIGHT}
  --max:1200px; --pad:clamp(18px,4vw,44px);
  --display:inherit; --sans:inherit;
  display: block; box-sizing: border-box; color: var(--ink); background: var(--pr-section-bg, var(--page)); font-family: var(--font-main, inherit); line-height: 1.75;
  -webkit-font-smoothing: antialiased;
}
html.pr-kit-font .pr-root { --display:'Alkalami', serif; --sans:'Almarai', system-ui, sans-serif; font-family: var(--sans); }
.pr-root.pr-light { ${LIGHT} }
.pr-root.pr-dark, html.pr-mode-dark .pr-root.pr-auto { ${DARK} }
@media (prefers-color-scheme: dark) {
  html:not(.pr-mode-light) body:has(.pr-host) { background: #111111; }
  html:not(.pr-mode-light) .pr-root.pr-auto { ${DARK} }
}
.pr-root *, .pr-root *::before, .pr-root *::after { box-sizing: border-box; }
.pr-root img { max-width: 100%; display: block; }
.pr-root :where(a) { color: inherit; text-decoration: none; }
.pr-root :where(h1, h2, h3, h4, p, ul, ol, figure, blockquote) { margin: 0; }
.pr-root :where(ul, ol) { padding: 0; list-style: none; }
.pr-root :where(button, a, input, select, textarea) { font: inherit; }
.pr-wrap { max-width: var(--max); margin-inline: auto; padding-inline: var(--pad); }
.pr-sec { padding-block: clamp(56px, 8vw, 112px); }
.pr-head { max-width: 680px; margin: 0 auto clamp(28px, 4vw, 52px); text-align: center; }
.pr-head.is-start { margin-inline: 0; text-align: start; }
.pr-lead { color: var(--muted); margin-top: 10px; }
.pr-btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 3rem; padding: 12px 28px; font-weight: 600; cursor: pointer; text-decoration: none; transition: background .3s, color .3s, border-color .3s, transform .3s; border: 1px solid var(--color-primary, var(--accent)); background: var(--color-primary, var(--accent)); color: var(--color-primary-reverse, #fff); }
.pr-root a.pr-btn, .pr-root button.pr-btn { color: var(--color-primary-reverse, #fff); }
.pr-root a.pr-btn.ghost, .pr-root button.pr-btn.ghost { background: transparent; color: var(--ink); border-color: var(--line); }
.pr-root a.pr-btn.ghost:hover, .pr-root button.pr-btn.ghost:hover { border-color: var(--ink); }
.pr-root a.pr-btn.light, .pr-root button.pr-btn.light { background: #fff; border-color: #fff; color: #1a1a1a; }
.pr-btn:focus-visible, .pr-root a:focus-visible, .pr-root button:focus-visible, .pr-root input:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.pr-rev { opacity: 0; transform: translateY(22px); transition: opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1); transition-delay: calc(var(--i, 0) * 90ms); }
.pr-rev.in { opacity: 1; transform: none; }
.pr-empty { padding: 1.2rem; border: 1px dashed var(--line); color: var(--muted); text-align: center; }
.pr-ph { display: block; width: 100%; height: 100%; min-height: 120px; background: linear-gradient(135deg, var(--soft), var(--soft-2)); }
.pr-hint { font-size: .72rem; color: var(--muted); }
.pr-kicker { display: inline-flex; align-items: center; gap: 10px; margin: 0 0 8px; font: 800 .82rem/1.3 ui-monospace, monospace, var(--sans); letter-spacing: .08em; color: var(--accent); }
.pr-kicker::before { content: ""; width: 44px; height: 8px; background: linear-gradient(90deg, #00a3e0 0 25%, #e6007e 25% 50%, #ffd400 50% 75%, #111 75%); }
.pr-h2 { font-family: var(--display); font-weight: 400; font-size: clamp(2.1rem, 5vw, 3.3rem); line-height: 1.45; }
.pr-btn { border-radius: 0; padding-inline: 26px; font-weight: 800; box-shadow: 4px 4px 0 #00a3e0; }
.pr-btn:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0 #e6007e; }
@media (prefers-reduced-motion: reduce) {
  .pr-rev { opacity: 1; transform: none; transition: none; }
  .pr-root *, .pr-root *::before, .pr-root *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
}
`;
