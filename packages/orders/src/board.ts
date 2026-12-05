/**
 * Tablet board grouping and sort order (tablet flow §2.3, §2.4; contract §2.2 Later today rule).
 * Pure helpers so the tablet and the end-to-end tests agree.
 */
import { ms } from './time.ts';
import type { Order } from './types.ts';

export type BoardGroup = 'later_today' | 'received' | 'being_made' | 'ready' | 'finished_today';

/** Groups in board order. Later today may be collapsed (patterns.md §16). */
export const BOARD_GROUPS: readonly Exclude<BoardGroup, 'finished_today'>[] = [
  'received',
  'being_made',
  'ready',
  'later_today',
];

/**
 * Where an order sits. Cancelled orders waiting for "Got it" stay where they were (rule 1);
 * Picked up and closing-sweep cancellations go to Finished today (rules 2, 3).
 */
export function boardGroup(order: Order, now: Date | number): BoardGroup {
  const waiting = order.status === 'cancelled' && order.changesToCheck.length > 0;
  const status = waiting ? (order.cancelledFromStatus ?? 'received') : order.status;
  switch (status) {
    case 'received':
      if (order.startBy && !order.startByReached && +now < ms(order.startBy)) return 'later_today';
      return 'received';
    case 'being_made':
      return 'being_made';
    case 'ready':
      return 'ready';
    default:
      return 'finished_today';
  }
}

const byTime = (a: string | null, b: string | null) =>
  (a ? ms(a) : Infinity) - (b ? ms(b) : Infinity);

/** Sort within a group (tablet flow §2.3 table). */
export function compareInGroup(group: BoardGroup, a: Order, b: Order): number {
  switch (group) {
    case 'received':
      return byTime(a.readyBy, b.readyBy) || byTime(a.placedAt, b.placedAt);
    case 'being_made':
      return byTime(a.readyBy, b.readyBy) || byTime(a.startedAt, b.startedAt);
    case 'ready':
      return byTime(a.readyAt, b.readyAt);
    case 'later_today':
      return byTime(
        a.pickup.kind === 'scheduled' ? a.pickup.time : null,
        b.pickup.kind === 'scheduled' ? b.pickup.time : null,
      );
    case 'finished_today': {
      // Most recent first (patterns.md §14).
      const end = (o: Order) => o.pickedUpAt ?? o.cancelledAt;
      return byTime(end(b), end(a));
    }
  }
}

/**
 * Group and sort. Note "nothing moves under a finger" (rule 4): the tablet must hold an order's
 * position while it is being touched or in its Undo countdown; that is view state, not here.
 */
export function groupBoard(orders: Order[], now: Date | number): Record<BoardGroup, Order[]> {
  const out: Record<BoardGroup, Order[]> = {
    later_today: [],
    received: [],
    being_made: [],
    ready: [],
    finished_today: [],
  };
  for (const o of orders) out[boardGroup(o, now)].push(o);
  for (const g of Object.keys(out) as BoardGroup[]) out[g].sort((a, b) => compareInGroup(g, a, b));
  return out;
}

/** Number of orders with changes waiting for "Got it" (changes summary, T1b). */
export const ordersWithChanges = (orders: Order[]): number =>
  orders.filter((o) => o.changesToCheck.length > 0).length;
