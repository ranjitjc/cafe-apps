import { describe, expect, it } from 'vitest';
import {
  businessDay,
  formatTime,
  minutesLeft,
  TIME_SPACE,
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

  describe('formatTime: 12-hour en-US in the cafe time zone (contract §3, revision 5)', () => {
    const t = (iso: string, timeZone = 'UTC') => formatTime(iso, { timeZone });

    it('no leading zero, two-digit minutes, capital AM/PM after U+202F', () => {
      expect(TIME_SPACE).toBe('\u202F');
      expect(t('2026-12-05T07:30:00Z')).toBe('7:30\u202FAM');
      expect(t('2026-12-05T07:00:00Z')).toBe('7:00\u202FAM');
      expect(t('2026-12-05T13:36:00Z')).toBe('1:36\u202FPM');
      expect(t('2026-12-05T12:45:00Z')).toBe('12:45\u202FPM');
      expect(t('2026-12-05T00:05:00Z')).toBe('12:05\u202FAM');
      expect(t('2026-12-05T14:30:00Z')).not.toMatch(/^0|14:30/);
    });

    it('always U+202F before AM/PM, never a plain space, whatever the engine gives', () => {
      const s = t('2026-12-05T09:41:00Z');
      expect(s).not.toContain(' ');
      expect(s.replace(TIME_SPACE, ' ')).toBe('9:41 AM');
      expect(s.length).toBeLessThanOrEqual(8);
      expect(t('2026-12-05T12:45:00Z')).toHaveLength(8); // the widest time, "12:45 PM"
    });

    it('in the cafe time zone (America/New_York, DST aware)', () => {
      expect(t('2026-12-05T15:30:00Z', 'America/New_York')).toBe('10:30\u202FAM');
      expect(t('2026-07-01T15:30:00Z', 'America/New_York')).toBe('11:30\u202FAM');
    });

    it('accepts a Date or epoch ms as well as an ISO string', () => {
      expect(formatTime(new Date('2026-12-05T10:05:00Z'), { timeZone: 'UTC' })).toBe(
        '10:05\u202FAM',
      );
      expect(formatTime(Date.parse('2026-12-05T22:05:00Z'), { timeZone: 'UTC' })).toBe(
        '10:05\u202FPM',
      );
    });
  });
});
