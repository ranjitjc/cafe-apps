/**
 * Barista actions and their results (contract §4 B and C rows; tablet flow §2.12, §2.15;
 * design system patterns.md §15, §18).
 *
 * Every action carries the status the tablet showed (§5.7) and a requestId. The server's state
 * is the only truth: a success is shown by the order update that arrives before the result;
 * this class only keeps what the screen needs around a request:
 *  - `pending`     the action whose request is running (its button loads, the card's others wait)
 *  - `inline`      one inline order message per order (T1f-1, T1f-3, OC-15, OC-16, OC-20, OC-24,
 *                  OC-34, OC-48, T3-6), shown on its card and in T2 while open. The rules are the
 *                  shared `nextInlineMessages` (@levelbrew/orders, flow §2.15 "what clears them"):
 *                  cleared when the next action on that order succeeds (or is a quiet duplicate),
 *                  replaced when it is refused or fails, kept while it runs; cleared by an order
 *                  change only when the message is no longer true; never by a timer. Opening T2,
 *                  blocked taps, other orders and menu actions send it nothing. In memory only,
 *                  so a reload clears it (rule 6).
 *                  A duplicate tap (T1f-2) is refused quietly: nothing is shown.
 *  - `retry`       "Try again" for a failure message (T1f-3, OC-24): repeats the same request
 *                  with the same requestId; the card's own button for that action does the same.
 *  - `page`        the page-level message when the order has left the board (OC-31; OC-34):
 *                  cleared by the next action anywhere. Its announce mode is chosen when it
 *                  appears and never switched (DS 0.6.4): `focus` for OC-31, and for OC-34 when
 *                  focus was still on that order's card; otherwise `alert`.
 *  - `rechecking`  no reply while connected: the result is unknown, so the tablet re-fetches
 *                  (a second hello) before allowing another tap.
 *  - dropped requests (the connection went before the reply) are settled on the reconnect
 *    snapshot: if the order shows the action didn't apply, the refusal message is shown (OC-34);
 *    a success that never arrived is never shown.
 */
import {
  boardGroup,
  fill,
  inlineMessageLines,
  nextInlineMessages,
  tabletCopy,
  type BaristaAction,
  type BaristaRefusal,
  type InlineMessageEvent,
  type InlineMessages,
  type OrderView,
  type UnavailableTarget,
} from '@levelbrew/orders';
import type { BaristaActionName } from '@levelbrew/design-system';
import { newId } from '../config.ts';
import type { OrderEvent, Reply, SnapshotEvent, TabletConnection } from '../sync/connection.ts';

/** "Try again" for an inline failure message. */
export interface RetryInfo {
  run: () => void;
  /** The action it repeats: the card's own button for it does the same (OC-24). */
  action: BaristaActionName;
  retrying: boolean;
}

/** A page-level refusal (the order has left the board). */
export interface PageMessage {
  /** A new id for every message, so a replacement is a new element (and focuses again). */
  id: number;
  orderId: string;
  lines: string[];
  /** components.md §9: `focus` (no role, tabindex -1, focused) or `alert` (never focused). */
  mode: 'focus' | 'alert';
  retry?: RetryInfo;
}

/** The Menu screen's failure (T5-7). */
export interface MenuMessage {
  lines: string[];
  retry: () => void;
}

export interface ActionsState {
  pending: Record<string, BaristaActionName>;
  rechecking: Record<string, BaristaActionName>;
  inline: InlineMessages;
  retry: Record<string, RetryInfo>;
  page: PageMessage | null;
  /** Menu entries whose Make available request is running (T5-5), by target key. */
  menuPending: Record<string, true>;
  /** T5-7: a Menu screen action failed. */
  menuError: MenuMessage | null;
}

export interface ActionsUi {
  toast: (t: {
    message: string;
    action?: { label: string; ariaLabel?: string; onClick: () => void };
  }) => void;
  touch: (orderId: string) => void;
  /** Focus is still on this order's card or T2 (OC-34 page-level mode). */
  focusIsOn: (orderId: string) => boolean;
}

export type MenuOutcome =
  | { kind: 'ok' }
  /** Refused because the order changed first (T3-6): an inline order message in T2. */
  | { kind: 'refused' }
  | { kind: 'duplicate' }
  | { kind: 'failed' };

interface Unresolved {
  before: OrderView;
  name: BaristaActionName;
}

export const targetKey = (t: UnavailableTarget) =>
  t.kind === 'menu_item' ? `item:${t.menuItemId}` : `option:${t.optionId}`;

