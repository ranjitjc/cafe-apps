/**
 * Counter tablet app (order-ahead-tablet): T0 start screen (T0-1: one "Show orders" button), then the order list (T1) and its
 * screens T2, T4, T5 with the dialogs T3 and T6, connected to the order server.
 * Flow: docs/ux/order-ahead-tablet/flow.md (rev 2026-12-07e). Designs:
 * docs/ui/order-ahead-tablet/. Build notes: docs/build/order-ahead-tablet.md.
 *
 * Formats are the shared defaults: `en-US`, 12-hour times, US dollars (contract revision 5).
 * The cafe's time zone comes from the server's snapshot (`TabletState.timeZone`).
 */
import { DesignSystemProvider, StartScreen, useAnnounce, useToast } from '@levelbrew/design-system';
import { tabletCopy, type CueStorage } from '@levelbrew/orders';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { routerBasename } from './app/basePath.ts';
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
import type { PasscodeApi } from './passcode/api.ts';
import type { TokenStore } from './passcode/tokens.ts';
import { DevPanelGate } from './dev/DevPanel.tsx';
import { BrowserScreenControl, type ScreenControl } from './device/screen.ts';
import { WebAudioSoundPlayer, type SoundPlayer } from './device/sound.ts';
import { FinishedTodayScreen } from './screens/FinishedToday.tsx';
import { MenuScreen } from './screens/MenuScreen.tsx';
import { OrderDetailScreen } from './screens/OrderDetail.tsx';
import { OrderListScreen } from './screens/OrderList.tsx';
import { PasscodeChecking, PasscodeScreen } from './screens/PasscodeScreen.tsx';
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
  /** Where the device token is kept (localStorage by default); tests pass a memory store. */
  tokens?: TokenStore;
  /** Asking the server about the passcode (a short-lived socket by default). */
  passcodeApi?: PasscodeApi;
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
      ...(props.tokens ? { tokens: props.tokens } : {}),
      ...(props.passcodeApi ? { passcodeApi: props.passcodeApi } : {}),
    };
    return createServices(deps);
  });
  // The snapshot's time zone (the shared default until the first snapshot arrives).
  const timeZone = useSyncExternalStore(services.conn.subscribe, () =>
    cafeTimeZone(services.conn.getState()),
  );
  return (
    <DesignSystemProvider timeZone={timeZone} toastPlacement="end">
      <BrowserRouter basename={routerBasename(import.meta.env.BASE_URL)}>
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
  const navigate = useNavigate();
  const { signedOut } = useSyncExternalStore(services.conn.subscribe, services.conn.getState);
  const passcode = useSyncExternalStore(services.passcode.subscribe, services.passcode.getState);
  useEffect(() => {
    services.setBridge({
      announce,
      toast: toast.show,
      // A correct passcode: the connection has started; T1 loads (T0-15). Signing in again from
      // another screen's sign-out also lands on T1.
      started: () => {
        setStarted(true);
        navigate({ pathname: paths.orders, search: window.location.search }, { replace: true });
      },
    });
  }, [services, announce, toast, navigate]);

  useEffect(() => {
    onServices?.(services);
    const online = () => {
      services.conn.retryNow();
      services.passcode.retryNow();
    };
    window.addEventListener('online', online);
    services.focus.attach(); // again after StrictMode's cleanup
    // No stored token: ask the server whether a passcode is needed (T0-2).
    services.passcode.begin();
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
      services.passcode.dispose();
    },
    [services],
  );
  // Signed out: everything the barista was looking at goes (passcode.md 2.3 C.3): the screens and
  // their dialogs unmount below, and an open toast (an Undo-style confirmation) is dismissed.
  useEffect(() => {
    if (signedOut) toast.dismiss();
  }, [signedOut, toast]);

  // The passcode step shows while signed out, even in the render before the effect above runs.
  const showOrders = started && !signedOut;

  return (
    <ServicesProvider value={services}>
      <SessionContext.Provider value={{ laterExpanded, setLaterExpanded }}>
        {showOrders ? (
          <AppRoutes />
        ) : passcode.face === 'checking' || passcode.face === 'unreachable' ? (
          <PasscodeChecking />
        ) : passcode.face === 'step' ? (
          <PasscodeScreen />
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
