import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { flag, getCollectionItems, getConfig, linkHref, localizedString, t, unwrapValue, watchLocale } from "../../utils/config.js";
import { announceBar, announceCss, announceTone } from "../../utils/announce.js";
import { clearDocks, syncDocks, type DockNodes } from "../../utils/dock.js";
import { currentTone, schemeOf } from "../../utils/landing.js";
import { baseCss, injectFonts, injectStyles, sectionStyle } from "../../utils/styles.js";
import { localDigits } from "../../utils/ui.js";

const css = `.pr-foot { position: relative; background: var(--pr-section-bg, #1a1a1a); color: #eee; padding-block: 56px 24px; font-size: .92rem; }
.pr-foot a { color: inherit; }
.pr-sheet { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 18px; padding: 18px; background: #262626; border-block: 14px solid #0d0d0d; background-image: radial-gradient(circle, #555 3px, transparent 3.5px), radial-gradient(circle, #555 3px, transparent 3.5px); background-size: 22px 14px; background-position: 0 -14px, 0 100%; background-repeat: repeat-x; }
.pr-frame { position: relative; display: grid; gap: 6px; align-content: start; padding: 26px 22px; background: linear-gradient(#111,#111) 0 14px / 22px 1px, linear-gradient(#111,#111) 14px 0 / 1px 22px, linear-gradient(#111,#111) 100% 14px / 22px 1px, linear-gradient(#111,#111) calc(100% - 14px) 0 / 1px 22px, linear-gradient(#111,#111) 0 calc(100% - 14px) / 22px 1px, linear-gradient(#111,#111) 14px 100% / 1px 22px, linear-gradient(#111,#111) 100% calc(100% - 14px) / 22px 1px, linear-gradient(#111,#111) calc(100% - 14px) 100% / 1px 22px, #f4f2ec; background-repeat: no-repeat; color: #111; }
.pr-frame em { position: absolute; top: 4px; inset-inline-end: 28px; font: 700 .7rem/1 ui-monospace, monospace; font-style: normal; color: #e6007e; }
.pr-flogo { font-family: var(--display); font-size: 2rem; line-height: 1.4; }
.pr-flogo img { height: 44px; width: auto; }
.pr-frame-brand small { font: 700 .72rem/1.3 ui-monospace, monospace; color: #666; }
.pr-frame h5 { margin: 0 0 4px; font-weight: 800; font-size: .95rem; }
.pr-frame > a:hover { color: #e6007e; }
.pr-social { display: flex; flex-wrap: wrap; gap: 6px; }
.pr-social a { display: grid; place-items: center; width: 38px; height: 38px; border: 2px solid #111; }
.pr-social a:hover { background: #ffd400; }
.pr-social svg { width: 16px; height: 16px; display: block; }
.pr-pay { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.pr-pay img { width: 32px; height: 32px; background: #fff; padding: 3px; border: 1px solid #ddd; }
.pr-pay span { padding: 3px 8px; border: 1px solid #111; font-size: .72rem; }
.pr-foot-copy { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 24px; margin-top: 24px; font-size: .78rem; opacity: .85; }
.pr-foot-bar { width: 120px; height: 10px; background: linear-gradient(90deg, #00a3e0 0 25%, #e6007e 25% 50%, #ffd400 50% 75%, #111 75%); }
.pr-totop, .pr-top { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 40px; padding: 6px 16px; border: 2px solid #ffd400; background: none; color: #ffd400; font-weight: 800; cursor: pointer; font-family: var(--sans); }
.pr-top { display: none; }
.pr-dock { position: fixed; z-index: 80; display: inline-flex; align-items: center; justify-content: center; gap: .4rem; min-width: 3.4rem; min-height: 3.4rem; padding: .35rem 1rem; border: 2px solid #111; border-radius: 0; background: #ffd400; color: #111; font-family: var(--font-main, inherit); font-size: .82rem; font-weight: 800; cursor: pointer; text-decoration: none; box-shadow: 5px 5px 0 #e6007e; }
.pr-dock--top { background: #fff; box-shadow: 5px 5px 0 #00a3e0; }
.pr-dock[hidden] { display: none; }
.pr-dock svg { width: 1.3rem; height: 1.3rem; display: block; }
.pr-dock--wa { width: 3.4rem; padding: 0; }`;

