/**
 * The order state machine (contract §2, §4, §5). Pure functions: the server is the only caller
 * that changes orders (ground rule 1); apps may call them only to preview, never to change state.
 *
 * Every function first applies anything that is already due by `now` (Undo window ending and
 * ready confirmed, choice windows ending, start-by reached), so a request is always judged
 * against the order as it really is at that moment (first request wins, §5.8). Results that
 * refuse a request still carry that ticked order and its events, which the caller must save.
 */
import type { OrdersConfig } from './config.ts';
import { computeFlags, hasItemToMake, isMaking, refreshDerived } from './derive.ts';
import type { DomainEvent } from './events.ts';
import {
  findMenuItem,
  firstUnavailable,
  isTargetAvailable,
  itemMatchesTarget,
  resolveOptions,
  setTargetAvailability,
  targetName,
  type Menu,
  type UnavailableTarget,
} from './menu.ts';
import { addMs, ms, toIso } from './time.ts';
import type {
  CancellationReason,
  ChangeKind,
  Flag,
  Order,
  OrderItem,
  OrderStatus,
} from './types.ts';

export interface MachineContext {
  now: Date;
  config: OrdersConfig;
  /** Unique ids for changes to check. */
  newId: () => string;
}

/** Barista actions on one order (contract §4.1). B6, B8 and B9 are menu-level: see below. */
export type BaristaAction =
  | 'start_making'
  | 'undo_start_making'
  | 'mark_ready'
  | 'undo_mark_ready'
  | 'mark_picked_up'
  | 'add_time';

/** The status each barista action expects (contract §5.7: "each action states the status it expects"). */
export const EXPECTED_STATUS: Record<BaristaAction, readonly OrderStatus[]> = {
  start_making: ['received'],
  undo_start_making: ['being_made'],
  mark_ready: ['being_made'],
  undo_mark_ready: ['ready'],
  mark_picked_up: ['ready'],
  add_time: ['received', 'being_made'],
};

/** The status each forward or backward barista action leads to. */
const TARGET_STATUS: Partial<Record<BaristaAction, OrderStatus>> = {
  start_making: 'being_made',
  undo_start_making: 'received',
  mark_ready: 'ready',
  undo_mark_ready: 'being_made',
  mark_picked_up: 'picked_up',
};

export type CustomerCommand =
  | { type: 'cancel' }
  | { type: 'choose_swap'; itemId: string; menuItemId: string; optionIds: string[] }
  | { type: 'refund_item'; itemId: string };

/**
 * Why a request was refused. Wording per kind (strings.ts):
 *  - duplicate        nothing shown (refused quietly, §5.7); show the current state
 *  - conflict         tablet `refusal.barista` "Order {n} changed before your tap went through. It's now {status}."
 *                     With `blocked: 'mark_ready'` (Mark ready crossed with B6/B8 making an item
 *                     Unavailable, OC-48) a second line follows: `blocked.mark_ready`. See
 *                     baristaRefusalLines() in strings.ts.
 *  - undo_too_late    tablet `undo.too_late` "Too late to undo. Order {n} is {status}."
 *  - cancel_too_late  phone `cancel.too_late`
 *  - order_cancelled  phone `conflict.system_cancelled` when reason is not `customer`; then the Cancelled view
 *  - already_refunded phone `refund.already` "We've already refunded {item}."
 *  - invalid          a request the apps never send (bad ids, a dearer swap, wrong item); no copy
 */
export type Refusal =
  | { kind: 'duplicate' }
  | { kind: 'conflict'; status: OrderStatus; blocked?: 'mark_ready' }
  | { kind: 'undo_too_late'; status: OrderStatus }
  | { kind: 'cancel_too_late'; status: OrderStatus }
  | { kind: 'order_cancelled'; reason: CancellationReason }
  | { kind: 'already_refunded'; itemId: string; itemName: string }
  | { kind: 'invalid'; detail: string };

export type CommandResult =
  | { ok: true; order: Order; events: DomainEvent[] }
  | { ok: false; refusal: Refusal; order: Order; events: DomainEvent[] };

/* ---------------------------------------------------------------------------------------- */
/* Internal helpers                                                                          */
/* ---------------------------------------------------------------------------------------- */

const nowIso = (ctx: MachineContext) => toIso(ctx.now);

