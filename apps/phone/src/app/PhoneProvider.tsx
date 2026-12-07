/**
 * App-wide state for the phone: the sync client, the checkout and order-session controllers,
 * this phone's saved data, and the app-level announcements (connection and ordering banners,
 * phone flow §5.4.2). Screens read everything through the hooks below.
 */
import { useAnnounce, useFormat, useNow } from '@kirks/design-system';
import { businessDay, makeConfig, phoneText, zonedParts, type OrdersConfig } from '@kirks/orders';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router';
import { KEYS, subscribeKey } from '../lib/storage.ts';
import { createStore, useStore, type Store } from '../lib/store.ts';
import { closeOrderNotifications, ensurePushSubscription } from '../push/push.ts';
import {
  forgetOrders,
  pruneSavedOrders,
  readBasket,
  readNotificationChoice,
  readSavedOrders,
  savedOrdersFor,
  writeBasket,
  type BasketLine,
  type SavedOrder,
} from '../state/saved.ts';
import type { SyncClient, SyncState } from '../sync/SyncClient.ts';
import { CheckoutController } from './checkout.ts';
import type { Announcement } from './orderEffects.ts';
import { OrderSessions } from './orderSessions.ts';

/** One vibration for the in-page Ready alert (components.md §8; no token exists for its length). */
export const READY_VIBRATION_MS = 200;

export interface UiState {
  /** P0-3: shown only to customers who saw P0-2, until closed or they move to another screen. */
  resumedBanner: boolean;
  sawPaused: boolean;
}

interface PhoneContextValue {
  client: SyncClient;
  timeZone: string;
  dev: boolean;
  sessions: OrderSessions;
  checkout: CheckoutController;
  ui: Store<UiState>;
}

const PhoneContext = createContext<PhoneContextValue | null>(null);

export function usePhone(): PhoneContextValue {
  const ctx = useContext(PhoneContext);
  if (!ctx) throw new Error('usePhone needs <PhoneProvider>');
  return ctx;
}

export function useSyncState(): SyncState {
  const { client } = usePhone();
  return useSyncExternalStore(client.subscribe, client.getState, client.getState);
}

/** Server-adjusted now, re-rendering every `interval` ms (countdowns follow the server clock). */
export function useServerNow(interval = 1000): number {
  const { offsetMs } = useSyncState();
  return useNow(interval, offsetMs);
}

/** The cafe's business day on the server clock. */
export function useToday(): string {
  const { timeZone } = usePhone();
  const now = useServerNow(30_000);
  return businessDay(now, timeZone);
}

export function useSavedOrders(): SavedOrder[] {
  const day = useToday();
  const raw = useSyncExternalStore(
    (l) => subscribeKey(KEYS.orders, l),
    () => localStorage.getItem(KEYS.orders),
    () => null,
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => savedOrdersFor(day), [raw, day]);
}

