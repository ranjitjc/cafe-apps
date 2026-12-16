/**
 * T2 Order detail (tablet flow §2.7 step 1, §2.16; state inventory T2-1, T2-2 and every OC row).
 * The DS tablet page: "Close" in the leading slot, then the <h1> "Order {n}, {first name}"
 * (`detail.heading`), which labels the order card in its detail layout (components.md §7: two
 * columns; price and "Mark unavailable" on each item's row; money, the inline order message and
 * the actions in the side column). "Mark unavailable" on each Normal or Swapped item of a
 * Received or Being made order (T2-1; none otherwise, T2-2). Opening it is the order's first
 * touch. If the order leaves the board while open, T2 stays open showing its final state.
 * Read-only from Finished today (finished orders have no actions).
 *
 * Focus (flow §2.15): the heading on open. T3-6: the refusal is the order's inline message
 * (`role="alert"`, never focused); focus returns to the item's "Mark unavailable" if it is still
 * there (rule 1), else rule 2 (the order's main action, else this heading). The same rule 2
 * applies whenever the control focus was on in T2 disappears (for example the order left the
 * board: no action left, so the heading).
 */
import {
  BlockedReason,
  Button,
  ButtonLink,
  fillWithNumerals,
  LoadingBlock,
  TabletPage,
  useStableId,
  useToast,
} from '@levelbrew/design-system';
import { fill, isMaking, tabletCopy, type OrderItem, type OrderView } from '@levelbrew/orders';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { focusElement, focusMainAction, orderContainer } from '../app/focus.ts';
import { paths, useLinkProps } from '../app/navigation.ts';
import {
  useActionsState,
  useBlockedReason,
  usePageTitle,
  useServerNow,
  useServices,
  useTabletState,
} from '../app/services.ts';
import { ConnectionBanner, PageMessage } from '../components/Banners.tsx';
import { usePageBannersShown } from '../components/useBanners.ts';
import { TabletOrderCard } from '../components/TabletOrderCard.tsx';
import { MarkUnavailableOrderDialog, type T3Result } from './MarkUnavailableOrderDialog.tsx';

const HEADING_ID = 'order-detail-heading';

export function OrderDetailScreen() {
  const { orderId = '' } = useParams();
  const state = useTabletState();
  // Finished orders stay in the snapshot all day, so T2 keeps showing an order that has left
  // the board (tablet flow §2.16).
  const order = state.orders[orderId];

  usePageTitle(
    order
      ? fill(tabletCopy['title.order'], {
          n: order.orderNumber,
          'first name': order.customerFirstName,
        })
      : tabletCopy['app.title'],
  );

  if (!order) {
    if (!state.loaded) return <LoadingBlock label={tabletCopy['list.loading']} />;
    return <Navigate to={{ pathname: paths.orders }} replace />;
  }
  return <Detail order={order} />;
}

