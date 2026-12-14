/**
 * The live order page's state that must outlive one screen (P6, P6-S and P2 in swap mode share
 * it): the outcome message, the in-page Ready alert, the customer action in flight and P6-29.
 *
 *  - Announcements and outcome messages are made only while one of the order's own screens is
 *    open (§5.4 rule 1). The screen registers itself with setActive().
 *  - While a cancel, swap or refund is in flight, the order's live changes are held back and
 *    released when the reply arrives, because on the requesting socket the broadcast arrives
 *    before the result (build notes §9.3 step 6): a refusal replaces them with its own message.
 *  - Every outcome message is shown in one mode, chosen when it appears and never switched
 *    (DS components.md §9): **focused** (`announcementDelivery` is `focus`: P6-14, P6-16, P6-18,
 *    P6-26, P6-27, P6-28, P6-C4 to C6, P6-N4, and P6-17 when it closes a picker or swap mode) or
 *    **silent** with the polite region announcing it (P6-17 otherwise). `pendingFocus` asks the
 *    order page to focus it in the next frame; `afterFocus` holds what is announced after that
 *    (a11y.cancelled, polite, after P6-26; §5.4 rule 5).
 *  - Refusals (phone flow §4.9a, 2026-12-07c): `invalid` → P6-27 with the order the refusal
 *    carries; `failed` (and any `error` reply, flow §10) → the progress stays while the order is
 *    fetched again with `watch_order`, then (a) the change's usual result, (b) `action.failed`
 *    or (c) `action.not_applied` (P6-28, `customerActionRefusalKey`); `not_found` → P6-29 and the
 *    order is forgotten on this phone (P7-7).
 *  - If the connection drops before the reply or the fetch (P6-N4) the progress stays until the
 *    next snapshot, which decides: Canceled → "Order {n} was canceled: {reason}." with focus; the
 *    change made after all → its usual result (P6-14 / P6-16 focused, 07e); otherwise the current
 *    state, with nothing claimed.
 */
import {
  customerActionRefusalKey,
  isCustomerChangeNotApplied,
  phoneCopy,
  reasonLabel,
  type OrderView,
} from '@levelbrew/orders';
import { createStore, type Store } from '../lib/store.ts';
import { newId } from '../lib/storage.ts';
import { forgetOrders } from '../state/saved.ts';
import {
  ConnectionLostError,
  type OrderAccess,
  type Reply,
  type SyncClient,
  type SyncEvent,
} from '../sync/SyncClient.ts';
import {
  cancelledAnnouncement,
  outcomeTakesFocus,
  snapshotEffects,
  updateEffects,
  type Announcement,
  type Formatters,
  type OrderEffects,
  type Outcome,
} from './orderEffects.ts';

export type CustomerAction =
  | { type: 'cancel' }
  | { type: 'refund_item'; itemId: string }
  | { type: 'choose_swap'; itemId: string; menuItemId: string; optionIds: string[] };

export interface InFlight {
  action: CustomerAction;
  requestId: string;
  lost: boolean;
  /** The order as it was when the action was sent (to tell whether it took effect). */
  before: OrderView | null;
}

export interface Session {
  outcome: Outcome | null;
  /** Changes with every new outcome, so a new message is a new element (never a mode switch). */
  outcomeId: number;
  /** The outcome's mode: focused banner (true) or silent (false). */
  outcomeFocus: boolean;
  /** Focus the message (or the P6-29 heading) in the next frame. */
  pendingFocus: boolean;
  afterFocus: Announcement[];
  /** P6-29: the server can't find this order; {n} for the title. */
  notFound: { n: number } | null;
  readyAlert: boolean;
  inFlight: InFlight | null;
}

export interface ActiveOrderScreen {
  orderId: string;
  screen: 'order' | 'picker' | 'swap';
  /** P6-S and P2 swap mode: the Unavailable item being chosen for. */
  itemId?: string;
  /** P6-C open and not yet confirmed. */
  cancelDialogOpen?: boolean;
}

export type ActionResult =
  | { kind: 'ok' }
  | { kind: 'refused'; reason: string }
  | { kind: 'lost' }
  | { kind: 'not_connected' };

