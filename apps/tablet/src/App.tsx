/**
 * Counter tablet app (order-ahead-tablet): T0 start screen, then the order list (T1) and its
 * screens T2, T4, T5 with the dialogs T3 and T6, connected to the order server.
 * Flow: docs/ux/order-ahead-tablet/flow.md (rev 2026-12-05c). Designs:
 * docs/ui/order-ahead-tablet/. Build notes: docs/build/order-ahead-tablet.md.
 */
import {
  DesignSystemProvider,
  StartScreen,
  useAnnounce,
  useFormat,
  useToast,
} from '@kirks/design-system';
import { tabletCopy, type CueStorage } from '@kirks/orders';
import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { APP_LOCALE, CURRENCY } from './app/format.ts';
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
import { CAFE_TIME_ZONE, stableClientId, SYNC_URL } from './config.ts';
import { DevPanel } from './dev/DevPanel.tsx';
import { BrowserScreenControl, type ScreenControl } from './device/screen.ts';
import { WebAudioSoundPlayer, type SoundPlayer } from './device/sound.ts';
import { FinishedTodayScreen } from './screens/FinishedToday.tsx';
import { MenuScreen } from './screens/MenuScreen.tsx';
import { OrderDetailScreen } from './screens/OrderDetail.tsx';
import { OrderListScreen } from './screens/OrderList.tsx';
import type { WebSocketLike } from './sync/connection.ts';

export interface AppProps {
  /** Test seams; the browser defaults are used when absent. */
  syncUrl?: string;
  clientId?: string;
  timeZone?: string;
  locale?: string;
  hour12?: boolean;
  createSocket?: (url: string) => WebSocketLike;
  cueStorage?: CueStorage;
  sound?: SoundPlayer;
  screen?: ScreenControl;
  requestTimeoutMs?: number;
  /** Receives the services once created (tests). */
  onServices?: (services: Services) => void;
}

export function App(props: AppProps) {
  const timeZone = props.timeZone ?? CAFE_TIME_ZONE;
  return (
    <DesignSystemProvider
      timeZone={timeZone}
      toastPlacement="end"
      locale={props.locale ?? APP_LOCALE}
      currency={CURRENCY}
      {...(props.hour12 === undefined ? {} : { hour12: props.hour12 })}
    >
      <BrowserRouter>
        <TabletRoot {...props} timeZone={timeZone} />
      </BrowserRouter>
    </DesignSystemProvider>
  );
}

function TabletRoot(props: AppProps & { timeZone: string }) {
  const location = useLocation();
  const [services] = useState(() => {
    const storage = typeof localStorage === 'undefined' ? undefined : localStorage;
    const deps: ServiceDeps = {
      syncUrl: props.syncUrl ?? SYNC_URL,
      clientId: props.clientId ?? stableClientId(storage),
      timeZone: props.timeZone,
      cueStorage: props.cueStorage ?? browserCueStorage(),
      sound: props.sound ?? new WebAudioSoundPlayer(),
      screen: props.screen ?? new BrowserScreenControl(),
      devMode: new URLSearchParams(location.search).has('dev'),
      ...(props.createSocket ? { createSocket: props.createSocket } : {}),
      ...(props.requestTimeoutMs ? { requestTimeoutMs: props.requestTimeoutMs } : {}),
    };
    return createServices(deps);
  });
  const [started, setStarted] = useState(false);
  const [laterExpanded, setLaterExpanded] = useState(false);
  const announce = useAnnounce();
  const format = useFormat();
  const toast = useToast();
  useEffect(() => {
    services.setBridge({ announce, formatTime: format.time, toast: toast.show });
  }, [services, announce, format, toast]);

  useEffect(() => {
    props.onServices?.(services);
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
        {services.devMode ? <DevPanel /> : null}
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
