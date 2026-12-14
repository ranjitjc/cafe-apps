/**
 * Page titles (phone flow §5.5) and focus on screen change (§6 item 6), set in the same step.
 *
 *  - Every screen calls useScreen() with its `title.*` text (already filled). The document title
 *    becomes `title.format` "{screen title} · LEVEL Brew"; `app.title` alone is the fallback when
 *    the placeholder can't be filled yet (rule 6). Dialogs, banners, panels and states never call
 *    it, so they never change the title (rules 2, 3); P6 fills {n} once, silently (rule 4).
 *  - Focus moves on a screen change (not on the first page load, where focus starts at the top:
 *    PN landing, E1): to the target the screen chooses (a message, a row) or its <h1>.
 *  - A title change is never announced and never moves focus (rule 5).
 */
import { phoneCopy, phoneText } from '@levelbrew/orders';
import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate, type NavigateOptions } from 'react-router';

/** True once the customer has moved to another screen since the page loaded. */
const NavContext = createContext<boolean>(true);

/** Marks the first screen change after the page loaded (App wraps the routes in it). */
export function NavigationTracker({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [firstKey] = useState(location.key);
  const [navigated, setNavigated] = useState(false);
  // Adjusting state while rendering (React docs, "storing information from previous renders"):
  // the screens rendered for this location already see `true`.
  if (!navigated && location.key !== firstKey) setNavigated(true);
  return <NavContext.Provider value={navigated}>{children}</NavContext.Provider>;
}

export function documentTitle(screenTitle: string | null): string {
  if (!screenTitle) return phoneCopy['app.title'];
  return phoneText('title.format', {
    'screen title': screenTitle,
    'app title': phoneCopy['app.title'],
  });
}

export function useScreen({
  title,
  focus,
}: {
  /** The filled `title.*` text, or null while it can't be filled. */
  title: string | null;
  /** Where focus goes on arrival (defaults to nothing; screens pass their heading). */
  focus: () => HTMLElement | null | undefined;
}): void {
  const navigated = useContext(NavContext);
  const text = documentTitle(title);
  useLayoutEffect(() => {
    document.title = text;
  }, [text]);
  useLayoutEffect(() => {
    if (navigated) focus()?.focus();
    // Mount only: a screen change, not a state change (the first render's targets are refs).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** In-app link props for <a>-based components (ButtonLink, NavigationRow): href + SPA navigation. */
export function useLink() {
  const navigate = useNavigate();
  return (to: string, options?: NavigateOptions) => ({
    href: to,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      e.preventDefault();
      navigate(to, options);
    },
  });
}

/** Focus an element after React has drawn it (messages that receive focus). */
export function focusSoon(get: () => HTMLElement | null | undefined): void {
  requestAnimationFrame(() => get()?.focus());
}
