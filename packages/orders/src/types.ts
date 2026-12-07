/**
 * Order data model. Keys are the contract's suggested keys, in snake case
 * (docs/ux/order-ahead/order-contract.md, revision 4: §2.3, §2.4, §3, §6).
 */

/** The five statuses (brief decision 4, contract §2.2). Exactly one per order. */
export const ORDER_STATUSES = [
  'received',
  'being_made',
  'ready',
  'picked_up',
  'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Statuses that are not terminal. */
export const ACTIVE_STATUSES = [
  'received',
  'being_made',
  'ready',
] as const satisfies readonly OrderStatus[];
export type ActiveStatus = (typeof ACTIVE_STATUSES)[number];

/** Statuses in which the order can still be made: cancel/unavailable/flag rules use these. */
export const MAKING_STATUSES = ['received', 'being_made'] as const satisfies readonly OrderStatus[];

/**
 * Checkout states (contract §2.1, §2.2). Internal and phone/server only: NOT orders, never an
 * order status, never shown in the order-status component, never seen by the tablet.
 */
export const CHECKOUT_STATES = ['basket', 'paying', 'checking_payment', 'payment_failed'] as const;
export type CheckoutState = (typeof CHECKOUT_STATES)[number];

/** Cancellation reasons (contract §2.3). Required when, and only when, status is cancelled. */
export const CANCELLATION_REASONS = [
  'customer',
  'all_items_unavailable',
  'not_made_before_closing',
  'not_picked_up',
] as const;
export type CancellationReason = (typeof CANCELLATION_REASONS)[number];

/** Item states (contract §2.4). */
export const ITEM_STATES = ['normal', 'unavailable', 'swapped', 'item_refunded'] as const;
export type ItemState = (typeof ITEM_STATES)[number];

/** Payment states (contract §3). Derived from the money fields, see paymentState(). */
export const PAYMENT_STATES = [
  'paid',
  'partly_refunded',
  'refunded',
  'refund_in_progress',
] as const;
export type PaymentState = (typeof PAYMENT_STATES)[number];

/** Flags (contract §2.1). Conditions worked out by the server, in display order. */
export const FLAGS = ['swap_or_refund_needed', 'running_late', 'pickup_overdue'] as const;
export type Flag = (typeof FLAGS)[number];

/** Who is looking: the phone shows customer wording, the tablet barista wording. */
export type Audience = 'customer' | 'barista';

/** ISO 8601 timestamp in UTC, e.g. "2026-12-05T10:15:00.000Z". Shown in cafe local time (A8). */
export type Iso = string;

/** Money in minor units (cents). One currency, the cafe's: US dollars (A9, confirmed 2026-12-07). */
export type Cents = number;

/** @deprecated Use `Cents` (the cafe's currency is US dollars, A9). Kept so the apps still compile until stage B renames it. */
export type Pence = Cents;

export interface ChosenOption {
  optionId: string;
  groupId: string;
  name: string;
  /** Price added per unit by this option. */
  price: Cents;
}

export interface SwappedFrom {
  menuItemId: string;
  /** The item the customer originally ordered (never chains, §2.4). */
  name: string;
}

export interface OrderItem {
  /** Unique within the order. */
  id: string;
  menuItemId: string;
  /** Menu item name; after a swap, the swapped-in item. */
  name: string;
  /** In menu order. */
  options: ChosenOption[];
  /** 1 to 10 (§3). Kept by a swap. */
  quantity: number;
  /** Unit price paid, net of any swap price difference already refunded for this item (§5.1). */
  unitPricePaid: Cents;
  state: ItemState;
  /** Set once the item has ever been swapped; stays for the order's life (§2.4). */
  swappedFrom: SwappedFrom | null;
  /** End of the swap-or-refund choice window while the item is Unavailable, else null. */
  choiceWindowEndsAt: Iso | null;
  /** Who refunded the item, once it is Item refunded. */
  refundedBy: 'customer' | 'system' | null;
}

export type Pickup = { kind: 'asap' } | { kind: 'scheduled'; time: Iso };

/** A change the barista must acknowledge with "Got it" (tablet only; ground rule 4). */
export const CHANGE_KINDS = [
  'cancelled_by_customer',
  'item_swapped',
  'item_refunded',
  'all_items_unavailable',
] as const;
export type ChangeKind = (typeof CHANGE_KINDS)[number];

export interface ChangeToCheck {
  id: string;
  kind: ChangeKind;
  /** The changed item for item_swapped and item_refunded. */
  itemId: string | null;
  at: Iso;
}

/** The barista's 10-second Undo window (OQ 1). */
export interface UndoWindow {
  action: 'start_making' | 'mark_ready';
  expiresAt: Iso;
}

/**
 * The order as the server stores it. Never contains the customer's access token or payment
 * details. Send it to clients through toCustomerView / toBaristaView.
 */
export interface Order {
  /** Order ID (internal, never shown). */
  id: string;
  /** "Order {n}", restarts at 1 each day (A3). */
  orderNumber: number;
  /** Increases by one on every change (first request wins, §3, §5.8). */
  version: number;
  customerFirstName: string;
  items: OrderItem[];
  pickup: Pickup;
  /** Current ready-by time: ASAP estimate or scheduled pickup time, moved by Add 5 min. */
  readyBy: Iso;
  /** True once Add 5 min has moved readyBy. */
  readyByMoved: boolean;
  /** Scheduled orders only: pickup time minus the fixed preparation time (A2). */
  startBy: Iso | null;
  status: OrderStatus;
  cancellationReason: CancellationReason | null;
  /** The status the order had when it was canceled (keeps its place on the tablet board). */
  cancelledFromStatus: OrderStatus | null;
  totalPaid: Cents;
  /** Includes refunds still in progress (Phase 4 clarification, §3). */
  totalRefunded: Cents;
  /** True from a refund being issued until it is confirmed (S7). */
  refundInProgress: boolean;
  placedAt: Iso;
  startedAt: Iso | null;
  readyAt: Iso | null;
  pickedUpAt: Iso | null;
  cancelledAt: Iso | null;
  undo: UndoWindow | null;
  /** Ready confirmed (S10) has been emitted for the current Ready. */
  readyConfirmed: boolean;
  /** S3 push sent (once only). */
  pickupOverdueNotified: boolean;
  /** S8 has happened (or the order was placed after its start-by time). */
  startByReached: boolean;
  /** Flags as the server last worked them out (ground rule 8). */
  flags: Flag[];
  /** Time-added line condition (§2.1): moved by Add 5 min and the new time still in the future. */
  timeAdded: boolean;
  /** Tablet only: changes waiting for "Got it". */
  changesToCheck: ChangeToCheck[];
}

/** What a client receives. `paymentState` is included for convenience. */
export interface OrderView extends Order {
  paymentState: PaymentState;
}
