import type { OrdersConfig } from './config.ts';
import { paymentState } from './money.ts';
import { ms } from './time.ts';
import type { Flag, Order, OrderStatus, OrderView } from './types.ts';

export const isMaking = (status: OrderStatus): boolean =>
  status === 'received' || status === 'being_made';

export const hasUnavailableItem = (order: Pick<Order, 'items'>): boolean =>
  order.items.some((i) => i.state === 'unavailable');

/** Running late condition (contract §2.1, §5.3). */
export function isRunningLate(
  order: Pick<Order, 'status' | 'readyBy'>,
  now: Date | number,
): boolean {
  return isMaking(order.status) && +now > ms(order.readyBy);
}

/** When Pickup overdue starts: the later of Ready + grace, or scheduled pickup + grace (§2.1). */
export function pickupOverdueAt(
  order: Pick<Order, 'readyAt' | 'pickup'>,
  config: OrdersConfig,
): number | null {
  if (!order.readyAt) return null;
  const fromReady = ms(order.readyAt) + config.pickupGraceMs;
  const fromPickup =
    order.pickup.kind === 'scheduled' ? ms(order.pickup.time) + config.pickupGraceMs : -Infinity;
  return Math.max(fromReady, fromPickup);
}

/**
 * Flags are conditions (ground rule 8): worked out from the order's data and the time, in the
 * display order swap_or_refund_needed, running_late, pickup_overdue.
 */
export function computeFlags(order: Order, now: Date | number, config: OrdersConfig): Flag[] {
  const flags: Flag[] = [];
  if (isMaking(order.status) && hasUnavailableItem(order)) flags.push('swap_or_refund_needed');
  if (isRunningLate(order, now)) flags.push('running_late');
  if (order.status === 'ready') {
    const at = pickupOverdueAt(order, config);
    if (at !== null && +now > at) flags.push('pickup_overdue');
  }
  return flags;
}

/** Time-added line condition (§2.1): moved by Add 5 min and the new time still in the future. */
export function computeTimeAdded(order: Order, now: Date | number): boolean {
  return isMaking(order.status) && order.readyByMoved && +now < ms(order.readyBy);
}

const sameFlags = (a: Flag[], b: Flag[]) => a.length === b.length && a.every((f, i) => f === b[i]);

/** Refresh the stored flags and time-added condition. Returns the same object if nothing changed. */
export function refreshDerived(order: Order, now: Date | number, config: OrdersConfig): Order {
  const flags = computeFlags(order, now, config);
  const timeAdded = computeTimeAdded(order, now);
  if (sameFlags(flags, order.flags) && timeAdded === order.timeAdded) return order;
  return { ...order, flags, timeAdded };
}

/** Is there an item left to make (not every item is Item refunded)? */
export const hasItemToMake = (order: Pick<Order, 'items'>): boolean =>
  order.items.some((i) => i.state !== 'item_refunded');

/** Customer projection: no tablet-only data. */
export function toCustomerView(order: Order): OrderView {
  return { ...order, changesToCheck: [], startBy: null, paymentState: paymentState(order) };
}

/** Barista projection: everything the tablet needs. */
export function toBaristaView(order: Order): OrderView {
  return { ...order, paymentState: paymentState(order) };
}

/** Soonest choice-window end among Unavailable items (tablet flag line, phone summary). */
export function soonestWindowEnd(order: Pick<Order, 'items'>): string | null {
  const ends = order.items
    .filter((i) => i.state === 'unavailable' && i.choiceWindowEndsAt)
    .map((i) => i.choiceWindowEndsAt!)
    .sort();
  return ends[0] ?? null;
}
