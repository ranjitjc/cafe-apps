/**
 * P7 Your orders (phone flow §4.13): a card at the top of P1 with today's orders saved on this
 * phone, open orders first, then "Earlier today". P7-1 one order ("Your order"), P7-2 several
 * ("Your orders"), P7-4 Ready: the label is the live status of each order (`OrderStatus`). The rows are a list inside the card
 * (components.md §6 "List inside a card", `List inCard`), flush with the card's content edge. Live status labels; P7-3 shows the swap flag
 * with the soonest time left (P6-11b); P7-6 offline keeps the last known statuses with
 * "Last updated {time}"; P7-5 no panel; P7-7 forgotten orders disappear quietly.
 */
import {
  Card,
  fillTime,
  List,
  NavigationRow,
  OrderStatus,
  useFormat,
} from '@levelbrew/design-system';
import { phoneCopy, phoneText, type OrderView } from '@levelbrew/orders';
import { useServerNow, useSavedOrders, useSyncState } from '../app/PhoneProvider.tsx';
import { connectionBanner } from '../ui/parts.tsx';
import { useLink } from '../ui/screen.tsx';

const OPEN = new Set(['received', 'being_made', 'ready']);

// Navigation row (components.md §6, 0.6.0): at large text the trailing "View order" and chevron
// wrap under the leading content as one piece, so the status never squeezes.
function Row({ order, now, offline }: { order: OrderView; now: number; offline: boolean }) {
  const link = useLink();
  return (
    <NavigationRow
      itemKey={`order-${order.id}`}
      title={phoneText('detail.order_number', { n: order.orderNumber })}
      trailingText={phoneCopy['orders.view']}
      accessibleName={phoneText('orders.view.a11y', { n: order.orderNumber })}
      {...link(`/order/${encodeURIComponent(order.id)}`)}
    >
      <OrderStatus
        status={order.status}
        audience="customer"
        variant="compact"
        cancellationReason={order.cancellationReason}
        // The panel shows only the swap-or-refund flag (P7-3); other flags are order-page detail.
        flags={order.flags.filter((fl) => fl === 'swap_or_refund_needed')}
        pickup={order.pickup}
        readyBy={order.readyBy}
        timeAdded={order.timeAdded}
        unavailableItems={order.items
          .filter((i) => i.state === 'unavailable')
          .map((i) => ({ itemId: i.id, name: i.name, windowEndsAt: i.choiceWindowEndsAt }))}
        connection={offline ? 'offline' : 'online'}
        firstName={order.customerFirstName}
        totalRefunded={order.totalRefunded}
        now={now}
      />
    </NavigationRow>
  );
}

export function YourOrders() {
  const saved = useSavedOrders();
  const s = useSyncState();
  const f = useFormat();
  const now = useServerNow(15_000);
  const orders = saved
    .map((o) => s.orders[o.orderId])
    .filter((o): o is OrderView => !!o)
    .sort((a, b) => Date.parse(b.placedAt) - Date.parse(a.placedAt));
  if (!orders.length) return null;
  const open = orders.filter((o) => OPEN.has(o.status));
  const earlier = orders.filter((o) => !OPEN.has(o.status));
  const offline = connectionBanner(s) !== null;
  const titleId = 'your-orders-title';
  return (
    <Card
      title={
        orders.length === 1 ? phoneCopy['orders.heading_one'] : phoneCopy['orders.heading_many']
      }
      titleId={titleId}
      headingLevel={2}
    >
      {offline ? (
        <p className="-mt-3 text-caption text-text-muted">
          {fillTime(phoneCopy['detail.last_updated'], { time: f.time(s.lastUpdated ?? now) })}
        </p>
      ) : null}
      {open.length ? (
        <List inCard>
          {open.map((o) => (
            <Row key={o.id} order={o} now={now} offline={offline} />
          ))}
        </List>
      ) : null}
      {earlier.length && orders.length > 1 ? (
        <h3 className="text-label font-semibold text-text">{phoneCopy['orders.earlier']}</h3>
      ) : null}
      {earlier.length ? (
        <List inCard>
          {earlier.map((o) => (
            <Row key={o.id} order={o} now={now} offline={offline} />
          ))}
        </List>
      ) : null}
    </Card>
  );
}
