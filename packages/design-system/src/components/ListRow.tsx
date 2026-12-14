/**
 * List row (components.md §6): navigation row, item row, menu entry row. Lists are <ul>/<li>.
 * 0.6.0: navigation row layout at large text (leading content with a floor, trailing group that
 * wraps under it), lists inside a card (`inCard`), item row actions placement (`below` or
 * `trailing`).
 */
import { fill, phoneCopy, tabletCopy, type ItemState } from '@levelbrew/orders';
import { createContext, useContext, type MouseEventHandler, type ReactNode } from 'react';
import { Icon } from '../icons.tsx';
import { Button } from './Button.tsx';
import { ItemStateTag } from './Tags.tsx';

/** Rows in a list inside a card (components.md §6 "List inside a card", 0.6.0). */
const InCardContext = createContext(false);

export function List({
  children,
  className = '',
  label,
  inCard = false,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
  /**
   * The list sits in a card's body (phone "Your orders", P7): its rows have no inline padding
   * and no fill of their own, so their text lines up with the card's title; the focus ring sits
   * outside the row (offset --focus-ring-offset), inside the card's padding. Block padding, min
   * height, dividers and the hover fill stay.
   */
  inCard?: boolean;
}) {
  return (
    <InCardContext.Provider value={inCard}>
      <ul
        aria-label={label}
        className={`flex flex-col ${className}`}
        data-in-card={inCard || undefined}
      >
        {children}
      </ul>
    </InCardContext.Provider>
  );
}

const divider = 'border-b-base border-border-subtle last:border-b-0';