function addChange(o: Order, kind: ChangeKind, itemId: string | null, ctx: MachineContext): Order {
  return {
    ...o,
    changesToCheck: [...o.changesToCheck, { id: ctx.newId(), kind, itemId, at: nowIso(ctx) }],
  };
}

function updateItem(o: Order, itemId: string, patch: Partial<OrderItem>): Order {
  return { ...o, items: o.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) };
}

function refund(o: Order, amount: number): Order {
  if (amount <= 0) return o;
  return { ...o, totalRefunded: o.totalRefunded + amount, refundInProgress: true };
}

function cancel(
  o: Order,
  reason: CancellationReason,
  ctx: MachineContext,
  events: DomainEvent[],
  opts: { sweep?: boolean } = {},
): Order {
  const owed = reason === 'not_picked_up' ? 0 : Math.max(0, o.totalPaid - o.totalRefunded);
  let next: Order = {
    ...o,
    status: 'cancelled',
    cancellationReason: reason,
    cancelledFromStatus: o.status,
    cancelledAt: nowIso(ctx),
    undo: null,
    // Open choice windows close; items keep their item states (P6-22, OC-44).
    items: o.items.map((i) => (i.choiceWindowEndsAt ? { ...i, choiceWindowEndsAt: null } : i)),
  };
  next = refund(next, owed);
  if (opts.sweep) {
    // Closing sweep: straight to Finished today, no alert and no "Got it" (§5.4).
    next = { ...next, changesToCheck: [] };
  } else if (reason === 'customer') {
    next = addChange(next, 'cancelled_by_customer', null, ctx);
  } else if (reason === 'all_items_unavailable') {
    next = addChange(next, 'all_items_unavailable', null, ctx);
  }
  events.push({
    type: 'order_cancelled',
    orderId: o.id,
    reason,
    refunded: owed,
    sweep: !!opts.sweep,
  });
  return next;
}

function refundItem(
  o: Order,
  item: OrderItem,
  by: 'customer' | 'system',
  ctx: MachineContext,
  events: DomainEvent[],
): Order {
  // The amount actually paid for the item: original price less any swap difference refunded (§5.1).
  const amount = item.unitPricePaid * item.quantity;
  let next = updateItem(o, item.id, {
    state: 'item_refunded',
    choiceWindowEndsAt: null,
    refundedBy: by,
  });
  next = refund(next, amount);
  next = addChange(next, 'item_refunded', item.id, ctx);
  events.push({
    type: 'item_refunded',
    orderId: o.id,
    itemId: item.id,
    itemName: item.name,
    amount,
    by,
  });
  // Last item refunded (by C6 or S1): Cancelled, All items unavailable (§5.1).
  if (!hasItemToMake(next)) next = cancel(next, 'all_items_unavailable', ctx, events);
  return next;
}

/** Recompute flags, emit flag events and the one-off S3 push, bump the version on change. */
function finalize(prev: Order, next: Order, ctx: MachineContext, events: DomainEvent[]): Order {
  let out = refreshDerived(next, ctx.now, ctx.config);
  const before = new Set<Flag>(prev.flags);
  const after = new Set<Flag>(out.flags);
  for (const f of out.flags)
    if (!before.has(f)) events.push({ type: 'flag_started', orderId: out.id, flag: f });
  for (const f of prev.flags)
    if (!after.has(f)) events.push({ type: 'flag_stopped', orderId: out.id, flag: f });
  if (after.has('pickup_overdue') && !out.pickupOverdueNotified) {
    out = { ...out, pickupOverdueNotified: true };
    events.push({ type: 'pickup_overdue_started', orderId: out.id });
  }
  if (out !== prev) out = { ...out, version: prev.version + 1 };
  return out;
}

