/**
 * Order card (components.md §7): one order on both apps. Variants: full (phone P6, tablet board
 * T1a with money hidden, tablet detail T2) and summary (tablet Finished today T4, one link).
 * Anatomy: header, order status (8 slots), start-by line (tablet, scheduled), items, money,
 * actions. Attention states (tablet): new ("Just in", "Time to start") and change ("Check this
 * order"). Not a live region.
 */
import {
  baristaNextAction,
  defaultConfig,
  fill,
  paymentStateLabel,
  phoneCopy,
  secondsLeft,
  tabletCopy,
  type Audience,
  type OrderItem,
  type OrderView,
} from '@kirks/orders';
import type { MouseEventHandler, ReactNode } from 'react';
import { useStableId } from '../hooks/useStableId.ts';
import { useFormat } from '../provider.tsx';
import { Button } from './Button.tsx';
import { SecondsCountdown } from './Countdown.tsx';
import { ItemRow, List } from './ListRow.tsx';
import { OrderStatus, type NoticeActions } from './OrderStatus.tsx';
import { CueTag, type CueKind } from './Tags.tsx';

export type HeaderMode = 'phone' | 'board' | 'detail';

export interface OrderCardProps {
  order: OrderView;
  audience: Audience;
  variant?: 'full' | 'summary';
  /** phone: h1 "Order {n}" + "for {first name}"; board: h3 open link + name + cue; detail: h1 "Order {n}, {first name}". */
  header: HeaderMode;
  /** Server-adjusted now (countdowns). */
  now: number;
  connection: 'online' | 'offline';
  /** Show the money block (phone P6 and tablet T2; hidden on the board). */
  showMoney?: boolean;
  /** Tablet board open link / summary link to T2. */
  href?: string;
  onOpen?: MouseEventHandler<HTMLAnchorElement>;
  /** Tablet attention: cue and level ("change" wins over "new"). */
  cue?: CueKind | null;
  /** Items in the "changed" state (waiting for "Got it"). */
  changedItemIds?: string[];
  /** Phone ready confirmed: Ready alert highlight. */
  readyAlert?: boolean;
  /** Phone per-item notices' actions. */
  noticeActions?: NoticeActions;
  /** Actions area (e.g. <BaristaActions>, or the phone's "Cancel order"). */
  actions?: ReactNode;
  /** Inline error banner above the actions ("Action refused" state). */
  refusal?: ReactNode;
  /** T2: per-item actions area ("Mark unavailable"). */
  itemActions?: (item: OrderItem) => ReactNode;
  /** Extra content under an item (e.g. a G1 quantity error). */
  itemExtra?: (item: OrderItem) => ReactNode;
  headingId?: string;
}

const cueLevel = (cue: CueKind | null | undefined) =>
  !cue ? null : cue === 'change' ? 'change' : 'new';

function Money({ order, audience }: { order: OrderView; audience: Audience }) {
  const f = useFormat();
  const customer = audience === 'customer';
  return (
    <div className="flex flex-col gap-1 text-body text-text font-numeric" data-part="money">
      <p>
        {customer ? paymentStateLabel(order.paymentState) : tabletCopy[`pay.${order.paymentState}`]}
      </p>
      <p>
        {fill(customer ? phoneCopy['detail.total'] : tabletCopy['pay.total'], {
          amount: f.money(order.totalPaid),
        })}
      </p>
      {order.totalRefunded > 0 ? (
        <p>
          {fill(customer ? phoneCopy['detail.total_refunded'] : tabletCopy['pay.total_refunded'], {
            amount: f.money(order.totalRefunded),
          })}
        </p>
      ) : null}
    </div>
  );
}

