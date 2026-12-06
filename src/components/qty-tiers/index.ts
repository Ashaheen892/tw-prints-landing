import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, numOf, localDigits, priceText, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.pr-qt { display: grid; gap: 22px; padding: clamp(22px, 4vw, 40px); background: var(--card); border: 2px solid var(--ink); }
@container (min-width: 860px) { .pr-qt { grid-template-columns: 1fr 1fr; align-items: center; } }
.pr-qt label { display: grid; gap: 10px; font-weight: 700; }
.pr-qt input { accent-color: #e6007e; }
.pr-qt-n { font-family: var(--display); font-size: 3rem; line-height: 1.3; }
.pr-qt-table { display: grid; gap: 4px; }
.pr-qt-table div { display: grid; grid-template-columns: 1fr auto; gap: 10px; padding: 10px 14px; background: var(--soft); }
.pr-qt-table div.is-on { background: #ffd400; color: #111; font-weight: 800; }
.pr-qt-sum { grid-column: 1 / -1; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px; padding-top: 16px; border-top: 2px dashed var(--line); }
.pr-qt-sum strong { font-size: 1.8rem; }`;

export default class QtyTiers extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private qty = 0;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-qty-tiers", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const tiers = rows<Record<string, any>>(cfg, "tiers").map((row) => ({ from: numOf(row.from, 1), price: numOf(row.price, 40) })).filter((row) => row.from > 0).sort((a, b) => a.from - b.from);
    const qty = this.qty || numOf(cfg.start, 20);
    const tier = [...tiers].reverse().find((row) => qty >= row.from) || tiers[0];
    const pcs = t({ ar: "قطعة", en: "pcs" });
    return html`<section id="quantity" class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap">
        ${heading(cfg)}
        ${tier ? html`<div class="pr-qt pr-rev" aria-live="polite">
          <label>${t({ ar: "الكمية", en: "Quantity" })}<span class="pr-qt-n">${localDigits(qty)} <small>${pcs}</small></span><input type="range" min="1" max=${String(numOf(cfg.max, 500))} .value=${String(qty)} @input=${(e: Event) => { this.qty = Number((e.target as HTMLInputElement).value); }} /></label>
          <div class="pr-qt-table">${tiers.map((row) => html`<div class=${row === tier ? "is-on" : ""}><span>${t({ ar: `من ${localDigits(row.from)} ${pcs}`, en: `${row.from}+ ${pcs}` })}</span><b>${priceText(row.price)}</b></div>`)}</div>
          <div class="pr-qt-sum"><span>${t({ ar: "الإجمالي التقريبي", en: "Approximate total" })} · <strong>${priceText(tier.price * qty)}</strong></span>${renderCta(cfg.button, String(cfg.url || ""))}</div>
        </div>
        ${localizedString(cfg.note) ? html`<p class="pr-hint" style="margin-top:12px">${localizedString(cfg.note)}</p>` : nothing}` : emptyCopy()}
      </div>
    </section>`;
  }
}
