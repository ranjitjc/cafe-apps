/**
 * Checkout (contract §2.1 checkout states, §5.6, §5.7). An order exists only once payment
 * succeeds (ground rule 6). The server checks R1 to R4 in order, then the G1 guard, BEFORE
 * taking any payment, and reports the first check that fails; none of them charges. A cart it
 * can't price against the current menu (or an empty cart) is refused as `invalid`, also before
 * payment (contract §5.6 Phase 5 clarification, 2026-12-07; phone P3-11, P3-11a).
 */
import type { OrdersConfig } from './config.ts';
import { firstUnavailable, resolveOptions, type Menu, type ResolveResult } from './menu.ts';
import { atClockTime, ms, toIso, zonedParts } from './time.ts';
import type { ChosenOption, Iso, Order, OrderItem, Cents, Pickup } from './types.ts';

export interface BasketLine {
  menuItemId: string;
  optionIds: string[];
  quantity: number;
}

export interface CheckoutRequest {
  /** Unique per checkout attempt, made on the phone (§5.7): same key for repeats, new key for Try again. */
  checkoutKey: string;
  customerFirstName: string;
  pickup: Pickup;
  lines: BasketLine[];
}

export type CheckoutRefusal =
  | { code: 'R1'; opensAt: Iso }
  | { code: 'R2' }
  | {
      code: 'R3';
      /** The first affected item or option (named in the message). */
      first: { kind: 'menu_item' | 'option'; name: string };
      /** Every affected cart line, by index (all are marked "Unavailable"). */
      lineIndexes: number[];
    }
  | { code: 'R4'; time: Iso }
  | {
      code: 'G1';
      problems: (
        | { field: 'customer_first_name'; problem: 'missing' | 'too_long' }
        | { field: 'quantity'; lineIndex: number; problem: 'too_low' | 'too_high' }
      )[];
    }
  /**
   * The cart can't be priced against the current menu (contract §5.6 Phase 5 clarification):
   * empty, or a line whose menu item or option is no longer on the menu, or whose choices the
   * menu item no longer accepts. Checked before payment; never charged. The phone runs the same
   * check (`cartLineProblems`) on its cart with its current menu and marks the failing lines
   * "Unavailable" (P3-11, `refusal.invalid`), or shows `refusal.invalid_unknown` (P3-11a) when
   * none fail. `lineIndexes` lists every failing line (empty for an empty cart); `detail` is for
   * logs only, never for customer copy.
   */
  | { code: 'invalid'; detail: string; lineIndexes?: number[] };

export interface OrderingState {
  /** Inside ordering hours (OQ 15): from opening until 30 min before closing. */
  open: boolean;
  /** Ordering paused because the tablet has been offline over 2 min (S5, OQ 8). */
  paused: boolean;
  /** Next opening time, for "We're closed. Ordering ahead opens at {time}." */
  opensAt: Iso;
  /** Last moment to place an order today (ordering hours end, S9). */
  orderingEndsAt: Iso;
  /** Closing time today (closing sweep, S4). */
  closesAt: Iso;
}

export function orderingState(now: Date, config: OrdersConfig, paused: boolean): OrderingState {
  const opens = atClockTime(now, config.openingHours.open, config.timeZone);
  const closes = atClockTime(now, config.openingHours.close, config.timeZone);
  const endsAt = new Date(+closes - config.orderingEndsBeforeCloseMs);
  const open = +now >= +opens && +now < +endsAt;
  // Next opening: today if before opening, else tomorrow (same hours every day, A1 placeholder).
  let opensAt = opens;
  if (+now >= +opens) {
    const tomorrow = new Date(+now + 24 * 3600_000);
    opensAt = atClockTime(tomorrow, config.openingHours.open, config.timeZone);
  }
  return {
    open,
    paused,
    opensAt: toIso(opensAt),
    orderingEndsAt: toIso(endsAt),
    closesAt: toIso(closes),
  };
}

/**
 * Scheduled pickup times for "Later today" (OQ 9 proposal): 15-minute steps, earliest 15 min
 * from now, latest 30 min before closing. Empty when none are left (P4-4).
 */
