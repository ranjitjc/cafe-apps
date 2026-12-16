/**
 * What this phone remembers (phone flow U3 to U5, A12, CoS Q4 to Q7):
 *  - saved orders: the private order link (order ID + access token), today only;
 *  - the basket and the pickup choice, until paid for or the day ends;
 *  - the first name, pre-filled next time (kept across days);
 *  - an unfinished checkout (§5.6 Checking payment on reopen, E2);
 *  - the notifications choice and which "saved on this phone" notes were shown.
 * "Today" is the cafe's business day on the server clock (A3), passed in by the caller.
 */
import type { Cents, CheckoutRequest, Iso, Pickup } from '@levelbrew/orders';
import {
  isObject,
  KEYS,
  newId,
  readJson,
  readString,
  writeJson,
  writeString,
} from '../lib/storage.ts';

/* ------------------------------------------------------------------ saved orders */

export interface SavedOrder {
  orderId: string;
  token: string;
  orderNumber: number;
  businessDay: string;
  placedAt: Iso;
}

const isSavedOrder = (v: unknown): v is SavedOrder =>
  isObject(v) &&
  typeof v.orderId === 'string' &&
  typeof v.token === 'string' &&
  typeof v.orderNumber === 'number' &&
  typeof v.businessDay === 'string' &&
  typeof v.placedAt === 'string';

export function readSavedOrders(): SavedOrder[] {
  const list = readJson(KEYS.orders, (v): v is unknown[] => Array.isArray(v));
  return (list ?? []).filter(isSavedOrder);
}

/** Today's saved orders; entries from earlier days are dropped (F42, P7-7). */
export function savedOrdersFor(day: string): SavedOrder[] {
  return readSavedOrders().filter((o) => o.businessDay === day);
}

export function pruneSavedOrders(day: string): void {
  const all = readSavedOrders();
  const kept = all.filter((o) => o.businessDay === day);
  if (kept.length !== all.length) writeJson(KEYS.orders, kept);
}

export function saveOrder(order: SavedOrder): void {
  const rest = readSavedOrders().filter((o) => o.orderId !== order.orderId);
  writeJson(KEYS.orders, [...rest, order]);
}

/** Quietly forget orders the server no longer knows for this phone (P7-7). */
export function forgetOrders(orderIds: string[]): void {
  if (!orderIds.length) return;
  const drop = new Set(orderIds);
  const all = readSavedOrders();
  const kept = all.filter((o) => !drop.has(o.orderId));
  if (kept.length !== all.length) writeJson(KEYS.orders, kept);
}

/* ------------------------------------------------------------------ basket */

export interface BasketLine {
  id: string;
  menuItemId: string;
  /** Chosen option ids (any order; prices and names come from the live menu). */
  optionIds: string[];
  quantity: number;
  /**
   * What the line showed when it was added or last changed. Used only when the live menu can't
   * price the line any more (P3-11: its menu item or an option is gone), so the row still shows
   * its name, options and price. Optional: lines saved before this field have none.
   */
  shown?: LineShown;
}

export interface LineShown {
  name: string;
  options: string[];
  unitPrice: Cents;
}

export interface Basket {
  businessDay: string;
  lines: BasketLine[];
}

const isLine = (v: unknown): v is BasketLine =>
  isObject(v) &&
  typeof v.id === 'string' &&
  typeof v.menuItemId === 'string' &&
  Array.isArray(v.optionIds) &&
  v.optionIds.every((x) => typeof x === 'string') &&
  typeof v.quantity === 'number';

/**
 * The saved cart for the cafe's day. With `day` null (before the first snapshot, when the cafe's
 * day isn't known) the saved lines are returned whatever day they were saved on.
 */
export function readBasket(day: string | null): BasketLine[] {
  const b = readJson(
    KEYS.basket,
    (v): v is Basket => isObject(v) && typeof v.businessDay === 'string' && Array.isArray(v.lines),
  );
  if (!b || (day !== null && b.businessDay !== day)) return [];
  return b.lines.filter(isLine);
}

