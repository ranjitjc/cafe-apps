/**
 * P6-S Swap picker (phone flow §4.8 P6-S1 to P6-S5, patterns.md §11, §15 "A blocked list").
 *  - S1: available menu items whose lowest unit price is no more than what was paid per unit.
 *  - S2: nothing to swap: "Refund this item" right there. It sends the refund and closes the
 *    picker at once; P6 shows P6-15 with focus on that item's "Refunding…" (flow 07e §6 item 6).
 *  - S3: loading while the menu loads.
 *  - S4: closes to P6 when the window ends or the order is cancelled (message with focus).
 *  - S5: offline: the list stays as last loaded, every row blocked with one reason above it;
 *    S2's refund blocked with its own reason; the time left keeps counting locally. Back online,
 *    focus stays on the focused control if it is still there, else moves to the heading, with no
 *    announcement of its own.
 */
import {
  BlockedReason,
  Button,
  EmptyState,
  List,
  LoadingBlock,
  NavigationRow,
  PhonePage,
  useFormat,
} from '@levelbrew/design-system';
import { fromPrice, hasPriceOptions, phoneCopy, phoneText } from '@levelbrew/orders';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router';
import { usePhone, useSavedOrders, useSyncState } from '../app/PhoneProvider.tsx';
import { swapCandidates } from '../state/menuModel.ts';
import { BackLink, ConnectionBannerView, connectionBanner } from '../ui/parts.tsx';
import { useLink, useScreen } from '../ui/screen.tsx';
import { TimeLeft } from './ItemScreen.tsx';
import { LIST_BOX } from './MenuScreen.tsx';

export function SwapPickerScreen() {
  const { orderId, itemId } = useParams() as { orderId: string; itemId: string };
  const s = useSyncState();
  const { sessions } = usePhone();
  const f = useFormat();
  const navigate = useNavigate();
  const link = useLink();
  const saved = useSavedOrders();
  const heading = useRef<HTMLHeadingElement>(null);
  const order = s.orders[orderId];
  const orderItem = order?.items.find((i) => i.id === itemId);
  const access = saved.find((o) => o.orderId === orderId);

  useScreen({
    title: orderItem ? phoneText('title.swap', { item: orderItem.name }) : null,
    focus: () => heading.current,
  });

  useEffect(() => {
    sessions.setActive({ orderId, screen: 'picker', itemId });
    return () => sessions.setActive(null);
  }, [orderId, itemId, sessions]);

  // P6-S4: the window ended, the item changed or the order was cancelled: back to P6.
  useEffect(() => {
    if (!order) return;
    if (order.status === 'cancelled' || (orderItem && orderItem.state !== 'unavailable')) {
      // The window ended (S1) or the order was cancelled: the message takes focus on P6.
      // A swap that went through (here or in another tab) is just a screen change.
      if (order.status === 'cancelled' || orderItem?.state === 'item_refunded')
        sessions.requestOutcomeFocus(orderId);
      navigate(`/order/${encodeURIComponent(orderId)}`, { replace: true });
    }
  }, [order, orderItem, orderId, sessions, navigate]);

  // Not this phone's order, or not found: the order page explains (P6-0c).
  useEffect(() => {
    if (!access || (s.loaded && !order))
      navigate(`/order/${encodeURIComponent(orderId)}`, { replace: true });
  }, [access, s.loaded, order, orderId, navigate]);

  const conn = connectionBanner(s);
  const offline = conn !== null || s.status !== 'online';

  // P6-S5 back online: keep focus if its control is still there, else the heading.
  const wasOffline = useRef(offline);
  useLayoutEffect(() => {
    const was = wasOffline.current;
    wasOffline.current = offline;
    if (!was || offline) return;
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (!active || active === document.body || !active.isConnected) heading.current?.focus();
    });
  }, [offline]);

  const back = (
    <BackLink
      to={`/order/${encodeURIComponent(orderId)}`}
      label={phoneText('common.back.to_order', { n: order?.orderNumber ?? '' })}
    />
  );
  const banners = conn ? <ConnectionBannerView kind={conn} unreachableAsOffline /> : undefined;
  const headingEl = (
    <h1
      ref={heading}
      tabIndex={-1}
      className="text-heading font-bold text-text focus-ring-programmatic"
    >
      {orderItem ? phoneText('swap.picker_heading', { item: orderItem.name }) : ''}
    </h1>
  );
  if (!order || !orderItem) {
    return (
      <PhonePage header={back} banners={banners}>
        <LoadingBlock label={phoneCopy['swap.loading']} />
      </PhonePage>
    );
  }

  const reasonId = 'swap-offline-reason';
  const refundReasonId = 'refund-offline-reason';
  let list;
  if (!s.menu) {
    list = offline ? (
      <p className="text-body text-text-muted">{phoneCopy['blocked.swap_offline']}</p>
    ) : (
      <LoadingBlock label={phoneCopy['swap.loading']} />
    );
  } else {
    const candidates = swapCandidates(s.menu, orderItem);
    if (!candidates.length) {
      list = (
        <EmptyState
          title={phoneCopy['swap.none']}
          action={
            <div className="flex flex-col gap-2">
              <Button
                variant="secondary"
                aria-label={phoneText('action.refund_item.a11y', { item: orderItem.name })}
                blocked={offline}
                describedBy={offline ? refundReasonId : undefined}
                onClick={() => {
                  if (offline || !access) return;
                  void sessions.run(
                    orderId,
                    { orderId: access.orderId, token: access.token },
                    { type: 'refund_item', itemId: orderItem.id },
                  );
                  navigate(`/order/${encodeURIComponent(orderId)}`, {
                    replace: true,
                    state: { focusRefunding: true },
                  });
                }}
              >
                {phoneCopy['action.refund_item']}
              </Button>
              {offline ? (
                <BlockedReason id={refundReasonId}>
                  {phoneCopy['blocked.refund_offline']}
                </BlockedReason>
              ) : null}
            </div>
          }
        />
      );
    } else {
      list = (
        <>
          {offline ? (
            <BlockedReason id={reasonId}>{phoneCopy['blocked.swap_offline']}</BlockedReason>
          ) : null}
          <List className={LIST_BOX}>
            {candidates.map((item) => {
              const to = `/order/${encodeURIComponent(orderId)}/swap/${encodeURIComponent(itemId)}/${encodeURIComponent(item.id)}`;
              return (
                <NavigationRow
                  key={item.id}
                  itemKey={item.id}
                  title={item.name}
                  state={offline ? 'blocked' : 'default'}
                  blockedReasonId={reasonId}
                  {...(hasPriceOptions(item)
                    ? {
                        secondary: phoneText('menu.from_price', {
                          amount: f.money(fromPrice(item)),
                        }),
                      }
                    : { trailing: f.money(item.basePrice) })}
                  {...link(to)}
                />
              );
            })}
          </List>
        </>
      );
    }
  }

  const showHint = !!s.menu;
  return (
    <PhonePage header={back} banners={banners}>
      <div className="flex flex-col gap-3">
        {headingEl}
        {showHint ? <p className="text-body text-text">{phoneCopy['swap.picker_hint']}</p> : null}
        <TimeLeft orderItem={orderItem} offline={offline} />
      </div>
      {list}
    </PhonePage>
  );
}
