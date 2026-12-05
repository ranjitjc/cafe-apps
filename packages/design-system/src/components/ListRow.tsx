/**
 * List row (components.md §6): navigation row, item row, menu entry row. Lists are <ul>/<li>.
 */
import { fill, phoneCopy, tabletCopy, type ItemState } from '@kirks/orders';
import type { MouseEventHandler, ReactNode } from 'react';
import { Icon } from '../icons.tsx';
import { Button } from './Button.tsx';
import { ItemStateTag } from './Tags.tsx';

export function List({
  children,
  className = '',
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <ul aria-label={label} className={`flex flex-col ${className}`}>
      {children}
    </ul>
  );
}

const divider = 'border-b-base border-border-subtle last:border-b-0';

export interface NavigationRowProps {
  href: string;
  title: string;
  /** Secondary text under the title, e.g. "from £3.40". */
  secondary?: string;
  /** Trailing non-interactive content, e.g. a price. */
  trailing?: ReactNode;
  /** Visible trailing text before the chevron, e.g. "View order". */
  trailingText?: string;
  /** Extra non-interactive content under the title, e.g. a compact order status. */
  children?: ReactNode;
  /**
   * default: a link. unavailable (P1-4): static row, muted, `unavailable` tag, no chevron.
   * blocked (P6-S5): the destination exists but can't be used now: no href, role="link",
   * aria-disabled, focusable, muted, no tag, no chevron, described by the list's one reason.
   */
  state?: 'default' | 'unavailable' | 'blocked';
  blockedReasonId?: string;
  /** Accessible name from the copy deck (e.g. "View order {n}"); the rest is then described. */
  accessibleName?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  /** Stable identity for focus management (P6-S5: match rows by menu item ID). */
  itemKey?: string;
}

