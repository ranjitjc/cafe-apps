/**
 * Every word both apps show, keyed exactly as the UX copy decks key them. Copied word for word;
 * never rephrase here. Sources:
 *   - contract: docs/ux/order-ahead/order-contract.md, revision 4, §2.3, §2.4, §3, §5, §6
 *   - phone:    docs/ux/order-ahead-phone/flow.md (rev 2026-12-05b) §5.1 locked, §5.2 new,
 *               §5.4 screen-reader announcements
 *   - tablet:   docs/ux/order-ahead-tablet/flow.md (rev 2026-12-05b) §4.1, §4.2, §4.3
 * Keys ending in `.a11y` (and the `common.back.*` names) are the accessible names the decks give
 * in their Notes column, also word for word. Placeholders keep the decks' names, e.g. {first name}.
 */
import type {
  Audience,
  CancellationReason,
  Flag,
  ItemState,
  OrderStatus,
  PaymentState,
} from './types.ts';

/** Customer phone copy deck (phone flow §5.1, §5.2 and §5.4.1). */
export const phoneCopy = {
  // §5.1 Locked copy
  'status.received': 'Received',
  'status.received.desc': "We've got your order. We'll start making it soon.",
  'status.received.desc_scheduled': "We've got your order for {time}. We'll have it ready then.",
  'status.being_made': 'Being made',
  'status.being_made.desc': 'Your order is being made now.',
  'status.ready': 'Ready',
  'status.ready.desc': 'Your order is ready. Pick it up at the counter.',
  'status.picked_up': 'Picked up',
  'status.picked_up.desc': "You've picked up this order. Enjoy!",
  'status.cancelled': 'Cancelled',
  'reason.customer': 'Cancelled by you',
  'reason.customer.desc': "You cancelled this order. We've refunded {amount}.",
  'reason.all_items_unavailable': 'All items unavailable',
  'reason.all_items_unavailable.desc':
    "Sorry, nothing in this order was available. We've refunded {amount}.",
  'reason.not_made_before_closing': 'Not made before closing',
  'reason.not_made_before_closing.desc':
    "Sorry, we couldn't make your order before closing. We've refunded {amount}.",
  'reason.not_picked_up': 'Not picked up',
  'reason.not_picked_up.desc':
    "This order wasn't picked up before closing. If you need help, talk to us at the counter.",
  'flag.swap_or_refund_needed': 'Swap or refund needed',
  'notice.item_unavailable': 'Sorry, {item} is unavailable. Choose a swap or a refund for it.',
  'notice.time_left': "Choose within {m} min or we'll refund it.",
  'flag.running_late': "Running late. We're working on it.",
  'line.time_added': 'Now ready around {time}.',
  'flag.pickup_overdue.customer': 'Your order is waiting at the counter.',
  'item.unavailable': 'Unavailable',
  'item.swapped': 'Swapped',
  'item.swapped_from': 'Swapped from {old item}',
  'item.item_refunded': 'Item refunded',
  'action.choose_swap': 'Choose a swap',
  'action.choose_swap.a11y': 'Choose a swap for {item}',
  'action.refund_item': 'Refund this item',
  'action.refund_item.a11y': 'Refund this item, {item}',
  'action.swap_for': 'Swap for {menu item}',
  'action.cancel_order': 'Cancel order',
  'action.keep_order': 'Keep order',
  'cancel.confirm': "Cancel order {n}? We'll refund {amount}.",
  'cancel.too_late':
    "We've already started making your order, so it can't be cancelled now. If you need help, talk to us at the counter.",
  'conflict.system_cancelled': 'This order was cancelled before your change went through.',
  'swap.success': "Thanks, we'll make {new item} instead.",
  'refund.item_success': "We've refunded {amount} for {item}.",
  'refund.window_ended': "We didn't hear back, so we've refunded {amount} for {item}.",
  'refund.already': "We've already refunded {item}.",
  'checkout.pay_button': 'Pay and place order',
  'checkout.checking': 'Checking your payment…',
  'checkout.failed':
    "Your payment didn't go through. You haven't been charged. Check your details and try again.",
  'checkout.try_again': 'Try again',
  'checkout.back_to_basket': 'Back to basket',
  'checkout.connection_dropped':
    "We couldn't send your order because the connection dropped. You haven't been charged. Your basket is saved. Please try again.",
  'refusal.r1_closed':
    "We're closed. Ordering ahead opens at {time}. You haven't been charged. Your basket is saved.",
  'refusal.r2_paused':
    "Ordering ahead is paused right now. You haven't been charged. Your basket is saved. Please try again in a few minutes.",
  'refusal.r3_item':
    "Sorry, {menu item} isn't available any more. You haven't been charged. Remove it or change it, then try again.",
  'refusal.r3_option':
    "Sorry, {option} isn't available any more. You haven't been charged. Remove it or change it, then try again.",
  'refusal.r4_pickup':
    "{time} isn't available any more. Choose another pickup time. You haven't been charged.",
  'ordering.closed': "We're closed. Ordering ahead opens at {time}.",
  'ordering.paused':
    'Ordering ahead is paused right now. Your basket is saved. Please try again in a few minutes.',
  'ordering.resumed': 'Ordering ahead is back on. You can place your order now.',
  'conn.first_load_offline': "Can't load your order. You're offline.",
  'conn.offline': "You're offline. Last updated {time}.",
  'conn.reconnecting': 'Reconnecting…',
  'conn.server_unreachable': "We can't take orders right now. Please try again in a few minutes.",
  'conn.cancelled_while_offline': 'Order {n} was cancelled: {customer reason label}.',
  'detail.order_number': 'Order {n}',
  'detail.for_name': 'for {first name}',
  'detail.asap': 'ASAP',
  'detail.later_today': 'Later today',
  'detail.pickup_at': 'Pickup at {time}',
  'detail.ready_around': 'Ready around {time}',
  'detail.placed': 'Placed {time}',
  'detail.ready_at': 'Ready {time}',
  'detail.picked_up_at': 'Picked up {time}',
  'detail.cancelled_at': 'Cancelled {time}',
  'detail.last_updated': 'Last updated {time}',
  'detail.item_line': '{quantity} x {menu item}',
  'detail.total': 'Total {amount}',
  'detail.total_refunded': 'Total refunded {amount}',
  'payment.paid': 'Paid',
  'payment.partly_refunded': 'Partly refunded',
  'payment.refunded': 'Refunded',
  'payment.refund_in_progress': 'Refund in progress',
  'push.ready': 'Order {n} is ready. Pick it up at the counter.',
  'push.item_unavailable': 'Sorry, {item} is unavailable. Choose a swap or a refund.',
  'push.window_ended': "We've refunded {amount} for {item}.",
  'push.window_ended_last': 'Order {n} was cancelled: All items unavailable.',
  'push.pickup_overdue': 'Order {n} is waiting at the counter.',
  'push.closing_sweep': 'Order {n} was cancelled: {customer reason label}.',

  // §5.2 New screen copy
  'menu.heading': 'Menu',
  'menu.loading': 'Loading the menu…',
  'menu.from_price': 'from {amount}',
  'menu.basket_button': 'Basket ({count})',
  'menu.basket_button.empty': 'Basket',
  'menu.basket_button.a11y_one': 'Basket, 1 item',
  'menu.basket_button.a11y_many': 'Basket, {count} items',
  'menu.item_added': '{quantity} x {menu item} added to your basket.',
  'menu.none_available': "Nothing's available to order right now. Please check back soon.",
  'menu.first_load_offline': "Can't load the menu. You're offline.",
  'common.try_again': 'Try again',
  'order.first_load_server': "Can't load your order right now. We'll keep trying.",
  'common.back_to_menu': 'Back to menu',
  'common.close_message': 'Close',
  'common.close_message.a11y': 'Close message',
  'common.back': 'Back',
  'common.back.to_menu': 'Back to menu',
  'common.back.to_basket': 'Back to basket',
  'common.back.to_swaps': 'Back to swaps',
  'common.back.to_pickup_time': 'Back to pickup time',
  'common.back.to_order': 'Back to Order {n}',
  'item.heading': '{menu item}',
  'item.quantity_label': 'Quantity',
  'item.quantity_announce': 'Quantity {quantity}',
  'item.decrease': 'Decrease quantity',
  'item.increase': 'Increase quantity',
  'item.option_unavailable_name': '{option}, unavailable',
  'item.option_moved':
    "{unavailable option} isn't available right now, so we've chosen {new option} instead.",
  'item.group_none': "Sorry, there's no {option group} available right now.",
  'item.add': 'Add to basket',
  'item.update': 'Update item',
  'item.now_unavailable': "Sorry, {menu item} isn't available right now.",
  'blocked.qty_max': 'You can order up to 10 of each item.',
  'blocked.qty_min': 'The lowest quantity is 1.',
  'blocked.qty_min_edit': 'The lowest quantity is 1. To take it out, remove it from your basket.',
  'swap.heading_mode': 'Swap for {menu item}',
  'swap.quantity': '{quantity} x, the same as your order',
  'swap.difference': "We'll refund the difference of {amount}.",
  'blocked.swap_option_price': 'Costs more than your original item',
  'swap.in_progress': 'Swapping…',
  'blocked.swap_offline': "You can choose a swap once you're back online.",
  'blocked.refund_offline': "You can refund once you're back online.",
  'swap.picker_heading': 'Choose a swap for {item}',
  'swap.picker_hint':
    "You can choose anything that costs the same or less. We'll refund any difference.",
  'swap.none': "There's nothing available to swap at this price.",
  'swap.loading': 'Loading swaps…',
  'countdown.one_minute': "1 minute left to choose for {item}. After that, we'll refund it.",
  'countdown.summary': 'Choose within {m} min',
  'countdown.offline': "You're offline, so this time may be out of date.",
  'countdown.offline_ended': "Time's up. We'll show what happened when you're back online.",
  'basket.heading': 'Your basket',
  'basket.change': 'Change',
  'basket.change.a11y': 'Change {menu item}',
  'basket.remove': 'Remove',
  'basket.remove.a11y': 'Remove {menu item}',
  'basket.removed': '{menu item} removed from your basket.',
  'basket.empty_title': 'Your basket is empty.',
  'basket.empty_body': 'Add something from the menu to get started.',
  'basket.option_unavailable': "{option} isn't available right now.",
  'blocked.basket_unavailable': 'Remove or change the items marked Unavailable to carry on.',
  'basket.continue': 'Choose pickup time',
  'pickup.heading': 'When will you pick up?',
  'pickup.time_label': 'Pickup time',
  'pickup.continue': 'Continue',
  'pickup.choose': 'Choose a pickup time.',
  'blocked.pickup_none_left': 'There are no later pickup times left today.',
  'pickup.no_longer_valid': "{time} isn't available any more. Choose another pickup time.",
  'pay.heading': 'Check and pay',
  'pay.name_label': 'Your first name',
  'pay.name_hint': "We'll call this name at the counter.",
  'pay.name_missing': 'Enter your first name so we know who to call at the counter.',
  'pay.name_too_long': 'Use up to 20 characters.',
  'pay.test_payment': 'Test payment. No real money is taken.',
  'pay.change': 'Change',
  'pay.change.items.a11y': 'Change items',
  'pay.change.pickup.a11y': 'Change pickup time',
  'pay.change_pickup': 'Change pickup time',
  'pay.paying': 'Paying…',
  'blocked.pay_closed': 'You can pay when ordering ahead opens at {time}.',
  'blocked.pay_paused': 'You can pay once ordering ahead is back on.',
  'blocked.pay_offline': "You'll need a connection to pay and place your order.",
  'blocked.pay_server': 'You can pay once we can take orders again.',
  'order.loading': 'Loading your order…',
  'order.not_found': "We can't find this order. If you need help, talk to us at the counter.",
  'blocked.order_offline': "You can cancel, swap or refund once you're back online.",
  'blocked.order_offline.swap_refund': "You can swap or refund once you're back online.",
  'blocked.order_offline.cancel': "You can cancel once you're back online.",
  'blocked.cancel_offline': "You can cancel once you're back online.",
  'cancel.in_progress': 'Cancelling…',
  'refund.in_progress': 'Refunding…',
  'notify.offer': 'Get a notification when your order is ready.',
  'notify.turn_on': 'Turn on notifications',
  'notify.not_now': 'Not now',
  'notify.on': "Notifications are on. We'll tell you when your order is ready.",
  'notify.turn_off': 'Turn off notifications',
  'notify.off': 'Notifications are off. Keep this page open to see when your order is ready.',
  'notify.unsupported':
    "We can't send notifications on this phone. Keep this page open to see when your order is ready.",
  'order.saved_here': 'This order is saved on this phone. Open {cafe site} again to find it.',
  'orders.heading_one': 'Your order',
  'orders.heading_many': 'Your orders',
  'orders.earlier': 'Earlier today',
  'orders.view': 'View order',
  'orders.view.a11y': 'View order {n}',
  // §5.2 push notification title (rev 2026-12-05b, §4.15 PN-1): the title of every push; the body
  // is the locked push.* text. The server sends it filled in the payload (apps/server push.ts).
  'push.title': 'Order {n}',
  // §5.2 app name (rev 2026-12-05c): manifest name / short_name, apple-mobile-web-app-title, <title>.
  'app.name': "Kirk's Cafe",
  'app.short_name': "Kirk's Cafe",
  'app.title': "Kirk's Cafe",
  // §5.5 Page titles (rev 2026-12-05d): "{screen title} · {app title}", set on every screen change.
  'title.format': '{screen title} · {app title}',
  'title.menu': 'Menu',
  'title.item': '{menu item}',
  'title.item_swap': 'Swap for {menu item}',
  'title.basket': 'Your basket',
  'title.pickup': 'Pickup time',
  'title.pay': 'Check and pay',
  'title.order': 'Order {n}',
  'title.order_unknown': 'Your order',
  'title.swap': 'Choose a swap for {item}',

  // §5.4.1 Screen-reader announcements (rev 2026-12-05a). Priority and usage rules:
  // phoneAnnouncements and ANNOUNCEMENT_RULES below.
  'a11y.status': 'Order {n}, {status}.',
  'a11y.cancelled': 'Order {n}, Cancelled, {customer reason label}.',
  'a11y.unavailable': 'Order {n}, {status}, Swap or refund needed. Unavailable: {item}.',
  'a11y.running_late': 'Order {n}, {status}, Running late.',
  'a11y.time_added': 'Order {n}, {status}. Now ready around {time}.',
  'a11y.pickup_overdue': 'Order {n}, Ready. Your order is waiting at the counter.',
  'a11y.payment': 'Order {n}, {payment state}.',
  'a11y.back_online': 'Back online.',
  'a11y.basket_unavailable': '{menu item} in your basket is unavailable.',
} as const;

