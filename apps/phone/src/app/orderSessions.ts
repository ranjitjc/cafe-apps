/**
 * The live order page's state that must outlive one screen (P6, P6-S and P2 in swap mode share
 * it): the outcome message, the in-page Ready alert, and the customer action in flight.
 *
 *  - Announcements and outcome messages are made only while one of the order's own screens is
 *    open (§5.4 rule 1). The screen registers itself with setActive().
 *  - While a cancel, swap or refund is in flight, the order's live changes are held back and
 *    released when the reply arrives, because on the requesting socket the broadcast arrives
 *    before the result (build notes §9.3 step 6): a refusal replaces them with its own message.
 *  - A refused or interrupted action, or a dialog or picker closed by a change, shows its message
 *    with focus (phone flow §6 item 6): `pendingFocus` asks the order page to focus the message,
 *    and `afterFocus` holds what is announced after that (a11y.cancelled after P6-26).
 *  - If the connection drops before the reply (P6-N4) the progress stays until the next snapshot,
 *    which decides: Cancelled → "Order {n} was cancelled: {reason}." with focus; otherwise the
 *    current state, with nothing claimed.
 */
import { phoneCopy, reasonLabel, type OrderView } from '@kirks/orders';
import { createStore, type Store } from '../lib/store.ts';
import { newId } from '../lib/storage.ts';
import {
  ConnectionLostError,
  type OrderAccess,
  type SyncClient,
  type SyncEvent,
} from '../sync/SyncClient.ts';
import {
  cancelledAnnouncement,
  outcomeText,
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
}

export interface Session {
  outcome: Outcome | null;
  pendingFocus: boolean;
  afterFocus: Announcement[];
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
  pendingFocus: false,
  afterFocus: [],
  readyAlert: false,
  inFlight: null,
});

export interface OrderSessionDeps {
  client: SyncClient;
  announce: (a: Announcement) => void;
  formatters: () => Formatters;
  vibrate: () => void;
}

export class OrderSessions {
  readonly store: Store<Record<string, Session>> = createStore({});
  private active: ActiveOrderScreen | null = null;
  private deferred = new Map<string, OrderEffects[]>();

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

  /** The customer left the order page: outcome messages go (P6-14, P6-16). */
  leaveOrderPages(): void {
    this.store.set((all) => {
      const next: Record<string, Session> = {};
      for (const [id, s] of Object.entries(all))
        next[id] = { ...s, outcome: null, pendingFocus: false, afterFocus: [], readyAlert: false };
      return next;
    });
  }

  dismissOutcome(orderId: string): void {
    this.patch(orderId, { outcome: null, pendingFocus: false });
  }

  setOutcome(orderId: string, outcome: Outcome, focus: boolean, afterFocus: Announcement[] = []) {
    this.patch(orderId, { outcome, pendingFocus: focus, afterFocus });
  }

  requestOutcomeFocus(orderId: string): void {
    if (this.session(orderId).outcome) this.patch(orderId, { pendingFocus: true });
  }

  /** The order page focused the message: returns what to announce after it. */
  focusTaken(orderId: string): Announcement[] {
    const after = this.session(orderId).afterFocus;
    this.patch(orderId, { pendingFocus: false, afterFocus: [] });
    return after;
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
        this.patch(id, { inFlight: null });
        if (
          after.status === 'cancelled' &&
          before?.status !== 'cancelled' &&
          after.cancellationReason
        ) {
          // P6-N4: the message names the reason, so a11y.cancelled is not used.
          this.setOutcome(
            id,
            {
              kind: 'cancelled_while_offline',
              n: after.orderNumber,
              reasonLabel: reasonLabel(after.cancellationReason, 'customer'),
            },
            true,
          );
          return;
        }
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
    // P2-12, P6-C6): the conflict message with focus, then the cancelled announcement.
    if (a && systemCancel && (a.screen !== 'order' || a.cancelDialogOpen)) {
      const cancelled = cancelledAnnouncement(after);
      this.setOutcome(id, { kind: 'system_cancelled' }, true, cancelled ? [cancelled] : []);
      return;
    }
    // B1 while the cancel dialog is open (P6-C4): the too-late message with focus replaces the
    // status announcement.
    if (a?.cancelDialogOpen && before?.status === 'received' && after.status !== 'received') {
      this.setOutcome(id, { kind: 'too_late' }, true);
      return;
    }
    // S1 for the item being chosen for, while P6-S or swap mode is open (P6-S4, P2-10): the
    // message gets focus on the order page, so it isn't also announced.
    const closesPicker =
      a &&
      a.screen !== 'order' &&
      fx.outcome?.kind === 'window_ended' &&
      fx.outcome.itemId === a.itemId;
    const focusedText =
      closesPicker && fx.outcome ? outcomeText(fx.outcome, this.deps.formatters()) : null;
    for (const ann of fx.announcements) {
      if (ann.text === focusedText) continue; // rule 3: focus reads it
      this.deps.announce(ann);
    }
    if (fx.outcome) this.setOutcome(id, fx.outcome, !!closesPicker);
    if (fx.readyAlert && a?.screen === 'order') {
      this.patch(id, { readyAlert: true });
      this.deps.vibrate();
    }
  }

