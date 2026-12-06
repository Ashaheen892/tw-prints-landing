import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy } from "../../utils/ui.js";
import { contactActions } from "../../utils/contact.js";
import { mount } from "../../utils/section.js";

const css = `.pr-pd { display: grid; gap: 22px; padding: clamp(26px, 5vw, 50px); background: #ffd400; color: #111; box-shadow: 12px 12px 0 #111; }
@container (min-width: 820px) { .pr-pd { grid-template-columns: 1.1fr 1fr; align-items: center; } }
.pr-pd .pr-h2, .pr-pd .pr-kicker { color: inherit; }
.pr-pd-hours { margin-top: 8px; font-weight: 800; }
.pr-pd-acts { display: grid; gap: 8px; }
.pr-pd-acts a { display: grid; gap: 2px; padding: 14px 18px; background: #111; color: #fff; }
.pr-pd-acts a:hover { background: #e6007e; }
.pr-pd-acts small { color: #ffd400; font-weight: 700; font-size: .76rem; }
.pr-pd-acts b { overflow-wrap: anywhere; }`;

export default class PrintDesk extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-print-desk", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const actions = contactActions(cfg);
    return html`<section id="contact" class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)} aria-label=${localizedString(cfg.title) || t({ ar: "تواصل", en: "Contact" })}>
      <div class="pr-wrap">
        <div class="pr-pd pr-rev">
          <div>
            ${localizedString(cfg.kicker) ? html`<p class="pr-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
            ${localizedString(cfg.title) ? html`<h2 class="pr-h2">${localizedString(cfg.title)}</h2>` : nothing}
            ${localizedString(cfg.text) ? html`<p>${localizedString(cfg.text)}</p>` : nothing}
            ${localizedString(cfg.hours) ? html`<p class="pr-pd-hours">${localizedString(cfg.hours)}</p>` : nothing}
          </div>
          ${actions.length ? html`<div class="pr-pd-acts">${actions.map((item) => html`<a href=${item.href} target=${item.kind === "wa" ? "_blank" : "_self"} rel="noopener"><small>${item.kicker}</small><b>${item.value}</b></a>`)}</div>` : emptyCopy()}
        </div>
      </div>
    </section>`;
  }
}