/** Counter tablet copy deck (tablet flow §4.1, §4.2, §4.3). */
export const tabletCopy = {
  // §4.1 Contract and glossary copy
  'status.received': 'Received',
  'status.being_made': 'Being made',
  'status.ready': 'Ready',
  'status.picked_up': 'Picked up',
  'status.cancelled': 'Cancelled',
  'group.later_today': 'Later today',
  'screen.finished_today': 'Finished today',
  'screen.menu': 'Menu',
  'action.start_making': 'Start making',
  'action.start_making.a11y': 'Start making, Order {n}',
  'action.mark_ready': 'Mark ready',
  'action.mark_ready.a11y': 'Mark ready, Order {n}',
  'action.mark_picked_up': 'Mark picked up',
  'action.mark_picked_up.a11y': 'Mark picked up, Order {n}',
  'action.undo': 'Undo',
  'action.undo.a11y': 'Undo, Order {n}, {s} seconds left',
  'action.mark_unavailable': 'Mark unavailable',
  'action.mark_unavailable.a11y_item': 'Mark unavailable, {menu item}',
  'action.mark_unavailable.a11y_option': 'Mark unavailable, {option}',
  'action.make_available': 'Make available',
  'action.make_available.a11y_item': 'Make available, {menu item}',
  'action.make_available.a11y_option': 'Make available, {option}',
  'action.add_time': 'Add 5 min',
  'action.add_time.a11y': 'Add 5 min, Order {n}',
  'action.acknowledge': 'Got it',
  'action.acknowledge.a11y': 'Got it, Order {n}',
  'reason.customer.barista': 'Cancelled by customer',
  'reason.all_items_unavailable': 'All items unavailable',
  'reason.not_made_before_closing': 'Not made before closing',
  'reason.not_picked_up': 'Not picked up',
  'flag.swap_or_refund_needed.barista':
    'Swap or refund needed. Waiting for {first name} ({m} min left).',
  'flag.running_late.barista': 'Running late',
  'line.time_added': 'Now ready around {time}.',
  'flag.pickup_overdue': 'Pickup overdue',
  'item.unavailable': 'Unavailable',
  'item.swapped': 'Swapped',
  'item.item_refunded': 'Item refunded',
  'item.swapped_from': 'Swapped from {old item}',
  'order.number': 'Order {n}',
  'order.item_line': '{quantity} x {menu item}',
  'order.pickup.asap': 'ASAP',
  'order.pickup.scheduled': 'Pickup at {time}',
  'order.ready_by.asap': 'Ready around {time}',
  'order.start_by': 'Start by {time}',
  'ts.placed': 'Placed {time}',
  'ts.started': 'Started {time}',
  'ts.ready': 'Ready {time}',
  'ts.picked_up': 'Picked up {time}',
  'ts.cancelled': 'Cancelled {time}',
  'pay.paid': 'Paid',
  'pay.partly_refunded': 'Partly refunded',
  'pay.refunded': 'Refunded',
  'pay.refund_in_progress': 'Refund in progress',
  'pay.total': 'Total {amount}',
  'pay.total_refunded': 'Total refunded {amount}',
  'refusal.barista': "Order {n} changed before your tap went through. It's now {status}.",
  'conn.first_load_offline': "Can't load orders. The tablet is offline.",
  'conn.offline': 'Tablet offline. Last updated {time}. Orders may be out of date.',
  'conn.reconnecting': 'Reconnecting…',
  'conn.paused': "Customers can't order ahead until the tablet is back online.",
  'conn.back_online': 'Back online.',
  'conn.back_online_resumed': 'Back online. Customers can order again.',

  // §4.2 Tablet copy
  'start.heading': 'Orders',
  'start.body': 'Tap Show orders so the tablet can play order sounds.',
  'start.button': 'Show orders',
  'list.loading': 'Loading orders…',
  'list.first_load_offline.body':
    "Trying again automatically. If this keeps happening, check the tablet's Wi-Fi.",
  'list.empty.title': 'No orders right now.',
  'list.empty.body': 'Orders appear here as soon as customers pay.',
  'list.empty_later.title': 'Nothing to make right now.',
  'list.empty_later.body': 'Next: Order {n} for {first name}, start by {time}.',
  'list.later_today.count': 'Later today ({count})',
  'list.later_today.next': 'Next start by {time}',
  'cue.arrival': 'Just in',
  'cue.start_by': 'Time to start',
  'cue.change': 'Check this order',
  'changes.one': '1 order to check',
  'changes.many': '{count} orders to check',
  'sound.off': 'Order sounds are off.',
  'sound.turn_on': 'Turn on sounds',
  'undo.countdown': '{s} s left',
  'undo.too_late': 'Too late to undo. Order {n} is {status}.',
  'offline.times_up.flag': 'Swap or refund needed. Waiting for {first name}',
  'offline.times_up': "Time's up. Waiting to reconnect.",
  'blocked.mark_ready': "Can't mark ready until {first name} chooses a swap or refund.",
  'blocked.offline': "Can't be used while the tablet is offline.",
  'blocked.refreshing': "Can't be used until the tablet is back online.",
  'blocked.choose_first': "Choose what can't be made first.",
  busy: 'Updating…',
  'action.failed': "Couldn't update Order {n}. Try again.",
  'action.try_again': 'Try again',
  'picked_up.moved': 'Order {n} moved to Finished today.',
  'finished.empty': 'No finished orders yet today.',
  't3.heading': "What can't you make?",
  't3.choice.item': '{menu item}, whole item',
  't3.choice.option': '{option} only',
  't3.this_order':
    "On this order: {item list}. We'll ask {first name} to choose a swap or a refund.",
  't3.other_orders': "Affects {order list}. We'll ask each customer to choose a swap or a refund.",
  't3.no_other_orders': 'No other open orders include it.',
  't3.menu_effect':
    "Customers can't order it until you make it available again on the Menu screen.",
  't3.keep': 'Keep item',
  'menu.link': 'Menu',
  'menu.link.count': 'Menu ({count} unavailable)',
  'menu.body':
    "Mark anything you can't make right now. Customers can't order it until you make it available again.",
  'menu.note': "Making something available again doesn't change open orders.",
  'menu.loading': 'Loading menu…',
  'menu.load_failed': "Couldn't load the menu. Try again.",
  'menu.failed': "Couldn't update the menu. Try again.",
  't6.heading.item': 'Mark {menu item} unavailable?',
  't6.heading.option': 'Mark {option} unavailable?',
  't6.orders': "Affects {order list}. We'll ask each customer to choose a swap or a refund.",
  't6.no_orders': 'No open orders include it.',
  't6.menu_effect': "Customers can't order it until you make it available again.",
  't6.keep': 'Keep available',
  'menu.done.item': "{menu item} is unavailable. Customers can't order it.",
  'menu.done.option': "{option} is unavailable. Customers can't choose it.",
  'menu.available.item': '{menu item} is available again.',
  'menu.available.option': '{option} is available again.',
  'nav.back': 'Back to orders',
  'nav.close': 'Close',
  'detail.heading': 'Order {n}, {first name}',

  // §4.5 Page titles (rev 2026-12-05c): "{screen title} · {app title}"
  'app.title': "Kirk's Cafe counter",
  'title.format': '{screen title} · {app title}',
  'title.orders': 'Orders',
  'title.order': 'Order {n}, {first name}',
  'title.finished': 'Finished today',
  'title.menu': 'Menu',

  // §4.3 Screen-reader announcements
  'a11y.arrived': 'Order {n} for {first name}, Received. {pickup time}.',
  'a11y.start_by': 'Order {n} for {first name}, Received. Start by {time}.',
  'a11y.status': 'Order {n}, {status}.',
  'a11y.undo_open': 'Order {n}, {status}. Undo for 10 seconds.',
  'a11y.cancelled': 'Order {n} for {first name}, Cancelled, {barista reason label}.',
  'a11y.swapped': 'Order {n}, {status}. Swapped: {new item}. Swapped from {old item}.',
  'a11y.item_refunded': 'Order {n}, {status}. Item refunded: {item}.',
  'a11y.unavailable': 'Order {n}, {status}, Swap or refund needed.',
  'a11y.flag': 'Order {n}, {status}, {flag label}.',
  'a11y.time_added': 'Order {n}, {status}. Now ready around {time}.',
  'a11y.offline': 'Tablet offline. Last updated {time}. Orders may be out of date.',
  'a11y.back_online': 'Back online.',
  'a11y.back_online_resumed': 'Back online. Customers can order again.',
} as const;