/** Apply everything already due at ctx.now. Does not bump the version (callers finalize). */
function applyDue(order: Order, ctx: MachineContext, events: DomainEvent[]): Order {
  let o = order;
  const now = +ctx.now;
  // Undo window ends: ready confirmed (S10) only if still Ready.
  if (o.undo && now >= ms(o.undo.expiresAt)) {
    const action = o.undo.action;
    o = { ...o, undo: null };
    if (action === 'mark_ready' && o.status === 'ready' && !o.readyConfirmed) {
      o = { ...o, readyConfirmed: true };
      events.push({ type: 'ready_confirmed', orderId: o.id });
    }
    events.push({ type: 'undo_closed', orderId: o.id, action });
  }
  // Choice windows end with no choice: system refund (S1), soonest first.
  if (isMaking(o.status)) {
    const due = o.items
      .filter(
        (i) => i.state === 'unavailable' && i.choiceWindowEndsAt && now >= ms(i.choiceWindowEndsAt),
      )
      .sort((a, b) => ms(a.choiceWindowEndsAt!) - ms(b.choiceWindowEndsAt!));
    for (const item of due) {
      if (o.status === 'cancelled') break;
      o = refundItem(o, item, 'system', ctx, events);
    }
  }
  // Start-by reached (S8).
  if (o.status === 'received' && o.startBy && !o.startByReached && now >= ms(o.startBy)) {
    o = { ...o, startByReached: true };
    events.push({ type: 'start_by_reached', orderId: o.id });
  }
  return o;
}

/* ---------------------------------------------------------------------------------------- */
/* Public API                                                                                */
/* ---------------------------------------------------------------------------------------- */

/** Timers and conditions (S1, S2, S3, S8, S10, Undo end). Call when nextTimerAt() passes. */
export function tick(order: Order, ctx: MachineContext): { order: Order; events: DomainEvent[] } {
  const events: DomainEvent[] = [];
  const next = finalize(order, applyDue(order, ctx, events), ctx, events);
  return { order: next, events };
}

/** The next moment something about this order changes by itself, or null. */
export function nextTimerAt(order: Order, config: OrdersConfig): number | null {
  const times: number[] = [];
  if (order.undo) times.push(ms(order.undo.expiresAt));
  if (isMaking(order.status)) {
    for (const i of order.items)
      if (i.state === 'unavailable' && i.choiceWindowEndsAt) times.push(ms(i.choiceWindowEndsAt));
    // Running late starts (and the time-added line ends) just after readyBy.
    if (!order.flags.includes('running_late')) times.push(ms(order.readyBy) + 1);
    if (order.status === 'received' && order.startBy && !order.startByReached)
      times.push(ms(order.startBy));
  }
  if (order.status === 'ready' && order.readyAt && !order.flags.includes('pickup_overdue')) {
    const fromReady = ms(order.readyAt) + config.pickupGraceMs;
    const fromPickup =
      order.pickup.kind === 'scheduled' ? ms(order.pickup.time) + config.pickupGraceMs : -Infinity;
    times.push(Math.max(fromReady, fromPickup) + 1);
  }
  return times.length ? Math.min(...times) : null;
}

