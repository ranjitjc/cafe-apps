/**
 * P6 Order page (phone flow §4.7 to §4.12) and P6-C cancel confirmation (§4.10).
 * The order card (components.md §7, full, money shown) carries every status, flag, notice, item
 * state and payment state from the server's order; this screen adds the connection banner
 * (P6-N1, N2), the outcome messages (P6-14 to P6-18, P6-26, P6-C4 to C6, P6-N4), the actions
 * (Cancel order, swap and refund through the notices, Back to menu), the notifications card
 * (P6-N5 to N8) and the "saved on this phone" note (P6-N9). First-load states: P6-0 to P6-0c.
 */
import {
  Banner,
  BlockedReason,
  Button,
  ButtonLink,
  Dialog,
  LoadingBlock,
  OrderCard,
  PhonePage,
  useAnnounce,
  useFormat,
} from '@kirks/design-system';
import { minutesLeft, phoneCopy, phoneText, type OrderView } from '@kirks/orders';
import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { usePhone, useSavedOrders, useServerNow, useSyncState } from '../app/PhoneProvider.tsx';
import { outcomeText, type Outcome } from '../app/orderEffects.ts';
import { useStore } from '../lib/store.ts';
import { markSavedNoteSeen, savedNoteSeen } from '../state/saved.ts';
import { ConnectionBannerView, ScreenHeading, connectionBanner } from '../ui/parts.tsx';
import { focusSoon, useLink, useScreen } from '../ui/screen.tsx';
import { NotificationsCard } from './NotificationsCard.tsx';

const HEADING_ID = 'order-heading';

interface OrderPageState {
  placed?: boolean;
  refundItemId?: string;
}

const OutcomeBanner = forwardRef<HTMLDivElement, { outcome: Outcome; onDismiss: () => void }>(
  function OutcomeBanner({ outcome, onDismiss }, ref) {
    const f = useFormat();
    const text = outcomeText(outcome, f);
    const tone =
      outcome.kind === 'swap_success' || outcome.kind === 'refund_success'
        ? 'success'
        : outcome.kind === 'window_ended' || outcome.kind === 'cancelled_while_offline'
          ? 'info'
          : 'error';
    // Announced by the live region (polite outcomes) or read by focus (the rest), so the banner
    // itself is not a live region (§5.4 rules 1 and 3).
    return (
      <Banner
        ref={ref}
        tone={tone}
        live="off"
        focusable
        {...(tone === 'success' ? { onDismiss } : {})}
      >
        {text}
      </Banner>
    );
  },
);

/** Only the actions the current state allows (blocked.order_offline note). */
export function offlineReason(order: OrderView): string | null {
  const canCancel = order.status === 'received';
  const making = order.status === 'received' || order.status === 'being_made';
  const canChoose = making && order.items.some((i) => i.state === 'unavailable');
  if (canCancel && canChoose) return phoneCopy['blocked.order_offline'];
  if (canChoose) return phoneCopy['blocked.order_offline.swap_refund'];
  if (canCancel) return phoneCopy['blocked.order_offline.cancel'];
  return null;
}

