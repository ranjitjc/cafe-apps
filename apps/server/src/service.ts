/**
 * The order service: the one place orders change (contract ground rule 1).
 *
 * - Holds the in-memory copy of every order, the menu and the access tokens, loaded from SQLite
 *   at start. Every change is written in one SQLite transaction first and copied into memory
 *   only after the commit, so memory and disk always agree.
 * - Every handler is synchronous (node:sqlite and the payment stub are synchronous), so Node runs
 *   each request to completion before the next: requests to an order are applied one at a time,
 *   in arrival order (first request wins, §5.8).
 * - Uses @levelbrew/orders for every rule; it never decides an order transition itself.
 * - After any refund it refunds through the payment stub and calls `confirmRefund` (S7).
 * - Refusals still carry the ticked order and its events (timer changes made at the same
 *   moment), and those are saved and broadcast like any other change.
 */
import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import {
  acknowledge,
  applyBarista,
  applyCustomer,
  atClockTime,
  businessDay,
  checkCheckout,
  closingSweep,
  confirmRefund,
  createOrder,
  EXPECTED_STATUS,
  findMenuItem,
  makeAvailable,
  markUnavailable,
  nextTimerAt,
  orderingState,
  tick,
  toBaristaView,
  toCustomerView,
  toIso,
  type CheckoutResultMessage,
  type ClientMessage,
  type DomainEvent,
  type MachineContext,
  type Menu,
  type Order,
  type OrderingState,
  type OrdersConfig,
  type OrderView,
  type ResultMessage,
  type UnavailableTarget,
  type WireRefusal,
} from '@levelbrew/orders';
import type { Clock } from './clock.ts';
import type { Logger } from './logger.ts';
import type { PaymentProvider } from './payment.ts';
import type { Store } from './store.ts';

export type Role = 'customer' | 'barista';

type Msg<T extends ClientMessage['type']> = Extract<ClientMessage, { type: T }>;
export type CheckoutOutcome = CheckoutResultMessage['outcome'];
export type Reply = ResultMessage | CheckoutResultMessage;

/** One changed order and what happened to it. */
export interface Change {
  order: Order;
  events: DomainEvent[];
}

/** What the hub must broadcast after a request or a timer. */
export interface Effects {
  orders: Change[];
  menu?: { menu: Menu; events: DomainEvent[] };
  /** The ordering state (open/closed, paused) changed: broadcast `ordering_updated`. */
  ordering?: boolean;
}

export interface Outcome {
  reply: Reply;
  effects: Effects;
  /** Orders the requesting phone should now watch (after checkout). */
  watch?: string[];
}

/** Stored checkout outcome; `created` stores only the order id (the reply is rebuilt). */
type StoredOutcome =
  | Exclude<CheckoutOutcome, { kind: 'created' | 'unknown' }>
  | {
      kind: 'created';
      orderId: string;
    };

const META_CLOCK_OFFSET = 'clock_offset_ms';
const ACTIVE = new Set(['received', 'being_made', 'ready']);
const MAKING = new Set(['received', 'being_made']);
const noEffects = (): Effects => ({ orders: [] });

export interface ServiceOptions {
  store: Store;
  clock: Clock;
  config: OrdersConfig;
  payment: PaymentProvider;
  log: Logger;
  /** Used when the database has no menu yet. */
  seedMenu: Menu;
}

export class OrderService {
  private readonly store: Store;
  private readonly clock: Clock;
  readonly config: OrdersConfig;
  private readonly payment: PaymentProvider;
  private readonly log: Logger;

  private orders = new Map<string, Order>();
  private dayOf = new Map<string, string>();
  private access = new Map<string, string>();
  private menuState: Menu;

  /** Ordering pause (S5, S6, OQ 8): barista connections with a snapshot. */
  private baristas = 0;
  private offlineSince: number;
  private paused = false;
  private lastOrdering = '';

