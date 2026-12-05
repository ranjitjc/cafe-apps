import { describe, expect, it } from 'vitest';
import {
  businessDay,
  formatTime,
  minutesLeft,
  secondsLeft,
  zonedParts,
  zonedTime,
} from './time.ts';

describe('time helpers', () => {
  it('minutesLeft rounds up and never shows 0 while time remains (§5.1)', () => {
    const end = '2026-12-05T10:05:00.000Z';
    expect(minutesLeft(end, new Date('2026-12-05T10:00:00Z'))).toBe(5);
    expect(minutesLeft(end, new Date('2026-12-05T10:00:01Z'))).toBe(5);
    expect(minutesLeft(end, new Date('2026-12-05T10:04:00Z'))).toBe(1);
    expect(minutesLeft(end, new Date('2026-12-05T10:04:59.999Z'))).toBe(1);
    expect(minutesLeft(end, new Date('2026-12-05T10:05:00Z'))).toBe(0);
  });

  it('secondsLeft rounds up for the Undo countdown', () => {
    expect(secondsLeft(10_000, 0)).toBe(10);
    expect(secondsLeft(10_000, 9_001)).toBe(1);
    expect(secondsLeft(10_000, 10_000)).toBe(0);
  });

  it('zoned helpers round-trip across DST', () => {
    const d = zonedTime({ year: 2026, month: 7, day: 1, hour: 7, minute: 30 }, 'Europe/London');
    expect(d.toISOString()).toBe('2026-07-01T06:30:00.000Z');
    expect(zonedParts(d, 'Europe/London')).toEqual({
      year: 2026,
      month: 7,
      day: 1,
      hour: 7,
      minute: 30,
    });
    expect(businessDay(new Date('2026-12-05T23:30:00Z'), 'Europe/London')).toBe('2026-12-05');
  });

  it('formatTime shows cafe local clock time', () => {
    expect(
      formatTime('2026-12-05T10:05:00Z', { timeZone: 'UTC', locale: 'en-GB', hour12: false }),
    ).toBe('10:05');
  });
});
