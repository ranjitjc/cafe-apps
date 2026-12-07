import { describe, expect, it } from 'vitest';
import {
  CAFE_CURRENCY,
  CAFE_LOCALE,
  formatMoney,
  formatPriceDelta,
  paymentState,
} from './money.ts';

describe('formatMoney: US dollars, written the US way (contract A9; phone flow 2026-12-07a)', () => {
  it('defaults to en-US and USD', () => {
    expect(CAFE_LOCALE).toBe('en-US');
    expect(CAFE_CURRENCY).toBe('USD');
  });

  it('"$" before the number, two decimals, comma between thousands', () => {
    expect(formatMoney(460)).toBe('$4.60');
    expect(formatMoney(50)).toBe('$0.50');
    expect(formatMoney(0)).toBe('$0.00');
    expect(formatMoney(5100)).toBe('$51.00');
    expect(formatMoney(102_000)).toBe('$1,020.00');
  });

  it('never "US$", "USD" or a trailing code', () => {
    for (const c of [0, 460, 102_000]) {
      const s = formatMoney(c);
      expect(s).not.toMatch(/US\$|USD|£/);
      expect(s.startsWith('$')).toBe(true);
    }
  });

  it('option prices: "+" then the amount', () => {
    expect(formatPriceDelta(50)).toBe('+$0.50');
    expect(formatPriceDelta(0)).toBe('+$0.00');
  });
});

describe('paymentState (contract §3)', () => {
  it('Refund in progress wins; then Refunded or Partly refunded by amount', () => {
    expect(paymentState({ totalPaid: 1080, totalRefunded: 0, refundInProgress: false })).toBe(
      'paid',
    );
    expect(paymentState({ totalPaid: 1080, totalRefunded: 260, refundInProgress: true })).toBe(
      'refund_in_progress',
    );
    expect(paymentState({ totalPaid: 1080, totalRefunded: 260, refundInProgress: false })).toBe(
      'partly_refunded',
    );
    expect(paymentState({ totalPaid: 1080, totalRefunded: 1080, refundInProgress: false })).toBe(
      'refunded',
    );
  });
});
