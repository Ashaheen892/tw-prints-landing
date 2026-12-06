import { html, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.pr-fq { max-width: 880px; margin-inline: auto; display: grid; gap: 0; border-top: 2px solid var(--ink); counter-reset: pg; }
.pr-fq details { border-bottom: 2px solid var(--ink); counter-increment: pg; }
.pr-fq summary { list-style: none; display: grid; grid-template-columns: 56px 1fr; gap: 14px; align-items: center; padding: 16px 0; cursor: pointer; font-weight: 800; }
.pr-fq summary::-webkit-details-marker { display: none; }
.pr-fq summary::before { content: counter(pg, decimal-leading-zero); display: grid; place-items: center; height: 40px; background: var(--soft); font: 800 1rem/1 ui-monospace, monospace; }
.pr-fq details[open] summary::before { background: #e6007e; color: #fff; }
.pr-fq p { padding: 0 0 18px; padding-inline-start: 70px; color: var(--ink-soft); }`;

export default class PressFaq extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-press-faq", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ q: localizedString(row.q), a: localizedString(row.a) }))
      .filter((row) => row.q);
    return html`<section id="faq" class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="pr-fq">${items.map((row, at) => html`<details class="pr-rev" style=${`--i:${at % 4}`} ?open=${at === 0}>
          <summary>${row.q}</summary>
          <p>${row.a}</p>
        </details>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
