import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { flag, getCollectionItems, getConfig, linkHref, localizedString, t, unwrapValue, watchLocale } from "../../utils/config.js";
import { announceCss, announceStrips, announceTone, rotateStrips, stopStrips } from "../../utils/announce.js";
import { applyTone, currentTone, savedTone, schemeOf } from "../../utils/landing.js";
import { baseCss, injectFonts, injectStyles, sectionStyle, setKitFont, watchReveal } from "../../utils/styles.js";

const css = `.pr-bar { position: relative; z-index: 2; padding-bottom: 22px; background: var(--pr-section-bg, var(--card)); clip-path: polygon(0 0, 100% 0, 100% 82%, 97% 100%, 93% 86%, 89% 98%, 84% 84%, 79% 100%, 74% 88%, 69% 97%, 64% 83%, 58% 100%, 53% 87%, 48% 96%, 43% 84%, 37% 100%, 32% 86%, 27% 97%, 22% 83%, 16% 100%, 11% 88%, 6% 97%, 0 85%); }
.pr-bar::before { content: ""; display: block; height: 6px; background: linear-gradient(90deg, #00a3e0 0 25%, #e6007e 25% 50%, #ffd400 50% 75%, #111 75%); }
.pr-nav { display: flex; align-items: center; gap: 18px; min-height: 76px; }
.pr-logo { padding: 4px 14px; border: 3px double var(--ink); transform: rotate(-2deg); }
.pr-logo b { font-family: var(--display); font-size: 1.8rem; line-height: 1.4; }
.pr-logo img { height: 40px; width: auto; max-width: 36vw; object-fit: contain; }
.pr-mark { font: 700 .74rem/1.3 ui-monospace, monospace; color: var(--muted); letter-spacing: .08em; }
.pr-nav ul { display: flex; gap: 10px; margin-inline-start: auto; }
.pr-nav ul li { transform: rotate(var(--r)); }
.pr-nav ul a { display: block; padding: 6px 12px; border: 2px solid currentColor; font-weight: 800; font-size: .9rem; color: var(--ink); }
.pr-nav ul li:nth-child(4n+1) a:hover { color: #00a3e0; }
.pr-nav ul li:nth-child(4n+2) a:hover { color: #e6007e; }
.pr-nav ul li:nth-child(4n+3) a:hover { background: #ffd400; color: #111; }
.pr-nav ul li:nth-child(4n) a:hover { background: var(--ink); color: var(--page); }
.pr-tools { display: flex; gap: 6px; }
.pr-menu, .pr-tone { display: inline-grid; place-items: center; width: 42px; height: 42px; padding: 0; border: 2px solid var(--ink); border-radius: 0; background: none; color: var(--ink); cursor: pointer; }
.pr-tone svg { width: 18px; height: 18px; }
.pr-menu { display: none; }
@container (max-width: 860px) {
  .pr-bar { clip-path: none; padding-bottom: 0; border-bottom: 2px solid var(--ink); }
  .pr-mark { display: none; }
  .pr-tools { margin-inline-start: auto; }
  .pr-nav ul { display: none; position: absolute; inset-inline: var(--pad); top: 100%; z-index: 5; flex-direction: column; padding: 14px; background: var(--card); border: 2px solid var(--ink); }
  .pr-nav ul li { transform: none; }
  .pr-nav.is-open ul { display: flex; }
  .pr-menu { display: inline-grid; }
}`;

