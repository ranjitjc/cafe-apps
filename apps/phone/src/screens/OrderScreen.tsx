/**
 * P6 Order page (phone flow §4.7 to §4.12, §4.9a) and P6-C cancel confirmation (§4.10).
 * The order card (components.md §7, full, money shown, phone header) carries every status, flag,
 * notice, item state and payment state from the server's order; this screen adds the connection
 * banner (P6-N1, N2), the outcome messages (P6-14 to P6-18, P6-26 to P6-28, P6-C4 to C6, P6-C9,
 * P6-N4), P6-29, the actions (Cancel order, swap and refund through the notices, Back to menu),
 * the notifications card (P6-N5 to N8) and the "saved on this phone" note (P6-N9). First-load
 * states: P6-0 to P6-0c.
 *
 * State IDs rendered by the order card from the server's order (no code of their own here):
 * P6-1 to P6-10 the statuses, P6-11 / P6-12 / P6-12a the per-item notices (B9 changes nothing: the order
 * never reads the menu), P6-19 / P6-20 the Running late and time-added wording, P6-21 both flags
 * (Swap or refund first), P6-P1 to P6-P5 the payment state (P6-P4 "Refund in progress" and its
 * P6-P5 confirmation come from `refundInProgress` and `refund_confirmed`, announced in
 * orderEffects.ts), P6-N1a the local countdown note. This file: P6-C1 / P6-C2 the cancel dialog
 * ("Canceling…"), P6-C8 an item becoming Unavailable while it is open (the dialog stays).
 *
 * Banners (DS components.md §9): an outcome message is focused or silent, chosen when it
 * appears (the session decides) and never switched; a new outcome is a new element. P6-N9 is
 * not announced (no role, no tabindex, read in page order). Focus after "Close" on P6-14, P6-16
 * or P6-N9: the "Order {n}" heading (flow §6 item 6, 07e).
 */
import {
  Banner,
  BlockedReason,
  Button,
  ButtonLink,
  Dialog,
  fillTime,
  fillWithNumerals,
  LoadingBlock,
  OrderCard,
  PhonePage,
  useAnnounce,
  useFormat,
} from '@levelbrew/design-system';
import { minutesLeft, phoneCopy, phoneText, type OrderView } from '@levelbrew/orders';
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
  /** P6-S2 "Refund this item": the picker closed at once; focus that item's "Refunding…". */
  focusRefunding?: boolean;
}

const OutcomeBanner = forwardRef<
  HTMLDivElement,
  { outcome: Outcome; focus: boolean; onDismiss: () => void }
>(function OutcomeBanner({ outcome, focus, onDismiss }, ref) {
  const f = useFormat();
  const text = outcomeText(outcome, f);
  const tone =
    outcome.kind === 'swap_success' || outcome.kind === 'refund_success'
      ? 'success'
      : outcome.kind === 'window_ended' || outcome.kind === 'cancelled_while_offline'
        ? 'info'
        : 'error';
  // Focused (no role, tabindex -1; focus reads it) or silent (no role; the polite region says
  // it). Never a live role: every phone outcome is one or the other (§5.4 rule 3, DS §9).
  return (
    <Banner
      ref={ref}
      tone={tone}
      announce={focus ? 'focus' : 'off'}
      {...(tone === 'success' ? { onDismiss } : {})}
    >
      {text}
    </Banner>
  );
});

/** The item's "Refunding…" button on P6 (P6-15), the only busy action while a refund runs. */
const refundingButton = () =>
  document.querySelector<HTMLElement>('[data-part="order-card"] button[aria-busy="true"]');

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
  const saved = useSavedOrders({ keepBeforeSnapshot: true });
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

  const n = order?.orderNumber ?? access?.orderNumber ?? session?.notFound?.n ?? null;
  useScreen({
    title: n ? phoneText('title.order', { n }) : phoneCopy['title.order_unknown'],
    focus: () =>
      sessions.session(orderId).pendingFocus
        ? null // the outcome effect below focuses the message
        : pageState.focusRefunding
          ? (refundingButton() ?? document.getElementById(HEADING_ID) ?? heading.current)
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

  // A message that must take focus (refusals, a dialog or picker closed by a change, P6-N4,
  // P6-14, P6-16) or the P6-29 heading: close the dialog, render, focus it in the next frame,
  // then announce what follows it (a11y.cancelled, polite; §5.4 rule 5).
  const notFoundHere = session?.notFound ?? null;
  const pendingFocus =
    !!session?.pendingFocus && ((!!session.outcome && session.outcomeFocus) || !!notFoundHere);
  // The dialog closes when cancelling is no longer possible, the reply is in, or a message takes
  // focus (P6-C3 to C6); adjusted while rendering so it never flashes.
  if (dialogOpen && (pendingFocus || (!cancelling && !!order && order.status !== 'received')))
    setDialogOpen(false);
  useLayoutEffect(() => {
    if (!pendingFocus) return;
    requestAnimationFrame(() => {
      (notFoundHere ? heading.current : outcomeRef.current)?.focus();
      const after = sessions.focusTaken(orderId);
      // Follow-ons wait until focus has moved (the frame after the focus call).
      if (after.length)
        requestAnimationFrame(() => {
          for (const a of after) announce(a.text, a.priority);
        });
    });
  }, [pendingFocus, notFoundHere, sessions, orderId, announce]);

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

  // P6-29: a cancel, swap or refund refused as `not_found`. The P6-0c layout with its own
  // message as the page's <h1>, focused; the title keeps "Order {n}" (flow §5.5 rule 3).
  if (notFoundHere) {
    return (
      <PhonePage>
        <div className="flex flex-col items-center gap-3 pt-7 text-center">
          <h1
            ref={heading}
            tabIndex={-1}
            className="text-title font-semibold text-text focus-ring-programmatic"
          >
            {phoneCopy['action.order_not_found']}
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
      <ScreenHeading ref={heading}>
        {fillWithNumerals(phoneCopy['detail.order_number'], { n }, ['n'])}
      </ScreenHeading>
    ) : null;
    let body;
    if (!s.loaded && s.firstLoadError === 'offline')
      body = (
        <Banner tone="offline" onPage announce="status">
          {phoneCopy['conn.first_load_offline']}
        </Banner>
      );
    else if (!s.loaded && s.firstLoadError === 'server')
      body = (
        <Banner
          tone="error"
          announce="status"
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
            key={session.outcomeId}
            ref={outcomeRef}
            outcome={session.outcome}
            focus={session.outcomeFocus}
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
        // P6-N9: not announced (DS §9 "First-load banners that aren't announced"): no role, no
        // tabindex, never focused; read in page order.
        <Banner
          tone="info"
          announce="off"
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
            <Banner tone="offline" announce="status">
              {fillTime(phoneCopy['conn.offline'], { time: f.time(s.lastUpdated ?? now) })}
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
