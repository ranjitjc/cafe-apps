/**
 * Tablet inline order messages (tablet flow §2.15, "Inline order messages: what clears them",
 * rev 2026-12-07c; DS patterns.md §18). Pure rules; the tablet app keeps the state (in memory
 * only, so a reload clears every message: rule 6) and renders it with `inlineMessageLines`.
 *
 * The messages: the barista refusal message (with `blocked.mark_ready` as its second line on
 * OC-48), "Too late to undo. Order {n} is {status}." and "Couldn't update Order {n}. Try again."
 *
 *  1. One message per order, wherever the order is shown (its card on T1 and T2 while open). A
 *     new message for the same order replaces the old one.
 *  2. The barista's next action on that order clears it when it succeeds or is refused quietly
 *     as a duplicate; a refusal or failure replaces it. It stays while the action is in progress.
 *  3. and 4. Opening T2, "Close", "Keep item", Later today, T4 / T5, scrolling, blocked taps,
 *     actions on other orders and menu actions don't touch it (the app sends no event for them).
 *  5. The order changing on its own clears it only when the message is no longer true:
 *     `shouldClearInlineMessage`.
 *  6. A reload clears it (not stored). 7. Never a timer.
 *
 * Focus (§2.15 focus rules) is the app's job: never move focus to an inline message.
 */
import { baristaRefusalLines, type BaristaRefusal } from './strings.ts';
import type { Flag, OrderStatus } from './types.ts';

export type InlineOrderMessageKind = 'conflict' | 'undo_too_late' | 'failed';

export interface InlineOrderMessage {
  kind: InlineOrderMessageKind;
  /**
   * conflict and undo_too_late: the `{status}` the message names (the server's status in the
   * refusal). failed: the order's status when the message appeared (rule 5: it clears once the
   * status changes, because the retry no longer applies).
   */
  status: OrderStatus;
  /** OC-48: Mark ready lost to Mark unavailable; the second line is `blocked.mark_ready`. */
  blocked?: 'mark_ready';
}

/** The order facts the rules read (an `OrderView` fits). */
export interface InlineMessageOrder {
  status: OrderStatus;
  flags: readonly Flag[];
}

/** Every order's message, by order id. Treat as immutable. */
export type InlineMessages = Readonly<Record<string, InlineOrderMessage>>;

/** "Mark ready" is blocked while an item waits for the customer's swap or refund (OC-36). */
export function isMarkReadyBlocked(order: InlineMessageOrder): boolean {
  return order.status === 'being_made' && order.flags.includes('swap_or_refund_needed');
}

/**
 * The message for a refused or failed barista action on one order, or null when the tablet
 * shows nothing (a duplicate, §5.7, or a kind the tablet never shows). `order` is the order as
 * the tablet now has it (for `failed`, the order fetched again after the failure, §2.15).
 */
export function inlineMessageFromRefusal(
  refusal: BaristaRefusal,
  order: Pick<InlineMessageOrder, 'status'>,
): InlineOrderMessage | null {
  switch (refusal.kind) {
    case 'conflict':
      if (!refusal.status) return null;
      return refusal.blocked === 'mark_ready'
        ? { kind: 'conflict', status: refusal.status, blocked: 'mark_ready' }
        : { kind: 'conflict', status: refusal.status };
    case 'undo_too_late':
      return refusal.status ? { kind: 'undo_too_late', status: refusal.status } : null;
    case 'failed':
      return { kind: 'failed', status: order.status };
    default:
      return null;
  }
}

/**
 * Rule 5: the order changed on its own (C3, C5, C6, S1, S4, B8 from the Menu screen, or the
 * state fetched after a reconnect). True when the message is no longer true:
 *  - its status is no longer the one the message names (or, for "Couldn't update", the status
 *    it had when the message appeared);
 *  - OC-48: "Mark ready" is no longer blocked (every Unavailable item swapped or refunded).
 * Changes that leave it true (Running late, Pickup overdue, minutes counting down, a refund
 * confirmed, a swap that leaves another item Unavailable) return false.
 */
export function shouldClearInlineMessage(
  message: InlineOrderMessage,
  order: InlineMessageOrder,
): boolean {
  if (order.status !== message.status) return true;
  if (message.blocked === 'mark_ready' && !isMarkReadyBlocked(order)) return true;
  return false;
}

/** The lines to show for a message (OC-48 has two, which always clear together). */
export function inlineMessageLines(
  message: InlineOrderMessage,
  order: { orderNumber: number; customerFirstName: string },
): string[] {
  return baristaRefusalLines(message, order) ?? [];
}