export function OrderScreen() {
  const params = useParams();
  const orderId = params.orderId!;
  const s = useSyncState();
  const { client, sessions } = usePhone();
  const f = useFormat();
  const announce = useAnnounce();
  const link = useLink();
  const location = useLocation();
  const saved = useSavedOrders();
  const access = saved.find((o) => o.orderId === orderId);
  const order = s.orders[orderId];
  const session = useStore(sessions.store)[orderId];
  const inFlight = session?.inFlight ?? null;
  const now = useServerNow(1000);
  const [pageState] = useState<OrderPageState>(
    () => (location.state as OrderPageState | null) ?? {},
  );
  const [watchFailed, setWatchFailed] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(() => !!pageState.placed && !savedNoteSeen(orderId));
  const heading = useRef<HTMLHeadingElement>(null);
  const outcomeRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const n = order?.orderNumber ?? access?.orderNumber ?? null;
  useScreen({
    title: n ? phoneText('title.order', { n }) : phoneCopy['title.order_unknown'],
    focus: () =>
      sessions.session(orderId).pendingFocus
        ? null // the outcome effect below focuses the message
        : (document.getElementById(HEADING_ID) ?? heading.current),
  });

  const cancelling = inFlight?.action.type === 'cancel';
  useEffect(() => {
    sessions.setActive({ orderId, screen: 'order', cancelDialogOpen: dialogOpen && !cancelling });
  }, [orderId, dialogOpen, cancelling, sessions]);
  useEffect(() => () => sessions.setActive(null), [sessions]);

  useEffect(() => {
    if (noteOpen) markSavedNoteSeen(orderId);
  }, [noteOpen, orderId]);

  // An order saved after this tab's hello (another tab placed it): watch it (build notes §4).
  useEffect(() => {
    if (!access || order || !s.loaded || s.status !== 'online') return;
    if (s.helloAccessIds.includes(orderId)) return;
    client.watch({ orderId: access.orderId, token: access.token });
  }, [access, order, s.loaded, s.status, s.helloAccessIds, orderId, client]);
  useEffect(
    () =>
      client.onEvent((e) => {
        if (e.type === 'watch_failed' && e.orderId === orderId) setWatchFailed(true);
      }),
    [client, orderId],
  );

  // A message that must take focus (refusals, a dialog or picker closed by a change, P6-N4):
  // close the dialog, focus the message, then announce what follows it (a11y.cancelled).
  const pendingFocus = !!session?.pendingFocus && !!session.outcome;
  // The dialog closes when cancelling is no longer possible, the reply is in, or a message takes
  // focus (P6-C3 to C6); adjusted while rendering so it never flashes.
  if (dialogOpen && (pendingFocus || (!cancelling && !!order && order.status !== 'received')))
    setDialogOpen(false);
  useLayoutEffect(() => {
    if (!pendingFocus) return;
    requestAnimationFrame(() => {
      outcomeRef.current?.focus();
      for (const a of sessions.focusTaken(orderId)) announce(a.text, a.priority);
    });
  }, [pendingFocus, sessions, orderId, announce]);

  // P6-S2 "Refund this item" returns here in P6-15.
  const refundStarted = useRef(false);
  useEffect(() => {
    if (refundStarted.current || !pageState.refundItemId || !order || !access) return;
    refundStarted.current = true;
    void sessions.run(orderId, access, { type: 'refund_item', itemId: pageState.refundItemId });
  }, [pageState.refundItemId, order, access, orderId, sessions]);

  // P6-11a: the 1-minute warning is announced once per window, when it starts while open.
  const warned = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!order) return;
    const due = order.items
      .filter((i) => i.state === 'unavailable' && i.choiceWindowEndsAt)
      .filter((i) => minutesLeft(i.choiceWindowEndsAt!, now) === 1);
    const keys = due.map((i) => `${i.id}@${i.choiceWindowEndsAt}`);
    if (!warned.current) {
      warned.current = new Set(keys);
      return;
    }
    if (order.status !== 'received' && order.status !== 'being_made') return;
    due.forEach((i, idx) => {
      const k = keys[idx]!;
      if (warned.current!.has(k)) return;
      warned.current!.add(k);
      announce(phoneText('countdown.one_minute', { item: i.name }), 'assertive');
    });
  }, [order, now, announce]);

  const conn = connectionBanner(s);
  const offline = conn !== null || s.status !== 'online';
  const backToMenu = (
    <ButtonLink variant="secondary" fullWidth {...link('/')}>
      {phoneCopy['common.back_to_menu']}
    </ButtonLink>
  );

  // P6-0c: not saved on this phone today, unknown to the server, or from an earlier day.
  const notFound =
    !access || watchFailed || (s.loaded && !order && s.helloAccessIds.includes(orderId));
  if (notFound && !order) {
    return (
      <PhonePage>
        <div className="flex flex-col items-center gap-3 pt-7 text-center">
          <h1
            ref={heading}
            tabIndex={-1}
            className="text-title font-semibold text-text focus-ring-programmatic"
          >
            {phoneCopy['order.not_found']}
          </h1>
          <div className="pt-2">
            <ButtonLink variant="secondary" {...link('/')}>
              {phoneCopy['common.back_to_menu']}
            </ButtonLink>
          </div>
        </div>
      </PhonePage>
    );
  }

  if (!order) {
    const numberHeading = n ? (
      <ScreenHeading ref={heading}>{phoneText('detail.order_number', { n })}</ScreenHeading>
    ) : null;
    let body;
    if (!s.loaded && s.firstLoadError === 'offline')
      body = (
        <Banner tone="offline" onPage live="status">
          {phoneCopy['conn.first_load_offline']}
        </Banner>
      );
    else if (!s.loaded && s.firstLoadError === 'server')
      body = (
        <Banner
          tone="error"
          live="status"
          actions={
            <Button onClick={() => client.retryNow()}>{phoneCopy['common.try_again']}</Button>
          }
        >
          {phoneCopy['order.first_load_server']}
        </Banner>
      );
    else body = <LoadingBlock label={phoneCopy['order.loading']} />;
    return (
      <PhonePage>
        {numberHeading}
        {body}
        {!s.loaded && s.firstLoadError ? <div>{backToMenu}</div> : null}
      </PhonePage>
    );
  }

  const reason = offline ? offlineReason(order) : null;
  const reasonId = 'order-offline-reason';
  const making = order.status === 'received' || order.status === 'being_made';
  const finished = order.status === 'picked_up' || order.status === 'cancelled';
  const refundingItemId = inFlight?.action.type === 'refund_item' ? inFlight.action.itemId : null;
  const accessKey = access ? { orderId: access.orderId, token: access.token } : null;

  const actions = (
    <>
      {order.status === 'received' ? (
        <Button
          ref={cancelRef}
          variant="secondary"
          fullWidth
          blocked={offline}
          pending={!offline && !!inFlight && !cancelling}
          describedBy={offline && reason ? reasonId : undefined}
          onClick={() => setDialogOpen(true)}
        >
          {phoneCopy['action.cancel_order']}
        </Button>
      ) : null}
      {reason ? <BlockedReason id={reasonId}>{reason}</BlockedReason> : null}
      {finished ? backToMenu : null}
    </>
  );
  const hasActions = order.status === 'received' || !!reason || finished;

  const banners =
    conn || session?.outcome ? (
      <>
        {conn ? <ConnectionBannerView kind={conn} unreachableAsOffline /> : null}
        {session?.outcome ? (
          <OutcomeBanner
            ref={outcomeRef}
            outcome={session.outcome}
            onDismiss={() => {
              sessions.dismissOutcome(orderId);
              focusSoon(() => document.getElementById(HEADING_ID));
            }}
          />
        ) : null}
      </>
    ) : undefined;

  return (
    <PhonePage banners={banners}>
      <OrderCard
        order={order}
        audience="customer"
        header="phone"
        headingId={HEADING_ID}
        now={now}
        connection={offline ? 'offline' : 'online'}
        showMoney
        readyAlert={!!session?.readyAlert}
        noticeActions={
          making && accessKey
            ? {
                chooseSwapHref: (itemId) =>
                  `/order/${encodeURIComponent(orderId)}/swap/${encodeURIComponent(itemId)}`,
                onChooseSwap: (itemId) =>
                  link(`/order/${encodeURIComponent(orderId)}/swap/${encodeURIComponent(itemId)}`)
                    .onClick,
                onRefund: (itemId) => {
                  if (offline || inFlight) return;
                  void sessions.run(orderId, accessKey, { type: 'refund_item', itemId });
                },
                refundingItemId,
                blockedReasonId: offline && reason ? reasonId : null,
              }
            : undefined
        }
        actions={
          hasActions ? (
            <div className="flex w-full flex-col gap-target-gap">{actions}</div>
          ) : undefined
        }
      />
      <NotificationsCard />
      {noteOpen ? (
        <Banner
          tone="info"
          live="off"
          onDismiss={() => {
            setNoteOpen(false);
            focusSoon(() => document.getElementById(HEADING_ID));
          }}
        >
          {phoneText('order.saved_here', { 'cafe site': window.location.host })}
        </Banner>
      ) : null}
      <Dialog
        open={dialogOpen}
        title={phoneText('cancel.confirm', {
          n: order.orderNumber,
          amount: f.money(order.totalPaid - order.totalRefunded),
        })}
        variant="destructive"
        confirmLabel={phoneCopy['action.cancel_order']}
        dismissLabel={phoneCopy['action.keep_order']}
        confirming={cancelling}
        confirmingLabel={phoneCopy['cancel.in_progress']}
        confirmBlockedReason={offline && !cancelling ? phoneCopy['blocked.cancel_offline'] : null}
        error={
          offline ? (
            <Banner tone="offline" live="off">
              {phoneText('conn.offline', { time: f.time(s.lastUpdated ?? now) })}
            </Banner>
          ) : undefined
        }
        onDismiss={() => setDialogOpen(false)}
        onConfirm={async () => {
          if (!accessKey) return;
          const r = await sessions.run(orderId, accessKey, { type: 'cancel' });
          if (r.kind === 'lost') return; // stays "Cancelling…" until the snapshot decides (P6-N4)
          setDialogOpen(false);
          if (r.kind === 'ok') focusSoon(() => document.getElementById(HEADING_ID));
        }}
      />
    </PhonePage>
  );
}

export { HEADING_ID as ORDER_HEADING_ID };