/* ---------------------------------------------------------------------------------------- */
/* Tablet message strip: refusal and failure lines (tablet flow §2.15)                        */
/* ---------------------------------------------------------------------------------------- */

/** Any refusal the tablet receives in `result.refusal` (machine `Refusal` or `WireRefusal`). */
export interface BaristaRefusal {
  kind: string;
  status?: OrderStatus;
  blocked?: 'mark_ready';
}

/**
 * The message-strip lines for a refused barista action on an order, or null when nothing is
 * shown (a duplicate tap, §5.7, or a kind the tablet never shows). Refusals and failures stay
 * until the barista's next action, never on a timer (§2.15).
 *  - conflict: `refusal.barista`; when Mark ready lost to Mark unavailable (OC-48), followed by
 *    `blocked.mark_ready` as a second line;
 *  - undo_too_late: `undo.too_late`;
 *  - failed: `action.failed` (with "Try again", `action.try_again`).
 */
export function baristaRefusalLines(
  refusal: BaristaRefusal,
  order: { orderNumber: number; customerFirstName: string },
): string[] | null {
  const n = order.orderNumber;
  switch (refusal.kind) {
    case 'conflict': {
      const lines = [tabletText('refusal.barista', { n, status: statusLabel(refusal.status!) })];
      if (refusal.blocked === 'mark_ready')
        lines.push(tabletText('blocked.mark_ready', { 'first name': order.customerFirstName }));
      return lines;
    }
    case 'undo_too_late':
      return [tabletText('undo.too_late', { n, status: statusLabel(refusal.status!) })];
    case 'failed':
      return [tabletText('action.failed', { n })];
    default:
      return null;
  }
}