  constructor(opts: ServiceOptions) {
    this.store = opts.store;
    this.clock = opts.clock;
    this.config = opts.config;
    this.payment = opts.payment;
    this.log = opts.log;
    for (const { order, businessDay: day } of this.store.loadOrders()) {
      this.orders.set(order.id, order);
      this.dayOf.set(order.id, day);
    }
    this.access = this.store.loadAccess();
    const stored = this.store.loadMenu();
    this.menuState = stored ?? opts.seedMenu;
    if (!stored) this.store.saveMenu(opts.seedMenu, this.nowIso());
    // No tablet has connected yet: the pause count starts at server start.
    this.offlineSince = +this.clock.now();
    this.lastOrdering = JSON.stringify(this.ordering());
    this.store.pruneReplies(toIso(this.clock.wall() - 2 * 24 * 3600_000));
  }

  /* ------------------------------------------------------------------ reads */

  get menu(): Menu {
    return this.menuState;
  }

  get orderCount(): number {
    return this.orders.size;
  }

  order(id: string): Order | undefined {
    return this.orders.get(id);
  }

  ordering(): OrderingState {
    return orderingState(this.clock.now(), this.config, this.paused);
  }

  /** Barista: the whole business day plus anything still open. Customer: its watched orders. */
  snapshotOrders(role: Role, watched: Set<string>): OrderView[] {
    const today = businessDay(this.clock.now(), this.config.timeZone);
    const list = [...this.orders.values()]
      .filter((o) =>
        role === 'barista'
          ? this.dayOf.get(o.id) === today || ACTIVE.has(o.status)
          : watched.has(o.id),
      )
      .sort((a, b) => a.placedAt.localeCompare(b.placedAt));
    return list.map((o) => this.view(o, role));
  }

  view(order: Order, role: Role): OrderView {
    return role === 'barista' ? toBaristaView(order) : toCustomerView(order);
  }

  /** The order, if the token is right. Constant-time compare; tokens are never logged. */
  verifyAccess(access: { orderId: string; token: string }): Order | null {
    const expected = this.access.get(access.orderId);
    const order = this.orders.get(access.orderId);
    if (!expected || !order) return null;
    const a = Buffer.from(expected);
    const b = Buffer.from(access.token);
    return a.length === b.length && timingSafeEqual(a, b) ? order : null;
  }

  cachedReply(requestKey: string): unknown {
    return this.store.getReply(requestKey);
  }

  cacheReply(requestKey: string, reply: unknown): void {
    this.store.saveReply(requestKey, reply, this.nowIso());
  }

  /* ------------------------------------------------------------------ checkout (C1, C2, C2a, 5.6, 5.7) */

  checkout(msg: Msg<'checkout'>): Outcome {
    const existing = this.store.getCheckout(msg.checkoutKey);
    if (existing) {
      // Same key: the same result every time, never a second charge (5.7).
      const outcome = this.replay(existing.outcome as StoredOutcome);
      return {
        reply: this.checkoutReply(msg, outcome),
        effects: noEffects(),
        watch: outcome.kind === 'created' ? [outcome.order.id] : [],
      };
    }
    const now = this.clock.now();
    const check = checkCheckout(msg, {
      now,
      config: this.config,
      menu: this.menuState,
      paused: this.paused,
    });
    if (!check.ok) {
      const stored: StoredOutcome = { kind: 'refused', refusal: check.refusal };
      this.store.saveCheckout(msg.checkoutKey, stored, null, toIso(now));
      this.log.info(`checkout refused (${check.refusal.code}), not charged`);
      return { reply: this.checkoutReply(msg, stored), effects: noEffects() };
    }
    const charge = this.payment.charge(msg.checkoutKey, check.total);
    if (!charge.ok) {
      const stored: StoredOutcome = { kind: 'payment_failed' };
      this.store.saveCheckout(msg.checkoutKey, stored, null, toIso(now));
      this.log.info('checkout: payment declined (stub), no order');
      return { reply: this.checkoutReply(msg, stored), effects: noEffects() };
    }
    const day = businessDay(now, this.config.timeZone);
    const id = randomUUID();
    const order = createOrder({
      id,
      orderNumber: this.nextOrderNumber(day),
      request: msg,
      priced: check,
      now,
      activeOrders: [...this.orders.values()].filter((o) => MAKING.has(o.status)).length,
      config: this.config,
      itemId: (i) => `${id.slice(0, 8)}-${i + 1}`,
    });
    const token = randomBytes(24).toString('base64url');
    this.commit([{ order, day }], () => {
      this.store.saveAccess(id, token);
      this.store.saveCheckout(msg.checkoutKey, { kind: 'created', orderId: id }, id, toIso(now));
    });
    this.access.set(id, token);
    this.log.info(
      `order ${order.orderNumber} created (${order.pickup.kind === 'asap' ? 'ASAP' : `pickup ${order.pickup.time}`})`,
    );
    return {
      reply: this.checkoutReply(msg, {
        kind: 'created',
        access: { orderId: id, token },
        order: toCustomerView(order),
      }),
      effects: { orders: [{ order, events: [{ type: 'order_created', orderId: id }] }] },
      watch: [id],
    };
  }

