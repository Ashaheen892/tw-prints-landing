/** Countdown helpers. A date reads as `YYYY-MM-DD HH:MM` or `YYYY-MM-DD`; empty runs an evergreen window from the first visit. */
export function parseEnd(value: unknown): number | null {
  const raw = String(value ?? "").trim().replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  const m = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  const at = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), m[4] ? Number(m[4]) : 23, m[5] ? Number(m[5]) : 59).getTime();
  return Number.isFinite(at) ? at : null;
}

export function endOf(value: unknown, key: string, hours: number): number {
  const fixed = parseEnd(value);
  if (fixed) return fixed;
  const span = Math.max(1, hours) * 3600e3;
  try {
    const saved = Number(localStorage.getItem(key));
    if (saved && saved > Date.now()) return saved;
    const next = Date.now() + span;
    localStorage.setItem(key, String(next));
    return next;
  } catch {
    return Date.now() + span;
  }
}

export function partsOf(end: number): { d: number; h: number; m: number; s: number; over: boolean } {
  const left = Math.max(0, end - Date.now());
  return {
    d: Math.floor(left / 864e5),
    h: Math.floor((left % 864e5) / 36e5),
    m: Math.floor((left % 36e5) / 6e4),
    s: Math.floor((left % 6e4) / 1e3),
    over: left <= 0,
  };
}