export function pickupSlots(now: Date, config: OrdersConfig): Iso[] {
  const step = config.pickupStepMinutes * 60_000;
  const earliest = +now + config.earliestPickupMs;
  const latest =
    +atClockTime(now, config.openingHours.close, config.timeZone) -
    config.orderingEndsBeforeCloseMs;
  // Round up to the next whole minute, then to the next step boundary in cafe local time.
  let t = Math.ceil(earliest / 60_000) * 60_000;
  while (zonedParts(t, config.timeZone).minute % config.pickupStepMinutes !== 0) t += 60_000;
  const out: Iso[] = [];
  for (; t <= latest; t += step) out.push(toIso(t));
  return out;
}

export function isValidPickupTime(time: Iso, now: Date, config: OrdersConfig): boolean {
  const t = ms(time);
  if (Number.isNaN(t)) return false;
  const latest =
    +atClockTime(now, config.openingHours.close, config.timeZone) -
    config.orderingEndsBeforeCloseMs;
  if (t < +now + config.earliestPickupMs || t > latest) return false;
  const p = zonedParts(t, config.timeZone);
  return p.minute % config.pickupStepMinutes === 0 && t % 60_000 === 0;
}

export type CartLineProblem = Extract<ResolveResult, { ok: false }>['problem'];

/**
 * The shared menu check for one cart line (phone P3-4 and P3-11, server checkout `invalid`):
 * null when the line can be priced against `menu` (availability aside, which is R3 / P3-4),
 * else why not. `unknown_menu_item` means the menu item itself is gone, so the phone offers only
 * "Remove" for it (P3-11).
 */
export function cartLineProblem(
  menu: Menu,
  line: Pick<BasketLine, 'menuItemId' | 'optionIds'>,
): CartLineProblem | null {
  const r = resolveOptions(menu, line.menuItemId, line.optionIds);
  return r.ok ? null : r.problem;
}

/** Every cart line that fails the menu check, in cart order. */
export function cartLineProblems(
  menu: Menu,
  lines: readonly Pick<BasketLine, 'menuItemId' | 'optionIds'>[],
): { lineIndex: number; problem: CartLineProblem }[] {
  const out: { lineIndex: number; problem: CartLineProblem }[] = [];
  lines.forEach((line, lineIndex) => {
    const problem = cartLineProblem(menu, line);
    if (problem) out.push({ lineIndex, problem });
  });
  return out;
}

export interface PricedLine {
  menuItemId: string;
  name: string;
  options: ChosenOption[];
  quantity: number;
  unitPrice: Cents;
}

export type CheckoutCheck =
  { ok: true; lines: PricedLine[]; total: Cents } | { ok: false; refusal: CheckoutRefusal };

