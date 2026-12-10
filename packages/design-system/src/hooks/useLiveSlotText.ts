import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

/**
 * The text a fixed live slot (a `role="alert"` or `role="status"` element that is already in the
 * page, empty) should hold. components.md §2 "Message and double reading" and "Same text twice"
 * (0.7.0): the text is set **after** the slot exists, and a result with the same words as the one
 * showing is announced again by clearing the slot and setting the text in the next frame. Pass a
 * new `key` for each result so a repeat of the same text counts as a new one.
 *
 * `onShown` runs once the text is in the slot (for example, to move focus to the field after the
 * message is set, patterns.md §20 rule 6).
 */
export function useLiveSlotText(
  text: string | null,
  key: number | string = 0,
  onShown?: () => void,
): string | null {
  const [shown, setShown] = useState<string | null>(null);
  const callback = useRef(onShown);
  callback.current = onShown;
  useEffect(() => {
    // The empty slot must reach the page before the text is set again. Without `flushSync` React
    // can still be holding the clear when the frame callback runs, merges the two updates and sees
    // no change (the same words twice then write nothing and are not announced again).
    flushSync(() => setShown(null));
    if (text === null) return;
    const id = requestAnimationFrame(() => setShown(text));
    return () => cancelAnimationFrame(id);
  }, [text, key]);
  useEffect(() => {
    if (shown !== null) callback.current?.();
  }, [shown]);
  return shown;
}