const empty: ActionsState = {
  pending: {},
  rechecking: {},
  inline: {},
  retry: {},
  page: null,
  menuPending: {},
  menuError: null,
};

function omit<T>(rec: Record<string, T>, key: string): Record<string, T> {
  if (!(key in rec)) return rec;
  const next = { ...rec };
  delete next[key];
  return next;
}

const FAILED: BaristaRefusal = { kind: 'failed' };

export class ActionsController {
  private state: ActionsState = empty;
  private readonly listeners = new Set<() => void>();
  private unresolved: Unresolved[] = [];
  private pageId = 0;
  /** Bumps when the tablet is signed out: answers to taps sent before that are dropped. */
  private epoch = 0;
  ui: ActionsUi = { toast: () => {}, touch: () => {}, focusIsOn: () => false };

  constructor(private readonly conn: TabletConnection) {
    conn.onSnapshot((e) => this.handleSnapshot(e));
    conn.onOrder((e) => this.handleOrder(e));
    conn.onSignedOut(() => this.signOut());
  }

  /**
   * Signed out (passcode.md 2.3 C.3 and C.6): every tap in flight, open message and retry is
   * dropped. Nothing is queued or retried; after signing in the list shows the server's truth.
   */
  signOut() {
    this.epoch++;
    this.unresolved = [];
    this.pageId++;
    this.set({ ...empty });
  }

  getState = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  private set(patch: Partial<ActionsState>) {
    this.state = { ...this.state, ...patch };
    for (const l of this.listeners) l();
  }

  private current(orderId: string): OrderView | undefined {
    return this.conn.getState().orders[orderId];
  }

  private onBoard(o: OrderView | undefined): boolean {
    return !!o && boardGroup(o, this.conn.serverNow()) !== 'finished_today';
  }

  /** Apply one event to the inline messages; a cleared message takes its "Try again" with it. */
  private inline(event: InlineMessageEvent, retry?: RetryInfo) {
    const inline = nextInlineMessages(this.state.inline, event);
    let next = retry ? { ...this.state.retry, [event.orderId]: retry } : this.state.retry;
    if (!retry && event.type === 'action_refused') next = omit(next, event.orderId);
    if (!inline[event.orderId]) next = omit(next, event.orderId);
    if (inline !== this.state.inline || next !== this.state.retry)
      this.set({ inline, retry: next });
  }

  /** The barista's next action anywhere clears the page-level message (patterns.md §18). */
  private clearPage() {
    if (this.state.page) this.set({ page: null });
  }

  /**
   * A refused or failed action on `orderId`: inline while its card is on the board, else
   * page-level (OC-31, OC-34). `late`: the result came with the reconnect snapshot (OC-34), so
   * the page-level message takes focus only if focus is still on that order.
   */
  private refused(
    orderId: string,
    refusal: BaristaRefusal,
    order: OrderView,
    opts: { retry?: RetryInfo; late?: boolean } = {},
  ) {
    if (this.onBoard(this.current(orderId) ?? order)) {
      this.inline({ type: 'action_refused', orderId, refusal, order }, opts.retry);
      return;
    }
    this.inline({ type: 'order_removed', orderId });
    const event = nextInlineMessages({}, { type: 'action_refused', orderId, refusal, order });
    const message = event[orderId];
    if (!message) return; // a duplicate: nothing shown
    const lines = inlineMessageLines(message, order);
    const mode = !opts.late || this.ui.focusIsOn(orderId) ? 'focus' : 'alert';
    this.set({
      page: {
        id: ++this.pageId,
        orderId,
        lines,
        mode,
        ...(opts.retry ? { retry: opts.retry } : {}),
      },
    });
  }

  /* ------------------------------------------------------------------------------------ */
  /* Order actions                                                                          */
  /* ------------------------------------------------------------------------------------ */

  run(order: OrderView, name: BaristaActionName): void {
    if (this.state.pending[order.id] || this.state.rechecking[order.id]) return;
    // After a failure, the card's own button for the same action does what "Try again" does.
    const retry = this.state.retry[order.id];
    if (retry && retry.action === name) return retry.run();
    this.clearPage();
    this.ui.touch(order.id);
    const requestId = newId();
    void this.send(order, name, requestId);
  }

  private message(order: OrderView, name: BaristaActionName) {
    if (name === 'acknowledge') {
      return {
        type: 'acknowledge' as const,
        orderId: order.id,
        changeIds: order.changesToCheck.map((c) => c.id),
      };
    }
    const action: BaristaAction =
      name === 'undo'
        ? order.undo?.action === 'mark_ready'
          ? 'undo_mark_ready'
          : 'undo_start_making'
        : name;
    return {
      type: 'barista_action' as const,
      orderId: order.id,
      action,
      expectedStatus: order.status,
    };
  }

