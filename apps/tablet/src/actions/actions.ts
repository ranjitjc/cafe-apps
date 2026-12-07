/**
 * Barista actions and their results (contract §4 B and C rows; tablet flow §2.12, §2.15;
 * design system patterns.md §15, §18).
 *
 * Every action carries the status the tablet showed (§5.7) and a requestId. The server's state
 * is the only truth: a success is shown by the order update that arrives before the result;
 * this class only keeps what the screen needs around a request:
 *  - `pending`     the action whose request is running (its button loads, the card's others wait)
 *  - `card`        a refusal or failure shown inline in that order's card (T1f-1, T1f-3, OC-15,
 *                  OC-16, OC-20, OC-24, OC-34, OC-48). Cleared by the next action on that card,
 *                  or a successful "Try again"; never by a timer.
 *  - `page`        the same message page-level when the order has left the board (OC-31): cleared
 *                  by the next action anywhere.
 *  - `rechecking`  no reply while connected: the result is unknown, so the tablet re-fetches
 *                  (a second hello) before allowing another tap.
 *  - dropped requests (the connection went before the reply) are settled on the reconnect
 *    snapshot: if the order shows the action didn't apply, the refusal message is shown (OC-34);
 *    a success that never arrived is never shown.
 */
import {
  baristaRefusalLines,
  boardGroup,
  fill,
  statusLabel,
  tabletCopy,
  type BaristaAction,
  type OrderView,
  type UnavailableTarget,
} from '@kirks/orders';
import type { BaristaActionName } from '@kirks/design-system';
import type { Reply, SnapshotEvent, TabletConnection } from '../sync/connection.ts';

export interface CardMessage {
  lines: string[];
  /** "Try again" (T1f-3, OC-24): retries the same request with the same requestId. */
  retry?: () => void;
  retrying?: boolean;
  /** The action "Try again" repeats: the card's own button for it does the same (OC-24). */
  action?: BaristaActionName;
  /** Move focus to the banner when it appears (T3-6). Each message gets a new id. */
  focus?: boolean;
  id?: number;
}

export interface ActionsState {
  pending: Record<string, BaristaActionName>;
  rechecking: Record<string, BaristaActionName>;
  card: Record<string, CardMessage>;
  page: CardMessage | null;
  /** Menu entries whose Make available request is running (T5-5), by target key. */
  menuPending: Record<string, true>;
  /** T5-7: a Menu screen action failed. */
  menuError: CardMessage | null;
}

export interface ActionsUi {
  toast: (t: {
    message: string;
    action?: { label: string; ariaLabel?: string; onClick: () => void };
  }) => void;
  touch: (orderId: string) => void;
}

export type MenuOutcome =
  | { kind: 'ok' }
  /** Refused because the order changed first (T3-6): the lines go in a banner on T2. */
  | { kind: 'refused'; lines: string[] }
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
  card: {},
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

export class ActionsController {
  private state: ActionsState = empty;
  private readonly listeners = new Set<() => void>();
  private unresolved: Unresolved[] = [];
  ui: ActionsUi = { toast: () => {}, touch: () => {} };