export type InlineMessageEvent =
  /** The barista's action on this order succeeded (rule 2: clears). */
  | { type: 'action_succeeded'; orderId: string }
  /** The barista's action on this order was refused or failed (rule 2: replaces, or clears on a duplicate). */
  | {
      type: 'action_refused';
      orderId: string;
      refusal: BaristaRefusal;
      /** The order as the tablet now has it (for `failed`, after fetching it again). */
      order: InlineMessageOrder;
    }
  /**
   * The order changed (any `order_updated` or the snapshot after a reconnect). Rule 5 applies
   * unless the barista's own action on it is still in progress (`actionPending`): its result
   * decides (rule 2), since the server sends the update before the result.
   */
  | { type: 'order_changed'; orderId: string; order: InlineMessageOrder; actionPending?: boolean }
  /** The order left the tablet (not found, or the business day rolled over): drop its message. */
  | { type: 'order_removed'; orderId: string };

/**
 * The next messages after one event. Returns the same object when nothing changed, so a React
 * state setter skips the render.
 */
export function nextInlineMessages(
  state: InlineMessages,
  event: InlineMessageEvent,
): InlineMessages {
  const current = state[event.orderId];
  switch (event.type) {
    case 'action_succeeded':
    case 'order_removed':
      return current ? without(state, event.orderId) : state;
    case 'action_refused': {
      const next = inlineMessageFromRefusal(event.refusal, event.order);
      if (!next) return current ? without(state, event.orderId) : state;
      return { ...state, [event.orderId]: next };
    }
    case 'order_changed':
      if (!current || event.actionPending) return state;
      return shouldClearInlineMessage(current, event.order) ? without(state, event.orderId) : state;
  }
}

function without(state: InlineMessages, orderId: string): InlineMessages {
  const { [orderId]: _removed, ...rest } = state;
  return rest;
}

/* ---------------------------------------------------------------------------------------- */
/* Focus (tablet flow §2.15 focus rules 2 and 5, 2026-12-07d and 07e; DS patterns.md §18)    */
/* ---------------------------------------------------------------------------------------- */

/** One action an order shows (card or T2), as the focus rules see it. */
export interface FocusableAction {
  /** `primary`: "Start making", "Mark ready", "Mark picked up". `got_it`: "Got it". `other`: anything else ("Add 5 min", "Undo", an item's "Mark unavailable", "Try again"). */
  role: 'primary' | 'got_it' | 'other';
  /** Shown `aria-disabled` (still focusable). Offline doesn't change the order of preference. */
  blocked: boolean;
}

/**
 * Focus rule 2: the order's main action when the tapped control is gone. `actions` in reading
 * order. The first of: (1) a usable primary, (2) "Got it", (3) a blocked primary, (4) any other
 * action, first in reading order. Null means (5): the card's "Order {n}" link on T1, or the T2
 * `<h1>`. Applies only while the card is on the board or in T2 (else `focusAfterCardLeaves`).
 */
export function mainAction<T extends FocusableAction>(actions: readonly T[]): T | null {
  return (
    actions.find((a) => a.role === 'primary' && !a.blocked) ??
    actions.find((a) => a.role === 'got_it') ??
    actions.find((a) => a.role === 'primary') ??
    actions.find((a) => a.role === 'other') ??
    null
  );
}

export type CardLeftFocusTarget =
  /** The "Order {n}" open link of this card. */
  | { kind: 'card'; orderId: string }
  /** The group's `<h2>` (`tabindex="-1"`), or Later today's show and hide button. */
  | { kind: 'group_heading' }
  /** The T1 `<h1>` "Orders" (`tabindex="-1"`). */
  | { kind: 'list_heading' };

/**
 * Focus rule 5: a card left T1 while focus was in it, and no page-level message takes focus.
 * `removedIndex`: the card's place in its group before it left. `groupAfter`: that group's order
 * ids now on T1, in the group's sort order. `groupRendered`: false when the group is no longer
 * on T1 (Later today gone, T1c-3); a status group keeps its heading when empty.
 * Next card in the group (the one now in the removed card's place), else the previous card (the
 * removed one was last), else the group heading, else the list heading. Only call it when focus
 * was in the card; otherwise focus stays where it is.
 */
export function focusAfterCardLeaves(args: {
  removedIndex: number;
  groupAfter: readonly string[];
  groupRendered: boolean;
}): CardLeftFocusTarget {
  const { removedIndex, groupAfter, groupRendered } = args;
  const next = groupAfter[Math.max(0, removedIndex)];
  if (next !== undefined) return { kind: 'card', orderId: next };
  const previous = groupAfter[groupAfter.length - 1];
  if (previous !== undefined) return { kind: 'card', orderId: previous };
  return groupRendered ? { kind: 'group_heading' } : { kind: 'list_heading' };
}
