/**
 * Order status (components.md §8): THE one shared order-status component, used identically by
 * both apps. Same 8 slots, variants and tokens on the phone and the tablet; only the size tokens
 * and the audience wording the contract defines differ.
 *
 *   1 badge  2 reason  3 description  4 pickup  5 ready-by  6 flags  7 notices  8 timestamps
 *
 * Slot 5 shows only while status is received or being_made (the component applies the gate
 * itself). Slot 8 holds every timestamp in time order, separated by a gap only (no "·").
 * Not a live region: each app announces changes through its own live region.
 */
import {
  FLAGS,
  customerDescription,
  fill,
  flagLabel,
  minutesLeft,
  phoneCopy,
  reasonLabel,
  tabletCopy,
  type Audience,
  type CancellationReason,
  type Flag,
  type Iso,
  type OrderStatus as Status,
  type Cents,
  type Pickup,
} from '@levelbrew/orders';
import type { MouseEventHandler, ReactNode } from 'react';
import { useFormat } from '../provider.tsx';
import { timing } from '../tokens/tokens.ts';
import { Icon } from '../icons.tsx';
import { Banner } from './Banner.tsx';
import { Button, ButtonLink } from './Button.tsx';
import { BARISTA_MINUTES_TEMPLATE, MinutesCountdown } from './Countdown.tsx';
import { FlagTag, StatusBadge } from './Tags.tsx';
import { fillTime } from './TimeText.tsx';

export interface UnavailableItem {
  itemId: string;
  /** {item}: for a swapped item, the swapped-in item. */
  name: string;
  windowEndsAt: Iso | null;
}

export interface OrderTimestamps {
  placedAt: Iso;
  startedAt?: Iso | null;
  readyAt?: Iso | null;
  pickedUpAt?: Iso | null;
  cancelledAt?: Iso | null;
}

export interface NoticeActions {
  /** href of the swap picker for an item (P6-S). */
  chooseSwapHref: (itemId: string) => string;
  onChooseSwap?: (itemId: string) => MouseEventHandler<HTMLAnchorElement> | undefined;
  onRefund: (itemId: string) => void;
  /** The item whose "Refund this item" is in progress ("Refunding…"). */
  refundingItemId?: string | null;
  /** Offline: both actions can't be used, described by this reason id (blocked.order_offline). */
  blockedReasonId?: string | null;
}

export interface OrderStatusProps {
  status: Status;
  audience: Audience;
  variant: 'full' | 'compact';
  cancellationReason?: CancellationReason | null;
  flags: Flag[];
  pickup: Pickup;
  readyBy: Iso;
  /** Moved by Add 5 min and the new time still in the future (from the server). */
  timeAdded: boolean;
  /** Per Unavailable item, in item order. */
  unavailableItems: UnavailableItem[];
  connection: 'online' | 'offline';
  /** {first name} (barista flag line). */
  firstName: string;
  /** {amount} in cancellation descriptions = Total refunded. */
  totalRefunded: Cents;
  /** Supplied by the order card (slot 8, full only). */
  timestamps?: OrderTimestamps;
  /** Server-adjusted current time, for countdowns. */
  now: number;
  /** Phone only: ready confirmed has arrived (S10). Draws the Ready alert highlight. */
  readyAlert?: boolean;
  /** Phone notices' actions (customer, full). */
  noticeActions?: NoticeActions;
}

const isMaking = (s: Status) => s === 'received' || s === 'being_made';

/** Split a contract sentence "Label. Detail." into the tag label (with its full stop) and detail. */
function splitLabel(sentence: string): { label: string; detail: string } {
  const i = sentence.indexOf('. ');
  if (i < 0) return { label: sentence, detail: '' };
  return { label: sentence.slice(0, i + 1), detail: sentence.slice(i + 2) };
}

function soonest(items: UnavailableItem[]): Iso | null {
  return (
    items
      .map((i) => i.windowEndsAt)
      .filter((x): x is Iso => !!x)
      .sort()[0] ?? null
  );
}

