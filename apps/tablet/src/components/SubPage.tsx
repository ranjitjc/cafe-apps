/**
 * Full-screen page for T2, T4 and T5 (patterns.md §1 "Tablet page": full screens with one
 * always-visible "Back to orders" or "Close"). The designs put that link first in the sticky
 * header, before the heading (docs/ui/order-ahead-tablet/finished-today.html, menu.html,
 * order-detail.html). The design system's `TabletPage` has no slot before its <h1>, so this
 * composes the same parts and classes with a leading slot (gap DS-1 in the build notes).
 * T2 passes no heading: its <h1> is the order card's own detail heading.
 */
import { useStickyOffsets } from '@kirks/design-system';
import { useRef, type ReactNode, type Ref } from 'react';

export interface SubPageProps {
  leading: ReactNode;
  heading?: string;
  headingRef?: Ref<HTMLHeadingElement>;
  banners?: ReactNode;
  children: ReactNode;
}

export function SubPage({ leading, heading, headingRef, banners, children }: SubPageProps) {
  const top = useRef<HTMLDivElement>(null);
  useStickyOffsets({ top });
  return (
    <div className="flex min-h-full flex-col bg-bg-page">
      <div ref={top} className="sticky top-0 z-banner bg-bg-page" data-part="sticky-top">
        <header className="flex flex-wrap items-center gap-target-gap px-page-margin pt-4">
          {leading}
          {heading ? (
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-heading font-bold text-text focus-ring-programmatic"
            >
              {heading}
            </h1>
          ) : null}
        </header>
        <div className="flex flex-col gap-2 px-page-margin pt-4 empty:hidden">{banners}</div>
      </div>
      <main className="flex flex-1 flex-col gap-6 p-page-margin">{children}</main>
    </div>
  );
}
