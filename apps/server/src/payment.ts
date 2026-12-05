/**
 * Stubbed payment (brief decisions 2 and 13; contract 5.6, A7). A pretend "paid" step: no
 * provider, no account, no card details. Charges succeed unless the ?dev panel asked for the
 * next one to fail. Refunds are confirmed instantly, so the caller runs `confirmRefund` straight
 * after (contract S7).
 *
 * The interface is synchronous so the server applies requests strictly one at a time. A real
 * provider is asynchronous: it would need a per-checkout-key lock around charge + createOrder.
 */
export interface PaymentProvider {
  /** Charge once for a checkout key. */
  charge(checkoutKey: string, amount: number): { ok: true; paymentId: string } | { ok: false };
  /** Refund part or all of an order. Instant in the stub. */
  refund(orderId: string, amount: number): void;
}

export class PaymentStub implements PaymentProvider {
  private failNext = false;
  readonly charges: { checkoutKey: string; amount: number }[] = [];
  readonly refunds: { orderId: string; amount: number }[] = [];

  /** Dev tools: the next charge is declined (Payment failed), then charges succeed again. */
  failNextPayment(): void {
    this.failNext = true;
  }

  charge(checkoutKey: string, amount: number) {
    if (this.failNext) {
      this.failNext = false;
      return { ok: false as const };
    }
    this.charges.push({ checkoutKey, amount });
    return { ok: true as const, paymentId: `stub-${this.charges.length}` };
  }

  refund(orderId: string, amount: number): void {
    this.refunds.push({ orderId, amount });
  }
}