export function writeBasket(day: string, lines: BasketLine[]): void {
  writeJson(KEYS.basket, lines.length ? { businessDay: day, lines } : null);
}

const sameOptions = (a: string[], b: string[]) =>
  a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|');

/**
 * Add a menu item. The same item with the same options joins the existing line (P1-3 design note:
 * "adding more of an item already in the basket as the same line"), as long as the line stays
 * within the quantity cap; otherwise it becomes a new line.
 */
export function addLine(
  lines: BasketLine[],
  add: Omit<BasketLine, 'id'>,
  maxQuantity: number,
): BasketLine[] {
  const i = lines.findIndex(
    (l) => l.menuItemId === add.menuItemId && sameOptions(l.optionIds, add.optionIds),
  );
  const existing = i >= 0 ? lines[i] : undefined;
  if (existing && existing.quantity + add.quantity <= maxQuantity) {
    return lines.map((l, j) => (j === i ? { ...l, quantity: l.quantity + add.quantity } : l));
  }
  return [...lines, { ...add, id: newId() }];
}

/* ------------------------------------------------------------------ draft (pickup choice) */

export type PickupChoice = { kind: 'asap' } | { kind: 'later'; time: Iso | null };

const isPickupChoice = (v: unknown): v is PickupChoice =>
  isObject(v) &&
  (v.kind === 'asap' || (v.kind === 'later' && (v.time === null || typeof v.time === 'string')));

export function readPickup(day: string): PickupChoice {
  const d = readJson(
    KEYS.draft,
    (v): v is { businessDay: string; pickup: PickupChoice } =>
      isObject(v) && typeof v.businessDay === 'string' && isPickupChoice(v.pickup),
  );
  return d && d.businessDay === day ? d.pickup : { kind: 'asap' };
}

export function writePickup(day: string, pickup: PickupChoice | null): void {
  writeJson(KEYS.draft, pickup ? { businessDay: day, pickup } : null);
}

export function toPickup(choice: PickupChoice): Pickup | null {
  if (choice.kind === 'asap') return { kind: 'asap' };
  return choice.time ? { kind: 'scheduled', time: choice.time } : null;
}

/* ------------------------------------------------------------------ first name */

export const readFirstName = (): string => readString(KEYS.firstName) ?? '';
export const writeFirstName = (name: string): void =>
  writeString(KEYS.firstName, name.trim() ? name.trim() : null);

/* ------------------------------------------------------------------ unfinished checkout */

export interface PendingCheckout {
  checkoutKey: string;
  request: CheckoutRequest;
  businessDay: string;
}

export function readPendingCheckout(): PendingCheckout | null {
  return readJson(
    KEYS.pendingCheckout,
    (v): v is PendingCheckout =>
      isObject(v) &&
      typeof v.checkoutKey === 'string' &&
      isObject(v.request) &&
      typeof v.businessDay === 'string',
  );
}

export const writePendingCheckout = (p: PendingCheckout | null): void =>
  writeJson(KEYS.pendingCheckout, p);

/* ------------------------------------------------------------------ notifications */

export type NotificationChoice = 'undecided' | 'on' | 'off';

export function readNotificationChoice(): NotificationChoice {
  const v = readString(KEYS.notifications);
  return v === 'on' || v === 'off' ? v : 'undecided';
}

export const writeNotificationChoice = (c: NotificationChoice): void =>
  writeString(KEYS.notifications, c === 'undecided' ? null : c);

/* ------------------------------------------------------------------ P6-N9 note, once per order */

export function savedNoteSeen(orderId: string): boolean {
  const list = readJson(KEYS.savedNoteSeen, (v): v is string[] => Array.isArray(v));
  return !!list?.includes(orderId);
}

export function markSavedNoteSeen(orderId: string): void {
  const list = readJson(KEYS.savedNoteSeen, (v): v is string[] => Array.isArray(v)) ?? [];
  if (!list.includes(orderId)) writeJson(KEYS.savedNoteSeen, [...list.slice(-49), orderId]);
}
