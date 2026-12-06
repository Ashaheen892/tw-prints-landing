import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, linesOf, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.pr-pm { display: grid; gap: 0; border: 2px solid var(--ink); }
@container (min-width: 860px) { .pr-pm { grid-template-columns: 260px 1fr; } }
.pr-pm-tabs { display: grid; }
.pr-pm-tabs button { padding: 18px 20px; border: 0; border-bottom: 2px solid var(--ink); background: var(--card); color: var(--ink); text-align: start; font: inherit; font-weight: 800; cursor: pointer; }
.pr-pm-tabs button:last-child { border-bottom: 0; }
@container (min-width: 860px) { .pr-pm-tabs { border-inline-end: 2px solid var(--ink); } }
.pr-pm-tabs button.is-on { background: var(--c); color: #111; }
.pr-pm-body { display: grid; gap: 14px; align-content: start; padding: clamp(20px, 4vw, 36px); }
.pr-pm-body h3 { font-family: var(--display); font-size: 1.9rem; line-height: 1.4; }
.pr-pm-meta { display: flex; flex-wrap: wrap; gap: 8px; }
.pr-pm-meta span { padding: 6px 12px; background: var(--soft); font-weight: 700; font-size: .86rem; }
.pr-pm-cols { display: grid; gap: 16px; }
@container (min-width: 640px) { .pr-pm-cols { grid-template-columns: 1fr 1fr; } }
.pr-pm-cols li { padding: 4px 0; }
.pr-pm-cols ul:first-child li::before { content: "+ "; color: #00a3e0; font-weight: 800; }
.pr-pm-cols ul:last-child li::before { content: "– "; color: #e6007e; font-weight: 800; }`;

export default class PrintMethods extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private at = 0;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-print-methods", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const tones = ["#00a3e0", "#e6007e", "#ffd400", "#9ad14b"];
    const items = rows<Record<string, any>>(cfg, "items").map((row) => ({ name: localizedString(row.name), min: localizedString(row.min), days: localizedString(row.days), good: linesOf(localizedString(row.good)), bad: linesOf(localizedString(row.bad)) })).filter((row) => row.name);
    const at = Math.min(this.at, Math.max(0, items.length - 1));
    const item = items[at];
    return html`<section id="methods" class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap">
        ${heading(cfg)}
        ${item ? html`<div class="pr-pm pr-rev">
          <div class="pr-pm-tabs" role="tablist">${items.map((row, i) => html`<button type="button" role="tab" aria-selected=${i === at ? "true" : "false"} class=${i === at ? "is-on" : ""} style=${`--c:${tones[i % tones.length]}`} @click=${() => { this.at = i; }}>${row.name}</button>`)}</div>
          <div class="pr-pm-body" role="tabpanel">
            <h3>${item.name}</h3>
            <div class="pr-pm-meta">${item.min ? html`<span>${t({ ar: "أقل كمية: ", en: "Min: " })}${item.min}</span>` : nothing}${item.days ? html`<span>${t({ ar: "التسليم: ", en: "Ready in: " })}${item.days}</span>` : nothing}</div>
            <div class="pr-pm-cols"><ul>${item.good.map((line) => html`<li>${line}</li>`)}</ul><ul>${item.bad.map((line) => html`<li>${line}</li>`)}</ul></div>
          </div>
        </div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
