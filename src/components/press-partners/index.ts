import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, linkHref } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { rows, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.pr-pp { display: grid; gap: 24px; }
@container (min-width: 880px) { .pr-pp { grid-template-columns: 1fr 1.4fr; align-items: center; } }
.pr-pp-chips { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
.pr-pp-chip { display: grid; background: #fff; color: #111; box-shadow: 0 10px 20px -14px rgba(0,0,0,.5); }
.pr-pp-chip i { height: 90px; background: var(--c); }
.pr-pp-chip div { display: grid; gap: 2px; padding: 10px 12px; }
.pr-pp-chip img { max-height: 28px; width: auto; }
.pr-pp-chip small { font: 700 .7rem/1.3 ui-monospace, monospace; color: #666; }`;

export default class PressPartners extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-press-partners", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const tones = ["#00a3e0", "#e6007e", "#ffd400", "#111111", "#9ad14b", "#ff6a13"];
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ name: localizedString(row.name), role: localizedString(row.role), logo: String(row.logo || "").trim(), url: linkHref(row.url) }))
      .filter((row) => row.name || row.logo);
    const inner = (row: (typeof items)[number], i: number) => html`<i style=${`--c:${tones[i % tones.length]}`} aria-hidden="true"></i><div>${row.logo ? html`<img src=${row.logo} alt=${row.name} loading="lazy" />` : html`<b>${row.name}</b>`}${row.role ? html`<small>${row.role}</small>` : nothing}</div>`;
    return html`<section id="partners" class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap pr-pp">
        <div class="pr-rev">
          ${localizedString(cfg.kicker) ? html`<p class="pr-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
          ${localizedString(cfg.title) ? html`<h2 class="pr-h2">${localizedString(cfg.title)}</h2>` : nothing}
          ${localizedString(cfg.text) ? html`<p class="pr-lead">${localizedString(cfg.text)}</p>` : nothing}
        </div>
        ${items.length ? html`<div class="pr-pp-chips pr-rev" style="--i:1">${items.map((row, i) => row.url
          ? html`<a class="pr-pp-chip" href=${row.url}>${inner(row, i)}</a>`
          : html`<div class="pr-pp-chip">${inner(row, i)}</div>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