export default class PressBar extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private open = false;
  @state() private dark = false;
  private stop = () => {};
  private pinned: HTMLElement | null = null;
  private opened: HTMLElement[] = [];
  private modeKey = "";

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.classList.add("pr-host");
    injectFonts();
    injectStyles("pr-base", baseCss);
    injectStyles("pr-announce", announceCss("pr", "stamp"));
    injectStyles("pr-press-bar", css);
    const stopLocale = watchLocale(this);
    const stopReveal = watchReveal(this);
    const onTone = () => { this.dark = currentTone() === "dark"; };
    window.addEventListener("pr-tone", onTone);
    this.stop = () => {
      stopLocale();
      stopReveal();
      window.removeEventListener("pr-tone", onTone);
      this.release();
    };
  }

  protected willUpdate() {
    const cfg = getConfig(this.config);
    setKitFont(this.kitFont(cfg));
    const key = `${unwrapValue(cfg.default_mode) || "light"}|${this.showMode(cfg)}`;
    if (key === this.modeKey) return;
    this.modeKey = key;
    applyTone(this.openingMode(cfg));
    this.dark = currentTone() === "dark";
  }

  disconnectedCallback() {
    stopStrips(this, "pr");
    this.stop();
    super.disconnectedCallback();
  }

  protected updated() {
    rotateStrips(this, "pr");
    this.pin();
  }

  private showMode(cfg: Record<string, any>): boolean {
    if (cfg.show_mode_toggle == null || cfg.show_mode_toggle === "") return true;
    return flag(cfg.show_mode_toggle);
  }

  /** Missing or off inherits the Salla store font. On uses the kit typeface. */
  private kitFont(cfg: Record<string, any>): boolean {
    if (cfg.use_kit_font == null || cfg.use_kit_font === "") return false;
    return flag(cfg.use_kit_font);
  }

  private openingMode(cfg: Record<string, any>): "light" | "dark" {
    const base = String(unwrapValue(cfg.default_mode) || "light");
    if (this.showMode(cfg)) {
      const saved = savedTone();
      if (saved) return saved;
    }
    if (base === "system") return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    return base === "dark" ? "dark" : "light";
  }

  /** Keep the page where it was. Focusing the sticky header otherwise jumps to the top. */
  private place(run: () => void) {
    const view = this.ownerDocument.defaultView;
    if (!view) {
      run();
      return;
    }
    const nodes = new Set<Element>([this.ownerDocument.documentElement, this.ownerDocument.body]);
    if (this.ownerDocument.scrollingElement) nodes.add(this.ownerDocument.scrollingElement);
    let node: HTMLElement | null = this;
    while (node) {
      nodes.add(node);
      node = node.parentElement;
    }
    const marks = [...nodes].map((el) => [el, el.scrollTop] as const);
    const x = view.scrollX;
    const y = view.scrollY;
    const put = () => {
      for (const [el, top] of marks) if (el.scrollTop !== top) el.scrollTop = top;
      if (Math.abs(view.scrollY - y) > 1 || Math.abs(view.scrollX - x) > 1) view.scrollTo(x, y);
    };
    run();
    put();
    view.requestAnimationFrame(() => {
      put();
      view.requestAnimationFrame(put);
    });
  }

  private outerBox(): HTMLElement {
    let node: HTMLElement = this;
    while (node.parentElement && node.parentElement !== document.body && node.parentElement !== document.documentElement) {
      const parent = node.parentElement;
      const sections = [...parent.children].filter((el) => el.tagName !== "SCRIPT" && el.tagName !== "STYLE");
      if (sections.length > 1) return node;
      node = parent;
    }
    return node;
  }

  private pin() {
    const cfg = getConfig(this.config);
    const sticky = flag(cfg.sticky);
    const outer = this.outerBox();
    if (this.pinned && this.pinned !== outer) this.release();
    this.pinned = outer;
    outer.style.position = sticky ? "sticky" : "";
    outer.style.top = sticky ? "0" : "";
    outer.style.zIndex = sticky ? "40" : "";
    this.opened.forEach((el) => { el.style.overflow = ""; });
    this.opened = [];
    if (!sticky) return;
    let node = outer.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      const flow = getComputedStyle(node);
      if (flow.overflowY === "auto" || flow.overflowY === "scroll") break;
      if (flow.overflowY === "hidden" || flow.overflowX === "hidden") {
        node.style.overflow = "clip";
        this.opened.push(node);
      }
      node = node.parentElement;
    }
  }

  private release() {
    if (this.pinned) {
      this.pinned.style.position = this.pinned.style.top = this.pinned.style.zIndex = "";
      this.pinned = null;
    }
    this.opened.forEach((el) => { el.style.overflow = ""; });
    this.opened = [];
  }

  render() {
    const cfg = getConfig(this.config);
    const brand = localizedString(cfg.brand) || ((window as any).Salla?.config?.get?.("store.name") as string) || "";
    const mark = localizedString(cfg.mark);
    const links = getCollectionItems<Record<string, any>>(cfg.links, "links")
      .map((item) => ({ label: localizedString(item.label), url: linkHref(item.url) || "#" }))
      .filter((item) => item.label);
    const logo = (this.dark && cfg.logo_dark) || cfg.logo;

    return html`${announceStrips(cfg, "pr", "stamp", `pr-root ${schemeOf(cfg)}`, announceTone(cfg))}
    <header class=${`pr-root pr-bar ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <nav class="pr-nav pr-wrap ${this.open ? "is-open" : ""}">
        <a href=${linkHref(cfg.home_url) || "#"} class="pr-logo" aria-label=${brand}>
          ${logo ? html`<img src=${logo} alt=${brand} />` : html`<b>${brand}</b>`}
        </a>
        ${mark ? html`<span class="pr-mark">${mark}</span>` : nothing}
        ${links.length ? html`<ul>${links.map((item, i) => html`<li style=${`--r:${["-3deg", "2deg", "-2deg", "3deg", "-1deg"][i % 5]}`}><a href=${item.url} @click=${() => { this.open = false; }}>${item.label}</a></li>`)}</ul>` : nothing}
        <span class="pr-tools">${this.showMode(cfg) ? html`<button type="button" class="pr-tone" aria-pressed=${this.dark ? "true" : "false"} aria-label=${this.dark ? t({ ar: "التبديل إلى الوضع الفاتح", en: "Switch to light mode" }) : t({ ar: "التبديل إلى الوضع الداكن", en: "Switch to dark mode" })} @mousedown=${(event: Event) => event.preventDefault()} @click=${() => this.place(() => { applyTone(this.dark ? "light" : "dark"); this.dark = currentTone() === "dark"; })}>
          ${this.dark
            ? html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor" /><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6" /></g></svg>`
            : html`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.5 2.4a9 9 0 1 0 7.1 13.6A8 8 0 0 1 14.5 2.4z" /></svg>`}
        </button>` : nothing}
        <button type="button" class="pr-menu" aria-expanded=${this.open ? "true" : "false"} aria-label=${t({ ar: "القائمة", en: "Menu" })} @click=${() => { this.open = !this.open; }}>☰</button></span>
      </nav>
    </header>`;
  }
}