const emptySession = (): Session => ({
  outcome: null,
  outcomeId: 0,
  outcomeFocus: false,
  pendingFocus: false,
  afterFocus: [],
  notFound: null,
  readyAlert: false,
  inFlight: null,
});

export interface OrderSessionDeps {
  client: SyncClient;
  announce: (a: Announcement) => void;
  formatters: () => Formatters;
  vibrate: () => void;
}

/** What a customer action did to the order, judged from the order alone. */
type Success = { kind: 'outcome'; outcome: Outcome } | { kind: 'cancelled' };

/**
 * Did the action take effect (P6-28 (a), P6-N4)? Cancel: Canceled by you (P6-22). Refund: the
 * item refunded by the customer (P6-16, or P6-23 when it was the last item). Swap: the item is
 * now the chosen menu item, Swapped (P6-14).
 */
export function actionSuccess(
  action: CustomerAction,
  before: OrderView | null | undefined,
  after: OrderView,
): Success | null {
  if (action.type === 'cancel')
    return after.status === 'cancelled' && after.cancellationReason === 'customer'
      ? { kind: 'cancelled' }
      : null;
  const item = after.items.find((i) => i.id === action.itemId);
  const was = before?.items.find((i) => i.id === action.itemId);
  if (!item) return null;
  if (action.type === 'refund_item') {
    if (item.state !== 'item_refunded' || item.refundedBy !== 'customer') return null;
    if (was?.state === 'item_refunded') return null;
    if (after.status === 'cancelled') return { kind: 'cancelled' };
    const paid = was ?? item;
    return {
      kind: 'outcome',
      outcome: {
        kind: 'refund_success',
        amount: paid.unitPricePaid * paid.quantity,
        item: item.name,
      },
    };
  }
  if (item.state !== 'swapped' || item.menuItemId !== action.menuItemId) return null;
  if (was?.state === 'swapped' && was.menuItemId === action.menuItemId) return null;
  return { kind: 'outcome', outcome: { kind: 'swap_success', newItem: item.name } };
}

/** P6-28: is the same action still offered on the fetched order? */
export function actionStillOffered(action: CustomerAction, order: OrderView, now: number): boolean {
  if (action.type === 'cancel') return order.status === 'received';
  if (order.status !== 'received' && order.status !== 'being_made') return false;
  const item = order.items.find((i) => i.id === action.itemId);
  return (
    item?.state === 'unavailable' &&
    !!item.choiceWindowEndsAt &&
    Date.parse(item.choiceWindowEndsAt) > now
  );
}

export class OrderSessions {
  readonly store: Store<Record<string, Session>> = createStore({});
  private active: ActiveOrderScreen | null = null;
  private deferred = new Map<string, OrderEffects[]>();
  private nextOutcomeId = 1;

  constructor(private deps: OrderSessionDeps) {}

  /** Listen to the client (called from an effect, so React StrictMode can attach twice). */
  attach(): () => void {
    return this.deps.client.onEvent((e) => this.handle(e));
  }

  session(orderId: string): Session {
    return this.store.get()[orderId] ?? emptySession();
  }

  private patch(orderId: string, p: Partial<Session> | ((s: Session) => Partial<Session>)) {
    this.store.set((all) => {
      const cur = all[orderId] ?? emptySession();
      return { ...all, [orderId]: { ...cur, ...(typeof p === 'function' ? p(cur) : p) } };
    });
  }

  setActive(a: ActiveOrderScreen | null): void {
    this.active = a;
  }

  getActive(): ActiveOrderScreen | null {
    return this.active;
  }

  /** The customer left the order page: outcome messages go (P6-14, P6-16), and P6-29. */
  leaveOrderPages(): void {
    this.store.set((all) => {
      const next: Record<string, Session> = {};
      for (const [id, s] of Object.entries(all))
        next[id] = {
          ...s,
          outcome: null,
          pendingFocus: false,
          afterFocus: [],
          notFound: null,
          readyAlert: false,
        };
      return next;
    });
  }

  dismissOutcome(orderId: string): void {
    this.patch(orderId, { outcome: null, pendingFocus: false });
  }

