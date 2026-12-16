/**
 * Mark unavailable previews (T3-3, T6-1, T6-2; TA6): what a mark unavailable would affect,
 * worked out from the tablet's current data. The server applies B8 to whatever matches when the
 * request arrives; the result shows on the cards.
 */
import {
  affectedByUnavailable,
  fill,
  tabletCopy,
  type OrderView,
  type UnavailableTarget,
} from '@levelbrew/orders';

/** T3-3 lines: items on this order, other affected open orders, from the tablet's data. */
export function effectLines(order: OrderView, target: UnavailableTarget, orders: OrderView[]) {
  const affected = affectedByUnavailable(orders, target);
  const mine = affected.find((a) => a.orderId === order.id);
  const itemList = order.items
    .filter((i) => mine?.itemIds.includes(i.id))
    .map((i) => fill(tabletCopy['order.item_line'], { quantity: i.quantity, 'menu item': i.name }))
    .join(', ');
  const others = affected.filter((a) => a.orderId !== order.id);
  return {
    thisOrder: fill(tabletCopy['t3.this_order'], {
      'item list': itemList,
      'first name': order.customerFirstName,
    }),
    others: others.length
      ? fill(tabletCopy['t3.other_orders'], { 'order list': orderList(others) })
      : tabletCopy['t3.no_other_orders'],
  };
}

/** {order list} = "Order {n} ({first name})", comma-separated, all listed (copy deck §4.2). */
export function orderList(entries: { orderNumber: number; customerFirstName: string }[]) {
  return entries
    .map(
      (a) => `${fill(tabletCopy['order.number'], { n: a.orderNumber })} (${a.customerFirstName})`,
    )
    .join(', ');
}