  constructor(private readonly conn: TabletConnection) {
    conn.onSnapshot((e) => this.handleSnapshot(e));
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

  /** The barista's next action clears the page-level message and this card's message. */
  private clearForAction(orderId: string | null) {
    const card = orderId ? omit(this.state.card, orderId) : this.state.card;
    if (card !== this.state.card || this.state.page) this.set({ card, page: null });
  }

  /** Show refusal lines inline on the card if it is still on the board, else page-level. */
  private place(
    orderId: string,
    lines: string[],
    retry?: { run: () => void; action: BaristaActionName },
  ) {
    const o = this.current(orderId);
    const onBoard = !!o && boardGroup(o, this.conn.serverNow()) !== 'finished_today';
    const message: CardMessage = retry
      ? { lines, retry: retry.run, action: retry.action }
      : { lines };
    if (onBoard) this.set({ card: { ...this.state.card, [orderId]: message } });
    else this.set({ page: message });
  }

  /* ------------------------------------------------------------------------------------ */
  /* Order actions                                                                          */
  /* ------------------------------------------------------------------------------------ */

  run(order: OrderView, name: BaristaActionName): void {
    if (this.state.pending[order.id] || this.state.rechecking[order.id]) return;
    // After a failure, the card's own button for the same action does what "Try again" does.
    const failedMsg = this.state.card[order.id];
    if (failedMsg?.retry && failedMsg.action === name) return failedMsg.retry();
    this.clearForAction(order.id);
    this.ui.touch(order.id);
    const requestId = crypto.randomUUID();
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
    const reply = await this.conn.request(msg, requestId);
    this.set({ pending: omit(this.state.pending, order.id) });
    this.handleReply(order, name, requestId, reply);
  }

  private setRetrying(orderId: string, retrying: boolean) {
    const m = this.state.card[orderId];
    if (m) this.set({ card: { ...this.state.card, [orderId]: { ...m, retrying } } });
    else if (this.state.page) this.set({ page: { ...this.state.page, retrying } });
  }

  private handleReply(order: OrderView, name: BaristaActionName, requestId: string, reply: Reply) {
    const retry = () => {
      if (this.state.pending[order.id] || this.state.rechecking[order.id]) return;
      this.ui.touch(order.id);
      void this.send(order, name, requestId, true);
    };
    const failed = () =>
      this.place(order.id, [fill(tabletCopy['action.failed'], { n: order.orderNumber })], {
        run: retry,
        action: name,
      });

    switch (reply.kind) {
      case 'result': {
        const m = reply.message;
        if (m.ok) {
          // A successful retry clears its message (§2.15).
          this.set({ card: omit(this.state.card, order.id) });
          if (this.state.page?.retry) this.set({ page: null });
          if (name === 'mark_picked_up')
            this.ui.toast({
              message: fill(tabletCopy['picked_up.moved'], { n: order.orderNumber }),
            });
          return;
        }
        if (m.refusal.kind === 'failed') return failed();
        const now = m.order ?? this.current(order.id) ?? order;
        const lines = baristaRefusalLines(m.refusal, now);
        // Duplicate (§5.7) and kinds the tablet never shows: nothing, the card shows the truth.
        this.set({ card: omit(this.state.card, order.id) });
        if (lines) this.place(order.id, lines);
        return;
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

  private handleSnapshot(e: SnapshotEvent) {
    if (Object.keys(this.state.rechecking).length) this.set({ rechecking: {} });
    if (e.kind === 'first' || !this.unresolved.length) return;
    const list = this.unresolved;
    this.unresolved = [];
    for (const u of list) {
      const now = this.conn.getState().orders[u.before.id];
      if (!now || applied(u.name, u.before, now)) continue;
      this.place(now.id, [
        fill(tabletCopy['refusal.barista'], {
          n: now.orderNumber,
          status: statusLabel(now.status),
        }),
      ]);
    }
  }

  /* ------------------------------------------------------------------------------------ */
  /* Menu actions (B6 from T3, B8 from T6, B9 from T5)                                       */
  /* ------------------------------------------------------------------------------------ */

  /** Mark unavailable (T3 or T6). The dialog shows progress and the outcome. */
  async markUnavailable(
    target: UnavailableTarget,
    fromOrder: { orderId: string; itemId: string } | undefined,
    requestId: string,
  ): Promise<MenuOutcome> {
    this.clearForAction(fromOrder?.orderId ?? null);
    this.set({ menuError: null });
    if (fromOrder) this.ui.touch(fromOrder.orderId);
    const reply = await this.conn.request(
      { type: 'mark_unavailable', target, ...(fromOrder ? { fromOrder } : {}) },
      requestId,
    );
    if (reply.kind !== 'result') return { kind: 'failed' };
    const m = reply.message;
    if (m.ok) return { kind: 'ok' };
    if (m.refusal.kind === 'failed') return { kind: 'failed' };
    if (m.refusal.kind === 'duplicate') return { kind: 'duplicate' };
    if (fromOrder) {
      const order = m.order ?? this.current(fromOrder.orderId);
      const lines = order ? baristaRefusalLines(m.refusal, order) : null;
      if (lines) return { kind: 'refused', lines };
    }
    return { kind: 'failed' };
  }

  /** Make available (T5, or the T1f-4 toast shortcut): one tap, no dialog (§2.11 step 4). */
  async makeAvailable(target: UnavailableTarget, name: string, requestId = crypto.randomUUID()) {
    const key = targetKey(target);
    if (this.state.menuPending[key]) return;
    this.clearForAction(null);
    this.set({ menuPending: { ...this.state.menuPending, [key]: true }, menuError: null });
    const reply = await this.conn.request({ type: 'make_available', target }, requestId);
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

  /** A page-level refusal that takes focus (T3-6: the dialog closed, the order changed first). */
  showPage(lines: string[]) {
    this.set({ page: { lines, focus: true, id: ++this.messageId } });
  }
  private messageId = 0;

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
