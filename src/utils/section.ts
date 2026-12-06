import { watchLocale } from "./config.js";
import { baseCss, injectFonts, injectStyles, watchReveal } from "./styles.js";

/** Shared setup for every section: light DOM host, base styles, its own styles, locale and reveal watchers. */
export function mount(host: HTMLElement & { requestUpdate: () => void }, id: string, css: string): () => void {
  host.classList.add("pr-host");
  injectFonts();
  injectStyles("pr-base", baseCss);
  injectStyles(id, css);
  const stopLocale = watchLocale(host);
  const stopReveal = watchReveal(host);
  return () => {
    stopLocale();
    stopReveal();
  };
}
