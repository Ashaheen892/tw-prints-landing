import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.pr-pw { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px; }
.pr-pw-sheet { position: relative; display: grid; gap: 10px; padding: 34px 26px 26px; background: linear-gradient(#111,#111) 0 14px / 22px 1px, linear-gradient(#111,#111) 14px 0 / 1px 22px, linear-gradient(#111,#111) 100% 14px / 22px 1px, linear-gradient(#111,#111) calc(100% - 14px) 0 / 1px 22px, linear-gradient(#111,#111) 0 calc(100% - 14px) / 22px 1px, linear-gradient(#111,#111) 14px 100% / 1px 22px, linear-gradient(#111,#111) 100% calc(100% - 14px) / 22px 1px, linear-gradient(#111,#111) calc(100% - 14px) 100% / 1px 22px, #fff; background-repeat: no-repeat; color: #111; }
.pr-pw-sheet::before { content: "PROOF"; position: absolute; top: 8px; inset-inline-end: 30px; padding: 2px 8px; border: 2px solid #e6007e; color: #e6007e; font: 800 .7rem/1.2 ui-monospace, monospace; letter-spacing: .2em; transform: rotate(-6deg); }
.pr-pw-sheet p { font-size: 1.04rem; }
.pr-pw-sheet cite { font-style: normal; font-weight: 800; }
.pr-pw-sheet small { color: #666; }`;

export default class ProofWall extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-proof-wall", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items").map((row) => ({ text: localizedString(row.text), name: localizedString(row.name), job: localizedString(row.job) })).filter((row) => row.text);
    return html`<section id="reviews" class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="pr-pw">${items.map((row, i) => html`<blockquote class="pr-pw-sheet pr-rev" style=${`--i:${i % 3}`}><p>${row.text}</p><cite>${row.name}</cite>${row.job ? html`<small>${row.job}</small>` : nothing}</blockquote>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