  private async send(
    order: OrderView,
    name: BaristaActionName,
    requestId: string,
    retrying = false,
  ): Promise<void> {
    const msg = this.message(order, name);
    this.set({ pending: { ...this.state.pending, [order.id]: name } });
    if (retrying) this.setRetrying(order.id, true);
    const epoch = this.epoch;
    const reply = await this.conn.request(msg, requestId);
    if (epoch !== this.epoch) return; // signed out meanwhile: the tap is dropped, not retried
    this.set({ pending: omit(this.state.pending, order.id) });
    if (retrying) this.setRetrying(order.id, false);
    this.handleReply(order, name, requestId, reply);
  }

  private setRetrying(orderId: string, retrying: boolean) {
    const r = this.state.retry[orderId];
    if (r) this.set({ retry: { ...this.state.retry, [orderId]: { ...r, retrying } } });
    const page = this.state.page;
    if (page?.orderId === orderId && page.retry)
      this.set({ page: { ...page, retry: { ...page.retry, retrying } } });
  }

  private handleReply(order: OrderView, name: BaristaActionName, requestId: string, reply: Reply) {
    const retry: RetryInfo = {
      action: name,
      retrying: false,
      run: () => {
        if (this.state.pending[order.id] || this.state.rechecking[order.id]) return;
        this.ui.touch(order.id);
        void this.send(order, name, requestId, true);
      },
    };
    const failed = () => this.refused(order.id, FAILED, this.current(order.id) ?? order, { retry });

    switch (reply.kind) {
      case 'result': {
        const m = reply.message;
        if (m.ok) {
          // Success (also a successful "Try again"): its message clears (§2.15 rule 2).
          this.inline({ type: 'action_succeeded', orderId: order.id });
          if (this.state.page?.orderId === order.id && this.state.page.retry)
            this.set({ page: null });
          if (name === 'mark_picked_up')
            this.ui.toast({
              message: fill(tabletCopy['picked_up.moved'], { n: order.orderNumber }),
            });
          return;
        }
        if (m.refusal.kind === 'failed') return failed();
        const now = m.order ?? this.current(order.id) ?? order;
        // A duplicate (§5.7) clears quietly; conflicts and late Undo replace the message.
        return this.refused(order.id, m.refusal, now);
      }
      case 'error':
        return failed();
      case 'timeout': {
        failed();
        // The result is unknown: fetch again before another tap (tablet flow §2.15).
        if (this.conn.recheck())
          this.set({ rechecking: { ...this.state.rechecking, [order.id]: name } });
        return;
      }
      case 'dropped':
        this.unresolved.push({ before: order, name });
        return;
      case 'offline':
        return;
    }
  }

  /** Rule 5: the order changed on its own; the message goes only if it is no longer true. */
  private handleOrder(e: OrderEvent) {
    this.inline({
      type: 'order_changed',
      orderId: e.order.id,
      order: e.order,
      actionPending: !!this.state.pending[e.order.id],
    });
  }

  private handleSnapshot(e: SnapshotEvent) {
    if (Object.keys(this.state.rechecking).length) this.set({ rechecking: {} });
    const byId = new Map(e.orders.map((o) => [o.id, o]));
    // The state fetched after a reconnect (or a re-check) is an order change (rule 5, rule 6).
    for (const id of Object.keys(this.state.inline)) {
      const o = byId.get(id);
      this.inline(
        o
          ? {
              type: 'order_changed',
              orderId: id,
              order: o,
              actionPending: !!this.state.pending[id],
            }
          : { type: 'order_removed', orderId: id },
      );
    }
    if (e.kind === 'first' || !this.unresolved.length) return;
    const list = this.unresolved;
    this.unresolved = [];
    for (const u of list) {
      const now = byId.get(u.before.id);
      if (!now) continue;
      if (applied(u.name, u.before, now)) {
        this.inline({ type: 'action_succeeded', orderId: now.id });
        continue;
      }
      this.refused(now.id, { kind: 'conflict', status: now.status }, now, { late: true });
    }
  }

  /* ------------------------------------------------------------------------------------ */
  /* Menu actions (B6 from T3, B8 from T6, B9 from T5)                                       */
  /* ------------------------------------------------------------------------------------ */

