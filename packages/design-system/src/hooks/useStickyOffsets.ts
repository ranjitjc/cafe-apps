import { useEffect, type RefObject } from 'react';

/**
 * Sticky parts and focus (patterns.md §1, WCAG 2.4.11). Measures the sticky top strip (header
 * plus page-level banners), the bottom bar and any toast at runtime and writes their heights to
 * --sticky-top-offset and --sticky-bottom-offset on <html>; base.css adds the focus ring and sets
 * scroll-padding-top and scroll-padding-bottom from them. These are runtime values, not tokens.
 */
export function useStickyOffsets(refs: {
  top?: RefObject<HTMLElement | null>;
  bottom?: RefObject<HTMLElement | null>[];
}): void {
  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      const top = refs.top?.current?.getBoundingClientRect().height ?? 0;
      const bottom = (refs.bottom ?? []).reduce(
        (sum, r) => sum + (r.current?.getBoundingClientRect().height ?? 0),
        0,
      );
      root.style.setProperty('--sticky-top-offset', `${top}px`);
      root.style.setProperty('--sticky-bottom-offset', `${bottom}px`);
    };
    update();
    const observed = [refs.top?.current, ...(refs.bottom ?? []).map((r) => r.current)].filter(
      Boolean,
    ) as HTMLElement[];
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    for (const el of observed) ro?.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', update);
      root.style.removeProperty('--sticky-top-offset');
      root.style.removeProperty('--sticky-bottom-offset');
    };
  });
}
