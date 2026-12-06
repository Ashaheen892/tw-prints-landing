import { html, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, flag } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, emptyCopy } from "../../utils/ui.js";
import { countUp } from "../../utils/count.js";
import { mount } from "../../utils/section.js";

const css = `.pr-pc { display: flex; flex-wrap: wrap; justify-content: center; gap: 0; }
.pr-pc-dot { display: grid; place-items: center; align-content: center; gap: 4px; width: 200px; aspect-ratio: 1; margin: -8px; border-radius: 50%; background: var(--c); color: #111; text-align: center; }
.pr-pc-dot b { font-family: var(--display); font-size: 2.4rem; line-height: 1.2; }
.pr-pc-dot span { max-width: 14ch; font-size: .86rem; font-weight: 700; }`;

export default class PressCounter extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  private stopCount = () => {};
  protected updated() {
    const cfg = getConfig(this.config);
    if (cfg.count_up !== undefined && cfg.count_up !== "" && !flag(cfg.count_up)) return;
    this.stopCount();
    this.stopCount = countUp(this, ".pr-pc-dot b");
  }

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-press-counter", css);
  }

  disconnectedCallback() {
    this.stop();
    this.stopCount();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const tones = ["#7fd3f2", "#f37fbf", "#ffe57f", "#c4c4c4"];
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ value: localizedString(row.value), label: localizedString(row.label) }))
      .filter((row) => row.value);
    return html`<section id="stats" class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="pr-pc">${items.map((row, at) => html`<div class="pr-pc-dot pr-rev" style=${`--i:${at};--c:${tones[at % tones.length]}`}><b .textContent=${row.value}></b><span>${row.label}</span></div>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
