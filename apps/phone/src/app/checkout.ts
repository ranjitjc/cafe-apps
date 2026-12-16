/**
 * Checkout (phone flow §3.3 F9 to F16, §4.6 P5; contract §5.6, §5.7). The checkout states are the
 * phone's own (Basket, Paying, Checking payment, Payment failed); an order exists only once the
 * server says `created`.
 *
 *  - "Pay and place order" and "Try again" make a NEW checkout key; repeats and Checking payment
 *    reuse it. The unfinished attempt is saved before sending, so a reload lands in Checking
 *    payment (E2) and asks `checkout_status` with the same key until it gets a definite answer.
 *  - The reply settles by requestId. A dropped connection, a server error or no reply in time
 *    means Checking payment (never assumed success or failure).
 *  - Outcomes: created → the order page (P6-1 / P6-2), basket cleared, order saved on this phone;
 *    payment_failed → P5-12; R1 / R2 / R3 → the basket with the message; R4 → pickup time with the
 *    message; G1 → P5 field errors; `invalid` → the basket, which marks the lines its own menu
 *    check fails (P3-11) or shows the general message (P3-11a); unknown → the basket with the
 *    "connection dropped" message. Every refusal ends this attempt: the next "Pay and place order"
 *    makes a new key (§5.7).
 *  - State IDs: P5-5 is `created`. P5-13 is every refusal above (R1 to R4, `invalid`). P5-14 (paid just
 *    before a pause, availability change or end of hours) is `created` too: the payment was taken, so
 *    the order page shows as usual and an item that has since become Unavailable goes through P6-11.
 *    P5-15 (the request never arrived) is the `unknown` outcome → P3-7.
 */
import {
  businessDay,
  phoneText,
  type CheckoutRequest,
  type CheckoutResultMessage,
  type Iso,
} from '@levelbrew/orders';
import { createStore, type Store } from '../lib/store.ts';
import { newId } from '../lib/storage.ts';
import { ConnectionLostError, type Reply, type SyncClient } from '../sync/SyncClient.ts';
import {
  readPendingCheckout,
  saveOrder,
  writeBasket,
  writeFirstName,
  writePendingCheckout,
  writePickup,
  type PendingCheckout,
} from '../state/saved.ts';
import type { Announcement } from './orderEffects.ts';

export type G1Problem = Extract<
  Extract<CheckoutResultMessage['outcome'], { kind: 'refused' }>['refusal'],
  { code: 'G1' }
>['problems'][number];

export type CheckoutPhase =
  | { kind: 'idle' }
  | { kind: 'paying' }
  | { kind: 'checking' }
  | { kind: 'failed' }
  | { kind: 'g1'; problems: G1Problem[] };

/** Messages carried to the basket or pickup screen after a refusal (P3-7 to P3-10, P4-6). */
export type CheckoutNotice =
  | { kind: 'dropped' }
  | { kind: 'r1'; opensAt: Iso }
  | { kind: 'r2' }
  | { kind: 'r3'; first: { kind: 'menu_item' | 'option'; name: string }; lineIndexes: number[] }
  | { kind: 'r4'; time: Iso }
  /** Refused as `invalid` (P3-11 / P3-11a): the basket runs the shared menu check itself. */
  | { kind: 'invalid' };

export interface CheckoutDeps {
  client: SyncClient;
  /** The cafe's time zone (the snapshot's, else CAFE_TIME_ZONE). */
  timeZone: () => string;
  announce: (a: Announcement) => void;
  /** Navigate (replace when landing from E2). */
  navigate: (to: string, state?: unknown) => void;
  /** Current path, to decide whether an outcome moves the customer. */
  path: () => string;
}

const PAYING_TIMEOUT_MS = 15_000;
const STATUS_RETRY_MS = 3_000;

