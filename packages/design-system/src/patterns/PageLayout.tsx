/**
 * Page layouts (patterns.md §1).
 *  - Phone: app header, one ordering banner strip (sticky), one centred content column (max
 *    --layout-content-max-width), sections --space-6 apart, optional sticky bottom bar with the
 *    safe area. Sticky heights are measured at runtime for scroll padding (WCAG 2.4.11).
 *  - Tablet: sticky header (heading, clock, changes summary, links), banner strip, full-width
 *    board area with --space-page-margin margins.
 * One <h1> per screen; <header> and <main> landmarks.
 */
import { useRef, type ReactNode } from 'react';
import { useStickyOffsets } from '../hooks/useStickyOffsets.ts';

export interface PhonePageProps {
  /** App header content: usually the back action and/or the page heading. */
  header?: ReactNode;
  /** Page-level banners (one ordering banner at a time on the phone). Sticky. */
  banners?: ReactNode;
  /** Sticky bottom bar content (the screen's primary action or "Basket ({count})"). */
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
  /** The screen's <h1> text or element. */
  heading: ReactNode;
  /** Header items after the heading: clock, changes summary, "Finished today", "Menu" links. */
  headerItems?: ReactNode;
  /** Page-level banners (offline, sound off). Sticky with the header. */
  banners?: ReactNode;
  children: ReactNode;
}

export function TabletPage({ heading, headerItems, banners, children }: TabletPageProps) {
  const top = useRef<HTMLDivElement>(null);
  useStickyOffsets({ top });
  return (
    <div className="flex min-h-full flex-col bg-bg-page">
      <div ref={top} className="sticky top-0 z-banner bg-bg-page" data-part="sticky-top">
        <header className="flex flex-wrap items-center gap-target-gap px-page-margin pt-4">
          <h1 className="text-heading font-bold text-text">{heading}</h1>
          <div className="ms-auto flex flex-wrap items-center gap-target-gap">{headerItems}</div>
        </header>
        {banners ? <div className="flex flex-col gap-2 px-page-margin pt-4">{banners}</div> : null}
      </div>
      <main className="flex flex-1 flex-col gap-6 p-page-margin">{children}</main>
    </div>
  );
}

/** The tablet clock (always visible on T1): --type-title-size, tabular figures. */
export function Clock({ time }: { time: string }) {
  return (
    <span className="text-title font-semibold text-text font-numeric" data-part="clock">
      {time}
    </span>
  );
}