  /* ------------------------------------------------------------------ customer actions */

  inFlight(orderId: string): InFlight | null {
    return this.session(orderId).inFlight;
  }

  async run(orderId: string, access: OrderAccess, action: CustomerAction): Promise<ActionResult> {
    if (this.session(orderId).inFlight) return { kind: 'refused', reason: 'busy' };
    const requestId = newId();
    this.deferred.delete(orderId);
    this.patch(orderId, { inFlight: { action, requestId, lost: false } });
    let reply;
    try {
      reply = await this.deps.client.request({
        type: 'customer_action',
        requestId,
        access,
        action,
      });
    } catch (err) {
      if (err instanceof ConnectionLostError) {
        // Keep the progress until the next snapshot decides (P6-N4).
        this.patch(orderId, (s) => ({
          inFlight: s.inFlight ? { ...s.inFlight, lost: true } : null,
        }));
        this.deferred.delete(orderId);
        return { kind: 'lost' };
      }
      this.patch(orderId, { inFlight: null });
      this.deferred.delete(orderId);
      return { kind: 'not_connected' };
    }
    const held = this.deferred.get(orderId) ?? [];
    this.deferred.delete(orderId);
    this.patch(orderId, { inFlight: null });
    const order = this.deps.client.getState().orders[orderId];
    const release = () => {
      for (const fx of held) {
        for (const ann of fx.announcements) this.deps.announce(ann);
        if (fx.outcome) this.setOutcome(orderId, fx.outcome, false);
        if (fx.readyAlert && this.active?.screen === 'order' && this.active.orderId === orderId) {
          this.patch(orderId, { readyAlert: true });
          this.deps.vibrate();
        }
      }
    };
    if (reply.type === 'result' && reply.ok) {
      release();
      return { kind: 'ok' };
    }
    if (reply.type === 'result' && !reply.ok) {
      const r = reply.refusal;
      switch (r.kind) {
        case 'cancel_too_late':
          this.setOutcome(orderId, { kind: 'too_late' }, true);
          return { kind: 'refused', reason: r.kind };
        case 'already_refunded':
          this.setOutcome(orderId, { kind: 'already_refunded', item: r.itemName }, true);
          return { kind: 'refused', reason: r.kind };
        case 'order_cancelled': {
          if (r.reason === 'customer') {
            release();
            return { kind: 'refused', reason: r.kind };
          }
          const cancelled = order ? cancelledAnnouncement(order) : null;
          this.setOutcome(
            orderId,
            { kind: 'system_cancelled' },
            true,
            cancelled ? [cancelled] : [],
          );
          return { kind: 'refused', reason: r.kind };
        }
        case 'duplicate':
          release();
          return { kind: 'refused', reason: r.kind };
        default:
          // invalid / failed / not_found: no customer copy in the deck (gap G-3 in the build notes).
          console.error('[phone] customer action refused', r);
          release();
          return { kind: 'refused', reason: r.kind };
      }
    }
    console.error('[phone] customer action error', reply);
    release();
    return { kind: 'refused', reason: 'error' };
  }
}

export const closeMessageLabel = phoneCopy['common.close_message.a11y'];
