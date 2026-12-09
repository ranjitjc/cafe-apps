import { useEffect, useState } from 'react';
import { timing } from '../tokens/tokens.ts';

/**
 * True once `active` has stayed true for --loading-show-delay (patterns.md §4): loading
 * indicators and the grey "can't be used" look of other actions appear only after it.
 */
export function useLoadingDelay(
  active: boolean,
  delayMs: number = timing.loadingShowDelay,
): boolean {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!active) {
      setShown(false);
      return;
    }
    const id = setTimeout(() => setShown(true), delayMs);
    return () => clearTimeout(id);
  }, [active, delayMs]);
  return active && shown;
}
