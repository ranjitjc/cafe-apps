import type { Cents, Order, PaymentState } from './types.ts';

/** The cafe's locale and currency (contract A9 and A10, revision 5; phone flow "How to read this file"). */
export const CAFE_LOCALE = 'en-US';
export const CAFE_CURRENCY = 'USD';

/**
 * "{amount}" in the cafe's currency (A9: US dollars, Kirk's Cafe is in New York): "$" straight
 * before the number, two decimals, a comma between thousands: "$4.60", "$1,020.00". Never
 * "US$" (an `en-GB` format with USD gives that) or a trailing currency code. Option prices add
 * a "+" in front: use `formatPriceDelta`.
 */
export function formatMoney(
  cents: Cents,
  opts: { currency?: string; locale?: string } = {},
): string {
  return new Intl.NumberFormat(opts.locale ?? CAFE_LOCALE, {
    style: 'currency',
    currency: opts.currency ?? CAFE_CURRENCY,
  }).format(cents / 100);
}

/** An option's added price, "+" then the amount: "+$0.50", "+$0.00" (phone flow §2.1). */
export function formatPriceDelta(
  cents: Cents,
  opts: { currency?: string; locale?: string } = {},
): string {
  return `+${formatMoney(cents, opts)}`;
}

/**
 * Payment state from the money fields (contract §3). "Refund in progress" wins until S7
 * confirms the refund; then Refunded when everything paid has been returned, else Partly refunded.
 */
export function paymentState(
  order: Pick<Order, 'totalPaid' | 'totalRefunded' | 'refundInProgress'>,
): PaymentState {
  if (order.refundInProgress) return 'refund_in_progress';
  if (order.totalRefunded <= 0) return 'paid';
  if (order.totalRefunded >= order.totalPaid) return 'refunded';
  return 'partly_refunded';
}