  /**
   * Show an outcome message in its one mode (DS §9). Focused: render, then focus (the order page
   * does it in the next frame), with `afterFocus` sent after that. Silent: the caller has sent
   * (or sends) its polite announcement.
   */
  setOutcome(
    orderId: string,
    outcome: Outcome,
    opts: { closesSwap?: boolean; afterFocus?: Announcement[] } = {},
  ): void {
    const focus = outcomeTakesFocus(outcome, !!opts.closesSwap);
    this.patch(orderId, {
      outcome,
      outcomeId: this.nextOutcomeId++,
      outcomeFocus: focus,
      pendingFocus: focus,
      afterFocus: focus ? (opts.afterFocus ?? []) : [],
    });
  }

  /** A picker or swap mode closed onto a focused message: focus it on arrival (P6-S4, P2-10). */
  requestOutcomeFocus(orderId: string): void {
    const s = this.session(orderId);
    if (s.outcome && s.outcomeFocus) this.patch(orderId, { pendingFocus: true });
  }

  /** The order page focused the message: returns what to announce after it. */
  focusTaken(orderId: string): Announcement[] {
    const after = this.session(orderId).afterFocus;
    this.patch(orderId, { pendingFocus: false, afterFocus: [] });
    return after;
  }

  /** P6-29: the server has no order for this phone's link. Forget it here (P7-7). */
  private orderNotFound(orderId: string) {
    const n = this.deps.client.getState().orders[orderId]?.orderNumber ?? 0;
    this.deferred.delete(orderId);
    forgetOrders([orderId]);
    this.patch(orderId, {
      notFound: { n },
      outcome: null,
      outcomeId: this.nextOutcomeId++,
      pendingFocus: true,
      afterFocus: [],
      inFlight: null,
      readyAlert: false,
    });
  }

  /* ------------------------------------------------------------------ live changes */

  private handle(e: SyncEvent) {
    if (e.type === 'order_updated') {
      const id = e.order.id;
      if (this.session(id).readyAlert && e.order.status !== 'ready')
        this.patch(id, { readyAlert: false });
      if (this.active?.orderId !== id) return;
      const effects = updateEffects(e.before, e.order, e.events, this.deps.formatters());
      const s = this.session(id);
      if (s.inFlight && !s.inFlight.lost) {
        this.deferred.set(id, [...(this.deferred.get(id) ?? []), effects]);
        return;
      }
      this.applyLive(id, e.before, e.order, effects);
      return;
    }
    if (e.type === 'snapshot' && e.reconnect) {
      for (const [id, s] of Object.entries(this.store.get())) {
        const after = e.after[id];
        if (s.readyAlert && after?.status !== 'ready') this.patch(id, { readyAlert: false });
      }
      const id = this.active?.orderId;
      if (!id) return;
      const before = e.before[id];
      const after = e.after[id];
      if (!after) return;
      const s = this.session(id);
      this.deferred.delete(id);
      if (s.inFlight) {
        const flight = s.inFlight;
        this.patch(id, { inFlight: null });
        if (
          after.status === 'cancelled' &&
          before?.status !== 'cancelled' &&
          after.cancellationReason
        ) {
          // P6-N4: the message names the reason, so a11y.cancelled is not used.
          this.setOutcome(id, {
            kind: 'cancelled_while_offline',
            n: after.orderNumber,
            reasonLabel: reasonLabel(after.cancellationReason, 'customer'),
          });
          return;
        }
        // P6-N3 after P6-N4: a swap or refund that went through shows its usual result, focused
        // (07e: the control that sent it is gone).
        const success = actionSuccess(flight.action, flight.before ?? before, after);
        const fx = snapshotEffects(before, after, this.deps.formatters());
        if (success?.kind === 'outcome') {
          for (const ann of fx.announcements) this.deps.announce(ann);
          this.setOutcome(id, success.outcome);
          return;
        }
        this.applyLive(id, before, after, fx);
        return;
      }
      this.applyLive(id, before, after, snapshotEffects(before, after, this.deps.formatters()));
    }
  }