export function OrderCard(props: OrderCardProps) {
  const {
    order,
    audience,
    variant = 'full',
    header,
    now,
    connection,
    showMoney = false,
    href,
    onOpen,
    cue,
    changedItemIds = [],
    readyAlert,
    noticeActions,
    actions,
    refusal,
    itemActions,
    itemExtra,
  } = props;
  const f = useFormat();
  const auto = useStableId('order');
  const headingId = props.headingId ?? auto;
  const level = cueLevel(cue);
  const number = fill(
    audience === 'customer' ? phoneCopy['detail.order_number'] : tabletCopy['order.number'],
    { n: order.orderNumber },
  );
  const unavailableItems = order.items
    .filter((i) => i.state === 'unavailable')
    .map((i) => ({ itemId: i.id, name: i.name, windowEndsAt: i.choiceWindowEndsAt }));

  const statusProps = {
    status: order.status,
    audience,
    cancellationReason: order.cancellationReason,
    flags: order.flags,
    pickup: order.pickup,
    readyBy: order.readyBy,
    timeAdded: order.timeAdded,
    unavailableItems,
    connection,
    firstName: order.customerFirstName,
    totalRefunded: order.totalRefunded,
    now,
  };

  const cardClasses = [
    'flex flex-col gap-4 rounded-lg bg-surface p-card-padding shadow-raised transition-highlight-slow',
    level === 'new' ? 'border-s-attention border-s-info-strong' : '',
    level === 'change' ? 'border-s-attention border-s-attention-border bg-attention-bg' : '',
  ].join(' ');

  if (variant === 'summary') {
    const end = order.pickedUpAt ?? order.cancelledAt;
    const endText = end
      ? fill(order.pickedUpAt ? tabletCopy['ts.picked_up'] : tabletCopy['ts.cancelled'], {
          time: f.time(end),
        })
      : null;
    return (
      <article
        aria-labelledby={headingId}
        data-part="order-card"
        data-variant="summary"
        data-status={order.status}
      >
        <a
          href={href}
          onClick={onOpen}
          className={`${cardClasses} min-h-target-min focus-ring hover:bg-surface-sunken`}
        >
          <span className="flex flex-wrap items-baseline gap-3">
            <span id={headingId} className="text-title font-bold font-numeric text-text">
              {number}
            </span>
            <span className="text-title font-semibold text-text">{order.customerFirstName}</span>
          </span>
          <OrderStatus {...statusProps} variant="compact" />
          {endText ? (
            <span className="text-caption text-text-muted font-numeric">{endText}</span>
          ) : null}
        </a>
      </article>
    );
  }

  const headingText =
    header === 'detail'
      ? fill(tabletCopy['detail.heading'], {
          n: order.orderNumber,
          'first name': order.customerFirstName,
        })
      : number;
  const HeadingTag = header === 'board' ? 'h3' : 'h1';
  const headingInner =
    header === 'board' && href ? (
      <a
        href={href}
        onClick={onOpen}
        className="inline-flex min-h-target-min min-w-target-min items-center rounded-sm text-text underline-token hover:text-action-primary focus-ring"
      >
        {headingText}
      </a>
    ) : (
      headingText
    );

  return (
    <article
      aria-labelledby={headingId}
      className={cardClasses}
      data-part="order-card"
      data-variant="full"
      data-status={order.status}
      data-attention={level ?? undefined}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <HeadingTag
          id={headingId}
          tabIndex={header === 'board' ? undefined : -1}
          className="text-display font-bold font-numeric text-text focus-ring-programmatic"
        >
          {headingInner}
        </HeadingTag>
        {header === 'phone' ? (
          <span className="text-body text-text">
            {fill(phoneCopy['detail.for_name'], { 'first name': order.customerFirstName })}
          </span>
        ) : null}
        {header === 'board' ? (
          <span className="text-title font-semibold text-text">{order.customerFirstName}</span>
        ) : null}
        {audience === 'barista' && cue ? <CueTag cue={cue} /> : null}
      </header>
      <OrderStatus
        {...statusProps}
        variant="full"
        timestamps={{
          placedAt: order.placedAt,
          startedAt: order.startedAt,
          readyAt: order.readyAt,
          pickedUpAt: order.pickedUpAt,
          cancelledAt: order.cancelledAt,
        }}
        readyAlert={readyAlert}
        noticeActions={noticeActions}
      />
      {audience === 'barista' && order.status === 'received' && order.startBy ? (
        <p className="text-body text-text font-numeric" data-part="start-by">
          {fill(tabletCopy['order.start_by'], { time: f.time(order.startBy) })}
        </p>
      ) : null}
      <List>
        {order.items.map((item) => (
          <ItemRow
            key={item.id}
            quantity={item.quantity}
            name={item.name}
            options={item.options.map((o) => o.name)}
            price={showMoney ? f.money(item.unitPricePaid * item.quantity) : undefined}
            state={item.state}
            swappedFrom={item.swappedFrom?.name ?? null}
            changed={changedItemIds.includes(item.id)}
            actions={itemActions?.(item)}
          >
            {itemExtra?.(item)}
          </ItemRow>
        ))}
      </List>
      {showMoney ? <Money order={order} audience={audience} /> : null}
      {refusal}
      {actions}
    </article>
  );
}

/* ---------------------------------------------------------------------------------------- */
/* Barista actions (tablet): the card's action area, laid out per components.md §7           */
/* ---------------------------------------------------------------------------------------- */