/* ---------------------------------------------------------------------------------------- */
/* Phone screen-reader announcements (phone flow §5.4, rev 2026-12-05a)                       */
/* ---------------------------------------------------------------------------------------- */

/** `polite` waits; `assertive` (urgent) interrupts what is being read (§5.4 rule 4). */
export type AnnouncementPriority = 'polite' | 'assertive';

export interface PhoneAnnouncement {
  /** Copy key whose own text is announced (filled with phoneText). */
  key: PhoneCopyKey;
  priority: AnnouncementPriority;
  /**
   * Urgent only for some uses: `a11y.status` is assertive for Ready (on ready confirmed only),
   * polite otherwise. Use announcementPriority() rather than reading `priority` alone.
   */
  assertiveWhen?: 'status_ready';
  /**
   * `focus`: focus moves to the message (phone flow §6 item 6), so the focus reads it and it is
   * NOT also sent to a live region (§5.4 rule 3). Listed so the app knows its priority.
   */
  delivery: 'live_region' | 'focus';
  /** State IDs from §5.4, for tracing. */
  when: string;
}

/**
 * The complete list of what the phone announces (§5.4: "Nothing else is sent to a live region on
 * the phone"). 5.4.1 new keys first, then 5.4.2 existing copy announced as its own text.
 */