  private applyLive(id: string, before: OrderView | undefined, after: OrderView, fx: OrderEffects) {
    const a = this.active;
    const systemCancel =
      after.status === 'cancelled' &&
      before?.status !== 'cancelled' &&
      after.cancellationReason !== 'customer';
    // A picker, swap mode or the open cancel dialog closed by a system cancellation (P6-S4,
    // P2-12, P6-C6): the conflict message with focus, then a11y.cancelled, polite (rule 5).
    if (a && systemCancel && (a.screen !== 'order' || a.cancelDialogOpen)) {
      const cancelled = cancelledAnnouncement(after, { followOn: true });
      this.setOutcome(
        id,
        { kind: 'system_cancelled' },
        { afterFocus: cancelled ? [cancelled] : [] },
      );
      return;
    }
    // B1 while the cancel dialog is open (P6-C4): the too-late message with focus replaces the
    // status announcement.
    if (a?.cancelDialogOpen && before?.status === 'received' && after.status !== 'received') {
      this.setOutcome(id, { kind: 'too_late' });
      return;
    }
    // S1 for the item being chosen for, while P6-S or swap mode is open (P6-S4, P2-10): the
    // message takes focus on the order page, so its polite announcement is dropped (never both).
    const closesSwap =
      !!a &&
      a.screen !== 'order' &&
      fx.outcome?.kind === 'window_ended' &&
      fx.outcome.itemId === a.itemId;
    for (const ann of fx.announcements) {
      if (closesSwap && ann.key === 'refund.window_ended') continue;
      this.deps.announce(ann);
    }
    if (fx.outcome) this.setOutcome(id, fx.outcome, { closesSwap });
    if (fx.readyAlert && a?.screen === 'order') {
      this.patch(id, { readyAlert: true });
      this.deps.vibrate();
    }
  }

  /** Release live changes held while an action was in flight. */
  private release(orderId: string, held: OrderEffects[], opts: { outcomes: boolean }) {
    for (const fx of held) {
      for (const ann of fx.announcements) this.deps.announce(ann);
      if (opts.outcomes && fx.outcome) this.setOutcome(orderId, fx.outcome);
      if (fx.readyAlert && this.active?.screen === 'order' && this.active.orderId === orderId) {
        this.patch(orderId, { readyAlert: true });
        this.deps.vibrate();
      }
    }
  }

  private takeHeld(orderId: string): OrderEffects[] {
    const held = this.deferred.get(orderId) ?? [];
    this.deferred.delete(orderId);
    return held;
  }

  /* ------------------------------------------------------------------ customer actions */

  inFlight(orderId: string): InFlight | null {
    return this.session(orderId).inFlight;
  }

