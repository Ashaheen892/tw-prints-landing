import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, linkHref } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.pr-ib { display: flex; flex-wrap: wrap; justify-content: center; padding: 2px 0 0 2px; }
.pr-ib-cell { position: relative; display: grid; justify-items: center; gap: 6px; width: 160px; margin: -2px 0 0 -2px; padding: 26px 12px; border: 2px solid var(--ink); color: var(--ink); text-align: center; }
.pr-ib-cell::before { content: ""; position: absolute; top: 8px; inset-inline-start: 8px; width: 14px; height: 14px; border-radius: 50%; border: 1px solid var(--ink); background: linear-gradient(var(--ink), var(--ink)) center / 1px 100% no-repeat, linear-gradient(var(--ink), var(--ink)) center / 100% 1px no-repeat; }
.pr-ib-cell figure { width: 64px; height: 64px; overflow: hidden; background: var(--soft); }
.pr-ib-cell img { width: 100%; height: 100%; object-fit: cover; }
.pr-ib-cell figure span { display: grid; place-items: center; height: 100%; font-family: var(--display); font-size: 1.8rem; }
.pr-ib-cell small { color: var(--muted); font-size: .76rem; }`;

export default class InkBrands extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-ink-brands", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ name: localizedString(row.name), note: localizedString(row.note), logo: String(row.logo || "").trim(), url: linkHref(row.url) }))
      .filter((row) => row.name || row.logo);
    const inner = (row: (typeof items)[number]) => html`<figure>${row.logo ? html`<img src=${row.logo} alt=${row.name} loading="lazy" />` : html`<span aria-hidden="true">${row.name.slice(0, 1)}</span>`}</figure>${row.name ? html`<b>${row.name}</b>` : nothing}${row.note ? html`<small>${row.note}</small>` : nothing}`;
    return html`<section id="brands" class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="pr-ib pr-rev">${items.map((row) => row.url
          ? html`<a class="pr-ib-cell" href=${row.url}>${inner(row)}</a>`
          : html`<div class="pr-ib-cell">${inner(row)}</div>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
