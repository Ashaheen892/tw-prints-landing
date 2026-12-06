import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, localDigits, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.pr-fr { display: grid; gap: 22px; max-width: 900px; margin-inline: auto; }
@container (min-width: 780px) { .pr-fr { grid-template-columns: 1fr 220px; align-items: start; } }
.pr-fr-list { display: grid; gap: 8px; }
.pr-fr-item { display: grid; grid-template-columns: 28px 1fr; gap: 12px; align-items: start; padding: 14px 16px; background: var(--card); border-inline-start: 6px solid var(--line); cursor: pointer; }
.pr-fr-item.is-on { border-color: #00a3e0; }
.pr-fr-item input { width: 22px; height: 22px; accent-color: #00a3e0; }
.pr-fr-item small { display: block; color: var(--muted); }
.pr-fr-meter { display: grid; justify-items: center; gap: 10px; padding: 22px; background: var(--ink); color: var(--page); text-align: center; }
.pr-fr-ring { display: grid; place-items: center; width: 140px; aspect-ratio: 1; border-radius: 50%; background: conic-gradient(#ffd400 calc(var(--p) * 1%), rgba(255,255,255,.15) 0); }
.pr-fr-ring b { display: grid; place-items: center; width: 110px; aspect-ratio: 1; border-radius: 50%; background: var(--ink); font-size: 1.8rem; }`;

export default class FileReady extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private done: Record<number, boolean> = {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "pr-file-ready", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items").map((row) => ({ title: localizedString(row.title), hint: localizedString(row.hint) })).filter((row) => row.title);
    const count = items.filter((_, i) => this.done[i]).length;
    const pct = items.length ? Math.round((count / items.length) * 100) : 0;
    return html`<section id="files" class=${`pr-root pr-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="pr-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="pr-fr">
          <div class="pr-fr-list pr-rev">${items.map((row, i) => html`<label class=${`pr-fr-item ${this.done[i] ? "is-on" : ""}`}><input type="checkbox" .checked=${!!this.done[i]} @change=${(e: Event) => { this.done = { ...this.done, [i]: (e.target as HTMLInputElement).checked }; }} /><span><b>${row.title}</b>${row.hint ? html`<small>${row.hint}</small>` : nothing}</span></label>`)}</div>
          <aside class="pr-fr-meter pr-rev" style="--i:1" aria-live="polite"><span class="pr-fr-ring" style=${`--p:${pct}`}><b>${localDigits(pct)}٪</b></span><span>${pct === 100 ? t({ ar: "ملفك جاهز للطباعة", en: "Your file is print-ready" }) : t({ ar: "جاهزية الملف", en: "File readiness" })}</span>${pct === 100 ? renderCta(cfg.button, String(cfg.url || ""), "light") : nothing}</aside>
        </div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
