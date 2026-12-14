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
} from '@levelbrew/orders';
import type { MouseEventHandler, ReactNode } from 'react';
import { useStableId } from '../hooks/useStableId.ts';
import { Icon } from '../icons.tsx';
import { useFormat } from '../provider.tsx';
import { Button } from './Button.tsx';
import { SecondsCountdown } from './Countdown.tsx';
import { ItemRow, List } from './ListRow.tsx';
import { OrderStatus, type NoticeActions } from './OrderStatus.tsx';
import { CueTag, type CueKind } from './Tags.tsx';
import { fillTime } from './TimeText.tsx';

export type HeaderMode = 'phone' | 'board' | 'detail';

export interface OrderCardProps {
  order: OrderView;
  audience: Audience;
  variant?: 'full' | 'summary';
  /**
   * phone: h1 "Order {n}" with "for {first name}" on its own line under it (P6).
   * board: h3 open link + name + cue (T1a).
   * detail: the T2 detail layout (0.6.0): two columns, no heading inside the card; the card is
   * labeled by the page's h1 ("Order {n}, {first name}" in `TabletPage`), passed as `headingId`.
   */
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
  /**
   * The id of the element that names the card. phone and board: the card's own heading takes
   * it. detail: the id of the page's `<h1>` (the card has no heading of its own); without it the
   * card is named by `aria-label` with the same words.
   */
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
      ? fillTime(order.pickedUpAt ? tabletCopy['ts.picked_up'] : tabletCopy['ts.cancelled'], {
          time: f.time(end),
        })
      : null;
    // Summary look (components.md §7, 0.6.0, T4): one link; "Order {n}" at the board's display
    // size, the name at title size, compact status, the finishing time, then a primary-colored
    // chevron at the inline end. Gap --space-3; hover --color-surface-sunken.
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
          className="flex min-h-target-min flex-col gap-3 rounded-lg bg-surface p-card-padding text-text shadow-raised hover:bg-surface-sunken focus-ring transition-colors-fast"
        >
          <span className="flex flex-wrap items-baseline gap-3" data-part="summary-header">
            <span
              id={headingId}
              className="text-display font-base font-bold font-numeric text-text"
            >
              {number}
            </span>
            <span className="font-heading text-title font-semibold text-text">
              {order.customerFirstName}
            </span>
          </span>
          <OrderStatus {...statusProps} variant="compact" />
          {endText ? (
            <span className="text-caption text-text-muted font-numeric" data-part="summary-time">
              {endText}
            </span>
          ) : null}
          <Icon name="chevron-right" className="size-icon-size self-end text-action-primary" />
        </a>
      </article>
    );
  }

  const status = (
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
  );
  const startBy =
    audience === 'barista' && order.status === 'received' && order.startBy ? (
      <p className="text-body text-text font-numeric" data-part="start-by">
        {fillTime(tabletCopy['order.start_by'], { time: f.time(order.startBy) })}
      </p>
    ) : null;
  const items = (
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
          actionsPlacement={header === 'detail' ? 'trailing' : 'below'}
        >
          {itemExtra?.(item)}
        </ItemRow>
      ))}
    </List>
  );
  const cueTag = audience === 'barista' && cue ? <CueTag cue={cue} /> : null;

  if (header === 'detail') {
    // Detail layout (components.md §7, 0.6.0, tablet T2): main column (status, start-by, items
    // with trailing actions) and side column (money, refusal, actions), gap --space-6 between
    // and --space-5 within; one column when two card minimums don't fit. No heading inside.
    const named = props.headingId
      ? { 'aria-labelledby': props.headingId }
      : {
          'aria-label': fill(tabletCopy['detail.heading'], {
            n: order.orderNumber,
            'first name': order.customerFirstName,
          }),
        };
    return (
      <article
        {...named}
        className={cardClasses.replace('flex flex-col gap-4', 'flex flex-wrap items-start gap-6')}
        data-part="order-card"
        data-variant="full"
        data-layout="detail"
        data-status={order.status}
        data-attention={level ?? undefined}
      >
        <div className="detail-col-main flex flex-col gap-5" data-part="detail-main">
          {/* T2 has no header: the cue tag is first in the main column, on its own line above
              the order status (components.md §8, 0.6.6). */}
          {cueTag ? <div className="flex flex-wrap gap-2">{cueTag}</div> : null}
          {status}
          {startBy}
          {items}
        </div>
        <div className="detail-col-side flex flex-col gap-5" data-part="detail-side">
          {showMoney ? <Money order={order} audience={audience} /> : null}
          {refusal}
          {actions}
        </div>
      </article>
    );
  }

  const HeadingTag = header === 'board' ? 'h3' : 'h1';
  const headingInner =
    header === 'board' && href ? (
      <a
        href={href}
        onClick={onOpen}
        className="inline-flex min-h-target-min min-w-target-min items-center rounded-sm text-text underline-token hover:text-action-primary focus-ring"
      >
        {number}
      </a>
    ) : (
      number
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
      {header === 'phone' ? (
        // Phone (P6, 0.6.0): a column; "for {first name}" on its own line under the heading.
        <header className="flex flex-col gap-1" data-part="order-card-header">
          <h1
            id={headingId}
            tabIndex={-1}
            className="text-display font-base font-bold font-numeric text-text focus-ring-programmatic"
          >
            {headingInner}
          </h1>
          <p className="text-title font-regular leading-heading text-text" data-part="for-name">
            {fill(phoneCopy['detail.for_name'], { 'first name': order.customerFirstName })}
          </p>
        </header>
      ) : (
        <header
          className="flex flex-wrap items-center gap-x-3 gap-y-2"
          data-part="order-card-header"
        >
          <HeadingTag
            id={headingId}
            className="text-display font-base font-bold font-numeric text-text focus-ring-programmatic"
          >
            {headingInner}
          </HeadingTag>
          <span className="font-heading text-title font-semibold text-text">
            {order.customerFirstName}
          </span>
          {cueTag}
        </header>
      )}
      {status}
      {startBy}
      {items}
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
  /**
   * `detail`: the side column of the T2 detail layout, where a button on its own takes the
   * column's full width (as the T2 previews draw). Default `card` (board).
   */
  layout?: 'card' | 'detail';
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
  layout = 'card',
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
  const controls = [
    next && order.status !== 'cancelled',
    order.flags.includes('running_late'),
    hasChanges,
    !!undoOpen,
  ].filter(Boolean).length;
  // T2: a button on its own (no reason beside it) takes the side column's full width.
  const alone = layout === 'detail' && controls === 1 && !reason;

  const primary =
    next && !(order.status === 'cancelled') ? (
      <Button
        variant="primary"
        aria-label={fill(tabletCopy[`${primaryLabel}.a11y`], { n })}
        {...common(next)}
        blocked={disconnected || (next === 'mark_ready' && swapNeeded)}
        describedBy={reason ? reasonId : undefined}
        fullWidth={alone}
      >
        {tabletCopy[primaryLabel]}
      </Button>
    ) : null;

  const addTime = order.flags.includes('running_late') ? (
    <Button
      variant="secondary"
      aria-label={fill(tabletCopy['action.add_time.a11y'], { n })}
      {...common('add_time')}
      fullWidth={alone}
    >
      {tabletCopy['action.add_time']}
    </Button>
  ) : null;

  const gotIt = hasChanges ? (
    <Button
      variant="secondary"
      aria-label={fill(tabletCopy['action.acknowledge.a11y'], { n })}
      {...common('acknowledge')}
      fullWidth={alone}
    >
      {tabletCopy['action.acknowledge']}
    </Button>
  ) : null;

  const undo = undoOpen ? (
    // Undo with its countdown: pushed to the inline start, opposite the primary.
    <span className="me-auto flex items-center gap-3" data-part="undo">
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
  // Actions area layout (components.md §7, 0.6.0): one wrapping row aligned to the inline end:
  // Undo, the blocked reason (beside the buttons, floor of six body-size units), "Got it",
  // "Add 5 min", the primary.
  return (
    <div
      className="flex flex-wrap items-center justify-end gap-target-gap"
      data-part="barista-actions"
      data-layout={layout}
    >
      {undo}
      {/* Tablet: the one reason for the action area sits beside the controls (patterns.md §15). */}
      {reason ? <BlockedReasonLine id={reasonId}>{reason}</BlockedReasonLine> : null}
      {gotIt}
      {addTime}
      {primary}
    </div>
  );
}

function BlockedReasonLine({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p
      id={id}
      className="blocked-reason-beside text-body text-text-muted"
      data-part="blocked-reason"
    >
      {children}
    </p>
  );
}