function FlagLine({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-start gap-2">{children}</div>;
}

function Flags({ props }: { props: OrderStatusProps }) {
  const { audience, variant, flags, unavailableItems, firstName, now, connection, status } = props;
  // Canceled orders keep item states but drop the flag (P6-22, OC-44); the server sends no flags then.
  const shown = FLAGS.filter(
    (f) => flags.includes(f) && (f !== 'swap_or_refund_needed' || isMaking(status)),
  );
  const lines: ReactNode[] = [];
  for (const flag of shown) {
    if (flag === 'pickup_overdue' && audience === 'customer') continue; // a notice in slot 7, no tag
    if (flag === 'swap_or_refund_needed') {
      const end = soonest(unavailableItems);
      if (audience === 'customer') {
        lines.push(
          <FlagLine key={flag}>
            <FlagTag flag={flag} />
            {variant === 'compact' && end ? ' ' : null}
            {variant === 'compact' && end ? (
              <span className="text-body text-text">
                <MinutesCountdown endsAt={end} now={now} format="summary" />
              </span>
            ) : null}
          </FlagLine>,
        );
      } else if (variant === 'compact') {
        lines.push(
          <FlagLine key={flag}>
            <FlagTag flag={flag} />
          </FlagLine>,
        );
      } else {
        const ended = !end || minutesLeft(end, now) <= 0;
        if (connection === 'offline' && ended) {
          const { label, detail } = splitLabel(
            fill(tabletCopy['offline.times_up.flag'], { 'first name': firstName }),
          );
          lines.push(
            <div key={flag} className="flex flex-col gap-2">
              <FlagLine>
                <FlagTag flag={flag}>{label}</FlagTag>{' '}
                <span className="text-body text-text">{detail}</span>
              </FlagLine>
              <p className="text-body text-text">{tabletCopy['offline.times_up']}</p>
            </div>,
          );
        } else {
          const { label, detail } = splitLabel(
            fill(tabletCopy['flag.swap_or_refund_needed.barista'], {
              'first name': firstName,
              m: '{m}',
            }),
          );
          const [before, after] = detail.split(BARISTA_MINUTES_TEMPLATE);
          lines.push(
            <FlagLine key={flag}>
              <FlagTag flag={flag}>{label}</FlagTag>{' '}
              <span className="text-body text-text">
                {before}
                {end && !ended ? (
                  <MinutesCountdown endsAt={end} now={now} format="barista" />
                ) : null}
                {after}
              </span>
            </FlagLine>,
          );
        }
      }
      continue;
    }
    if (flag === 'running_late' && audience === 'customer' && variant === 'full') {
      const { label, detail } = splitLabel(phoneCopy['flag.running_late']);
      lines.push(
        <FlagLine key={flag}>
          <FlagTag flag={flag}>{label}</FlagTag>{' '}
          <span className="text-body text-text">{detail}</span>
        </FlagLine>,
      );
      continue;
    }
    lines.push(
      <FlagLine key={flag}>
        <FlagTag flag={flag}>{flagLabel(flag)}</FlagTag>
      </FlagLine>,
    );
  }
  if (lines.length === 0) return null;
  return (
    <div className="flex flex-col gap-2" data-slot="flags">
      {lines}
    </div>
  );
}

function Notice({ item, props }: { item: UnavailableItem; props: OrderStatusProps }) {
  const { now, connection, noticeActions } = props;
  const m = item.windowEndsAt ? minutesLeft(item.windowEndsAt, now) : 0;
  const open = m > 0;
  const offline = connection === 'offline';
  const refunding = noticeActions?.refundingItemId === item.itemId;
  const blocked = offline && !!noticeActions;
  const reason = blocked ? (noticeActions?.blockedReasonId ?? undefined) : undefined;
  const lines: ReactNode[] = [];
  if (open) {
    lines.push(
      <MinutesCountdown key="time" endsAt={item.windowEndsAt!} now={now} format="customer" />,
    );
    if (m <= timing.countdownWarningThresholdChoice) {
      lines.push(
        <span key="warn" className="flex items-start gap-2 font-bold text-warning-text">
          <Icon name="timer" className="size-icon-size icon-body-first-line text-warning-strong" />
          <span>{fill(phoneCopy['countdown.one_minute'], { item: item.name })}</span>
        </span>,
      );
    }
    if (offline)
      lines.push(
        <span key="offline" className="text-caption text-text">
          {phoneCopy['countdown.offline']}
        </span>,
      );
  } else if (offline) {
    lines.push(<span key="ended">{phoneCopy['countdown.offline_ended']}</span>);
  }
  const actions = noticeActions ? (
    <>
      <ButtonLink
        variant="secondary"
        href={noticeActions.chooseSwapHref(item.itemId)}
        onClick={noticeActions.onChooseSwap?.(item.itemId)}
        aria-label={fill(phoneCopy['action.choose_swap.a11y'], { item: item.name })}
        blocked={blocked}
        pending={!blocked && refunding}
        describedBy={reason}
      >
        {phoneCopy['action.choose_swap']}
      </ButtonLink>
      <Button
        variant="secondary"
        aria-label={fill(phoneCopy['action.refund_item.a11y'], { item: item.name })}
        loading={refunding}
        loadingLabel={phoneCopy['refund.in_progress']}
        blocked={blocked}
        describedBy={reason}
        onClick={() => noticeActions.onRefund(item.itemId)}
      >
        {phoneCopy['action.refund_item']}
      </Button>
    </>
  ) : undefined;
  return (
    <Banner tone="warning" announce="off" lines={lines} actions={actions}>
      <span>{fill(phoneCopy['notice.item_unavailable'], { item: item.name })}</span>
    </Banner>
  );
}

export function OrderStatus(props: OrderStatusProps) {
  const {
    status,
    audience,
    variant,
    cancellationReason,
    flags,
    pickup,
    readyBy,
    timeAdded,
    unavailableItems,
    totalRefunded,
    timestamps,
    readyAlert,
  } = props;
  const f = useFormat();
  const customer = audience === 'customer';
  const full = variant === 'full';

  // Slot 2
  const reason =
    status === 'cancelled' && cancellationReason ? reasonLabel(cancellationReason, audience) : null;

  // Slot 3 (customer, full)
  const description =
    customer && full
      ? customerDescription({
          status,
          scheduledTime: pickup.kind === 'scheduled' ? f.time(pickup.time) : null,
          reason: cancellationReason ?? null,
          amount: f.money(totalRefunded),
        })
      : null;

  // Slot 4 (always, full)
  const pickupLine =
    pickup.kind === 'asap'
      ? customer
        ? phoneCopy['detail.asap']
        : tabletCopy['order.pickup.asap']
      : fillTime(customer ? phoneCopy['detail.pickup_at'] : tabletCopy['order.pickup.scheduled'], {
          time: f.time(pickup.time),
        });

  // Slot 5: status gate, then the ready-by line rule.
  let readyByLine: ReactNode = null;
  if (isMaking(status)) {
    if (timeAdded) readyByLine = fillTime(phoneCopy['line.time_added'], { time: f.time(readyBy) });
    else if (pickup.kind === 'asap')
      readyByLine = fillTime(
        customer ? phoneCopy['detail.ready_around'] : tabletCopy['order.ready_by.asap'],
        { time: f.time(readyBy) },
      );
  }

  // Slot 7 (customer, full)
  const notices =
    customer && full && isMaking(status)
      ? unavailableItems.map((item) => <Notice key={item.itemId} item={item} props={props} />)
      : [];
  const overdue = customer && full && status === 'ready' && flags.includes('pickup_overdue');

  // Slot 8 (full): every timestamp so far, in time order.
  const stamps: { at: Iso; text: ReactNode; key: string }[] = [];
  if (full && timestamps) {
    type PhoneTs =
      'detail.placed' | 'detail.ready_at' | 'detail.picked_up_at' | 'detail.cancelled_at';
    type TabletTs = 'ts.placed' | 'ts.started' | 'ts.ready' | 'ts.picked_up' | 'ts.cancelled';
    const add = (at: Iso | null | undefined, phoneKey: PhoneTs | null, tabletKey: TabletTs) => {
      if (!at) return;
      const template = customer ? (phoneKey ? phoneCopy[phoneKey] : null) : tabletCopy[tabletKey];
      if (template)
        stamps.push({
          at,
          key: template,
          text: fillTime(template, { time: f.time(at) }),
        });
    };
    add(timestamps.placedAt, 'detail.placed', 'ts.placed');
    add(timestamps.startedAt, null, 'ts.started'); // barista only
    add(timestamps.readyAt, 'detail.ready_at', 'ts.ready');
    add(timestamps.pickedUpAt, 'detail.picked_up_at', 'ts.picked_up');
    add(timestamps.cancelledAt, 'detail.cancelled_at', 'ts.cancelled');
    stamps.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  }

  const alert = !!readyAlert && customer && full && status === 'ready';

  return (
    <div
      data-part="order-status"
      data-status={status}
      data-audience={audience}
      data-variant={variant}
      data-ready-alert={alert || undefined}
      className={`flex flex-col gap-2 transition-highlight-slow ${alert ? 'rounded-md border-s-accent border-s-success-strong bg-success-subtle p-card-padding' : ''}`}
    >
      <div data-slot="badge">
        <StatusBadge status={status} />
      </div>
      {reason ? (
        <p data-slot="reason" className="text-body font-semibold text-text">
          {reason}
        </p>
      ) : null}
      {description ? (
        <p data-slot="description" className="text-body text-text">
          {description}
        </p>
      ) : null}
      {full ? (
        <p data-slot="pickup" className="text-body text-text font-numeric">
          {pickupLine}
        </p>
      ) : null}
      {full && readyByLine ? (
        <p data-slot="ready-by" className="text-body text-text font-numeric">
          {readyByLine}
        </p>
      ) : null}
      <Flags props={props} />
      {notices.length || overdue ? (
        <div data-slot="notices" className="flex flex-col gap-2">
          {notices}
          {overdue ? (
            <Banner tone="info" announce="off">
              <span>{phoneCopy['flag.pickup_overdue.customer']}</span>
            </Banner>
          ) : null}
        </div>
      ) : null}
      {stamps.length ? (
        <p
          data-slot="timestamps"
          className="flex flex-wrap gap-3 text-caption text-text-muted font-numeric"
        >
          {stamps.map((s) => (
            <span key={s.key}>{s.text}</span>
          ))}
        </p>
      ) : null}
    </div>
  );
}