  /** Checking payment (5.6): the stored outcome for the key, or `unknown` if it never arrived. */
  checkoutStatus(msg: Msg<'checkout_status'>): Outcome {
    const existing = this.store.getCheckout(msg.checkoutKey);
    const outcome: CheckoutOutcome = existing
      ? this.replay(existing.outcome as StoredOutcome)
      : { kind: 'unknown' };
    return {
      reply: this.checkoutReply(msg, outcome),
      effects: noEffects(),
      watch: outcome.kind === 'created' ? [outcome.order.id] : [],
    };
  }

  private replay(stored: StoredOutcome): CheckoutOutcome {
    if (stored.kind !== 'created') return stored;
    const order = this.orders.get(stored.orderId);
    const token = this.access.get(stored.orderId);
    if (!order || !token) throw new Error('checkout points at a missing order');
    return {
      kind: 'created',
      access: { orderId: order.id, token },
      order: toCustomerView(order),
    };
  }

  private checkoutReply(
    msg: { requestId: string; checkoutKey: string },
    outcome: CheckoutOutcome,
  ): CheckoutResultMessage {
    return {
      type: 'checkout_result',
      requestId: msg.requestId,
      checkoutKey: msg.checkoutKey,
      outcome,
    };
  }

  private nextOrderNumber(day: string): number {
    let max = 0;
    for (const [id, d] of this.dayOf)
      if (d === day) max = Math.max(max, this.orders.get(id)!.orderNumber);
    return max + 1;
  }

  /* ------------------------------------------------------------------ customer actions (C3 to C6) */

  customerAction(msg: Msg<'customer_action'>, requestKey: string): Outcome {
    const order = this.verifyAccess(msg.access);
    if (!order) return this.refuseNotFound(msg.requestId, requestKey);
    const r = applyCustomer(order, msg.action, { ...this.ctx(), menu: this.menuState });
    return this.finishOrderCommand(order, r, msg.requestId, requestKey, 'customer');
  }

  /* ------------------------------------------------------------------ barista actions (B1 to B5, B7, Got it) */

  baristaAction(msg: Msg<'barista_action'>, requestKey: string): Outcome {
    const order = this.orders.get(msg.orderId);
    if (!order) return this.refuseNotFound(msg.requestId, requestKey);
    if (!EXPECTED_STATUS[msg.action].includes(msg.expectedStatus)) {
      return this.reply(requestKey, noEffects(), {
        type: 'result',
        requestId: msg.requestId,
        ok: false,
        refusal: { kind: 'invalid', detail: `${msg.action} never expects ${msg.expectedStatus}` },
        order: toBaristaView(order),
      });
    }
    const r = applyBarista(order, msg.action, this.ctx());
    return this.finishOrderCommand(order, r, msg.requestId, requestKey, 'barista');
  }

