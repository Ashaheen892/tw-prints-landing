import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, numOf, priceText } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.pr-td { display: grid; gap: 30px; align-items: center; }
@container (min-width: 860px) { .pr-td { grid-template-columns: 1fr 1fr; } }
.pr-td-stage { display: grid; place-items: center; padding: 30px; background: var(--soft); }
.pr-td-tee { position: relative; width: 260px; height: 290px; background: var(--c); clip-path: polygon(30% 0, 40% 4%, 60% 4%, 70% 0, 100% 16%, 90% 36%, 80% 31%, 80% 100%, 20% 100%, 20% 31%, 10% 36%, 0 16%); filter: drop-shadow(0 10px 10px rgba(0,0,0,.2)); }
.pr-td-print { position: absolute; display: grid; place-items: center; padding: 6px; border: 1.5px dashed rgba(0,0,0,.35); color: var(--ink2); font-family: var(--display); text-align: center; line-height: 1.4; overflow-wrap: anywhere; }
.pr-td-print.is-front { top: 34%; left: 28%; width: 44%; height: 38%; font-size: 1.3rem; }
.pr-td-print.is-pocket { top: 26%; inset-inline-end: 26%; width: 22%; height: 16%; font-size: .74rem; }
.pr-td-print.is-full { top: 22%; left: 22%; width: 56%; height: 68%; font-size: 1.8rem; }
.pr-td-form { display: grid; gap: 14px; }
.pr-td-form input[type=text] { padding: 14px 16px; border: 2px solid var(--ink); background: var(--card); color: var(--ink); font: inherit; }
.pr-td-row { display: flex; flex-wrap: wrap; gap: 8px; }
.pr-td-row .pr-td-dot { width: 38px; height: 38px; padding: 0; border: 2px solid var(--ink); border-radius: 50%; background: var(--c); cursor: pointer; }
.pr-td-row .pr-td-dot.is-on { box-shadow: 0 0 0 3px var(--page), 0 0 0 5px #e6007e; }
.pr-td-row .pr-td-spot { padding: 8px 14px; border: 2px solid var(--ink); background: none; color: var(--ink); font: inherit; font-weight: 700; cursor: pointer; }
.pr-td-row .pr-td-spot.is-on { background: var(--ink); color: var(--page); }
.pr-td-form strong { font-size: 1.6rem; }`;

export default class TeeDesigner extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private words = "";
  @state() private shade = 0;
  @state() private spot = 0;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-tee-designer", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const shades = rows<Record<string, any>>(cfg, "shades").map((row) => ({ name: localizedString(row.name), color: String(row.color || "#ffffff"), ink: String(row.ink || "#111111") })).filter((row) => row.name);
    const spots = rows<Record<string, any>>(cfg, "spots").map((row) => ({ name: localizedString(row.name), kind: String(row.kind || "front"), price: numOf(row.price) })).filter((row) => row.name);
    const shade = shades[Math.min(this.shade, Math.max(0, shades.length - 1))];
    const spot = spots[Math.min(this.spot, Math.max(0, spots.length - 1))];
    const base = numOf(cfg.base_price, 45);
    return html`<section id="design" class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap">
        ${heading(cfg)}
        <div class="pr-td">
          <div class="pr-td-stage pr-rev" aria-live="polite"><div class="pr-td-tee" style=${`--c:${shade ? shade.color : "#fff"};--ink2:${shade ? shade.ink : "#111"}`}>${spot ? html`<span class=${`pr-td-print is-${spot.kind}`}>${this.words || localizedString(cfg.placeholder)}</span>` : nothing}</div></div>
          <div class="pr-td-form pr-rev" style="--i:1">
            <input type="text" maxlength="30" aria-label=${t({ ar: "نص الطباعة", en: "Print text" })} .value=${this.words} placeholder=${localizedString(cfg.placeholder)} @input=${(e: Event) => { this.words = (e.target as HTMLInputElement).value; }} />
            ${shades.length ? html`<div class="pr-td-row" role="radiogroup">${shades.map((row, i) => html`<button type="button" role="radio" aria-label=${row.name} aria-checked=${row === shade ? "true" : "false"} class=${`pr-td-dot ${row === shade ? "is-on" : ""}`} style=${`--c:${row.color}`} @click=${() => { this.shade = i; }}></button>`)}</div>` : nothing}
            ${spots.length ? html`<div class="pr-td-row" role="radiogroup">${spots.map((row, i) => html`<button type="button" role="radio" aria-checked=${row === spot ? "true" : "false"} class=${`pr-td-spot ${row === spot ? "is-on" : ""}`} @click=${() => { this.spot = i; }}>${row.name}</button>`)}</div>` : nothing}
            <strong>${priceText(base + (spot ? spot.price : 0))}</strong>
            ${renderCta(cfg.button, String(cfg.url || ""))}
          </div>
        </div>
      </div>
    </section>`;
  }
}
