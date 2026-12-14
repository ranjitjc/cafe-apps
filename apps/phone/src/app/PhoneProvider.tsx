/**
 * App-wide state for the phone: the sync client, the checkout and order-session controllers,
 * this phone's saved data, and the app-level announcements (connection and ordering banners,
 * phone flow §5.4.2). Screens read everything through the hooks below.
 */
import { useAnnounce, useFormat, useNow } from '@levelbrew/design-system';
import {
  announcementDelivery,
  businessDay,
  makeConfig,
  phoneText,
  zonedParts,
  type OrdersConfig,
} from '@levelbrew/orders';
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

/**
 * Saved orders for the cafe's day. Before the first snapshot the cafe's day is not known (the
 * phone's own clock may be a day off), so with `keepBeforeSnapshot` every saved order is kept and
 * "not found" is never concluded from a day comparison (phone flow P6-0b, contract §5.5).
 */
export function useSavedOrders({ keepBeforeSnapshot = false } = {}): SavedOrder[] {
  const day = useToday();
  const { loaded } = useSyncState();
  const keepAll = keepBeforeSnapshot && !loaded;
  const raw = useSyncExternalStore(
    (l) => subscribeKey(KEYS.orders, l),
    () => localStorage.getItem(KEYS.orders),
    () => null,
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => (keepAll ? readSavedOrders() : savedOrdersFor(day)), [raw, day, keepAll]);
}

/**
 * The saved cart. Before the first snapshot the cafe's day is not known (the phone's own clock may
 * be a day off), so the saved lines are kept whatever day they carry; the day comparison starts
 * once the server's clock is known (flow F7: the cart stays; "no screen says something untrue").
 */
export function useBasket(): [BasketLine[], (lines: BasketLine[]) => void] {
  const day = useToday();
  const { loaded } = useSyncState();
  const raw = useSyncExternalStore(
    (l) => subscribeKey(KEYS.basket, l),
    () => localStorage.getItem(KEYS.basket),
    () => null,
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const lines = useMemo(() => readBasket(loaded ? day : null), [raw, day, loaded]);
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
  /** The cafe's time zone (the snapshot's, else CAFE_TIME_ZONE), read lazily by controllers. */
  readonly zone: { current: string };
  readonly deps: {
    current: {
      announceRaw: ReturnType<typeof useAnnounce>;
      format: ReturnType<typeof useFormat>;
      navigate: ReturnType<typeof useNavigate>;
    };
  };
  constructor(
    path: string,
    zone: string,
    announceRaw: ReturnType<typeof useAnnounce>,
    format: ReturnType<typeof useFormat>,
    navigate: ReturnType<typeof useNavigate>,
  ) {
    this.path = { current: path };
    this.zone = { current: zone };
    this.deps = { current: { announceRaw, format, navigate } };
  }
  update(
    path: string,
    zone: string,
    announceRaw: ReturnType<typeof useAnnounce>,
    format: ReturnType<typeof useFormat>,
    navigate: ReturnType<typeof useNavigate>,
  ) {
    this.path.current = path;
    this.zone.current = zone;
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
  // The cafe's time zone can arrive with the first snapshot: controllers read the latest.
  const [live] = useState(
    () => new LiveDeps(location.pathname, timeZone, announceRaw, format, navigate),
  );
  useLayoutEffect(() => {
    live.update(location.pathname, timeZone, announceRaw, format, navigate);
  });
  const path = live.path;
  const deps = live.deps;
  const zone = live.zone;

  const [base] = useState<Omit<PhoneContextValue, 'timeZone'>>(() => {
    // §5.4 rule 3 / DS §12: a key read by focus never reaches either live region.
    const announce = (a: Announcement) => {
      if (announcementDelivery(a.key) === 'focus') {
        console.error('[phone] a focused message was sent to a live region', a.key);
        return;
      }
      deps.current.announceRaw(a.text, a.priority);
    };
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
      timeZone: () => zone.current,
      announce,
      navigate: (to, state) => deps.current.navigate(to, { state }),
      path: () => path.current,
    });
    return {
      client,
      dev,
      sessions,
      checkout,
      ui: createStore<UiState>({ resumedBanner: false, sawPaused: false }),
    };
  });
  const value = useMemo<PhoneContextValue>(() => ({ ...base, timeZone }), [base, timeZone]);

  // Start the connection once; E2 lands on Checking payment from any pre-order route.
  useEffect(() => {
    client.start();
    if (base.checkout.hasPending() && isPreOrderPath(path.current) && path.current !== '/pay')
      deps.current.navigate('/pay', { replace: true });
    base.checkout.resume();
    const onVisible = () => {
      if (document.visibilityState === 'visible') client.retryNow();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [client, base, deps, path]);

  useEffect(() => {
    const offSessions = base.sessions.attach();
    const offCheckout = base.checkout.attach();
    return () => {
      offSessions();
      offCheckout();
    };
  }, [base]);

  // App-level announcements (DS components.md §9 and §12). The connection banners (P0-4 to P0-6,
  // P6-N1, P6-N2, P6-S5, P2-11, P6-C7) and the ordering banners (P0-1 to P0-3) are role="status"
  // banners that announce themselves (polite), so their words are never also sent to the live
  // region. Only "Back online." (P0, P6-N3), which has no banner, goes to the polite region.
  useEffect(() => {
    return client.onEvent((e) => {
      const say = (text: string) => deps.current.announceRaw(text, 'polite');
      if (e.type === 'status' && e.to === 'online' && e.from !== 'connecting')
        say(phoneText('a11y.back_online'));
      if (e.type === 'ordering_updated' && e.before && isPreOrderPath(path.current)) {
        const { before, ordering } = e;
        // P0-3 shows only to customers who saw P0-2 (until closed or they move on).
        if (before.paused && !ordering.paused && base.ui.get().sawPaused)
          base.ui.set((u) => ({ ...u, resumedBanner: true, sawPaused: false }));
      }
      if (e.type === 'snapshot') {
        const day = businessDay(client.now(), client.getState().timeZone ?? zone.current);
        pruneSavedOrders(day);
        // P7-7: an order this phone sent but the server doesn't know any more is quietly removed.
        const gone = client.getState().helloAccessIds.filter((id) => !e.after[id]);
        forgetOrders(gone);
        // Push subscriptions are stored per order: renew them on every connect (C7).
        if (readNotificationChoice() === 'on')
          void ensurePushSubscription(client, client.getState().pushPublicKey, readSavedOrders());
      }
    });
  }, [client, base, deps, path, zone]);

  // Leaving the order pages clears their outcome messages; any screen change clears P0-3.
  const lastPath = useRef(location.pathname);
  useEffect(() => {
    const was = lastPath.current;
    lastPath.current = location.pathname;
    if (was === location.pathname) return;
    if (!location.pathname.startsWith('/order/')) base.sessions.leaveOrderPages();
    base.ui.set((u) => (u.resumedBanner ? { ...u, resumedBanner: false } : u));
  }, [location.pathname, base]);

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
