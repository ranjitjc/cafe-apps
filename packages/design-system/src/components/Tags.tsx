/**
 * Pills and tags from components.md §8 (and §7 cue tag). All wrap at large text sizes inside
 * their own box, icon at the start aligned to the first line, min-height not height
 * ("Badges, tags and flags wrap", 0.3.1). Text is real DOM text; icons are aria-hidden.
 */
import {
  flagLabel,
  itemStateLabel,
  statusLabel,
  tabletCopy,
  type Flag,
  type ItemState,
  type OrderStatus,
} from '@levelbrew/orders';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '../icons.tsx';

export const statusIcon: Record<OrderStatus, IconName> = {
  received: 'inbox',
  being_made: 'coffee',
  ready: 'bell-ring',
  picked_up: 'circle-check',
  cancelled: 'circle-x',
};

const statusFill: Record<OrderStatus, string> = {
  received: 'bg-status-received',
  being_made: 'bg-status-being-made',
  ready: 'bg-status-ready',
  picked_up: 'bg-status-picked-up',
  cancelled: 'bg-status-cancelled',
};

/** Slot 1: status badge. Label from the contract by key; same on both apps. */
export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`badge-box gap-1 text-label font-bold text-text-on-fill ${statusFill[status]}`}
      data-part="status-badge"
      data-status={status}
    >
      <Icon name={statusIcon[status]} className="size-icon-size-status icon-status-first-line" />
      <span className="badge-text">{statusLabel(status)}</span>
    </span>
  );
}

export const flagIcon: Record<Flag, IconName> = {
  swap_or_refund_needed: 'triangle-exclamation-point',
  running_late: 'clock',
  pickup_overdue: 'hourglass',
};

/** Slot 6 flag tag (all flags share one look; icon and label tell them apart). */
export function FlagTag({ flag, children }: { flag: Flag; children?: ReactNode }) {
  return (
    <span
      className="tag-box-edged gap-1 bg-flag-bg border-flag-border text-label font-semibold text-text"
      data-part="flag-tag"
      data-flag={flag}
    >
      <Icon name={flagIcon[flag]} className="size-icon-size icon-first-line text-flag-icon" />
      <span className="badge-text">{children ?? flagLabel(flag)}</span>
    </span>
  );
}

export const itemStateIcon: Record<Exclude<ItemState, 'normal'>, IconName> = {
  unavailable: 'ban',
  swapped: 'arrow-left-right',
  item_refunded: 'undo-2',
};

const itemStateClasses: Record<Exclude<ItemState, 'normal'>, string> = {
  unavailable: 'bg-item-unavailable-bg text-item-unavailable-text',
  swapped: 'bg-item-swapped-bg text-item-swapped-text',
  item_refunded: 'bg-item-refunded-bg text-item-refunded-text',
};

/** Item-state tag (no edge, one step quieter than flags). Renders nothing for `normal`. */
export function ItemStateTag({ state }: { state: ItemState }) {
  if (state === 'normal') return null;
  return (
    <span
      className={`tag-box gap-1 text-label font-semibold ${itemStateClasses[state]}`}
      data-part="item-state-tag"
      data-item-state={state}
    >
      <Icon name={itemStateIcon[state]} className="size-icon-size icon-first-line" />
      <span className="badge-text">{itemStateLabel(state)}</span>
    </span>
  );
}

export type CueKind = 'arrival' | 'start_by' | 'change';

const cueIcon: Record<CueKind, IconName> = {
  arrival: 'sparkles',
  start_by: 'alarm-clock',
  change: 'eye',
};
const cueClasses: Record<CueKind, string> = {
  arrival: 'bg-info-subtle border-info-strong',
  start_by: 'bg-info-subtle border-info-strong',
  change: 'bg-attention-bg border-attention-border',
};
const cueIconClasses: Record<CueKind, string> = {
  arrival: 'text-info-strong',
  start_by: 'text-info-strong',
  change: 'text-attention-border',
};

/** Attention cue tag (components.md §7): "Just in", "Time to start", "Check this order". */
export function CueTag({ cue, children }: { cue: CueKind; children?: ReactNode }) {
  return (
    <span
      className={`tag-box-edged gap-1 text-label font-semibold text-text ${cueClasses[cue]}`}
      data-part="cue-tag"
      data-cue={cue}
    >
      <Icon
        name={cueIcon[cue]}
        className={`size-icon-size icon-first-line ${cueIconClasses[cue]}`}
      />
      <span className="badge-text">{children ?? tabletCopy[`cue.${cue}`]}</span>
    </span>
  );
}
