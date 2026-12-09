/**
 * Live region (components.md §12): visually hidden containers present from page load, one
 * polite per app and, on the phone, one assertive for UX's urgent list. Announce with
 * useAnnounce(); the same text twice is re-announced (cleared and set again). Messages that
 * arrive together are batched into one (tablet: several changes at once).
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

type Politeness = 'polite' | 'assertive';

interface LiveRegionContextValue {
  announce: (message: string, politeness?: Politeness) => void;
}

const LiveRegionContext = createContext<LiveRegionContextValue | null>(null);

const BATCH_MS = 150;

export function LiveRegionProvider({
  assertive = false,
  children,
}: {
  assertive?: boolean;
  children: ReactNode;
}) {
  const [polite, setPolite] = useState('');
  const [urgent, setUrgent] = useState('');
  const queue = useRef<{ polite: string[]; assertive: string[] }>({ polite: [], assertive: [] });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(() => {
    timer.current = null;
    const { polite: p, assertive: a } = queue.current;
    queue.current = { polite: [], assertive: [] };
    if (p.length) setPolite(p.join(' '));
    if (a.length) setUrgent(a.join(' '));
  }, []);

  const announce = useCallback(
    (message: string, politeness: Politeness = 'polite') => {
      const target = politeness === 'assertive' && assertive ? 'assertive' : 'polite';
      queue.current[target].push(message);
      // Clear first so the same text is announced again.
      if (target === 'polite') setPolite('');
      else setUrgent('');
      if (!timer.current) timer.current = setTimeout(flush, BATCH_MS);
    },
    [assertive, flush],
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  // The regions live in their own host under <body>, outside any dialog's inert background.
  const [host] = useState(() => {
    if (typeof document === 'undefined') return null;
    const el = document.createElement('div');
    el.setAttribute('data-ds-live', '');
    return el;
  });
  useEffect(() => {
    if (!host) return;
    document.body.appendChild(host);
    return () => host.remove();
  }, [host]);

  const value = useMemo(() => ({ announce }), [announce]);
  const regions = (
    <>
      <div className="sr-only" aria-live="polite" aria-atomic="true" data-testid="live-polite">
        {polite}
      </div>
      {assertive ? (
        <div
          className="sr-only"
          aria-live="assertive"
          aria-atomic="true"
          data-testid="live-assertive"
        >
          {urgent}
        </div>
      ) : null}
    </>
  );
  return (
    <LiveRegionContext.Provider value={value}>
      {children}
      {host ? createPortal(regions, host) : regions}
    </LiveRegionContext.Provider>
  );
}

/** Announce through the app's live region. Wording comes from the copy decks (strings module). */
export function useAnnounce(): (message: string, politeness?: Politeness) => void {
  const ctx = useContext(LiveRegionContext);
  if (!ctx) throw new Error('useAnnounce needs <DesignSystemProvider>');
  return ctx.announce;
}