export function useBasket(): [BasketLine[], (lines: BasketLine[]) => void] {
  const day = useToday();
  const raw = useSyncExternalStore(
    (l) => subscribeKey(KEYS.basket, l),
    () => localStorage.getItem(KEYS.basket),
    () => null,
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const lines = useMemo(() => readBasket(day), [raw, day]);
  const set = useCallback((next: BasketLine[]) => writeBasket(day, next), [day]);
  return [lines, set];
}

/** Ordering rules with the cafe's hours as the server reports them (for pickup slots, OQ 9). */
export function useOrdersConfig(): OrdersConfig {
  const { timeZone } = usePhone();
  const { ordering } = useSyncState();
  return useMemo(() => {
    const hhmm = (iso: string) => {
      const p = zonedParts(Date.parse(iso), timeZone);
      return `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
    };
    return makeConfig({
      timeZone,
      ...(ordering
        ? { openingHours: { open: hhmm(ordering.opensAt), close: hhmm(ordering.closesAt) } }
        : {}),
    });
  }, [timeZone, ordering]);
}

export function useUi(): [UiState, Store<UiState>] {
  const { ui } = usePhone();
  return [useStore(ui), ui];
}

const PRE_ORDER = /^\/(basket|pickup|pay|item\/[^/]+|basket\/[^/]+\/edit)?$/;
export const isPreOrderPath = (path: string): boolean => PRE_ORDER.test(path);

/** Holds the latest callbacks so long-lived controllers never call stale ones. */
class LiveDeps {
  readonly path: { current: string };
  readonly deps: {
    current: {
      announceRaw: ReturnType<typeof useAnnounce>;
      format: ReturnType<typeof useFormat>;
      navigate: ReturnType<typeof useNavigate>;
    };
  };
  constructor(
    path: string,
    announceRaw: ReturnType<typeof useAnnounce>,
    format: ReturnType<typeof useFormat>,
    navigate: ReturnType<typeof useNavigate>,
  ) {
    this.path = { current: path };
    this.deps = { current: { announceRaw, format, navigate } };
  }
  update(
    path: string,
    announceRaw: ReturnType<typeof useAnnounce>,
    format: ReturnType<typeof useFormat>,
    navigate: ReturnType<typeof useNavigate>,
  ) {
    this.path.current = path;
    this.deps.current = { announceRaw, format, navigate };
  }
}

export interface PhoneProviderProps {
  client: SyncClient;
  timeZone: string;
  dev?: boolean;
  children: ReactNode;
}

export function PhoneProvider({ client, timeZone, dev = false, children }: PhoneProviderProps) {
  const announceRaw = useAnnounce();
  const format = useFormat();
  const navigate = useNavigate();
  const location = useLocation();
  // Latest router and design-system callbacks for the controllers (plain holder, read lazily).
  const [live] = useState(() => new LiveDeps(location.pathname, announceRaw, format, navigate));
  useLayoutEffect(() => {
    live.update(location.pathname, announceRaw, format, navigate);
  });
  const path = live.path;
  const deps = live.deps;

  const [value] = useState<PhoneContextValue>(() => {
    const announce = (a: Announcement) => deps.current.announceRaw(a.text, a.priority);
    const sessions = new OrderSessions({
      client,
      announce,
      formatters: () => ({
        time: (iso) => deps.current.format.time(iso),
        money: (p) => deps.current.format.money(p),
      }),
      vibrate: () => {
        try {
          navigator.vibrate?.(READY_VIBRATION_MS);
        } catch {
          // not supported
        }
      },
    });
    const checkout = new CheckoutController({
      client,
      timeZone,
      announce,
      navigate: (to, state) => deps.current.navigate(to, { state }),
      path: () => path.current,
    });
    return {
      client,
      timeZone,
      dev,
      sessions,
      checkout,
      ui: createStore<UiState>({ resumedBanner: false, sawPaused: false }),
    };
  });

  // Start the connection once; E2 lands on Checking payment from any pre-order route.
  useEffect(() => {
    client.start();
    if (value.checkout.hasPending() && isPreOrderPath(path.current) && path.current !== '/pay')
      deps.current.navigate('/pay', { replace: true });
    value.checkout.resume();
    const onVisible = () => {
      if (document.visibilityState === 'visible') client.retryNow();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [client, value, deps, path]);

  useEffect(() => {
    const offSessions = value.sessions.attach();
    const offCheckout = value.checkout.attach();
    return () => {
      offSessions();
      offCheckout();
    };
  }, [value]);

  // App-level announcements: connection (P0-4 to P0-6, P6-N1 to N3) and ordering (P0-1 to P0-3).
  useEffect(() => {
    let episode = { offline: false, reconnecting: false, unreachable: false };
    return client.onEvent((e) => {
      const say = (text: string) => deps.current.announceRaw(text, 'polite');
      const fmt = deps.current.format;
      if (e.type === 'status') {
        if (e.to === 'online') {
          if (e.from !== 'connecting') say(phoneText('a11y.back_online'));
          episode = { offline: false, reconnecting: false, unreachable: false };
        } else if (e.to === 'offline' && !episode.offline && e.from !== 'connecting') {
          episode.offline = true;
          const last = client.getState().lastUpdated;
          say(phoneText('conn.offline', { time: fmt.time(last ?? client.now()) }));
        } else if (e.to === 'reconnecting' && !episode.reconnecting) {
          episode.reconnecting = true;
          say(phoneText('conn.reconnecting'));
        } else if (e.to === 'unreachable' && !episode.unreachable) {
          episode.unreachable = true;
          say(phoneText('conn.server_unreachable'));
        }
      }
      if (e.type === 'ordering_updated' && e.before && isPreOrderPath(path.current)) {
        const { before, ordering } = e;
        if (before.open && !ordering.open)
          say(phoneText('ordering.closed', { time: fmt.time(ordering.opensAt) }));
        else if (!before.paused && ordering.paused && ordering.open)
          say(phoneText('ordering.paused'));
        else if (before.paused && !ordering.paused && value.ui.get().sawPaused) {
          value.ui.set((u) => ({ ...u, resumedBanner: true, sawPaused: false }));
          say(phoneText('ordering.resumed'));
        }
      }
      if (e.type === 'snapshot') {
        const day = businessDay(client.now(), timeZone);
        pruneSavedOrders(day);
        // P7-7: an order this phone sent but the server doesn't know any more is quietly removed.
        const gone = client.getState().helloAccessIds.filter((id) => !e.after[id]);
        forgetOrders(gone);
        // Push subscriptions are stored per order: renew them on every connect (C7).
        if (readNotificationChoice() === 'on')
          void ensurePushSubscription(client, client.getState().pushPublicKey, readSavedOrders());
      }
    });
  }, [client, timeZone, value, deps, path]);

  // Leaving the order pages clears their outcome messages; any screen change clears P0-3.
  const lastPath = useRef(location.pathname);
  useEffect(() => {
    const was = lastPath.current;
    lastPath.current = location.pathname;
    if (was === location.pathname) return;
    if (!location.pathname.startsWith('/order/')) value.sessions.leaveOrderPages();
    value.ui.set((u) => (u.resumedBanner ? { ...u, resumedBanner: false } : u));
  }, [location.pathname, value]);

  // PN-8: an order page that becomes visible closes that order's notification.
  useEffect(() => {
    const m = /^\/order\/([^/]+)$/.exec(location.pathname);
    if (!m) return;
    const orderId = decodeURIComponent(m[1]!);
    void closeOrderNotifications(orderId);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void closeOrderNotifications(orderId);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [location.pathname]);

  return <PhoneContext.Provider value={value}>{children}</PhoneContext.Provider>;
}