export const phoneAnnouncements: readonly PhoneAnnouncement[] = [
  // 5.4.1
  {
    key: 'a11y.status',
    priority: 'polite',
    assertiveWhen: 'status_ready',
    delivery: 'live_region',
    when: 'P6-4, P6-3, P6-5, P6-7 (ready confirmed only, never at B3), P6-10, P6-8',
  },
  {
    key: 'a11y.cancelled',
    priority: 'assertive',
    delivery: 'live_region',
    when: 'P6-22, P6-23, P6-24, P6-25; after the focused message on P6-26 and P6-C6. Not P6-N4',
  },
  {
    key: 'a11y.unavailable',
    priority: 'assertive',
    delivery: 'live_region',
    when: 'P6-11, P6-12 ({item} = swapped-in item), P6-C8; one per item',
  },
  {
    key: 'a11y.running_late',
    priority: 'polite',
    delivery: 'live_region',
    when: 'P6-19, incl. B4 back into Being made after the ready-by time (instead of a11y.status)',
  },
  { key: 'a11y.time_added', priority: 'polite', delivery: 'live_region', when: 'P6-20' },
  { key: 'a11y.pickup_overdue', priority: 'polite', delivery: 'live_region', when: 'P6-9, once' },
  { key: 'a11y.payment', priority: 'polite', delivery: 'live_region', when: 'P6-P5 (S7)' },
  {
    key: 'a11y.back_online',
    priority: 'polite',
    delivery: 'live_region',
    when: 'P0 and P6-N3, after the refresh; replaces the offline or reconnecting announcement',
  },
  {
    key: 'a11y.basket_unavailable',
    priority: 'polite',
    delivery: 'live_region',
    when: 'P3-4, P5-11a; once per basket item that becomes unavailable',
  },
  // 5.4.2
  {
    key: 'countdown.one_minute',
    priority: 'assertive',
    delivery: 'live_region',
    when: 'P6-11a, once per window',
  },
  { key: 'cancel.too_late', priority: 'assertive', delivery: 'focus', when: 'P6-C4, P6-C5' },
  {
    key: 'conflict.system_cancelled',
    priority: 'assertive',
    delivery: 'focus',
    when: 'P6-26, P6-C6, P2-12; then a11y.cancelled',
  },
  { key: 'conn.cancelled_while_offline', priority: 'assertive', delivery: 'focus', when: 'P6-N4' },
  { key: 'checkout.failed', priority: 'assertive', delivery: 'focus', when: 'P5-12' },
  {
    key: 'refusal.r1_closed',
    priority: 'assertive',
    delivery: 'focus',
    when: 'P3-8, P3-9, P3-10, P4-6',
  },
  {
    key: 'refusal.r2_paused',
    priority: 'assertive',
    delivery: 'focus',
    when: 'P3-8, P3-9, P3-10, P4-6',
  },
  {
    key: 'refusal.r3_item',
    priority: 'assertive',
    delivery: 'focus',
    when: 'P3-8, P3-9, P3-10, P4-6',
  },
  {
    key: 'refusal.r3_option',
    priority: 'assertive',
    delivery: 'focus',
    when: 'P3-8, P3-9, P3-10, P4-6',
  },
  {
    key: 'refusal.r4_pickup',
    priority: 'assertive',
    delivery: 'focus',
    when: 'P3-8, P3-9, P3-10, P4-6',
  },
  { key: 'swap.success', priority: 'polite', delivery: 'live_region', when: 'P6-14' },
  { key: 'refund.item_success', priority: 'polite', delivery: 'live_region', when: 'P6-16' },
  { key: 'refund.window_ended', priority: 'polite', delivery: 'live_region', when: 'P6-17' },
  { key: 'refund.already', priority: 'polite', delivery: 'live_region', when: 'P6-18' },
  {
    key: 'conn.offline',
    priority: 'polite',
    delivery: 'live_region',
    when: 'P0-4, P6-N1, P2-11, P6-S5, P6-C7, P5-7 (connection drops while open)',
  },
  { key: 'conn.reconnecting', priority: 'polite', delivery: 'live_region', when: 'P0-5, P6-N2' },
  { key: 'conn.server_unreachable', priority: 'polite', delivery: 'live_region', when: 'P0-6' },
  {
    key: 'ordering.closed',
    priority: 'polite',
    delivery: 'live_region',
    when: 'P0-1, when ordering hours end while a pre-order screen is open',
  },
  { key: 'ordering.paused', priority: 'polite', delivery: 'live_region', when: 'P0-2' },
  { key: 'ordering.resumed', priority: 'polite', delivery: 'live_region', when: 'P0-3' },
  { key: 'menu.item_added', priority: 'polite', delivery: 'live_region', when: 'P1-3' },
  { key: 'basket.removed', priority: 'polite', delivery: 'live_region', when: 'P3-2' },
  { key: 'item.option_moved', priority: 'polite', delivery: 'live_region', when: 'P2-3' },
  { key: 'item.now_unavailable', priority: 'polite', delivery: 'live_region', when: 'P2-7' },
  {
    key: 'item.quantity_announce',
    priority: 'polite',
    delivery: 'live_region',
    when: 'P2-5, when the quantity changes',
  },
  { key: 'pay.paying', priority: 'polite', delivery: 'live_region', when: 'P5-4' },
  { key: 'checkout.checking', priority: 'polite', delivery: 'live_region', when: 'P5-6' },
];

