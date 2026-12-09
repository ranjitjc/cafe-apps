import type { CancellationReason, Flag, OrderStatus, Cents } from './types.ts';

/**
 * Domain events returned by the state machine alongside the new order. The server uses them
 * to decide pushes, tablet alerts and announcements (contract §4); apps receive them with the
 * order update so they announce exactly what happened, once.
 *
 * Push per event (contract §6, OQ 6 proposal): ready_confirmed, item_unavailable (one per item),
 * item_refunded by system when the order is not cancelled, order_cancelled by the system
 * (all_items_unavailable after S1, closing sweep), pickup_overdue_started. Nothing else.
 */
export type DomainEvent =
  | { type: 'order_created'; orderId: string }
  | {
      type: 'status_changed';
      orderId: string;
      from: OrderStatus;
      to: OrderStatus;
      by: 'barista';
      undo: boolean;
    }
  | { type: 'ready_confirmed'; orderId: string }
  | { type: 'undo_closed'; orderId: string; action: 'start_making' | 'mark_ready' }
  | { type: 'time_added'; orderId: string; readyBy: string }
  | { type: 'acknowledged'; orderId: string; changeIds: string[] }
  | {
      type: 'item_unavailable';
      orderId: string;
      itemId: string;
      itemName: string;
      windowEndsAt: string;
    }
  | {
      type: 'item_swapped';
      orderId: string;
      itemId: string;
      newItemName: string;
      oldItemName: string;
      refunded: Cents;
    }
  | {
      type: 'item_refunded';
      orderId: string;
      itemId: string;
      itemName: string;
      amount: Cents;
      by: 'customer' | 'system';
    }
  | {
      type: 'order_cancelled';
      orderId: string;
      reason: CancellationReason;
      refunded: Cents;
      /** Closing sweep: no tablet alert and no "Got it" (§5.4). */
      sweep: boolean;
    }
  | { type: 'refund_confirmed'; orderId: string }
  | { type: 'flag_started'; orderId: string; flag: Flag }
  | { type: 'flag_stopped'; orderId: string; flag: Flag }
  | { type: 'pickup_overdue_started'; orderId: string }
  | { type: 'start_by_reached'; orderId: string }
  | {
      type: 'menu_changed';
      available: boolean;
      target: { kind: 'menu_item' | 'option'; id: string; name: string };
    };

export type DomainEventType = DomainEvent['type'];
