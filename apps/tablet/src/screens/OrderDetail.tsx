/**
 * T2 Order detail (tablet flow §2.7 step 1, §2.16; state inventory T2-1, T2-2 and every OC row).
 * Full screen: "Close" first in the header, the order card with money and the same actions as
 * on the board, "Mark unavailable" on each Normal or Swapped item of a Received or Being made
 * order (T2-1; none otherwise, T2-2). Opening it is the order's first touch. If the order leaves
 * the board while open, T2 stays open showing its final state. Read-only from Finished today
 * (finished orders have no actions).
 */
import {
  BlockedReason,
  Button,
  ButtonLink,
  LoadingBlock,
  useStableId,
  useToast,
} from '@kirks/design-system';
import { fill, isMaking, tabletCopy, type OrderItem, type OrderView } from '@kirks/orders';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { focusElement } from '../app/focus.ts';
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
import { SubPage } from '../components/SubPage.tsx';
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
  const { alerts, actions } = useServices();
  const now = useServerNow();
  const link = useLinkProps();
  const toast = useToast();
  const reason = useBlockedReason();
  const reasonId = useStableId('t2-blocked');
  const closeRef = useRef<HTMLAnchorElement>(null);
  const [dialogItem, setDialogItem] = useState<OrderItem | null>(null);
  const [focusClose, setFocusClose] = useState(0);
  const bannersShown = usePageBannersShown();
  const actionsState = useActionsState();

  // Opening the order is its first touch (clears "Just in" / "Time to start").
  useEffect(() => {
    alerts.touch(order.id);
  }, [alerts, order.id]);

  // Screen focus: the order heading, in the same step as the title.
  useLayoutEffect(() => {
    focusElement(document.getElementById(HEADING_ID));
  }, [order.id]);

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
      actions.showPage(outcome.lines); // T3-6: page-level, focus moves to it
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
    <SubPage
      leading={
        <ButtonLink
          ref={closeRef}
          variant="secondary"
          {...link(paths.orders, { fromOrder: order.id })}
        >
          {tabletCopy['nav.close']}
        </ButtonLink>
      }
      banners={
        bannersShown ? (
          <>
            <ConnectionBanner />
            <PageMessage />
          </>
        ) : null
      }
    >
      <TabletOrderCard
        order={order}
        now={now}
        mode="detail"
        headingId={HEADING_ID}
        itemActions={itemActions}
      />
      {dialogItem ? (
        <MarkUnavailableOrderDialog order={order} item={dialogItem} onClose={onDialogClose} />
      ) : null}
    </SubPage>
  );
}
