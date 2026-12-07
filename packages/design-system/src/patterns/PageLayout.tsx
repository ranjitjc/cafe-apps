/**
 * Page layouts (patterns.md §1).
 *  - Phone: app header, one ordering banner strip (sticky), one centered content column (max
 *    --layout-content-max-width), sections --space-6 apart, optional sticky bottom bar with the
 *    safe area. Sticky heights are measured at runtime for scroll padding (WCAG 2.4.11).
 *  - Tablet (0.6.0, "Tablet page header"): one sticky --color-surface bar with a bottom edge,
 *    holding the header row (leading slot, h1, clock, flexible space, trailing items) and the
 *    page-level banners; then the full-width board area with --space-page-margin margins.
 * One <h1> per screen; <header> and <main> landmarks.
 */
import { useRef, type ReactNode, type Ref } from 'react';
import { TimeText } from '../components/TimeText.tsx';
import { useStickyOffsets } from '../hooks/useStickyOffsets.ts';

export interface PhonePageProps {
  /** App header content: usually the back action and/or the page heading. */
  header?: ReactNode;
  /** Page-level banners (one ordering banner at a time on the phone). Sticky. */
  banners?: ReactNode;
  /** Sticky bottom bar content (the screen's primary action or "Cart ({count})"). */
  bottomBar?: ReactNode;
  children: ReactNode;
}

export function PhonePage({ header, banners, bottomBar, children }: PhonePageProps) {
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  useStickyOffsets({ top, bottom: bottomBar ? [bottom] : [] });
  return (
    <div className="flex min-h-full flex-col bg-bg-page">
      <div ref={top} className="sticky top-0 z-banner bg-bg-page" data-part="sticky-top">
        {header ? (
          <header className="mx-auto flex w-full max-w-layout-content-max-width items-center gap-3 px-page-margin pt-4">
            {header}
          </header>
        ) : null}
        {banners ? (
          <div className="mx-auto flex w-full max-w-layout-content-max-width flex-col gap-2 px-page-margin pt-4">
            {banners}
          </div>
        ) : null}
      </div>
      <main className="mx-auto flex w-full max-w-layout-content-max-width flex-1 flex-col gap-6 px-page-margin py-4">
        {children}
      </main>
      {bottomBar ? (
        <div
          ref={bottom}
          className="sticky bottom-0 z-banner border-t-base border-border-subtle bg-surface"
          data-part="bottom-bar"
        >
          <div className="mx-auto flex w-full max-w-layout-content-max-width flex-col gap-2 px-page-margin pt-4 pb-safe-area">
            {bottomBar}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export interface TabletPageProps {
  /**
   * Leading slot (optional; not on T1): ONE secondary as-link button before the heading,
   * "Close" on T2, "Back to orders" on T4 and T5. First in reading and focus order.
   */
  leading?: ReactNode;
  /** The screen's one <h1> text ("Orders", "Order {n}, {first name}", "Finished today", "Menu"). */
  heading: ReactNode;
  /** The <h1>'s id (T2's order card is labeled by it). */
  headingId?: string;
  /**
   * Ref to the <h1>. Set `headingFocusable` too when the app moves focus to it (T2 on open,
   * T1 focus rule 5 step 4): it then takes `tabindex="-1"` and the standard ring.
   */
  headingRef?: Ref<HTMLHeadingElement>;
  headingFocusable?: boolean;
  /** The clock (T1 only): directly after the heading, so the flexible space absorbs its width change. */
  clock?: ReactNode;
  /** Trailing items (T1): changes summary, "Finished today", "Menu"; at the inline end. */
  headerItems?: ReactNode;
  /** Page-level banners (offline, sound off, OC-31). On the sticky bar, under the header row. */
  banners?: ReactNode;
  children: ReactNode;
}

/**
 * Tablet page (patterns.md §1, "Tablet page header", 0.6.0): T1, T2, T4 and T5 all use it.
 * Sticky top bar: `top: 0`, --z-banner, --color-surface, bottom edge --border-width in
 * --color-border-subtle. Header row: wrapping, items centered, gap --space-target-gap, padding
 * --space-3 (block) and --space-page-margin (inline). Banners on the bar: padding
 * 0 --space-page-margin --space-3, gap --space-3. The bar's height is measured for scroll padding.
 */
export function TabletPage({
  leading,
  heading,
  headingId,
  headingRef,
  headingFocusable,
  clock,
  headerItems,
  banners,
  children,
}: TabletPageProps) {
  const top = useRef<HTMLDivElement>(null);
  useStickyOffsets({ top });
  return (
    <div className="flex min-h-full flex-col bg-bg-page">
      <div
        ref={top}
        className="sticky top-0 z-banner border-b-base border-border-subtle bg-surface"
        data-part="sticky-top"
      >
        <header
          className="flex flex-wrap items-center gap-target-gap px-page-margin py-3"
          data-part="tablet-header"
        >
          {leading ? <div data-part="header-leading">{leading}</div> : null}
          <h1
            id={headingId}
            ref={headingRef}
            tabIndex={headingFocusable ? -1 : undefined}
            className={`text-heading font-bold text-text ${headingFocusable ? 'focus-ring-programmatic' : ''}`}
          >
            {heading}
          </h1>
          {clock}
          <span className="flex-1" aria-hidden="true" data-part="header-spacer" />
          {headerItems ? (
            <div className="flex flex-wrap items-center gap-target-gap" data-part="header-items">
              {headerItems}
            </div>
          ) : null}
        </header>
        {banners ? (
          <div className="flex flex-col gap-3 px-page-margin pb-3" data-part="page-banners">
            {banners}
          </div>
        ) : null}
      </div>
      <main className="flex flex-1 flex-col gap-6 p-page-margin">{children}</main>
    </div>
  );
}

/**
 * The tablet clock (always visible on T1): --type-title-size, semibold, tabular figures. One
 * time unit that never wraps (patterns.md §1 "Times"). Plain text, not a live region. Pass it
 * as `TabletPage`'s `clock`.
 */
export function Clock({ time }: { time: string }) {
  return (
    <p className="text-title font-semibold text-text font-numeric" data-part="clock">
      <TimeText>{time}</TimeText>
    </p>
  );
}
