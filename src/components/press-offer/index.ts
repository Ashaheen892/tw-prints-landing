import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, flag, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { img, numOf, localDigits } from "../../utils/ui.js";
import { partsOf, parseEnd } from "../../utils/clock.js";
import { mount } from "../../utils/section.js";

const css = `.pr-of-pop { position: fixed; inset: 0; z-index: 130; display: grid; place-items: center; padding: 20px; background: rgba(10,10,14,.6); animation: pr-ofin .35s ease; }
@keyframes pr-ofin { from { opacity: 0; } }
.pr-of-popin { position: relative; width: min(94vw, 760px); max-height: 92vh; overflow: auto; }
.pr-of-x { position: absolute; z-index: 6; top: 10px; inset-inline-end: 10px; width: 38px; height: 38px; border: 0; border-radius: 50%; background: #fff; color: #222; font-size: 1rem; cursor: pointer; box-shadow: 0 6px 14px -8px rgba(0,0,0,.5); }
.pr-of-code { display: flex; flex-wrap: wrap; align-items: stretch; gap: 0; width: fit-content; max-width: 100%; }
.pr-of-code code { padding: 10px 18px; font: 800 1.15rem/1.4 ui-monospace, monospace; letter-spacing: .14em; }
.pr-of-code button { padding: 10px 16px; border: 0; font: inherit; font-weight: 700; cursor: pointer; }
.pr-of-time b { font-variant-numeric: tabular-nums; }
.pr-of-note { display: block; opacity: .75; font-size: .76rem; }
.pr-of-pic img, .pr-of-pic .pr-ph { width: 100%; height: 100%; object-fit: cover; }

.pr-of-card { position: relative; display: grid; gap: 20px; align-items: center; max-width: 880px; margin-inline: auto; padding: clamp(34px, 5vw, 50px) clamp(24px, 4vw, 44px); background: #fff; color: #111; border: 3px dashed #111; outline: 10px solid #fff; }
@container (min-width: 760px) { .pr-of-card { grid-template-columns: auto 1fr 190px; } }
.pr-of-cmyk { position: absolute; top: 0; inset-inline: 0; height: 10px; background: linear-gradient(90deg, #00a3e0 0 25%, #e6007e 25% 50%, #ffd400 50% 75%, #111 75%); }
.pr-of-big { font-family: var(--display); font-size: clamp(3.6rem, 10vw, 5.6rem); line-height: 1.2; color: #e6007e; text-shadow: 3px 3px 0 #00a3e0; }
.pr-of-body { display: grid; gap: 10px; justify-items: start; }
.pr-of-kick { font: 700 .78rem/1.3 ui-monospace, monospace; color: #7a7a7a; }
.pr-of-title { font-family: var(--display); font-weight: 400; font-size: clamp(1.8rem, 4vw, 2.5rem); line-height: 1.45; }
.pr-of-code { border: 2px solid #111; }
.pr-of-code code { color: #111; background: #ffd400; }
.pr-of-code button { background: #111; color: #fff; }
.pr-of-pic { aspect-ratio: 1; overflow: hidden; box-shadow: 6px 6px 0 #00a3e0; }`;

export default class PressOffer extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private copied = false;
  @state() private pop = false;
  @state() private tick = 0;
  private timers: number[] = [];
  protected firstUpdated() {
    const cfg = getConfig(this.config);
    const key = "pr-offer-seen";
    if (parseEnd(cfg.ends)) this.timers.push(window.setInterval(() => { if (!this.isConnected) return this.clear(); this.tick++; }, 1000));
    let editing = document.documentElement.dataset.lpEditing === "1";
    try { if (window.self !== window.top) editing = true; } catch { editing = true; }
    let seen = false;
    try { seen = sessionStorage.getItem(key) === "1"; } catch { seen = false; }
    if (flag(cfg.popup) && !editing && !seen) {
      this.timers.push(window.setTimeout(() => {
        if (!this.isConnected) return;
        this.pop = true;
        try { sessionStorage.setItem(key, "1"); } catch { /* storage blocked */ }
      }, Math.max(1, numOf(cfg.delay, 8)) * 1000));
    }
  }
  private clear() {
    this.timers.forEach((id) => { window.clearInterval(id); window.clearTimeout(id); });
    this.timers = [];
  }
  private async copy(code: string) {
    try { await navigator.clipboard.writeText(code); } catch {
      const area = document.createElement("textarea");
      area.value = code; document.body.appendChild(area); area.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      area.remove();
    }
    this.copied = true;
    window.setTimeout(() => { this.copied = false; }, 1800);
  }

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-press-offer", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    void this.tick;
    const code = String(cfg.code || "").trim();
    const end = parseEnd(cfg.ends);
    const p = end ? partsOf(end) : null;
    const card = (inPop: boolean) => html`<div class=${`pr-of-card ${inPop ? "is-pop" : "pr-rev"}`}>
      <span class="pr-of-cmyk" aria-hidden="true"></span>
      ${localizedString(cfg.percent) ? html`<p class="pr-of-big">${localizedString(cfg.percent)}</p>` : nothing}
      <div class="pr-of-body">
        ${localizedString(cfg.kicker) ? html`<p class="pr-of-kick">${localizedString(cfg.kicker)}</p>` : nothing}
        ${localizedString(cfg.title) ? html`<h2 class="pr-of-title">${localizedString(cfg.title)}</h2>` : nothing}
        ${localizedString(cfg.text) ? html`<p class="pr-of-text">${localizedString(cfg.text)}</p>` : nothing}
        ${code ? html`<div class="pr-of-code"><code>${code}</code><button type="button" @click=${() => this.copy(code)}>${this.copied ? t({ ar: "تم النسخ ✓", en: "Copied ✓" }) : t({ ar: "انسخ الكود", en: "Copy code" })}</button></div>` : nothing}
        ${p && !p.over ? html`<p class="pr-of-time" role="timer">${t({ ar: "ينتهي خلال", en: "Ends in" })} <b>${localDigits(p.d)}</b>${t({ ar: "ي", en: "d" })} <b>${localDigits(String(p.h).padStart(2, "0"))}</b>:<b>${localDigits(String(p.m).padStart(2, "0"))}</b>:<b>${localDigits(String(p.s).padStart(2, "0"))}</b></p>` : nothing}
        ${renderCta(cfg.button, String(cfg.url || ""))}
        ${localizedString(cfg.note) ? html`<small class="pr-of-note">${localizedString(cfg.note)}</small>` : nothing}
      </div>
      ${cfg.image ? html`<figure class="pr-of-pic">${img(cfg.image, localizedString(cfg.title))}</figure>` : nothing}
    </div>`;
    return html`<section id="offer" class=${`pr-root pr-sec pr-of ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap">${card(false)}</div>
      ${this.pop ? html`<div class="pr-of-pop" role="dialog" aria-modal="true" aria-label=${localizedString(cfg.title)} @click=${(e: Event) => { if (e.target === e.currentTarget) this.pop = false; }}>
        <div class="pr-of-popin"><button type="button" class="pr-of-x" aria-label=${t({ ar: "إغلاق", en: "Close" })} @click=${() => { this.pop = false; }}>✕</button>${card(true)}</div>
      </div>` : nothing}
    </section>`;
  }
}