/** Barista actions B1 to B5 and B7 (contract §4.1, §5.7, §5.8). */
export function applyBarista(
  order: Order,
  action: BaristaAction,
  ctx: MachineContext,
): CommandResult {
  const events: DomainEvent[] = [];
  let o = applyDue(order, ctx, events);
  const refuse = (refusal: Refusal): CommandResult => ({
    ok: false,
    refusal,
    order: finalize(order, o, ctx, events),
    events,
  });
  const now = nowIso(ctx);
  const target = TARGET_STATUS[action];
  const from = o.status;

  switch (action) {
    case 'start_making': {
      if (o.status !== 'received')
        return refuse(
          o.status === target ? { kind: 'duplicate' } : { kind: 'conflict', status: o.status },
        );
      o = {
        ...o,
        status: 'being_made',
        startedAt: now,
        undo: { action: 'start_making', expiresAt: addMs(now, ctx.config.undoWindowMs) },
      };
      break;
    }
    case 'undo_start_making': {
      if (o.status === 'received') return refuse({ kind: 'duplicate' });
      if (o.status !== 'being_made') return refuse({ kind: 'conflict', status: o.status });
      if (o.undo?.action !== 'start_making')
        return refuse({ kind: 'undo_too_late', status: o.status });
      o = { ...o, status: 'received', startedAt: null, undo: null };
      break;
    }
    case 'mark_ready': {
      if (o.status !== 'being_made')
        return refuse(
          o.status === target ? { kind: 'duplicate' } : { kind: 'conflict', status: o.status },
        );
      // Blocked while Swap or refund needed: the tablet blocks the button, so a request that
      // still arrives crossed with B6/B8. The general refusal, plus the blocked reason as its
      // second line, because the status itself didn't change (tablet flow §2.15, OC-48).
      if (o.items.some((i) => i.state === 'unavailable'))
        return refuse({ kind: 'conflict', status: o.status, blocked: 'mark_ready' });
      o = {
        ...o,
        status: 'ready',
        readyAt: now,
        readyConfirmed: false,
        undo: { action: 'mark_ready', expiresAt: addMs(now, ctx.config.undoWindowMs) },
      };
      break;
    }
    case 'undo_mark_ready': {
      if (o.status === 'being_made') return refuse({ kind: 'duplicate' });
      if (o.status !== 'ready') return refuse({ kind: 'conflict', status: o.status });
      if (o.undo?.action !== 'mark_ready')
        return refuse({ kind: 'undo_too_late', status: o.status });
      // No ready confirmed is emitted (B4); flags (Running late) are worked out again in finalize.
      o = { ...o, status: 'being_made', readyAt: null, undo: null, readyConfirmed: false };
      break;
    }
    case 'mark_picked_up': {
      if (o.status !== 'ready')
        return refuse(
          o.status === target ? { kind: 'duplicate' } : { kind: 'conflict', status: o.status },
        );
      // Inside the Mark ready undo window: no ready confirmed, so no late Ready push (B5).
      o = { ...o, status: 'picked_up', pickedUpAt: now, undo: null };
      break;
    }
    case 'add_time': {
      if (!isMaking(o.status)) return refuse({ kind: 'conflict', status: o.status });
      const late = computeFlags(o, ctx.now, ctx.config).includes('running_late');
      // Not late (a previous tap already moved the time): repeated tap, refused quietly.
      if (!late) return refuse({ kind: 'duplicate' });
      const readyBy = addMs(o.readyBy, ctx.config.addTimeMs);
      o = { ...o, readyBy, readyByMoved: true };
      events.push({ type: 'time_added', orderId: o.id, readyBy });
      break;
    }
  }
  if (target) {
    events.push({
      type: 'status_changed',
      orderId: o.id,
      from,
      to: o.status,
      by: 'barista',
      undo: action.startsWith('undo_'),
    });
  }
  return { ok: true, order: finalize(order, o, ctx, events), events };
}

/** "Got it" (ground rule 4): acknowledges the changes the tablet showed at the tap. */
export function acknowledge(order: Order, changeIds: string[], ctx: MachineContext): CommandResult {
  const events: DomainEvent[] = [];
  let o = applyDue(order, ctx, events);
  const ids = new Set(changeIds);
  const remaining = o.changesToCheck.filter((c) => !ids.has(c.id));
  if (remaining.length === o.changesToCheck.length) {
    return {
      ok: false,
      refusal: { kind: 'duplicate' },
      order: finalize(order, o, ctx, events),
      events,
    };
  }
  const acked = o.changesToCheck.filter((c) => ids.has(c.id)).map((c) => c.id);
  o = { ...o, changesToCheck: remaining };
  events.push({ type: 'acknowledged', orderId: o.id, changeIds: acked });
  return { ok: true, order: finalize(order, o, ctx, events), events };
}