/**
 * The four usage rules of §5.4, word for word (the strings test checks them against the flow).
 * Also from §5.4: inline field errors (P4-3, P5-2, P5-13a) are never live-region announcements;
 * focus moves to the field and its error is read as the field's description.
 */
export const ANNOUNCEMENT_RULES = [
  'Announce only a change that happens while the screen is open. Nothing is announced when a screen first loads, or when it refreshes after reconnecting, unless the state changed meanwhile (then announce that change once).',
  'One announcement per change. When a status change and a flag come together (for example B4 back into Being made with Running late), use only the flag key, which already contains the status.',
  "When focus moves to a message (section 6, item 6), the focus reads it. Don't also send it to a live region.",
  "Urgent interrupts what's being read (assertive). Polite waits (polite).",
] as const;

const announcementByKey = new Map(phoneAnnouncements.map((a) => [a.key, a]));

/** The listed announcement for a key, or undefined if the phone must not announce it. */
export function phoneAnnouncement(key: PhoneCopyKey): PhoneAnnouncement | undefined {
  return announcementByKey.get(key);
}

/** Priority for one use of a key (`a11y.status` is assertive only for Ready). */
export function announcementPriority(
  key: PhoneCopyKey,
  context: { status?: OrderStatus } = {},
): AnnouncementPriority {
  const a = announcementByKey.get(key);
  if (!a) throw new Error(`${key} is not a phone announcement (phone flow §5.4)`);
  if (a.assertiveWhen === 'status_ready' && context.status === 'ready') return 'assertive';
  return a.priority;
}

