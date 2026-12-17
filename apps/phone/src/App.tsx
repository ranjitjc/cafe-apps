/**
 * LEVEL Brew customer phone app (order ahead): routes for P1 to P7, the design-system provider
 * (assertive live region on the phone), the sync client and the app-wide controllers.
 *
 * Routes (the order page path is also the push tap target, phone flow §4.15):
 *   /                                    P1 Menu (+ P7 Your orders, P0 banners)
 *   /item/:menuItemId                    P2 add
 *   /basket                              P3
 *   /basket/:lineId/edit                 P2 edit
 *   /pickup                              P4
 *   /pay                                 P5 (incl. Checking payment on reopen, E2)
 *   /order/:orderId                      P6 (+ P6-C)
 *   /order/:orderId/swap/:itemId         P6-S
 *   /order/:orderId/swap/:itemId/:menuItemId   P2 swap mode
 */
import { DesignSystemProvider } from '@levelbrew/design-system';
import { useState, useSyncExternalStore } from 'react';
import { BrowserRouter, MemoryRouter, Navigate, Route, Routes } from 'react-router';
import { PhoneProvider } from './app/PhoneProvider.tsx';
import { loadConfig, type PhoneConfig } from './config.ts';
import { clientId } from './lib/storage.ts';
import { readSavedOrders } from './state/saved.ts';
import { SyncClient } from './sync/SyncClient.ts';
import { BasketScreen } from './screens/BasketScreen.tsx';
import { DevPanelGate } from './screens/DevPanel.tsx';
import { ItemScreen } from './screens/ItemScreen.tsx';
import { MenuScreen } from './screens/MenuScreen.tsx';
import { OrderScreen } from './screens/OrderScreen.tsx';
import { PayScreen } from './screens/PayScreen.tsx';
import { PickupScreen } from './screens/PickupScreen.tsx';
import { SwapPickerScreen } from './screens/SwapPickerScreen.tsx';
import { routerBasename } from './app/basePath.ts';
import { NavigationTracker } from './ui/screen.tsx';

export function createClient(config: Pick<PhoneConfig, 'syncUrl' | 'timeZone'>): SyncClient {
  const client: SyncClient = new SyncClient({
    url: config.syncUrl,
    clientId: clientId(),
    // Every saved access (today's, plus any not pruned yet): the server returns the orders it
    // knows and the screens show only today's (F42), so a moved dev clock can't hide them.
    getAccesses: () =>
      readSavedOrders()
        .slice(-50)
        .map((o) => ({ orderId: o.orderId, token: o.token })),
  });
  return client;
}

export function PhoneRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MenuScreen />} />
      <Route path="/item/:menuItemId" element={<ItemScreen key="add" mode="add" />} />
      <Route path="/basket" element={<BasketScreen />} />
      <Route path="/basket/:lineId/edit" element={<ItemScreen key="edit" mode="edit" />} />
      <Route path="/pickup" element={<PickupScreen />} />
      <Route path="/pay" element={<PayScreen />} />
      <Route path="/order/:orderId" element={<OrderScreen />} />
      <Route path="/order/:orderId/swap/:itemId" element={<SwapPickerScreen />} />
      <Route
        path="/order/:orderId/swap/:itemId/:menuItemId"
        element={<ItemScreen key="swap" mode="swap" />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export interface AppProps {
  /** Tests inject a client on a fake socket and a fixed config; the real app reads .env. */
  client?: SyncClient;
  config?: PhoneConfig;
  /** Tests: render with a MemoryRouter at this path. */
  initialPath?: string;
}

export function App({ client: injected, config: injectedConfig, initialPath }: AppProps) {
  const [config] = useState(() => injectedConfig ?? loadConfig());
  const [client] = useState(() => injected ?? createClient(config));
  // The cafe's time zone comes from the server's snapshot (build notes §9.3 step 3); the
  // CAFE_TIME_ZONE value is only the fallback until the first snapshot arrives.
  const snapshotZone = useSyncExternalStore(
    client.subscribe,
    () => client.getState().timeZone,
    () => null,
  );
  const timeZone = snapshotZone ?? config.timeZone;
  const app = (
    <NavigationTracker>
      <PhoneProvider client={client} timeZone={timeZone} dev={config.dev}>
        <PhoneRoutes />
        <DevPanelGate requested={config.dev} />
      </PhoneProvider>
    </NavigationTracker>
  );
  return (
    <DesignSystemProvider timeZone={timeZone} assertive>
      {initialPath !== undefined ? (
        <MemoryRouter initialEntries={[initialPath]}>{app}</MemoryRouter>
      ) : (
        <BrowserRouter basename={routerBasename(import.meta.env.BASE_URL)}>{app}</BrowserRouter>
      )}
    </DesignSystemProvider>
  );
}