  acknowledge(msg: Msg<'acknowledge'>, requestKey: string): Outcome {
    const order = this.orders.get(msg.orderId);
    if (!order) return this.refuseNotFound(msg.requestId, requestKey);
    const r = acknowledge(order, msg.changeIds, this.ctx());
    return this.finishOrderCommand(order, r, msg.requestId, requestKey, 'barista');
  }

  private finishOrderCommand(
    before: Order,
    r: { ok: boolean; order: Order; events: DomainEvent[]; refusal?: WireRefusal },
    requestId: string,
    requestKey: string,
    role: Role,
  ): Outcome {
    const events = [...r.events];
    const after = this.settle(before, r.order, events);
    const changed = after.version !== before.version;
    const reply: ResultMessage = r.ok
      ? { type: 'result', requestId, ok: true, order: this.view(after, role) }
      : {
          type: 'result',
          requestId,
          ok: false,
          refusal: r.refusal!,
          order: this.view(after, role),
        };
    const effects: Effects = { orders: changed ? [{ order: after, events }] : [] };
    this.commit(changed ? [{ order: after }] : [], undefined, { key: requestKey, reply });
    if (r.ok) this.log.info(`order ${after.orderNumber}: ${describe(events)}`);
    return { reply, effects };
  }

  /* ------------------------------------------------------------------ menu (B6, B8, B9) */

  markUnavailable(msg: Msg<'mark_unavailable'>, requestKey: string): Outcome {
    if (!this.targetExists(msg.target))
      return this.reply(requestKey, noEffects(), {
        type: 'result',
        requestId: msg.requestId,
        ok: false,
        refusal: { kind: 'invalid', detail: 'unknown menu item or option' },
      });
    // The order the barista acted from is always passed in, even when it is already Canceled or
    // Picked up, so the machine answers `conflict {status}` (not "unknown order").
    const open = [...this.orders.values()].filter(
      (o) => ACTIVE.has(o.status) || o.id === msg.fromOrder?.orderId,
    );
    const r = markUnavailable(this.menuState, open, msg.target, this.ctx(), msg.fromOrder);
    const changes: Change[] = r.orders.map((o) => {
      const before = this.orders.get(o.id)!;
      const events = r.events.filter((e) => 'orderId' in e && e.orderId === o.id);
      return { order: this.settle(before, o, events), events };
    });
    const menuEvents = r.events.filter((e) => e.type === 'menu_changed');
    const fromOrder = msg.fromOrder
      ? (changes.find((c) => c.order.id === msg.fromOrder!.orderId)?.order ??
        this.orders.get(msg.fromOrder.orderId))
      : undefined;
    const reply: ResultMessage = r.ok
      ? {
          type: 'result',
          requestId: msg.requestId,
          ok: true,
          ...(fromOrder ? { order: toBaristaView(fromOrder) } : {}),
        }
      : {
          type: 'result',
          requestId: msg.requestId,
          ok: false,
          refusal: r.refusal!,
          ...(fromOrder ? { order: toBaristaView(fromOrder) } : {}),
        };
    this.commit(
      changes.map((c) => ({ order: c.order })),
      r.ok ? () => this.store.saveMenu(r.menu, this.nowIso()) : undefined,
      { key: requestKey, reply },
    );
    if (r.ok) {
      this.menuState = r.menu;
      this.log.info(
        `menu: ${menuName(this.menuState, msg.target)} marked unavailable (${changes.length} order(s) changed)`,
      );
    }
    return {
      reply,
      effects: {
        orders: changes,
        ...(r.ok ? { menu: { menu: r.menu, events: menuEvents } } : {}),
      },
    };
  }

