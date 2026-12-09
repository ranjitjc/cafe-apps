/**
 * Counter tablet app (order-ahead-tablet): T0 start screen (T0-1: one "Show orders" button), then the order list (T1) and its
 * screens T2, T4, T5 with the dialogs T3 and T6, connected to the order server.
 * Flow: docs/ux/order-ahead-tablet/flow.md (rev 2026-12-07e). Designs:
 * docs/ui/order-ahead-tablet/. Build notes: docs/build/order-ahead-tablet.md.
 *
 * Formats are the shared defaults: `en-US`, 12-hour times, US dollars (contract revision 5).
 * The cafe's time zone comes from the server's snapshot (`TabletState.timeZone`).
 */
import { DesignSystemProvider, StartScreen, useAnnounce, useToast } from '@kirks/design-system';
import { tabletCopy, type CueStorage } from '@kirks/orders';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { paths } from './app/navigation.ts';
import {
  browserCueStorage,
  createServices,
  ServicesProvider,
  usePageTitle,
  type ServiceDeps,
  type Services,
} from './app/services.ts';
import { SessionContext } from './app/session.ts';
import { stableClientId, SYNC_URL } from './config.ts';
import { DevPanelGate } from './dev/DevPanel.tsx';
import { BrowserScreenControl, type ScreenControl } from './device/screen.ts';
import { WebAudioSoundPlayer, type SoundPlayer } from './device/sound.ts';
import { FinishedTodayScreen } from './screens/FinishedToday.tsx';
import { MenuScreen } from './screens/MenuScreen.tsx';
import { OrderDetailScreen } from './screens/OrderDetail.tsx';
import { OrderListScreen } from './screens/OrderList.tsx';
import { cafeTimeZone, type WebSocketLike } from './sync/connection.ts';

export interface AppProps {
  /** Test seams; the browser defaults are used when absent. */
  syncUrl?: string;
  clientId?: string;
  createSocket?: (url: string) => WebSocketLike;
  cueStorage?: CueStorage;
  sound?: SoundPlayer;
  screen?: ScreenControl;
  requestTimeoutMs?: number;
  /** Receives the services once created (tests). */
  onServices?: (services: Services) => void;
}

export function App(props: AppProps) {
  const [services] = useState(() => {
    const storage = typeof localStorage === 'undefined' ? undefined : localStorage;
    const deps: ServiceDeps = {
      syncUrl: props.syncUrl ?? SYNC_URL,
      clientId: props.clientId ?? stableClientId(storage),
      cueStorage: props.cueStorage ?? browserCueStorage(),
      sound: props.sound ?? new WebAudioSoundPlayer(),
      screen: props.screen ?? new BrowserScreenControl(),
      devMode:
        typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('dev'),
      ...(props.createSocket ? { createSocket: props.createSocket } : {}),
      ...(props.requestTimeoutMs ? { requestTimeoutMs: props.requestTimeoutMs } : {}),
    };
    return createServices(deps);
  });
  // The snapshot's time zone (the shared default until the first snapshot arrives).
  const timeZone = useSyncExternalStore(services.conn.subscribe, () =>
    cafeTimeZone(services.conn.getState()),
  );
  return (
    <DesignSystemProvider timeZone={timeZone} toastPlacement="end">
      <BrowserRouter>
        <TabletRoot services={services} onServices={props.onServices} />
      </BrowserRouter>
    </DesignSystemProvider>
  );
}

function TabletRoot({
  services,
  onServices,
}: {
  services: Services;
  onServices: AppProps['onServices'];
}) {
  const [started, setStarted] = useState(false);
  const [laterExpanded, setLaterExpanded] = useState(false);
  const announce = useAnnounce();
  const toast = useToast();
  useEffect(() => {
    services.setBridge({ announce, toast: toast.show });
  }, [services, announce, toast]);

  useEffect(() => {
    onServices?.(services);
    const online = () => services.conn.retryNow();
    window.addEventListener('online', online);
    return () => {
      window.removeEventListener('online', online);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [services]);
  useEffect(
    () => () => {
      services.conn.stop();
      services.alerts.dispose();
      services.focus.dispose();
    },
    [services],
  );

  return (
    <ServicesProvider value={services}>
      <SessionContext.Provider value={{ laterExpanded, setLaterExpanded }}>
        {started ? (
          <AppRoutes />
        ) : (
          <Start
            onStart={() => {
              // The T0 tap is the user gesture: unlock audio, go full screen, keep awake.
              services.sound.unlock();
              services.screen.enter();
              services.conn.start();
              setStarted(true);
            }}
          />
        )}
        <DevPanelGate />
      </SessionContext.Provider>
    </ServicesProvider>
  );
}

function Start({ onStart }: { onStart: () => void }) {
  usePageTitle(tabletCopy['title.orders']);
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <StartScreen
      onStart={() => {
        onStart();
        // T0 always leads to the order list (tablet flow §2.2 entry 1).
        if (location.pathname !== paths.orders)
          navigate({ pathname: paths.orders, search: location.search }, { replace: true });
      }}
    />
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path={paths.orders} element={<OrderListScreen />} />
      <Route path="/orders/:orderId" element={<OrderDetailScreen />} />
      <Route path={paths.finished} element={<FinishedTodayScreen />} />
      <Route path={paths.menu} element={<MenuScreen />} />
      <Route path="*" element={<Navigate to={{ pathname: paths.orders }} replace />} />
    </Routes>
  );
}