function socialIcon(name: string) {
  if (name === "instagram") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"></rect><circle cx="12" cy="12" r="3.2"></circle><circle cx="17.2" cy="6.8" r=".8" fill="currentColor" stroke="none"></circle></svg>`;
  if (name === "snapchat") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 4c2.4 0 4 1.8 4 4.2 0 1.2-.2 2 .4 2.6.3.3.8.4 1.1.6.4.3.3 1-.2 1.2-.8.3-1.3.2-1.7.6-.3.3-.4.8-.2 1.4.2.5-.2.9-.8.9-.7 0-1.1.4-1.6.7-.4.2-.7.2-1 .2s-.6 0-1-.2c-.5-.3-.9-.7-1.6-.7-.6 0-1-.4-.8-.9.2-.6.1-1.1-.2-1.4-.4-.4-.9-.3-1.7-.6-.5-.2-.6-.9-.2-1.2.3-.2.8-.3 1.1-.6.6-.6.4-1.4.4-2.6C8 5.8 9.6 4 12 4Z"></path></svg>`;
  if (name === "tiktok") return html`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 6c.6 2.2 2 3.6 4 4v2.2c-1.4 0-2.7-.4-4-1.2v5.2a5.2 5.2 0 1 1-5.2-5.2c.3 0 .6 0 .8.1v2.3a2.9 2.9 0 1 0 2 2.8V6H14Z"></path></svg>`;
  if (name === "whatsapp") return html`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 4.2A7.8 7.8 0 0 0 5.3 16l-.7 3.2 3.3-.7A7.8 7.8 0 1 0 12 4.2Zm3.7 10.3c-.2.5-1 .9-1.4 1-.4.1-.8.1-1.3-.1-.3-.1-.7-.2-1.2-.5-2.1-1.1-3.4-3.2-3.5-3.4-.1-.2-.9-1.2-.9-2.3s.6-1.6.8-1.8c.2-.2.4-.3.6-.3h.4c.2 0 .3 0 .5.4.2.5.6 1.6.7 1.7.1.2 0 .3-.1.5l-.3.4c-.1.1-.2.2 0 .4.2.3.7 1 1.5 1.6.6.5 1.1.6 1.3.5l.4-.3c.2-.1.3-.1.5 0 .2.2 1 .8 1.1 1 .1.1.1.3 0 .5Z"></path></svg>`;
  if (name === "youtube") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="7" width="17" height="11" rx="2.5"></rect><path d="m11 10 4 2.2-4 2.2V10Z" fill="currentColor" stroke="none"></path></svg>`;
  if (name === "x") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>`;
  return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="7"></circle></svg>`;
}

export default class SheetFooter extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private storeName = "";
  @state() private dark = false;
  @state() private raised = false;
  @state() private atFooter = false;
  private stop = () => {};
  private docks: DockNodes = { wa: null, top: null };
  private seen?: IntersectionObserver;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.classList.add("pr-host");
    injectFonts();
    injectStyles("pr-base", baseCss);
    injectStyles("pr-announce", announceCss("pr", "stamp"));
    injectStyles("pr-sheet-footer", css);
    const stopLocale = watchLocale(this);
    const onTone = () => { this.dark = currentTone() === "dark"; };
    window.addEventListener("pr-tone", onTone);
    this.dark = currentTone() === "dark";
    this.stop = () => {
      stopLocale();
      window.removeEventListener("pr-tone", onTone);
    };
    document.addEventListener("scroll", this.onScroll, { capture: true, passive: true });
    const api = (window as any).Salla;
    const read = () => {
      this.storeName = api?.config?.get("store.name") || "";
    };
    read();
    api?.onReady?.().then(read);
    this.onScroll();
  }

  disconnectedCallback() {
    this.stop();
    document.removeEventListener("scroll", this.onScroll, { capture: true });
    this.seen?.disconnect();
    clearDocks(this.docks);
    super.disconnectedCallback();
  }

  protected updated() {
    this.docks = syncDocks(getConfig(this.config), "pr", this.docks, this.toTop, { hideTop: this.atFooter, topText: true });
    const button = this.querySelector(".pr-totop");
    this.seen?.disconnect();
    if (!button) {
      this.atFooter = false;
      return;
    }
    this.seen = new IntersectionObserver(([entry]) => {
      this.atFooter = entry.isIntersecting;
    }, { threshold: 0.5 });
    this.seen.observe(button);
  }

  private shown(value: unknown): boolean {
    if (value == null || value === "") return true;
    return flag(value);
  }

  private onScroll = (event?: Event) => {
    const target = event?.target;
    const nested = target instanceof Element ? target.scrollTop : 0;
    const top = Math.max(window.scrollY || 0, document.documentElement.scrollTop || 0, nested);
    const next = top > 360;
    if (next !== this.raised) this.raised = next;
  };

  private toTop = (event: Event) => {
    event.preventDefault();
    const docs = [document];
    try {
      if (window.parent && window.parent !== window) docs.push(window.parent.document);
    } catch { /* the parent page is a different site */ }
    const nodes = new Set<Element>();
    docs.forEach((doc) => {
      nodes.add(doc.documentElement);
      if (doc.body) nodes.add(doc.body);
      if (doc.scrollingElement) nodes.add(doc.scrollingElement);
      doc.querySelectorAll("*").forEach((el) => {
        if (el.scrollTop > 0) nodes.add(el);
      });
    });
    let node: Element | null = this;
    while (node) {
      nodes.add(node);
      node = node.parentElement;
    }
    nodes.forEach((el) => {
      try { el.scrollTo({ top: 0, behavior: "smooth" }); } catch { el.scrollTop = 0; }
    });
  };

  render() {
    const cfg = getConfig(this.config);
    const brand = localizedString(cfg.brand) || this.storeName || t({ ar: "المتجر", en: "Store" });
    const showTop = this.shown(cfg.show_top);
    const topLabel = localizedString(cfg.top_label) || t({ ar: "العودة للأعلى", en: "Back to top" });
    const mark = localizedString(cfg.mark);
    const columns = [1, 2].map((index) => ({
      title: localizedString(cfg[`col${index}_title`]),
      links: getCollectionItems<Record<string, any>>(cfg[`col${index}`], `col${index}`)
        .map((item) => ({ label: localizedString(item.label), url: linkHref(item.url) || "#" }))
        .filter((item) => item.label),
    })).filter((column) => column.title || column.links.length);
    const socialTitle = localizedString(cfg.col3_title);
    const socials = getCollectionItems<Record<string, any>>(cfg.social, "social")
      .map((item) => ({
        network: String(unwrapValue(item.network) || "instagram"),
        url: linkHref(item.url) || "#",
        label: ({
          instagram: t({ ar: "إنستغرام", en: "Instagram" }),
          snapchat: t({ ar: "سناب شات", en: "Snapchat" }),
          tiktok: t({ ar: "تيك توك", en: "TikTok" }),
          whatsapp: t({ ar: "واتساب", en: "WhatsApp" }),
          x: t({ ar: "إكس", en: "X" }),
          youtube: t({ ar: "يوتيوب", en: "YouTube" }),
        } as Record<string, string>)[String(unwrapValue(item.network) || "instagram")] || t({ ar: "تواصل", en: "Social" }),
      }))
      .filter((item) => item.url);
    const pays = getCollectionItems<Record<string, any>>(cfg.payments, "payments")
      .map((item) => ({ image: String(item.image || ""), label: localizedString(item.label) }))
      .filter((item) => item.image || item.label);
    const logo = (this.dark && cfg.logo_dark) || cfg.logo;

    return html`${announceBar(cfg, "pr", `pr-root ${schemeOf(cfg)}`, announceTone(cfg))}
    <footer class=${`pr-root pr-foot ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap">
        <div class="pr-sheet">
          <div class="pr-frame pr-frame-brand">
            <a href="#" class="pr-flogo">${logo ? html`<img src=${logo} alt=${brand} />` : html`${brand}`}</a>
            ${mark ? html`<small>${mark}</small>` : nothing}
            ${localizedString(cfg.about) ? html`<p>${localizedString(cfg.about)}</p>` : nothing}
          </div>
          ${columns.map((column, i) => html`<div class="pr-frame">
            <em>${localDigits(String(i + 2).padStart(2, "0"))}</em>
            ${column.title ? html`<h5>${column.title}</h5>` : nothing}
            ${column.links.map((link) => html`<a href=${link.url}>${link.label}</a>`)}
          </div>`)}
          <div class="pr-frame">
            ${socialTitle ? html`<h5>${socialTitle}</h5>` : nothing}
            <div class="pr-social">${socials.map((item) => html`<a href=${item.url} aria-label=${item.label} target="_blank" rel="noopener noreferrer">${socialIcon(item.network)}</a>`)}</div>
            ${pays.length ? html`<div class="pr-pay">${pays.map((pay) => pay.image ? html`<img src=${pay.image} alt=${pay.label} width="32" height="32" title=${pay.label} />` : html`<span>${pay.label}</span>`)}</div>` : nothing}
          </div>
        </div>
        <div class="pr-foot-copy"><span class="pr-foot-bar" aria-hidden="true"></span><span>${localizedString(cfg.copyright)}</span><span>${localizedString(cfg.legal)}</span>${showTop ? html`<button type="button" class="pr-totop" @click=${this.toTop}>${topLabel} <span aria-hidden="true">↑</span></button>` : nothing}</div>
      </div>
    </footer>`;
  }
}