function Detail({ order }: { order: OrderView }) {
  const { alerts, actions, focus } = useServices();
  const now = useServerNow();
  const link = useLinkProps();
  const toast = useToast();
  const reason = useBlockedReason();
  const reasonId = useStableId('t2-blocked');
  const closeRef = useRef<HTMLAnchorElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [dialogItem, setDialogItem] = useState<OrderItem | null>(null);
  const [focusClose, setFocusClose] = useState(0);
  /** T3-6: return focus to this item's "Mark unavailable", or follow rule 2. */
  const [refusedFrom, setRefusedFrom] = useState<{ itemId: string; n: number } | null>(null);
  const bannersShown = usePageBannersShown();
  const actionsState = useActionsState();

  // Opening the order is its first touch (clears "Just in" / "Time to start").
  useEffect(() => {
    alerts.touch(order.id);
  }, [alerts, order.id]);

  // Screen focus: the order heading, in the same step as the title.
  useLayoutEffect(() => {
    focusElement(headingRef.current);
  }, [order.id]);

  // T3-6 (rule 1, else rule 2).
  useEffect(() => {
    if (!refusedFrom) return;
    const trigger = orderContainer(order.id)?.querySelector<HTMLElement>(
      `[data-item-id="${CSS.escape(refusedFrom.itemId)}"]`,
    );
    if (!focusElement(trigger)) focusMainAction(order.id, headingRef.current);
  }, [refusedFrom, order.id]);

  // Rule 2 in T2: the control focus was on has gone (and no request of ours is still running).
  useLayoutEffect(() => {
    const lost = focus.lost();
    if (!lost || lost.orderId !== order.id) return;
    if (actionsState.pending[order.id] || actionsState.rechecking[order.id]) return;
    if (actionsState.page?.orderId === order.id && actionsState.page.mode === 'focus') {
      focus.settle(); // rule 3: the page-level message takes focus
      return;
    }
    focusMainAction(order.id, headingRef.current);
  });

  // T1f-4: the dialog's trigger has gone (the item is Unavailable now): focus "Close".
  useEffect(() => {
    if (focusClose) closeRef.current?.focus();
  }, [focusClose]);

  const canMark = isMaking(order.status);
  const markable = (i: OrderItem) => i.state === 'normal' || i.state === 'swapped';
  const firstMarkable = canMark ? order.items.find(markable)?.id : undefined;
  const pendingCard = !!actionsState.pending[order.id];

  const itemActions = (item: OrderItem) => {
    if (!canMark || !markable(item)) return null; // T2-2: no button, nothing to explain
    return (
      <>
        <Button
          variant="quiet"
          data-item-id={item.id}
          aria-label={fill(tabletCopy['action.mark_unavailable.a11y_item'], {
            'menu item': item.name,
          })}
          blocked={!!reason}
          pending={pendingCard}
          describedBy={reason ? reasonId : undefined}
          onClick={() => setDialogItem(item)}
        >
          {tabletCopy['action.mark_unavailable']}
        </Button>
        {reason && item.id === firstMarkable ? (
          <BlockedReason id={reasonId}>{reason}</BlockedReason>
        ) : null}
      </>
    );
  };

  const onDialogClose = (result: T3Result | null) => {
    setDialogItem(null);
    if (!result) return;
    const { outcome, target, name } = result;
    if (outcome.kind === 'refused') {
      // T3-6: the order's inline message (set by the actions controller); focus as above.
      setRefusedFrom((r) => ({ itemId: result.itemId, n: (r?.n ?? 0) + 1 }));
      return;
    }
    if (outcome.kind === 'ok') {
      const isItem = target.kind === 'menu_item';
      const values: Record<string, string> = isItem ? { 'menu item': name } : { option: name };
      toast.show({
        message: fill(tabletCopy[isItem ? 'menu.done.item' : 'menu.done.option'], values),
        action: {
          label: tabletCopy['action.make_available'],
          ariaLabel: fill(
            tabletCopy[
              isItem ? 'action.make_available.a11y_item' : 'action.make_available.a11y_option'
            ],
            values,
          ),
          onClick: () => void actions.makeAvailable(target, name),
        },
      });
    }
    setFocusClose((n) => n + 1);
  };

  return (
    <TabletPage
      leading={
        <ButtonLink
          ref={closeRef}
          variant="secondary"
          {...link(paths.orders, { fromOrder: order.id })}
        >
          {tabletCopy['nav.close']}
        </ButtonLink>
      }
      heading={fillWithNumerals(
        tabletCopy['detail.heading'],
        { n: order.orderNumber, 'first name': order.customerFirstName },
        ['n'],
      )}
      headingId={HEADING_ID}
      headingRef={headingRef}
      headingFocusable
      banners={
        bannersShown ? (
          <>
            <ConnectionBanner />
            <PageMessage />
          </>
        ) : undefined
      }
    >
      <div data-order-id={order.id}>
        <TabletOrderCard
          order={order}
          now={now}
          mode="detail"
          headingId={HEADING_ID}
          itemActions={itemActions}
        />
      </div>
      {dialogItem ? (
        <MarkUnavailableOrderDialog order={order} item={dialogItem} onClose={onDialogClose} />
      ) : null}
    </TabletPage>
  );
}
