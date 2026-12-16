/**
 * Countdown (components.md §13). Time left is always text (role="timer", never announced per
 * tick); the bar is decorative and only for the Undo seconds. {m} rounds up, never 0.
 */
import { fill, minutesLeft, phoneCopy, secondsLeft, tabletCopy, type Iso } from '@levelbrew/orders';
import { timing } from '../tokens/tokens.ts';

export type MinutesFormat = 'barista' | 'customer' | 'summary';

export interface MinutesCountdownProps {
  endsAt: Iso;
  now: number;
  format: MinutesFormat;
}

/**
 * Minutes: barista "({m} min left)", customer "Choose within {m} min or we'll refund it.",
 * summary "Choose within {m} min". Renders nothing once ended (callers show the result or the
 * offline time's-up line).
 */
export function MinutesCountdown({ endsAt, now, format }: MinutesCountdownProps) {
  const m = minutesLeft(endsAt, now);
  if (m <= 0) return null;
  const text =
    format === 'customer'
      ? fill(phoneCopy['notice.time_left'], { m })
      : format === 'summary'
        ? fill(phoneCopy['countdown.summary'], { m })
        : fill(BARISTA_MINUTES_TEMPLATE, { m });
  return (
    <span
      role="timer"
      aria-live="off"
      className="font-numeric"
      data-part="countdown"
      data-format={format}
    >
      {text}
    </span>
  );
}

/**
 * "({m} min left)": the minutes part of the contract's barista flag string
 * `flag.swap_or_refund_needed.barista`, cut from it so the words stay the deck's.
 */
export const BARISTA_MINUTES_TEMPLATE =
  /\(\{m\} min left\)/.exec(tabletCopy['flag.swap_or_refund_needed.barista'])?.[0] ?? '';

export interface SecondsCountdownProps {
  endsAt: Iso;
  now: number;
  /** Total window in seconds (10 for Undo), for the bar. */
  totalSeconds: number;
}

/** Seconds: "{s} s left" beside Undo, with the decorative bar (fill-low from 3 s). */
export function SecondsCountdown({ endsAt, now, totalSeconds }: SecondsCountdownProps) {
  const s = secondsLeft(endsAt, now);
  if (s <= 0) return null;
  const low = s <= timing.countdownLowThresholdUndo;
  const fraction = Math.max(0, Math.min(1, s / totalSeconds));
  return (
    <span className="inline-flex flex-col gap-1" data-part="countdown" data-format="seconds">
      <span role="timer" aria-live="off" className="text-caption font-numeric text-text-muted">
        {fill(tabletCopy['undo.countdown'], { s })}
      </span>
      <span
        aria-hidden="true"
        className="block h-countdown-bar-height w-full overflow-hidden rounded-pill bg-countdown-track"
      >
        {/* Width is data (the share of time left), not a design value. */}
        <span
          className={`block h-full rounded-pill ${low ? 'bg-countdown-fill-low' : 'bg-countdown-fill'}`}
          style={{ width: `${fraction * 100}%` }}
          data-low={low || undefined}
        />
      </span>
    </span>
  );
}

export interface WaitCountdownProps {
  /** When the wait ends, on the same clock as `now` (the server's lockout time left, from the moment it was reported). */
  endsAt: number;
  now: number;
  className?: string;
}

/**
 * Seconds, wait (components.md §13, 0.7.0): "Try again in {s} s." (`passcode.locked_count`), whole
 * seconds rounded up, once a second. A security delay, not a time limit on the person. Text only,
 * no bar; never announced per tick (`role="timer"`, never inside an alert or status element).
 */
export function WaitCountdown({ endsAt, now, className = '' }: WaitCountdownProps) {
  const s = Math.max(0, Math.ceil((endsAt - now) / 1000));
  return (
    <p className={`text-caption font-numeric text-text ${className}`} data-part="wait-countdown">
      <span role="timer" aria-live="off">
        {fill(tabletCopy['passcode.locked_count'], { s })}
      </span>
    </p>
  );
}