/**
 * Rule 2 helper: the one key for a status change on P6. When Running late starts with the status
 * change (B4 back into Being made after the ready-by time), use `a11y.running_late`, which already
 * contains the status. Otherwise `a11y.status`.
 */
export function statusChangeAnnouncementKey(
  before: { flags: readonly Flag[] },
  after: { flags: readonly Flag[] },
): 'a11y.status' | 'a11y.running_late' {
  return after.flags.includes('running_late') && !before.flags.includes('running_late')
    ? 'a11y.running_late'
    : 'a11y.status';
}

export type PhoneCopyKey = keyof typeof phoneCopy;
export type TabletCopyKey = keyof typeof tabletCopy;

/** Placeholder values by the decks' own names, e.g. { 'first name': 'Sam', n: 42 }. */
export type CopyValues = Record<string, string | number>;

/**
 * Fill placeholders such as {first name} or {n}. Throws on a missing value, so a screen can
 * never show a raw "{time}".
 */
export function fill(template: string, values: CopyValues = {}): string {
  return template.replace(/\{([^{}]+)\}/g, (_, name: string) => {
    const v = values[name];
    if (v === undefined) throw new Error(`Missing value for {${name}} in "${template}"`);
    return String(v);
  });
}

export const phoneText = (key: PhoneCopyKey, values?: CopyValues): string =>
  fill(phoneCopy[key], values);