export function NavigationRow({
  href,
  title,
  secondary,
  trailing,
  trailingText,
  children,
  state = 'default',
  blockedReasonId,
  accessibleName,
  onClick,
  itemKey,
}: NavigationRowProps) {
  const contentId = itemKey ? `row-${itemKey}-content` : undefined;
  const muted = state !== 'default';
  const body = (
    <>
      <span className="flex min-w-0 flex-1 flex-col" id={contentId}>
        <span className="flex flex-wrap items-center gap-2">
          <span className={`text-body font-semibold ${muted ? 'text-text-muted' : 'text-text'}`}>
            {title}
          </span>
          {state === 'unavailable' ? <ItemStateTag state="unavailable" /> : null}
        </span>
        {secondary ? <span className="text-caption text-text-muted">{secondary}</span> : null}
        {children}
      </span>
      {trailing ? (
        <span className={`text-body font-numeric ${muted ? 'text-text-muted' : 'text-text'}`}>
          {trailing}
        </span>
      ) : null}
      {trailingText && state === 'default' ? (
        <span className="text-body text-action-primary">{trailingText}</span>
      ) : null}
      {state === 'default' ? (
        <Icon name="chevron-right" className="size-icon-size text-text-muted" />
      ) : null}
    </>
  );
  const rowClasses = 'flex min-h-control-height w-full items-center gap-3 px-4 py-2';
  if (state === 'unavailable') {
    return (
      <li
        className={divider}
        data-part="navigation-row"
        data-state="unavailable"
        data-key={itemKey}
      >
        <div className={`${rowClasses} bg-surface`}>{body}</div>
      </li>
    );
  }
  if (state === 'blocked') {
    return (
      <li className={divider} data-part="navigation-row" data-state="blocked" data-key={itemKey}>
        {/* Navigation row that can't be used: no href, so activation does nothing (components.md §6). */}
        {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
        <a
          role="link"
          tabIndex={0}
          aria-disabled="true"
          aria-label={accessibleName}
          aria-describedby={blockedReasonId}
          className={`${rowClasses} bg-surface focus-ring`}
        >
          {body}
        </a>
      </li>
    );
  }
  return (
    <li className={divider} data-part="navigation-row" data-key={itemKey}>
      <a
        href={href}
        aria-label={accessibleName}
        aria-describedby={accessibleName && contentId ? contentId : undefined}
        onClick={onClick}
        className={`${rowClasses} bg-surface hover:bg-surface-sunken focus-ring transition-colors-fast`}
      >
        {body}
      </a>
    </li>
  );
}

export interface ItemRowProps {
  quantity: number;
  /** Menu item name (after a swap, the swapped-in item). */
  name: string;
  /** Option names in menu order. */
  options?: string[];
  /** Formatted price, e.g. "£7.60". */
  price?: string;
  state?: ItemState;
  /** The item originally ordered, once the item has ever been swapped (never chains). */
  swappedFrom?: string | null;
  /** Basket only (P3-4): the option that is unavailable, shown as a line under the options. */
  unavailableOption?: string | null;
  /** Tablet: changed by a customer choice or the system and waiting for "Got it". */
  changed?: boolean;
  /** Actions area: quiet buttons ("Change", "Remove"; "Mark unavailable" on T2). */
  actions?: ReactNode;
  /** Extra content under the item (e.g. a G1 quantity error on P5-13a). */
  children?: ReactNode;
}

/** Item row: "{quantity} x {menu item}", options, price, item-state tag, "Swapped from" line. */
export function ItemRow({
  quantity,
  name,
  options = [],
  price,
  state = 'normal',
  swappedFrom,
  unavailableOption,
  changed,
  actions,
  children,
}: ItemRowProps) {
  const refunded = state === 'item_refunded';
  const muted = refunded ? 'text-text-muted' : 'text-text';
  return (
    <li
      className={`flex flex-col gap-2 py-3 ${divider} ${changed ? 'border-s-accent border-s-attention-border ps-3' : ''}`}
      data-part="item-row"
      data-item-state={state}
      data-changed={changed || undefined}
    >
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="flex flex-wrap items-center gap-2">
            {changed ? <Icon name="eye" className="size-icon-size text-attention-border" /> : null}
            <span className={`text-body font-semibold ${muted}`}>
              {fill(phoneCopy['detail.item_line'], { quantity, 'menu item': name })}
            </span>
            <ItemStateTag state={state} />
          </span>
          {swappedFrom ? (
            <span className="text-caption text-text-muted">
              {fill(phoneCopy['item.swapped_from'], { 'old item': swappedFrom })}
            </span>
          ) : null}
          {options.length ? (
            <span className={`text-body ${refunded ? 'text-text-muted' : 'text-text'}`}>
              {options.join(', ')}
            </span>
          ) : null}
          {unavailableOption ? (
            <span className="text-body text-text">
              {fill(phoneCopy['basket.option_unavailable'], { option: unavailableOption })}
            </span>
          ) : null}
        </div>
        {price ? <span className={`text-body font-numeric ${muted}`}>{price}</span> : null}
      </div>
      {children}
      {actions ? <div className="flex flex-wrap gap-target-gap">{actions}</div> : null}
    </li>
  );
}

export interface MenuEntryRowProps {
  name: string;
  kind: 'menu_item' | 'option';
  available: boolean;
  onToggle: () => void;
  /** This entry's request is running (every appearance of a shared option shows it). */
  loading?: boolean;
  /** Another action in progress, or offline/refreshing (with blockedReasonId). */
  blocked?: boolean;
  blockedReasonId?: string;
  /** Nested option rows (a sub-list), for a menu item. */
  children?: ReactNode;
  /** Ref to the button, so focus can stay on the tapped one (T5-5, T6-4). */
  buttonRef?: (el: HTMLButtonElement | null) => void;
}

/**
 * Menu entry row (T5): title, `unavailable` tag when off, ONE trailing secondary button in the
 * same place: "Mark unavailable" when available, "Make available" when unavailable.
 */
export function MenuEntryRow({
  name,
  kind,
  available,
  onToggle,
  loading,
  blocked,
  blockedReasonId,
  children,
  buttonRef,
}: MenuEntryRowProps) {
  const label = available
    ? tabletCopy['action.mark_unavailable']
    : tabletCopy['action.make_available'];
  const nameKey = kind === 'menu_item' ? 'menu item' : 'option';
  const a11y = available
    ? fill(
        tabletCopy[
          kind === 'menu_item'
            ? 'action.mark_unavailable.a11y_item'
            : 'action.mark_unavailable.a11y_option'
        ],
        { [nameKey]: name },
      )
    : fill(
        tabletCopy[
          kind === 'menu_item'
            ? 'action.make_available.a11y_item'
            : 'action.make_available.a11y_option'
        ],
        { [nameKey]: name },
      );
  return (
    <li
      className={`flex flex-col ${divider}`}
      data-part="menu-entry-row"
      data-kind={kind}
      data-available={available}
    >
      <div className="flex min-h-control-height items-center gap-3 py-2">
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span className="text-body font-semibold text-text">{name}</span>
          {available ? null : <ItemStateTag state="unavailable" />}
        </span>
        <Button
          ref={buttonRef}
          variant="secondary"
          aria-label={a11y}
          loading={loading}
          busyText={tabletCopy.busy}
          blocked={blocked}
          describedBy={blocked ? blockedReasonId : undefined}
          onClick={onToggle}
        >
          {label}
        </Button>
      </div>
      {children ? <ul className="flex flex-col ps-5">{children}</ul> : null}
    </li>
  );
}