  async run(orderId: string, access: OrderAccess, action: CustomerAction): Promise<ActionResult> {
    if (this.session(orderId).inFlight) return { kind: 'refused', reason: 'busy' };
    const requestId = newId();
    const before = this.deps.client.getState().orders[orderId] ?? null;
    this.deferred.delete(orderId);
    this.patch(orderId, { inFlight: { action, requestId, lost: false, before } });
    let reply: Reply;
    try {
      reply = await this.deps.client.request({
        type: 'customer_action',
        requestId,
        access,
        action,
      });
    } catch (err) {
      if (err instanceof ConnectionLostError) return this.lose(orderId);
      this.patch(orderId, { inFlight: null });
      this.deferred.delete(orderId);
      return { kind: 'not_connected' };
    }
    if (reply.type === 'result' && reply.ok) {
      const held = this.takeHeld(orderId);
      this.patch(orderId, { inFlight: null });
      this.release(orderId, held, { outcomes: true });
      return { kind: 'ok' };
    }
    if (reply.type === 'result' && !reply.ok) {
      const r = reply.refusal;
      if (r.kind === 'failed') {
        console.error('[phone] customer action failed on the server', r);
        return this.afterFailure(orderId, access, action, before);
      }
      const held = this.takeHeld(orderId);
      this.patch(orderId, { inFlight: null });
      const order = this.deps.client.getState().orders[orderId];
      switch (r.kind) {
        case 'cancel_too_late':
          this.setOutcome(orderId, { kind: 'too_late' });
          return { kind: 'refused', reason: r.kind };
        case 'already_refunded':
          this.setOutcome(orderId, { kind: 'already_refunded', item: r.itemName });
          return { kind: 'refused', reason: r.kind };
        case 'order_cancelled': {
          if (r.reason === 'customer') {
            this.release(orderId, held, { outcomes: true });
            return { kind: 'refused', reason: r.kind };
          }
          const cancelled = order ? cancelledAnnouncement(order, { followOn: true }) : null;
          this.setOutcome(
            orderId,
            { kind: 'system_cancelled' },
            { afterFocus: cancelled ? [cancelled] : [] },
          );
          return { kind: 'refused', reason: r.kind };
        }
        case 'duplicate':
          this.release(orderId, held, { outcomes: true });
          return { kind: 'refused', reason: r.kind };
        default:
          break;
      }
      if (isCustomerChangeNotApplied(r)) {
        // Logged for diagnosis; the customer never sees the code or detail.
        console.warn('[phone] customer change not applied', r);
        if (customerActionRefusalKey(r) === 'action.order_not_found') {
          this.orderNotFound(orderId);
          return { kind: 'refused', reason: r.kind };
        }
        // P6-27: the order the refusal carries is already applied (SyncClient). Live changes
        // that arrived as their own events keep their usual announcements (rule 2).
        this.release(orderId, held, { outcomes: false });
        this.setOutcome(orderId, { kind: 'not_applied' });
        return { kind: 'refused', reason: r.kind };
      }
      console.error('[phone] customer action refused', r);
      this.release(orderId, held, { outcomes: true });
      return { kind: 'refused', reason: r.kind };
    }
    // An `error` reply to a customer action: handled as `failed` (flow §10, build notes gap).
    console.error('[phone] customer action error', reply);
    return this.afterFailure(orderId, access, action, before);
  }

  /** The reply never came (P6-N4): keep the progress until the next snapshot decides. */
  private lose(orderId: string): ActionResult {
    this.patch(orderId, (s) => ({ inFlight: s.inFlight ? { ...s.inFlight, lost: true } : null }));
    this.deferred.delete(orderId);
    return { kind: 'lost' };
  }

  /**
   * P6-28: `failed` (or an `error` reply). The progress stays while the order is fetched again,
   * then (a) the change's usual result, (b) `action.failed`, or (c) `action.not_applied`.
   */
  private async afterFailure(
    orderId: string,
    access: OrderAccess,
    action: CustomerAction,
    before: OrderView | null,
  ): Promise<ActionResult> {
    let fetched;
    try {
      fetched = await this.deps.client.fetchOrder(access);
    } catch {
      // The connection dropped before the fetch completed (or was already gone): P6-N4.
      return this.lose(orderId);
    }
    const held = this.takeHeld(orderId);
    this.patch(orderId, { inFlight: null });
    if (fetched.kind === 'not_found') {
      this.orderNotFound(orderId);
      return { kind: 'refused', reason: 'not_found' };
    }
    const order = this.deps.client.getState().orders[orderId] ?? fetched.order;
    const success = actionSuccess(action, before, order);
    if (success) {
      // (a) Made after all: the usual result. The held broadcast carries it when it reached this
      // socket; otherwise it is built from the fetched order.
      this.release(orderId, held, { outcomes: true });
      const said = held.some((fx) => fx.announcements.some((a) => a.key === 'a11y.cancelled'));
      const shown = this.session(orderId).outcome;
      if (success.kind === 'cancelled') {
        const a = cancelledAnnouncement(order);
        if (a && !said) this.deps.announce(a);
      } else if (shown?.kind !== success.outcome.kind) {
        this.setOutcome(orderId, success.outcome);
      }
      return { kind: 'ok' };
    }
    const stillOffered = actionStillOffered(action, order, this.deps.client.now());
    const key = customerActionRefusalKey({ kind: 'failed' }, { stillOffered });
    this.release(orderId, held, { outcomes: false });
    this.setOutcome(orderId, { kind: key === 'action.failed' ? 'action_failed' : 'not_applied' });
    return { kind: 'refused', reason: 'failed' };
  }
}

export const closeMessageLabel = phoneCopy['common.close_message.a11y'];