export type BaristaActionName =
  'start_making' | 'mark_ready' | 'mark_picked_up' | 'undo' | 'add_time' | 'acknowledge';

export interface BaristaActionsProps {
  order: OrderView;
  now: number;
  /** online; offline (also while retrying); refreshing (connected, open orders not fetched yet). */
  connection: 'online' | 'offline' | 'refreshing';
  /** The action whose request is running (its button loads; the others are pending). */
  pendingAction?: BaristaActionName | null;
  onAction: (action: BaristaActionName) => void;
  /** Length of the Undo window for the countdown bar (server config; default 10 s, OQ 1). */
  undoWindowSeconds?: number;
}

/**
 * One primary (the next action), secondary "Add 5 min" and "Got it", quiet "Undo" with its
 * seconds countdown on the side opposite the primary; one blocked reason for the area.
 * Accessible names "{visible label}, Order {n}".
 */
export function BaristaActions({
  order,
  now,
  connection,
  pendingAction,
  onAction,
  undoWindowSeconds = defaultConfig.undoWindowMs / 1000,
}: BaristaActionsProps) {
  const reasonId = useStableId('blocked');
  const n = order.orderNumber;
  const next = baristaNextAction(order.status);
  const hasChanges = order.changesToCheck.length > 0;
  const swapNeeded = order.flags.includes('swap_or_refund_needed');
  const disconnected = connection !== 'online';
  const undoOpen =
    !disconnected && order.undo && secondsLeft(order.undo.expiresAt, now) > 0 ? order.undo : null;

  const reason = disconnected
    ? connection === 'offline'
      ? tabletCopy['blocked.offline']
      : tabletCopy['blocked.refreshing']
    : next === 'mark_ready' && swapNeeded
      ? fill(tabletCopy['blocked.mark_ready'], { 'first name': order.customerFirstName })
      : null;

  const busy = !!pendingAction;
  const common = (name: BaristaActionName) => ({
    loading: pendingAction === name,
    busyText: tabletCopy.busy,
    pending: busy && pendingAction !== name,
    blocked: disconnected,
    describedBy: disconnected ? reasonId : undefined,
    onClick: () => onAction(name),
  });

  const primaryLabel =
    next === 'start_making'
      ? 'action.start_making'
      : next === 'mark_ready'
        ? 'action.mark_ready'
        : 'action.mark_picked_up';
  const primary =
    next && !(order.status === 'cancelled') ? (
      <Button
        variant="primary"
        aria-label={fill(tabletCopy[`${primaryLabel}.a11y`], { n })}
        {...common(next)}
        blocked={disconnected || (next === 'mark_ready' && swapNeeded)}
        describedBy={reason ? reasonId : undefined}
      >
        {tabletCopy[primaryLabel]}
      </Button>
    ) : null;

  const addTime = order.flags.includes('running_late') ? (
    <Button
      variant="secondary"
      aria-label={fill(tabletCopy['action.add_time.a11y'], { n })}
      {...common('add_time')}
    >
      {tabletCopy['action.add_time']}
    </Button>
  ) : null;

  const gotIt = hasChanges ? (
    <Button
      variant="secondary"
      aria-label={fill(tabletCopy['action.acknowledge.a11y'], { n })}
      {...common('acknowledge')}
    >
      {tabletCopy['action.acknowledge']}
    </Button>
  ) : null;

  const undo = undoOpen ? (
    <span className="flex items-center gap-3">
      <Button
        variant="quiet"
        aria-label={fill(tabletCopy['action.undo.a11y'], {
          n,
          s: secondsLeft(undoOpen.expiresAt, now),
        })}
        {...common('undo')}
      >
        {tabletCopy['action.undo']}
      </Button>
      <SecondsCountdown endsAt={undoOpen.expiresAt} now={now} totalSeconds={undoWindowSeconds} />
    </span>
  ) : null;

  if (!primary && !addTime && !gotIt && !undo) return null;
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-target-gap"
      data-part="barista-actions"
    >
      <div className="flex items-center gap-target-gap">{undo}</div>
      <div className="flex flex-wrap items-center justify-end gap-target-gap">
        {/* Tablet: the one reason for the action area sits beside the controls (patterns.md §15). */}
        {reason ? <BlockedReasonLine id={reasonId}>{reason}</BlockedReasonLine> : null}
        {gotIt}
        {addTime}
        {primary}
      </div>
    </div>
  );
}

function BlockedReasonLine({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="text-body text-text-muted" data-part="blocked-reason">
      {children}
    </p>
  );
}