  makeAvailable(msg: Msg<'make_available'>, requestKey: string): Outcome {
    if (!this.targetExists(msg.target))
      return this.reply(requestKey, noEffects(), {
        type: 'result',
        requestId: msg.requestId,
        ok: false,
        refusal: { kind: 'invalid', detail: 'unknown menu item or option' },
      });
    const r = makeAvailable(this.menuState, msg.target);
    const reply: ResultMessage = r.ok
      ? { type: 'result', requestId: msg.requestId, ok: true }
      : { type: 'result', requestId: msg.requestId, ok: false, refusal: r.refusal! };
    this.commit([], r.ok ? () => this.store.saveMenu(r.menu, this.nowIso()) : undefined, {
      key: requestKey,
      reply,
    });
    if (!r.ok) return { reply, effects: noEffects() };
    this.menuState = r.menu;
    this.log.info(`menu: ${menuName(r.menu, msg.target)} available again`);
    return { reply, effects: { orders: [], menu: { menu: r.menu, events: r.events } } };
  }

  private targetExists(t: UnavailableTarget): boolean {
    return t.kind === 'menu_item'
      ? !!findMenuItem(this.menuState, t.menuItemId)
      : !!this.menuState.options[t.optionId];
  }

  /* ------------------------------------------------------------------ push (C7) */

  pushSubscribe(msg: Msg<'push_subscribe'>, requestKey: string): Outcome {
    const orders = msg.access.map((a) => this.verifyAccess(a)).filter((o): o is Order => !!o);
    if (!orders.length) return this.refuseNotFound(msg.requestId, requestKey);
    const reply: ResultMessage = { type: 'result', requestId: msg.requestId, ok: true };
    this.commit(
      [],
      () => {
        for (const o of orders)
          this.store.savePushSubscription(o.id, msg.subscription, this.nowIso());
      },
      { key: requestKey, reply },
    );
    this.log.info(`push: subscription saved for ${orders.length} order(s)`);
    return { reply, effects: noEffects() };
  }

  pushUnsubscribe(msg: Msg<'push_unsubscribe'>, requestKey: string): Outcome {
    const reply: ResultMessage = { type: 'result', requestId: msg.requestId, ok: true };
    this.commit([], () => void this.store.deletePushEndpoint(msg.endpoint), {
      key: requestKey,
      reply,
    });
    return { reply, effects: noEffects() };
  }

  /* ------------------------------------------------------------------ timers (S1 to S4, S8, S9, S10, Undo end) */

  /**
   * Apply everything due at the server's `now`: each open order's timers (`tick`), the closing
   * sweep once its closing time has passed (also after a restart or a dev clock jump), the
   * ordering pause and ordering-hours changes.
   */
  runDue(): Effects {
    const now = this.clock.now();
    const ctx = this.ctx(now);
    const changes: Change[] = [];
    for (const order of this.orders.values()) {
      if (!ACTIVE.has(order.status)) continue;
      let r: { order: Order; events: DomainEvent[] };
      if (+now >= this.closesAtFor(order)) r = closingSweep(order, ctx);
      else {
        const due = nextTimerAt(order, this.config);
        if (due === null || due > +now) continue;
        r = tick(order, ctx);
      }
      const events = [...r.events];
      const after = this.settle(order, r.order, events);
      if (after.version !== order.version) changes.push({ order: after, events });
    }
    if (changes.length) {
      this.commit(changes.map((c) => ({ order: c.order })));
      for (const c of changes) this.log.info(`order ${c.order.orderNumber}: ${describe(c.events)}`);
    }
    if (
      !this.paused &&
      this.baristas === 0 &&
      +now - this.offlineSince >= this.config.pauseAfterOfflineMs
    ) {
      this.paused = true;
      this.log.info('ordering paused: no tablet connected for 2 minutes (S5)');
    }
    return { orders: changes, ordering: this.orderingChanged() };
  }

  /** When something next needs `runDue` (epoch ms on the server clock), or null. */
  nextWakeAt(): number | null {
    const now = +this.clock.now();
    const times: number[] = [];
    for (const order of this.orders.values()) {
      if (!ACTIVE.has(order.status)) continue;
      const t = nextTimerAt(order, this.config);
      if (t !== null) times.push(t);
      times.push(this.closesAtFor(order));
    }
    const s = this.ordering();
    for (const iso of [s.opensAt, s.orderingEndsAt, s.closesAt]) {
      const t = Date.parse(iso);
      if (t > now) times.push(t);
    }
    if (!this.paused && this.baristas === 0)
      times.push(this.offlineSince + this.config.pauseAfterOfflineMs);
    return times.length ? Math.min(...times) : null;
  }