/** Customer actions C3 to C6 (contract §4.2, §5.1, §5.2, §5.8). `menu` is needed for swaps. */
export function applyCustomer(
  order: Order,
  cmd: CustomerCommand,
  ctx: MachineContext & { menu: Menu },
): CommandResult {
  const events: DomainEvent[] = [];
  let o = applyDue(order, ctx, events);
  const refuse = (refusal: Refusal): CommandResult => ({
    ok: false,
    refusal,
    order: finalize(order, o, ctx, events),
    events,
  });

  if (cmd.type === 'cancel') {
    if (o.status === 'cancelled') {
      return refuse(
        o.cancellationReason === 'customer'
          ? { kind: 'duplicate' }
          : { kind: 'order_cancelled', reason: o.cancellationReason! },
      );
    }
    // Allowed only while Received (brief decision 6, §5.2); one too-late message for every case.
    if (o.status !== 'received') return refuse({ kind: 'cancel_too_late', status: o.status });
    o = cancel(o, 'customer', ctx, events);
    return { ok: true, order: finalize(order, o, ctx, events), events };
  }

  if (o.status === 'cancelled')
    return refuse({ kind: 'order_cancelled', reason: o.cancellationReason! });
  const item = o.items.find((i) => i.id === cmd.itemId);
  if (!item) return refuse({ kind: 'invalid', detail: 'unknown item' });
  if (item.state === 'item_refunded') {
    if (cmd.type === 'refund_item' && item.refundedBy === 'customer')
      return refuse({ kind: 'duplicate' });
    return refuse({ kind: 'already_refunded', itemId: item.id, itemName: item.name });
  }
  if (item.state !== 'unavailable' || !isMaking(o.status)) {
    // Already swapped (a repeat) or never asked: show the existing result.
    return refuse(
      item.state === 'swapped'
        ? { kind: 'duplicate' }
        : { kind: 'invalid', detail: 'item is not unavailable' },
    );
  }

  if (cmd.type === 'refund_item') {
    o = refundItem(o, item, 'customer', ctx, events);
    return { ok: true, order: finalize(order, o, ctx, events), events };
  }

  // Swap (C5; price rules OQ 2 proposal, §5.1).
  const menuItem = findMenuItem(ctx.menu, cmd.menuItemId);
  if (!menuItem) return refuse({ kind: 'invalid', detail: 'unknown menu item' });
  const resolved = resolveOptions(ctx.menu, cmd.menuItemId, cmd.optionIds);
  if (!resolved.ok) return refuse({ kind: 'invalid', detail: resolved.problem });
  if (firstUnavailable(ctx.menu, cmd.menuItemId, cmd.optionIds))
    return refuse({ kind: 'invalid', detail: 'swap target unavailable' });
  if (resolved.unitPrice > item.unitPricePaid)
    return refuse({ kind: 'invalid', detail: 'swap costs more' });
  const difference = (item.unitPricePaid - resolved.unitPrice) * item.quantity;
  const swappedFrom = item.swappedFrom ?? { menuItemId: item.menuItemId, name: item.name };
  o = updateItem(o, item.id, {
    menuItemId: menuItem.id,
    name: menuItem.name,
    options: resolved.options,
    unitPricePaid: resolved.unitPrice,
    state: 'swapped',
    swappedFrom,
    choiceWindowEndsAt: null,
  });
  o = refund(o, difference);
  o = addChange(o, 'item_swapped', item.id, ctx);
  events.push({
    type: 'item_swapped',
    orderId: o.id,
    itemId: item.id,
    newItemName: menuItem.name,
    oldItemName: swappedFrom.name,
    refunded: difference,
  });
  return { ok: true, order: finalize(order, o, ctx, events), events };
}

/** Refund confirmed by the provider (S7; instant in the stub). Changes only the payment state. */
export function confirmRefund(
  order: Order,
  ctx: MachineContext,
): { order: Order; events: DomainEvent[] } {
  const events: DomainEvent[] = [];
  let o = applyDue(order, ctx, events);
  if (o.refundInProgress) {
    o = { ...o, refundInProgress: false };
    events.push({ type: 'refund_confirmed', orderId: o.id });
  }
  return { order: finalize(order, o, ctx, events), events };
}

/**
 * Closing sweep (S4, confirmed OQ 4): Received or Being made -> Cancelled, Not made before
 * closing (full refund); Ready -> Cancelled, Not picked up (no automatic refund).
 */
export function closingSweep(
  order: Order,
  ctx: MachineContext,
): { order: Order; events: DomainEvent[] } {
  const events: DomainEvent[] = [];
  let o = applyDue(order, ctx, events);
  if (isMaking(o.status)) o = cancel(o, 'not_made_before_closing', ctx, events, { sweep: true });
  else if (o.status === 'ready') o = cancel(o, 'not_picked_up', ctx, events, { sweep: true });
  return { order: finalize(order, o, ctx, events), events };
}

/* ---------------------------------------------------------------------------------------- */
/* Menu availability (B6 under OQ 3, B8, B9; contract §2.5)                                  */
/* ---------------------------------------------------------------------------------------- */

export interface MenuChangeResult {
  ok: boolean;
  refusal?: Refusal;
  menu: Menu;
  /** Only the orders that changed (ticked or affected), with versions bumped. */
  orders: Order[];
  events: DomainEvent[];
}