export class CheckoutController {
  readonly phase: Store<CheckoutPhase> = createStore<CheckoutPhase>({ kind: 'idle' });
  private pending: PendingCheckout | null = readPendingCheckout();
  private asking = false;
  private payingTimer: ReturnType<typeof setTimeout> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private deps: CheckoutDeps) {
    if (this.pending) this.phase.set({ kind: 'checking' });
  }

  /** Listen to the client (called from an effect, so React StrictMode can attach twice). */
  attach(): () => void {
    const off = this.deps.client.onEvent((e) => {
      if (e.type === 'snapshot' && this.phase.get().kind === 'checking') void this.askStatus();
    });
    return () => {
      off();
      if (this.retryTimer) clearTimeout(this.retryTimer);
      this.retryTimer = null;
    };
  }

  /** E2: an unfinished checkout was found at start-up. */
  hasPending(): boolean {
    return !!this.pending;
  }

  /** After start-up, or when the connection is already up: ask now. */
  resume(): void {
    if (this.phase.get().kind === 'checking' && this.deps.client.connected()) this.askStatus();
  }

  reset(): void {
    const k = this.phase.get().kind;
    if (k === 'failed' || k === 'g1') this.phase.set({ kind: 'idle' });
  }

  async pay(request: Omit<CheckoutRequest, 'checkoutKey'>): Promise<void> {
    const k = this.phase.get().kind;
    if (k === 'paying' || k === 'checking') return; // F14: never twice
    const checkoutKey = newId();
    const day = businessDay(this.deps.client.now(), this.deps.timeZone());
    this.pending = { checkoutKey, request: { ...request, checkoutKey }, businessDay: day };
    writePendingCheckout(this.pending);
    this.phase.set({ kind: 'paying' });
    this.deps.announce({ key: 'pay.paying', text: phoneText('pay.paying'), priority: 'polite' });
    this.payingTimer = setTimeout(() => {
      if (this.phase.get().kind === 'paying') this.toChecking();
    }, PAYING_TIMEOUT_MS);
    let reply: Reply;
    try {
      reply = await this.deps.client.request({
        type: 'checkout',
        requestId: newId(),
        checkoutKey,
        customerFirstName: request.customerFirstName,
        pickup: request.pickup,
        lines: request.lines,
      });
    } catch (err) {
      if (err instanceof ConnectionLostError) this.toChecking();
      else {
        // Not connected at the tap (the button is blocked offline, so this is a race).
        this.clearPending();
        this.phase.set({ kind: 'idle' });
      }
      return;
    } finally {
      if (this.payingTimer) clearTimeout(this.payingTimer);
      this.payingTimer = null;
    }
    this.handleReply(reply);
  }

  private toChecking() {
    if (!this.pending) return;
    this.phase.set({ kind: 'checking' });
    this.deps.announce({
      key: 'checkout.checking',
      text: phoneText('checkout.checking'),
      priority: 'polite',
    });
    this.askStatus();
  }

  private async askStatus() {
    if (!this.pending || this.asking) return;
    if (!this.deps.client.connected()) return; // asked again on the next snapshot
    this.asking = true;
    let reply: Reply;
    try {
      reply = await this.deps.client.request({
        type: 'checkout_status',
        requestId: newId(),
        checkoutKey: this.pending.checkoutKey,
      });
    } catch {
      this.asking = false;
      return; // connection lost: the next snapshot asks again
    }
    this.asking = false;
    if (reply.type === 'error') {
      this.retryTimer = setTimeout(() => this.askStatus(), STATUS_RETRY_MS);
      return;
    }
    this.handleReply(reply);
  }

  private handleReply(reply: Reply) {
    if (reply.type === 'error') {
      // server_error (or any error) for checkout: ask what happened (build notes §9.3).
      if (this.phase.get().kind === 'paying') this.toChecking();
      else this.retryTimer = setTimeout(() => this.askStatus(), STATUS_RETRY_MS);
      return;
    }
    if (reply.type !== 'checkout_result') return;
    // Settled already (a late reply after Checking payment answered), or another attempt.
    if (!this.pending || reply.checkoutKey !== this.pending.checkoutKey) return;
    this.outcome(reply.outcome);
  }

  private clearPending() {
    this.pending = null;
    writePendingCheckout(null);
  }

  private onPreOrderScreen(): boolean {
    return !this.deps.path().startsWith('/order/');
  }

  private outcome(o: CheckoutResultMessage['outcome']) {
    const pending = this.pending;
    const day = pending?.businessDay ?? businessDay(this.deps.client.now(), this.deps.timeZone());
    switch (o.kind) {
      case 'created': {
        saveOrder({
          orderId: o.access.orderId,
          token: o.access.token,
          orderNumber: o.order.orderNumber,
          businessDay: businessDay(Date.parse(o.order.placedAt), this.deps.timeZone()),
          placedAt: o.order.placedAt,
        });
        if (pending) writeFirstName(pending.request.customerFirstName);
        writeBasket(day, []);
        writePickup(day, null);
        this.clearPending();
        this.phase.set({ kind: 'idle' });
        if (this.onPreOrderScreen())
          this.deps.navigate(`/order/${encodeURIComponent(o.order.id)}`, { placed: true });
        return;
      }
      case 'payment_failed':
        this.clearPending();
        this.phase.set({ kind: 'failed' });
        return;
      case 'unknown':
        this.clearPending();
        this.phase.set({ kind: 'idle' });
        if (this.onPreOrderScreen()) this.deps.navigate('/basket', { notice: { kind: 'dropped' } });
        return;
      case 'refused': {
        this.clearPending();
        const r = o.refusal;
        if (r.code === 'G1') {
          this.phase.set({ kind: 'g1', problems: r.problems });
          return;
        }
        this.phase.set({ kind: 'idle' });
        if (!this.onPreOrderScreen()) return;
        if (r.code === 'R1')
          this.deps.navigate('/basket', { notice: { kind: 'r1', opensAt: r.opensAt } });
        else if (r.code === 'R2') this.deps.navigate('/basket', { notice: { kind: 'r2' } });
        else if (r.code === 'R3')
          this.deps.navigate('/basket', {
            notice: { kind: 'r3', first: r.first, lineIndexes: r.lineIndexes },
          });
        else if (r.code === 'R4') {
          const choice = { kind: 'later' as const, time: null };
          writePickup(day, choice);
          this.deps.navigate('/pickup', { notice: { kind: 'r4', time: r.time } });
        } else {
          // `invalid` (contract §5.6 Phase 5 clarification): the cart no longer matches the menu.
          // The detail is for logs only; the basket decides P3-11 or P3-11a with its own check.
          console.warn('[phone] checkout refused as invalid', r.detail, r.lineIndexes ?? []);
          this.deps.navigate('/basket', { notice: { kind: 'invalid' } });
        }
        return;
      }
    }
  }
}
