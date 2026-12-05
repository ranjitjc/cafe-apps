import type { Order, PaymentState, Pence } from './types.ts';

/**
 * "{amount}" in the cafe's currency (A9). GBP is a placeholder until the owner confirms;
 * the designs show amounts like "£3.40".
 */
export function formatMoney(
  pence: Pence,
  opts: { currency?: string; locale?: string } = {},
): string {
  return new Intl.NumberFormat(opts.locale ?? 'en-GB', {
    style: 'currency',
    currency: opts.currency ?? 'GBP',
  }).format(pence / 100);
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
