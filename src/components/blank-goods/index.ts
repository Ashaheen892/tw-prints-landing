import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, img, numOf, priceText, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.pr-bg { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 18px; }
.pr-bg-item { position: relative; display: grid; gap: 6px; padding: 14px 14px 18px; background: var(--card); border: 2px solid var(--ink); }
.pr-bg-item figure { aspect-ratio: 1; overflow: hidden; background: var(--soft); }
.pr-bg-item img { width: 100%; height: 100%; object-fit: cover; }
.pr-bg-item b { font-family: var(--display); font-size: 1.25rem; line-height: 1.5; }
.pr-bg-item small { color: var(--muted); }
.pr-bg-item strong { position: absolute; top: 0; inset-inline-end: 0; padding: 6px 12px; background: #ffd400; color: #111; font-size: .9rem; }`;

export default class BlankGoods extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-blank-goods", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items").map((row) => ({ name: localizedString(row.name), note: localizedString(row.note), price: numOf(row.price), image: row.image })).filter((row) => row.name);
    return html`<section id="products" class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="pr-bg">${items.map((row, i) => html`<article class="pr-bg-item pr-rev" style=${`--i:${i % 4}`}><figure>${img(row.image, row.name)}</figure><b>${row.name}</b>${row.note ? html`<small>${row.note}</small>` : nothing}${row.price ? html`<strong>${t({ ar: "من ", en: "From " })}${priceText(row.price)}</strong>` : nothing}</article>`)}</div>
        <div style="text-align:center;margin-top:24px">${renderCta(cfg.button, String(cfg.url || ""))}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