  private closesAtFor(order: Order): number {
    return +atClockTime(
      new Date(order.placedAt),
      this.config.openingHours.close,
      this.config.timeZone,
    );
  }

  /* ------------------------------------------------------------------ ordering pause (S5, S6) */

  /** A barista connection has its snapshot. Returns true if ordering resumed (S6). */
  baristaJoined(): boolean {
    this.baristas++;
    if (this.paused) {
      this.paused = false;
      this.log.info('ordering resumed: the tablet is back with its snapshot (S6)');
    }
    return this.orderingChanged();
  }

  baristaLeft(): void {
    this.baristas = Math.max(0, this.baristas - 1);
    if (this.baristas === 0) this.offlineSince = +this.clock.now();
  }

  private orderingChanged(): boolean {
    const next = JSON.stringify(this.ordering());
    if (next === this.lastOrdering) return false;
    this.lastOrdering = next;
    return true;
  }

  /** Mark the current ordering state as sent (after a forced broadcast). */
  orderingSent(): void {
    this.lastOrdering = JSON.stringify(this.ordering());
  }

  /* ------------------------------------------------------------------ dev clock */

  setClockOffset(ms: number): void {
    this.clock.setOffset(ms);
    this.store.setMeta(META_CLOCK_OFFSET, String(ms));
  }

  static storedClockOffset(store: Store): number {
    return Number(store.getMeta(META_CLOCK_OFFSET) ?? 0) || 0;
  }

  /* ------------------------------------------------------------------ internals */

  private ctx(now: Date = this.clock.now()): MachineContext {
    return { now, config: this.config, newId: randomUUID };
  }

  private nowIso(): string {
    return toIso(this.clock.now());
  }

  /** Refund through the stub, then confirm straight away (S7: the stub confirms instantly). */
  private settle(before: Order, after: Order, events: DomainEvent[]): Order {
    if (!after.refundInProgress) return after;
    const amount = after.totalRefunded - before.totalRefunded;
    if (amount > 0) this.payment.refund(after.id, amount);
    const r = confirmRefund(after, this.ctx());
    events.push(...r.events);
    return r.order;
  }

  /** Save orders (and any extra rows) in one transaction, then update memory. */
  private commit(
    orders: { order: Order; day?: string }[],
    extra?: () => void,
    cache?: { key: string; reply: unknown },
  ): void {
    const at = this.nowIso();
    const rows = orders.map(({ order, day }) => ({
      order,
      day:
        day ??
        this.dayOf.get(order.id) ??
        businessDay(new Date(order.placedAt), this.config.timeZone),
    }));
    this.store.transaction(() => {
      for (const { order, day } of rows) this.store.saveOrder(order, day, at);
      extra?.();
      if (cache) this.store.saveReply(cache.key, cache.reply, at);
    });
    for (const { order, day } of rows) {
      this.orders.set(order.id, order);
      this.dayOf.set(order.id, day);
    }
  }

  private reply(requestKey: string, effects: Effects, reply: ResultMessage): Outcome {
    this.store.saveReply(requestKey, reply, this.nowIso());
    return { reply, effects };
  }

  private refuseNotFound(requestId: string, requestKey: string): Outcome {
    return this.reply(requestKey, noEffects(), {
      type: 'result',
      requestId,
      ok: false,
      refusal: { kind: 'not_found' },
    });
  }
}

function describe(events: DomainEvent[]): string {
  return events.map((e) => e.type).join(', ') || 'no change';
}

function menuName(menu: Menu, t: UnavailableTarget): string {
  return t.kind === 'menu_item'
    ? (findMenuItem(menu, t.menuItemId)?.name ?? t.menuItemId)
    : (menu.options[t.optionId]?.name ?? t.optionId);
}