/** R1, R2, R3, R4, then G1 (contract §5.6 table, in that order). */
export function checkCheckout(
  req: CheckoutRequest,
  ctx: { now: Date; config: OrdersConfig; menu: Menu; paused: boolean },
): CheckoutCheck {
  const { now, config, menu } = ctx;
  const state = orderingState(now, config, ctx.paused);
  if (!state.open) return { ok: false, refusal: { code: 'R1', opensAt: state.opensAt } };
  if (state.paused) return { ok: false, refusal: { code: 'R2' } };

  // `invalid` comes after R1 and R2 (§5.6): an empty cart while closed or paused says so first.
  if (req.lines.length === 0)
    return { ok: false, refusal: { code: 'invalid', detail: 'empty cart', lineIndexes: [] } };

  // A cart that no longer matches the menu can't be priced: refused before payment (§5.6).
  const mismatched = cartLineProblems(menu, req.lines);
  if (mismatched.length)
    return {
      ok: false,
      refusal: {
        code: 'invalid',
        detail: mismatched.map((p) => `line ${p.lineIndex}: ${p.problem}`).join('; '),
        lineIndexes: mismatched.map((p) => p.lineIndex),
      },
    };

  const priced: PricedLine[] = [];
  const affected: number[] = [];
  let first: { kind: 'menu_item' | 'option'; name: string } | null = null;
  for (const [index, line] of req.lines.entries()) {
    const resolved = resolveOptions(menu, line.menuItemId, line.optionIds);
    if (!resolved.ok) throw new Error('unreachable: checked by cartLineProblems');
    const unavailable = firstUnavailable(menu, line.menuItemId, line.optionIds);
    if (unavailable) {
      affected.push(index);
      first ??= unavailable;
    }
    const item = menu.items.find((i) => i.id === line.menuItemId)!;
    priced.push({
      menuItemId: item.id,
      name: item.name,
      options: resolved.options,
      quantity: line.quantity,
      unitPrice: resolved.unitPrice,
    });
  }
  if (first) return { ok: false, refusal: { code: 'R3', first, lineIndexes: affected } };

  if (req.pickup.kind === 'scheduled' && !isValidPickupTime(req.pickup.time, now, config)) {
    return { ok: false, refusal: { code: 'R4', time: req.pickup.time } };
  }

  const problems: Extract<CheckoutRefusal, { code: 'G1' }>['problems'] = [];
  const name = req.customerFirstName.trim();
  if (name.length === 0) problems.push({ field: 'customer_first_name', problem: 'missing' });
  else if ([...name].length > config.maxFirstNameLength)
    problems.push({ field: 'customer_first_name', problem: 'too_long' });
  req.lines.forEach((line, lineIndex) => {
    if (!Number.isInteger(line.quantity) || line.quantity < config.minQuantity)
      problems.push({ field: 'quantity', lineIndex, problem: 'too_low' });
    else if (line.quantity > config.maxQuantity)
      problems.push({ field: 'quantity', lineIndex, problem: 'too_high' });
  });
  if (problems.length) return { ok: false, refusal: { code: 'G1', problems } };

  return {
    ok: true,
    lines: priced,
    total: priced.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
  };
}

/**
 * Ready-by and start-by (A2 placeholder rule): ASAP = placed + prep + perOrder x orders already
 * Received or Being made; scheduled = the pickup time, start-by = pickup - prep (never moves).
 */
export function readyByFor(
  pickup: Pickup,
  placedAt: Date,
  activeOrders: number,
  config: OrdersConfig,
): { readyBy: Iso; startBy: Iso | null } {
  if (pickup.kind === 'scheduled') {
    return { readyBy: pickup.time, startBy: toIso(ms(pickup.time) - config.prepMs) };
  }
  return {
    readyBy: toIso(+placedAt + config.prepMs + config.perOrderMs * activeOrders),
    startBy: null,
  };
}

/** Build the new order after payment succeeded (C1). The server supplies ids and the number. */
export function createOrder(args: {
  id: string;
  orderNumber: number;
  request: CheckoutRequest;
  priced: { lines: PricedLine[]; total: Cents };
  now: Date;
  /** Orders currently Received or Being made (A2). */
  activeOrders: number;
  config: OrdersConfig;
  itemId: (index: number) => string;
}): Order {
  const { readyBy, startBy } = readyByFor(
    args.request.pickup,
    args.now,
    args.activeOrders,
    args.config,
  );
  const items: OrderItem[] = args.priced.lines.map((l, i) => ({
    id: args.itemId(i),
    menuItemId: l.menuItemId,
    name: l.name,
    options: l.options,
    quantity: l.quantity,
    unitPricePaid: l.unitPrice,
    state: 'normal',
    swappedFrom: null,
    choiceWindowEndsAt: null,
    refundedBy: null,
  }));
  return {
    id: args.id,
    orderNumber: args.orderNumber,
    version: 1,
    customerFirstName: args.request.customerFirstName.trim(),
    items,
    pickup: args.request.pickup,
    readyBy,
    readyByMoved: false,
    startBy,
    status: 'received',
    cancellationReason: null,
    cancelledFromStatus: null,
    totalPaid: args.priced.total,
    totalRefunded: 0,
    refundInProgress: false,
    placedAt: toIso(args.now),
    startedAt: null,
    readyAt: null,
    pickedUpAt: null,
    cancelledAt: null,
    undo: null,
    readyConfirmed: false,
    pickupOverdueNotified: false,
    // Placed after its start-by time: straight into Received with the arrival alert only (§2.2).
    startByReached: startBy !== null && +args.now >= ms(startBy),
    flags: [],
    timeAdded: false,
    changesToCheck: [],
  };
}
