/**
 * Screen focus handling (copy deck §4.5.3: set the title in the same step as focus).
 * The design system's TabletPage <h1> has no tabindex, so the board heading gets
 * tabindex="-1" here before it receives focus from script.
 */

export function focusElement(el: HTMLElement | null | undefined): boolean {
  if (!el) return false;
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

export function focusPageHeading(): boolean {
  return focusElement(document.querySelector<HTMLElement>('[data-part="sticky-top"] h1, main h1'));
}