  /**
   * Mark unavailable (T3 or T6). The dialog shows progress and a failure (T3-5, T6-5). From T3,
   * confirming is an action on that order (§2.15 rule 2): success clears its message, and a
   * refusal becomes its inline message in T2 (T3-6).
   */
  async markUnavailable(
    target: UnavailableTarget,
    fromOrder: { orderId: string; itemId: string } | undefined,
    requestId: string,
  ): Promise<MenuOutcome> {
    this.clearPage();
    this.set({ menuError: null });
    if (fromOrder) this.ui.touch(fromOrder.orderId);
    const epoch = this.epoch;
    const reply = await this.conn.request(
      { type: 'mark_unavailable', target, ...(fromOrder ? { fromOrder } : {}) },
      requestId,
    );
    if (reply.kind !== 'result' || epoch !== this.epoch) return { kind: 'failed' };
    const m = reply.message;
    if (m.ok || m.refusal.kind === 'duplicate') {
      if (fromOrder) this.inline({ type: 'action_succeeded', orderId: fromOrder.orderId });
      return { kind: m.ok ? 'ok' : 'duplicate' };
    }
    if (m.refusal.kind === 'failed') return { kind: 'failed' };
    const order = fromOrder ? (m.order ?? this.current(fromOrder.orderId)) : undefined;
    if (
      fromOrder &&
      order &&
      (m.refusal.kind === 'conflict' || m.refusal.kind === 'undo_too_late')
    ) {
      this.refused(fromOrder.orderId, m.refusal, order);
      return { kind: 'refused' };
    }
    // The server answers `invalid` ("unknown order") when the order has already left the open
    // orders (canceled or picked up) before this tap arrived. For the barista that is the same
    // thing as a conflict: the order changed first (T3-6). Raised as a question for the shared
    // machine (build notes); the tablet reads it by the order the reply carries.
    if (
      fromOrder &&
      order &&
      m.refusal.kind === 'invalid' &&
      m.order &&
      (order.status === 'cancelled' || order.status === 'picked_up')
    ) {
      this.refused(fromOrder.orderId, { kind: 'conflict', status: order.status }, order);
      return { kind: 'refused' };
    }
    return { kind: 'failed' };
  }

  /** Make available (T5, or the T1f-4 toast shortcut): one tap, no dialog (§2.11 step 4). */
  async makeAvailable(target: UnavailableTarget, name: string, requestId = newId()) {
    const key = targetKey(target);
    if (this.state.menuPending[key]) return;
    this.clearPage();
    this.set({ menuPending: { ...this.state.menuPending, [key]: true }, menuError: null });
    const epoch = this.epoch;
    const reply = await this.conn.request({ type: 'make_available', target }, requestId);
    if (epoch !== this.epoch) return;
    this.set({ menuPending: omit(this.state.menuPending, key) });
    const ok =
      reply.kind === 'result' && (reply.message.ok || reply.message.refusal.kind === 'duplicate');
    if (ok) {
      if (reply.kind === 'result' && reply.message.ok)
        this.ui.toast({
          message: fill(
            tabletCopy[
              target.kind === 'menu_item' ? 'menu.available.item' : 'menu.available.option'
            ],
            target.kind === 'menu_item' ? { 'menu item': name } : { option: name },
          ),
        });
      return;
    }
    if (reply.kind === 'offline') return;
    this.set({
      menuError: {
        lines: [tabletCopy['menu.failed']],
        retry: () => void this.makeAvailable(target, name, requestId),
      },
    });
  }

  /** Leaving the Menu screen clears its failure message (patterns.md §18). */
  clearMenuError() {
    if (this.state.menuError) this.set({ menuError: null });
  }
}

/** Did the action apply? Used for requests whose reply never arrived (OC-34). */
export function applied(name: BaristaActionName, before: OrderView, now: OrderView): boolean {
  switch (name) {
    case 'start_making':
      return ['being_made', 'ready', 'picked_up'].includes(now.status) && now.startedAt !== null;
    case 'mark_ready':
      return now.status === 'ready' || now.status === 'picked_up';
    case 'mark_picked_up':
      return now.status === 'picked_up';
    case 'undo':
      return before.undo?.action === 'mark_ready'
        ? now.status === 'being_made'
        : now.status === 'received';
    case 'add_time':
      return Date.parse(now.readyBy) > Date.parse(before.readyBy);
    case 'acknowledge': {
      const ids = new Set(now.changesToCheck.map((c) => c.id));
      return before.changesToCheck.every((c) => !ids.has(c.id));
    }
  }
}
