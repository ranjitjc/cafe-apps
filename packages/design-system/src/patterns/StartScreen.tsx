/**
 * Start screen (patterns.md §17, 0.3.2; tablet T0): contents like the empty state, an <h1>, one
 * line of body text and one primary button, which has focus. Nothing else is interactive.
 * Layout as the approved T0 preview (docs/ui/order-ahead-tablet/preview.css `.app-main.start`,
 * `.cols--start`): the tablet's 12-column grid (--layout-tablet-columns, --layout-grid-gap
 * between columns, --space-page-margin outside), the block in columns 5 to 8, centered vertically
 * in the full-height page. Not --layout-content-max-width (phone only).
 */
import { tabletCopy } from '@levelbrew/orders';
import { useEffect, useRef } from 'react';
import { Button } from '../components/Button.tsx';

export function StartScreen({ onStart }: { onStart: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    button.current?.focus();
  }, []);
  return (
    <main className="grid min-h-viewport content-center px-page-margin pt-5 pb-6">
      <div
        data-part="start-grid"
        className="grid grid-cols-layout-tablet-columns gap-x-layout-grid-gap"
      >
        <div
          data-part="start-block"
          className="col-span-4 col-start-5 grid justify-items-center gap-2 text-center"
        >
          <h1 className="text-heading font-bold text-text">{tabletCopy['start.heading']}</h1>
          <p className="text-body text-text">{tabletCopy['start.body']}</p>
          <p className="mt-4 w-full">
            <Button ref={button} variant="primary" fullWidth onClick={onStart}>
              {tabletCopy['start.button']}
            </Button>
          </p>
        </div>
      </div>
    </main>
  );
}