export interface NavigationRowProps {
  href: string;
  title: string;
  /** Secondary text under the title, e.g. "from $3.40". */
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
  const inCard = useContext(InCardContext);
  const contentId = itemKey ? `row-${itemKey}-content` : undefined;
  const muted = state !== 'default';
  const showTrailingText = !!trailingText && state === 'default';
  const showChevron = state === 'default';
  const body = (
    <>
      {/* Leading content: grows from a floor of 8 body-size units, wraps its own lines (§6, 0.6.0). */}
      <span className="row-leading flex flex-col" id={contentId} data-part="row-leading">
        <span className="flex flex-wrap items-center gap-2">
          <span className={`text-body font-semibold ${muted ? 'text-text-muted' : 'text-text'}`}>
            {title}
          </span>
          {state === 'unavailable' ? <ItemStateTag state="unavailable" /> : null}
        </span>
        {secondary ? <span className="text-caption text-text-muted">{secondary}</span> : null}
        {children}
      </span>
      {/* Trailing group: never shrinks, pushed to the inline end; wraps under the leading content
          as one piece (the chevron never leaves "View order"). */}
      {trailing || showTrailingText || showChevron ? (
        <span className="ms-auto flex flex-none items-center gap-2" data-part="row-trailing">
          {trailing ? (
            <span className={`text-body font-numeric ${muted ? 'text-text-muted' : 'text-text'}`}>
              {trailing}
            </span>
          ) : null}
          {showTrailingText ? (
            <span className="text-body text-action-primary">{trailingText}</span>
          ) : null}
          {showChevron ? (
            <Icon name="chevron-right" className="size-icon-size text-text-muted" />
          ) : null}
        </span>
      ) : null}
    </>
  );
  // A wrapping flex row (gap --space-3, items centered); block padding --space-3. In a card: no
  // inline padding and no fill of its own (the hover fill stays); the ring sits outside.
  const rowClasses = `flex min-h-control-height w-full flex-wrap items-center gap-3 py-3 ${
    inCard ? 'px-0' : 'px-4'
  }`;
  const fillClass = inCard ? 'bg-transparent' : 'bg-surface';
  if (state === 'unavailable') {
    return (
      <li
        className={divider}
        data-part="navigation-row"
        data-state="unavailable"
        data-key={itemKey}
      >
        <div className={`${rowClasses} ${fillClass}`}>{body}</div>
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
          className={`${rowClasses} ${fillClass} focus-ring`}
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
        className={`${rowClasses} ${fillClass} hover:bg-surface-sunken focus-ring transition-colors-fast`}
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
  /** Formatted price, e.g. "$7.60". */
  price?: string;
  state?: ItemState;
  /** The item originally ordered, once the item has ever been swapped (never chains). */
  swappedFrom?: string | null;
  /** Cart only (P3-4): the option that is unavailable, shown as a line under the options. */
  unavailableOption?: string | null;
  /** Tablet: changed by a customer choice or the system and waiting for "Got it". */
  changed?: boolean;
  /** Actions area: quiet buttons ("Change", "Remove"; "Mark unavailable" on T2). */
  actions?: ReactNode;
  /**
   * Where the actions area goes (components.md §6, 0.6.0): `below` (default; phone cart P3, its
   * own line under the item text) or `trailing` (tablet T2: on the item's own row after the
   * price, gap --space-target-gap; wraps under the item text at the inline end when narrow).
   */
  actionsPlacement?: 'below' | 'trailing';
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
  actionsPlacement = 'below',
  children,
}: ItemRowProps) {
  const refunded = state === 'item_refunded';
  const muted = refunded ? 'text-text-muted' : 'text-text';
  const trailingActions = actionsPlacement === 'trailing';
  const changedClasses = changed ? 'border-s-accent border-s-attention-border ps-3' : '';
  const text = (
    <>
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
    </>
  );
  if (trailingActions) {
    // One row of three parts: item text (grows), price, actions; wraps when narrow (§6, 0.6.0).
    return (
      <li
        className={`flex flex-wrap items-center gap-x-target-gap gap-y-2 py-3 ${divider} ${changedClasses}`}
        data-part="item-row"
        data-actions="trailing"
        data-item-state={state}
        data-changed={changed || undefined}
      >
        <div className="row-leading flex flex-col" data-part="item-text">
          {text}
        </div>
        {price ? (
          <span className={`flex-none text-body font-numeric ${muted}`} data-part="item-price">
            {price}
          </span>
        ) : null}
        {actions ? (
          <div className="ms-auto flex flex-none flex-wrap gap-target-gap" data-part="item-actions">
            {actions}
          </div>
        ) : null}
        {children ? <div className="basis-full">{children}</div> : null}
      </li>
    );
  }
  return (
    <li
      className={`flex flex-col gap-2 py-3 ${divider} ${changedClasses}`}
      data-part="item-row"
      data-actions="below"
      data-item-state={state}
      data-changed={changed || undefined}
    >
      {/* Wrapping row (§6 "Other rows with a trailing part", 0.6.7): the text grows from a floor,
          the price never shrinks and wraps under the text, at the inline end, at large text. */}
      <div className="flex flex-wrap items-start gap-3">
        <div className="row-leading flex flex-col" data-part="item-text">
          {text}
        </div>
        {price ? (
          <span
            className={`ms-auto flex-none text-body font-numeric ${muted}`}
            data-part="item-price"
          >
            {price}
          </span>
        ) : null}
      </div>
      {children}
      {actions ? (
        <div className="flex flex-wrap gap-target-gap" data-part="item-actions">
          {actions}
        </div>
      ) : null}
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
      {/* Wrapping row (§6, 0.6.7): the title grows from a floor; the button never shrinks and wraps
          under the title, at the inline end, at large text. */}
      <div className="flex min-h-control-height flex-wrap items-center gap-3 py-2">
        <span className="row-leading flex flex-wrap items-center gap-2" data-part="entry-title">
          <span className="text-body font-semibold text-text">{name}</span>
          {available ? null : <ItemStateTag state="unavailable" />}
        </span>
        <span className="ms-auto flex flex-none" data-part="entry-action">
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
        </span>
      </div>
      {children ? <ul className="flex flex-col ps-5">{children}</ul> : null}
    </li>
  );
}