export const tabletText = (key: TabletCopyKey, values?: CopyValues): string =>
  fill(tabletCopy[key], values);

/* ---------------------------------------------------------------------------------------- */
/* Shared labels by key (contract §6: the same words on both apps)                           */
/* ---------------------------------------------------------------------------------------- */

export function statusLabel(status: OrderStatus): string {
  return phoneCopy[`status.${status}`];
}

export function reasonLabel(reason: CancellationReason, audience: Audience): string {
  if (reason === 'customer')
    return audience === 'customer'
      ? phoneCopy['reason.customer']
      : tabletCopy['reason.customer.barista'];
  return phoneCopy[`reason.${reason}`];
}

/** Customer description (contract §6). {amount} is Total refunded for cancellations. */
export function customerDescription(args: {
  status: OrderStatus;
  scheduledTime?: string | null;
  reason?: CancellationReason | null;
  amount?: string;
}): string {
  if (args.status === 'cancelled') {
    if (!args.reason) throw new Error('Cancelled needs a reason');
    const t = phoneCopy[`reason.${args.reason}.desc`];
    return t.includes('{amount}') ? fill(t, { amount: args.amount ?? '' }) : t;
  }
  if (args.status === 'received' && args.scheduledTime) {
    return fill(phoneCopy['status.received.desc_scheduled'], { time: args.scheduledTime });
  }
  return phoneCopy[`status.${args.status}.desc`];
}

/** The flag label as a tag shows it on its own (no detail). */
export function flagLabel(flag: Flag): string {
  switch (flag) {
    case 'swap_or_refund_needed':
      return phoneCopy['flag.swap_or_refund_needed'];
    case 'running_late':
      return tabletCopy['flag.running_late.barista'];
    case 'pickup_overdue':
      return tabletCopy['flag.pickup_overdue'];
  }
}

export function itemStateLabel(state: ItemState): string | null {
  switch (state) {
    case 'normal':
      return null;
    case 'unavailable':
      return phoneCopy['item.unavailable'];
    case 'swapped':
      return phoneCopy['item.swapped'];
    case 'item_refunded':
      return phoneCopy['item.item_refunded'];
  }
}

export function paymentStateLabel(state: PaymentState): string {
  return phoneCopy[`payment.${state}`];
}

/** Barista next action (contract §6), or null when there is none. */
export function baristaNextAction(
  status: OrderStatus,
): 'start_making' | 'mark_ready' | 'mark_picked_up' | null {
  switch (status) {
    case 'received':
      return 'start_making';
    case 'being_made':
      return 'mark_ready';
    case 'ready':
      return 'mark_picked_up';
    default:
      return null;
  }
}
