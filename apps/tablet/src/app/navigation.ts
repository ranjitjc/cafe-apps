/**
 * Routes and in-app links. `?dev` is kept on every link so the dev panel stays for the session.
 * T0 is not a route: it shows on every app start or reload (tablet flow §2.2 entry 1).
 */
import type { MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';

export const paths = {
  orders: '/',
  order: (id: string) => `/orders/${encodeURIComponent(id)}`,
  finished: '/finished',
  menu: '/menu',
};

/** Where focus should go when a screen opens (screen focus handling, copy deck §4.5.3). */
export interface NavState {
  /** Returning to T1 from this order's T2: focus its card's open link. */
  fromOrder?: string;
}

export function useGo() {
  const navigate = useNavigate();
  const location = useLocation();
  return (path: string, state?: NavState) =>
    navigate({ pathname: path, search: location.search }, state ? { state } : undefined);
}

/** href + onClick for an <a> that navigates inside the app without a reload. */
export function useLinkProps() {
  const go = useGo();
  const location = useLocation();
  return (path: string, state?: NavState, before?: () => void) => ({
    href: `${path}${location.search}`,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      before?.();
      go(path, state);
    },
  });
}
