/**
 * Focus handling (tablet flow §2.15 "Focus when an inline order message appears", rules 1 to 5,
 * rev 2026-12-07e; DS patterns.md §18; copy deck §4.5.3: set the title in the same step as focus).
 *
 *  - Rule 1: an inline message never takes focus; focus stays on the tapped control while it is
 *    still on screen (React keeps the same element, so nothing to do).
 *  - Rule 2: the tapped control is gone: the order's main action (`mainAction` from
 *    @levelbrew/orders, read from the rendered buttons), else the "Order {n}" link (T1) or T2 `<h1>`.
 *  - Rule 3: the page-level message (OC-31; OC-34 in focus mode) focuses itself (Banners.tsx).
 *  - Rule 4: a message clearing never moves focus (nothing here reacts to messages clearing).
 *  - Rule 5: a card left T1 with focus in it: `focusAfterCardLeaves` (OrderList.tsx).
 *
 * `FocusTracker` remembers which order's card (T1) or detail (T2) holds focus, by the focused
 * element itself, so the screens can tell "the control focus was on has gone" (the element is
 * no longer in the page and focus fell to <body>) from "the barista moved focus elsewhere".
 * Late results (OC-34) move focus only while focus is still on that order (`isOn`).
 */
import { mainAction, tabletCopy, type FocusableAction } from '@levelbrew/orders';

export function focusElement(el: HTMLElement | null | undefined): boolean {
  if (!el) return false;
  // Headings (and other non-interactive elements) take focus with tabindex="-1" and the ring.
  if (!el.hasAttribute('tabindex') && !isNativelyFocusable(el)) {
    el.setAttribute('tabindex', '-1');
    el.classList.add('focus-ring-programmatic');
  }
  el.focus();
  return document.activeElement === el;
}

function isNativelyFocusable(el: HTMLElement) {
  return el.matches('a[href], button, input, select, textarea');
}

/** The order's container: its board card's list item (T1) or the T2 detail wrapper. */
export function orderContainer(orderId: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-order-id="${CSS.escape(orderId)}"]`);
}

/** The card's "Order {n}" open link (T1 board only). */
export function openLink(orderId: string): HTMLElement | null {
  return (
    orderContainer(orderId)?.querySelector<HTMLElement>('[data-part="order-card"] h3 a[href]') ??
    null
  );
}

const gotItPrefix = `${tabletCopy['action.acknowledge']}, `;

/** The order's actions in reading order, as focus rule 2 sees them (the open link excluded). */
export function orderActions(container: HTMLElement): (FocusableAction & { el: HTMLElement })[] {
  return [...container.querySelectorAll<HTMLElement>('button, a[href], [role="link"]')]
    .filter((el) => !el.closest('h3'))
    .map((el) => ({
      el,
      role:
        el.dataset['variant'] === 'primary'
          ? ('primary' as const)
          : (el.getAttribute('aria-label') ?? '').startsWith(gotItPrefix)
            ? ('got_it' as const)
            : ('other' as const),
      blocked: el.getAttribute('aria-disabled') === 'true',
    }));
}

/**
 * Focus rule 2: the order's main action in its card or T2; with no action left, `fallback`
 * (the card's "Order {n}" link, or the T2 `<h1>`).
 */
export function focusMainAction(orderId: string, fallback: HTMLElement | null): boolean {
  const container = orderContainer(orderId);
  const target = container ? mainAction(orderActions(container)) : null;
  return focusElement(target?.el ?? fallback);
}

interface Tracked {
  el: HTMLElement;
  orderId: string;
  /** The focused control was inside the order's inline message ("Try again"). */
  inMessage: boolean;
}

export class FocusTracker {
  private current: Tracked | null = null;
  private readonly doc: Document | null;

  constructor(doc: Document | null = typeof document === 'undefined' ? null : document) {
    this.doc = doc;
    this.attach();
  }

  /** Starts listening; safe to call again (React StrictMode runs dispose() and then mounts again). */
  attach(): void {
    this.doc?.addEventListener('focusin', this.onFocusIn);
    this.doc?.addEventListener('focusout', this.onFocusOut);
  }

  dispose(): void {
    this.doc?.removeEventListener('focusin', this.onFocusIn);
    this.doc?.removeEventListener('focusout', this.onFocusOut);
  }

  private onFocusIn = (e: Event) => {
    const el = e.target as HTMLElement;
    const host = el.closest?.<HTMLElement>('[data-order-id]');
    const orderId = host?.dataset['orderId'];
    this.current = orderId
      ? { el, orderId, inMessage: !!el.closest('[data-part="inline-message"]') }
      : null;
  };

  /**
   * Focus left the element on its own (a tap on the page background, the browser losing focus):
   * forget it, so a later change to that order doesn't pull focus back. An element that is
   * removed from the page is kept: that is the "control is gone" case the rules handle.
   */
  private onFocusOut = (e: Event) => {
    const el = e.target as HTMLElement;
    queueMicrotask(() => {
      if (this.current?.el === el && el.isConnected && this.doc?.activeElement !== el)
        this.current = null;
    });
  };

  private bodyHasFocus() {
    const a = this.doc?.activeElement;
    return !a || a === this.doc?.body;
  }

  /** The control focus was on has gone from the page and focus fell to <body>. */
  lost(): Readonly<Tracked> | null {
    const c = this.current;
    return c && !c.el.isConnected && this.bodyHasFocus() ? c : null;
  }

  /** Focus is still on that order: on a control in its card or T2, or lost from one (OC-34). */
  isOn(orderId: string): boolean {
    const c = this.current;
    if (!c || c.orderId !== orderId) return false;
    if (!c.el.isConnected) return this.bodyHasFocus();
    return c.el.contains(this.doc?.activeElement ?? null);
  }

  /** Focus has been placed: stop treating the lost control as pending. */
  settle(): void {
    this.current = null;
  }
}