/** Orders and items a Mark unavailable would affect (T3 and T6 preview, TA6). */
export function affectedByUnavailable(
  orders: Order[],
  target: UnavailableTarget,
): { orderId: string; orderNumber: number; customerFirstName: string; itemIds: string[] }[] {
  return orders
    .filter((o) => isMaking(o.status))
    .map((o) => ({
      orderId: o.id,
      orderNumber: o.orderNumber,
      customerFirstName: o.customerFirstName,
      itemIds: o.items
        .filter(
          (i) => (i.state === 'normal' || i.state === 'swapped') && itemMatchesTarget(i, target),
        )
        .map((i) => i.id),
    }))
    .filter((a) => a.itemIds.length > 0);
}

/**
 * Mark unavailable. From the Menu screen (B8) or from an order (B6, which the tablet flow
 * applies exactly as B8 for the chosen menu item or option, OQ 3). Every matching Normal or
 * Swapped item in every Received or Being made order becomes Unavailable with a new choice
 * window (§2.5, OQ 11).
 */
export function markUnavailable(
  menu: Menu,
  orders: Order[],
  target: UnavailableTarget,
  ctx: MachineContext,
  fromOrder?: { orderId: string; itemId: string },
): MenuChangeResult {
  const events: DomainEvent[] = [];
  const ticked = orders.map((o) => ({ before: o, after: applyDue(o, ctx, events) }));
  const changed = () =>
    ticked
      .map(({ before, after }) => finalize(before, after, ctx, events))
      .filter((o, idx) => o !== ticked[idx]!.before);

  if (fromOrder) {
    const entry = ticked.find((t) => t.after.id === fromOrder.orderId);
    if (!entry)
      return {
        ok: false,
        refusal: { kind: 'invalid', detail: 'unknown order' },
        menu,
        orders: changed(),
        events,
      };
    const o = entry.after;
    const item = o.items.find((i) => i.id === fromOrder.itemId);
    if (!item)
      return {
        ok: false,
        refusal: { kind: 'invalid', detail: 'unknown item' },
        menu,
        orders: changed(),
        events,
      };
    if (!itemMatchesTarget(item, target)) {
      return {
        ok: false,
        refusal: { kind: 'invalid', detail: 'target does not match the item' },
        menu,
        orders: changed(),
        events,
      };
    }
    if (!isMaking(o.status) || (item.state !== 'normal' && item.state !== 'swapped')) {
      return {
        ok: false,
        refusal: { kind: 'conflict', status: o.status },
        menu,
        orders: changed(),
        events,
      };
    }
  } else if (!isTargetAvailable(menu, target)) {
    return { ok: false, refusal: { kind: 'duplicate' }, menu, orders: changed(), events };
  }

  const nextMenu = isTargetAvailable(menu, target)
    ? setTargetAvailability(menu, target, false)
    : menu;
  const windowEnds = addMs(nowIso(ctx), ctx.config.choiceWindowMs);
  for (const t of ticked) {
    if (!isMaking(t.after.status)) continue;
    let o = t.after;
    for (const item of o.items) {
      if (
        (item.state === 'normal' || item.state === 'swapped') &&
        itemMatchesTarget(item, target)
      ) {
        o = updateItem(o, item.id, { state: 'unavailable', choiceWindowEndsAt: windowEnds });
        events.push({
          type: 'item_unavailable',
          orderId: o.id,
          itemId: item.id,
          itemName: item.name,
          windowEndsAt: windowEnds,
        });
      }
    }
    t.after = o;
  }
  events.push({
    type: 'menu_changed',
    available: false,
    target: {
      kind: target.kind,
      id: target.kind === 'menu_item' ? target.menuItemId : target.optionId,
      name: targetName(menu, target),
    },
  });
  return { ok: true, menu: nextMenu, orders: changed(), events };
}

/** Make available (B9): the menu only; open orders don't change. */
export function makeAvailable(menu: Menu, target: UnavailableTarget): MenuChangeResult {
  if (isTargetAvailable(menu, target))
    return { ok: false, refusal: { kind: 'duplicate' }, menu, orders: [], events: [] };
  return {
    ok: true,
    menu: setTargetAvailability(menu, target, true),
    orders: [],
    events: [
      {
        type: 'menu_changed',
        available: true,
        target: {
          kind: target.kind,
          id: target.kind === 'menu_item' ? target.menuItemId : target.optionId,
          name: targetName(menu, target),
        },
      },
    ],
  };
}
