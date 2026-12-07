import type { Iso } from './types.ts';

export const toIso = (d: Date | number): Iso => new Date(d).toISOString();
export const ms = (iso: Iso): number => Date.parse(iso);
export const addMs = (iso: Iso, delta: number): Iso => toIso(ms(iso) + delta);

/**
 * Whole minutes left until `endsAt`, rounded up and never 0 while time remains (contract §5.1).
 * Returns 0 only when the window has ended (callers then show the ended state, never "0 min").
 */
export function minutesLeft(endsAt: Iso | number, now: Date | number): number {
  const left = (typeof endsAt === 'number' ? endsAt : ms(endsAt)) - +now;
  if (left <= 0) return 0;
  return Math.max(1, Math.ceil(left / 60_000));
}

/** Whole seconds left, rounded up (Undo countdown "{s} s left"). */
export function secondsLeft(endsAt: Iso | number, now: Date | number): number {
  const left = (typeof endsAt === 'number' ? endsAt : ms(endsAt)) - +now;
  if (left <= 0) return 0;
  return Math.ceil(left / 1000);
}

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

const partsFormatters = new Map<string, Intl.DateTimeFormat>();

/** Calendar parts of `date` in the given IANA time zone. */
export function zonedParts(date: Date | number, timeZone: string): ZonedParts {
  let f = partsFormatters.get(timeZone);
  if (!f) {
    // Internal parsing only (24-hour parts, never shown): display uses formatTime, en-US.
    f = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    partsFormatters.set(timeZone, f);
  }
  const get = (type: string) => Number(f.formatToParts(date).find((p) => p.type === type)?.value);
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
  };
}

/** The UTC instant for a wall-clock time in a time zone (handles DST by re-checking the offset). */
export function zonedTime(parts: ZonedParts, timeZone: string): Date {
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
  let guess = asUtc;
  for (let i = 0; i < 3; i++) {
    const p = zonedParts(guess, timeZone);
    const seen = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    const diff = seen - asUtc;
    if (diff === 0) break;
    guess -= diff;
  }
  return new Date(guess);
}

/** "HH:MM" on the same cafe day as `now`. */
export function atClockTime(now: Date | number, hhmm: string, timeZone: string): Date {
  const [h, m] = hhmm.split(':').map(Number);
  const p = zonedParts(now, timeZone);
  return zonedTime({ ...p, hour: h ?? 0, minute: m ?? 0 }, timeZone);
}

/** Cafe business day key, e.g. "2026-12-05" (order numbers restart each day, A3). */
export function businessDay(now: Date | number, timeZone: string): string {
  const p = zonedParts(now, timeZone);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

/**
 * The space between the time and "AM"/"PM": U+202F NARROW NO-BREAK SPACE, as `Intl` gives it in
 * `en-US` on some engines. `formatTime` always uses it, so "AM"/"PM" never wraps away from its
 * time (DS components.md §8, "Times on one line"). Rendered text keeps it; tests compare against
 * it explicitly or normalise it.
 */
export const TIME_SPACE = '\u202F';

/**
 * `{time}` for display: 12-hour `en-US` in the cafe's time zone (contract §3 and A8, revision 5):
 * "7:30 AM", "12:15 PM", "2:30 PM". No leading zero, two-digit minutes, U+202F (`TIME_SPACE`)
 * before capital "AM"/"PM". Never 24-hour, whatever the device setting.
 *
 * `locale` and `hour12` exist only for the transition: no app should pass them (both apps use
 * the default). Internal 24-hour parsing (`zonedParts`, `atClockTime`) never reaches the screen.
 */
export function formatTime(
  iso: Iso | Date | number,
  opts: {
    timeZone: string;
    /** @deprecated Leave unset: `en-US` decides (contract A8 note, revision 5). */
    locale?: string;
    /** @deprecated Leave unset: times are always 12-hour. */
    hour12?: boolean;
  },
): string {
  const d = typeof iso === 'string' ? new Date(iso) : new Date(iso);
  const parts = timeFormatter(
    opts.timeZone,
    opts.locale ?? 'en-US',
    opts.hour12 ?? true,
  ).formatToParts(d);
  // Engines differ: some ICU builds give U+202F before "AM"/"PM", others (current Node and
  // Chrome) a plain space. Always use U+202F, so the time is one unit everywhere.
  return parts
    .map((p, i) =>
      p.type === 'literal' && parts[i + 1]?.type === 'dayPeriod' && /^\s+$/.test(p.value)
        ? TIME_SPACE
        : p.value,
    )
    .join('');
}

const timeFormatters = new Map<string, Intl.DateTimeFormat>();

function timeFormatter(timeZone: string, locale: string, hour12: boolean): Intl.DateTimeFormat {
  const key = `${timeZone}|${locale}|${hour12}`;
  let f = timeFormatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone, hour12 });
    timeFormatters.set(key, f);
  }
  return f;
}
