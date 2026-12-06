import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { rows, img, numOf, priceText } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.pr-ph-in { display: grid; gap: 40px; align-items: center; }
@container (min-width: 940px) { .pr-ph-in { grid-template-columns: 1.05fr .95fr; min-height: 600px; } }
.pr-ph-copy { display: grid; gap: 16px; justify-items: start; }
.pr-ph-title { font-family: var(--display); font-size: clamp(2.6rem, 6.4vw, 5rem); line-height: 1.35; text-shadow: 3px 2px 0 rgba(0,163,224,.55), -2px -1px 0 rgba(230,0,126,.5); }
.pr-ph-title em { font-style: normal; padding-inline: 8px; background: #ffd400; color: #111; text-shadow: none; }
.pr-ph-text { color: var(--ink-soft); max-width: 46ch; }
.pr-ph-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.pr-ph-chips span { padding: 6px 14px; border: 1.5px solid var(--ink); font-weight: 700; font-size: .86rem; transform: rotate(var(--r)); }
.pr-ph-buy { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.pr-ph-buy strong { font-size: 1.7rem; }
.pr-ph-frame { position: relative; padding: 28px; background: linear-gradient(#111,#111) 0 14px / 22px 1px, linear-gradient(#111,#111) 14px 0 / 1px 22px, linear-gradient(#111,#111) 100% 14px / 22px 1px, linear-gradient(#111,#111) calc(100% - 14px) 0 / 1px 22px, linear-gradient(#111,#111) 0 calc(100% - 14px) / 22px 1px, linear-gradient(#111,#111) 14px 100% / 1px 22px, linear-gradient(#111,#111) 100% calc(100% - 14px) / 22px 1px, linear-gradient(#111,#111) calc(100% - 14px) 100% / 1px 22px; background-repeat: no-repeat; }
.pr-ph-frame figure { aspect-ratio: 4 / 5; overflow: hidden; background: var(--soft); box-shadow: 10px 10px 0 #00a3e0, 20px 20px 0 #e6007e; }
.pr-ph-frame img, .pr-ph-frame .pr-ph { width: 100%; height: 100%; object-fit: cover; }
.pr-ph-bar { position: absolute; bottom: 4px; inset-inline-start: 28px; width: 120px; height: 10px; background: linear-gradient(90deg, #00a3e0 0 25%, #e6007e 25% 50%, #ffd400 50% 75%, #111 75%); }`;

export default class PressHero extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-press-hero", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const title = localizedString(cfg.title);
    const price = numOf(cfg.price);
    const turns = ["-3deg", "2deg", "-1deg", "3deg"];
    const chips = rows<Record<string, any>>(cfg, "chips").map((row) => localizedString(row.label)).filter(Boolean);
    return html`<section class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap pr-ph-in">
        <div class="pr-ph-copy pr-rev">
          ${localizedString(cfg.kicker) ? html`<p class="pr-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
          <h1 class="pr-ph-title">${title} ${localizedString(cfg.title_accent) ? html`<em>${localizedString(cfg.title_accent)}</em>` : nothing}</h1>
          ${localizedString(cfg.text) ? html`<p class="pr-ph-text">${localizedString(cfg.text)}</p>` : nothing}
          ${chips.length ? html`<div class="pr-ph-chips">${chips.map((chip, i) => html`<span style=${`--r:${turns[i % 4]}`}>${chip}</span>`)}</div>` : nothing}
          <div class="pr-ph-buy">${price ? html`<strong>${t({ ar: "من ", en: "From " })}${priceText(price)}</strong>` : nothing}${renderCta(cfg.button, String(cfg.url || ""))}</div>
        </div>
        <div class="pr-ph-frame pr-rev" style="--i:1"><figure>${img(cfg.image, title)}</figure><span class="pr-ph-bar" aria-hidden="true"></span></div>
      </div>
    </section>`;
  }
}
