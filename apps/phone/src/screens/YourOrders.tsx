/**
 * P7 Your orders (phone flow §4.13): a card at the top of P1 with today's orders saved on this
 * phone, open orders first, then "Earlier today". Live status labels; P7-3 shows the swap flag
 * with the soonest time left (P6-11b); P7-6 offline keeps the last known statuses with
 * "Last updated {time}"; P7-5 no panel; P7-7 forgotten orders disappear quietly.
 */
import { Card, List, NavigationRow, OrderStatus, useFormat } from '@kirks/design-system';
import { phoneCopy, phoneText, type OrderView } from '@kirks/orders';
import { useServerNow, useSavedOrders, useSyncState } from '../app/PhoneProvider.tsx';
import { connectionBanner } from '../ui/parts.tsx';
import { useLink } from '../ui/screen.tsx';

const OPEN = new Set(['received', 'being_made', 'ready']);

// TODO(design-gap #2): at 200% text the design-system NavigationRow keeps the title column, the
// "View order" text and the chevron on one line, so the status badge is squeezed to a sliver and
// the row overflows (phone check 2026-12-07, 390 px). Layout change belongs to Design Systems
// (components.md NavigationRow); the phone uses the component as specified until then.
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
          {phoneText('detail.last_updated', { time: f.time(s.lastUpdated ?? now) })}
        </p>
      ) : null}
      {open.length ? (
        <List>
          {open.map((o) => (
            <Row key={o.id} order={o} now={now} offline={offline} />
          ))}
        </List>
      ) : null}
      {earlier.length && orders.length > 1 ? (
        <h3 className="text-label font-semibold text-text">{phoneCopy['orders.earlier']}</h3>
      ) : null}
      {earlier.length ? (
        <List>
          {earlier.map((o) => (
            <Row key={o.id} order={o} now={now} offline={offline} />
          ))}
        </List>
      ) : null}
    </Card>
  );
}
