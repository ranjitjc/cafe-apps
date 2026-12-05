/**
 * Start screen (patterns.md §17; tablet T0): centred like the empty state, <h1>, one line of
 * body text and one primary button, which has focus. Nothing else is interactive.
 */
import { tabletCopy } from '@kirks/orders';
import { useEffect, useRef } from 'react';
import { Button } from '../components/Button.tsx';

export function StartScreen({ onStart }: { onStart: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    button.current?.focus();
  }, []);
  return (
    <main className="mx-auto flex min-h-full max-w-layout-content-max-width flex-col items-center gap-4 px-page-margin pt-7 text-center">
      <h1 className="text-heading font-bold text-text">{tabletCopy['start.heading']}</h1>
      <p className="text-body text-text">{tabletCopy['start.body']}</p>
      <Button ref={button} variant="primary" fullWidth onClick={onStart}>
        {tabletCopy['start.button']}
      </Button>
    </main>
  );
}
