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
 * Clock time for display, in the cafe's time zone and the device's 12- or 24-hour preference
 * (A8). Pass `hour12` to force a style (tests).
 */
export function formatTime(
  iso: Iso | Date | number,
  opts: { timeZone: string; locale?: string; hour12?: boolean },
): string {
  const d = typeof iso === 'string' ? new Date(iso) : new Date(iso);
  return new Intl.DateTimeFormat(opts.locale, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: opts.timeZone,
    ...(opts.hour12 === undefined ? {} : { hour12: opts.hour12 }),
  }).format(d);
}
