/**
 * The tablet's long-lived services (connection, alerts, actions, sound, screen) and the hooks
 * screens use to read them. Created once per app start; nothing here talks to the network until
 * the T0 tap calls `start()`.
 */
import { fill, formatTime, tabletCopy, webCueStorage, type CueStorage } from '@kirks/orders';
import { useNow } from '@kirks/design-system';
import { createContext, useContext, useLayoutEffect, useSyncExternalStore } from 'react';
import { ActionsController, type ActionsUi } from '../actions/actions.ts';
import { AlertsController } from '../alerts/alerts.ts';
import { BoardPositions, TouchHolds } from '../board/stable.ts';
import type { ScreenControl } from '../device/screen.ts';
import type { SoundPlayer } from '../device/sound.ts';
import { TabletConnection, type WebSocketLike } from '../sync/connection.ts';
import { FocusTracker } from './focus.ts';

export interface ServiceDeps {
  syncUrl: string;
  clientId: string;
  createSocket?: (url: string) => WebSocketLike;
  cueStorage: CueStorage;
  sound: SoundPlayer;
  screen: ScreenControl;
  /** Shown with ?dev in the URL (read once at start). */
  devMode: boolean;
  requestTimeoutMs?: number;
}

export interface Services {
  conn: TabletConnection;
  alerts: AlertsController;
  actions: ActionsController;
  holds: TouchHolds;
  /** Where focus is, by order (tablet flow §2.15 focus rules 1 to 5). */
  focus: FocusTracker;
  /** Each card's last group and place on T1 (focus rule 5, also after "Close" from T2). */
  positions: BoardPositions;
  sound: SoundPlayer;
  screen: ScreenControl;
  devMode: boolean;
  deps: ServiceDeps;
  /** Set by the React layer: live-region announce and toasts. */
  setBridge: (bridge: Bridge) => void;
}

interface Bridge {
  announce: (m: string) => void;
  toast: ActionsUi['toast'];
}

export function createServices(deps: ServiceDeps): Services {
  const conn = new TabletConnection({
    url: deps.syncUrl,
    clientId: deps.clientId,
    ...(deps.createSocket ? { createSocket: deps.createSocket } : {}),
    ...(deps.requestTimeoutMs ? { requestTimeoutMs: deps.requestTimeoutMs } : {}),
  });
  const bridge: Bridge = { announce: () => {}, toast: () => {} };
  const alerts = new AlertsController({
    storage: deps.cueStorage,
    sound: deps.sound,
    timeZone: () => conn.timeZone(),
    // The shared formatter (12-hour en-US) in the zone of the snapshot being handled: the
    // provider re-renders with a new zone only after this, so announcements don't use it.
    formatTime: (iso) => formatTime(iso, { timeZone: conn.timeZone() }),
    announce: (m) => bridge.announce(m),
  });
  conn.onSnapshot((e) => alerts.handleSnapshot(e));
  conn.onOrder((e) => alerts.handleOrder(e, Object.values(conn.getState().orders)));
  const focus = new FocusTracker();
  const actions = new ActionsController(conn);
  actions.ui = {
    touch: (id) => alerts.touch(id),
    toast: (t) => bridge.toast(t),
    focusIsOn: (id) => focus.isOn(id),
  };
  return {
    conn,
    alerts,
    actions,
    holds: new TouchHolds(),
    focus,
    positions: new BoardPositions(),
    sound: deps.sound,
    screen: deps.screen,
    devMode: deps.devMode,
    deps,
    setBridge: (b) => Object.assign(bridge, b),
  };
}

export const browserCueStorage = (): CueStorage =>
  webCueStorage(
    typeof localStorage === 'undefined' ? { getItem: () => null, setItem: () => {} } : localStorage,
  );

const ServicesContext = createContext<Services | null>(null);
export const ServicesProvider = ServicesContext.Provider;

export function useServices(): Services {
  const s = useContext(ServicesContext);
  if (!s) throw new Error('useServices needs <ServicesProvider>');
  return s;
}

export function useTabletState() {
  const { conn } = useServices();
  return useSyncExternalStore(conn.subscribe, conn.getState);
}

export function useActionsState() {
  const { actions } = useServices();
  return useSyncExternalStore(actions.subscribe, actions.getState);
}

/** Re-render when tablet-local cues change. */
export function useCues() {
  const { alerts } = useServices();
  useSyncExternalStore(alerts.subscribe, alerts.getVersion);
  return alerts;
}

export function useHolds() {
  const { holds } = useServices();
  useSyncExternalStore(holds.subscribe, holds.getVersion);
  return holds;
}

export function useSoundState() {
  const { sound } = useServices();
  return useSyncExternalStore(sound.subscribe, sound.getState);
}

/** Server-clock now, ticking every second (countdowns, the clock, Undo). */
export function useServerNow(intervalMs = 1000): number {
  const { offsetMs } = useTabletState();
  return useNow(intervalMs, offsetMs);
}

/** Connection as the design-system components take it. */
export function useConnectionMode(): 'online' | 'offline' | 'refreshing' {
  const { phase } = useTabletState();
  return phase === 'online' ? 'online' : phase === 'refreshing' ? 'refreshing' : 'offline';
}

/** The blocked reason while disconnected (blocked.offline / blocked.refreshing), else null. */
export function useBlockedReason(): string | null {
  const mode = useConnectionMode();
  return mode === 'online'
    ? null
    : mode === 'refreshing'
      ? tabletCopy['blocked.refreshing']
      : tabletCopy['blocked.offline'];
}

/**
 * Page title (copy deck §4.5): "{screen title} · Kirk's Cafe counter", set on every screen
 * change and only then. Dialogs and states never change it; it is never announced. A layout
 * effect, so it is set in the same step as the screen's focus handling (§4.5.3 rule 1).
 */
export function usePageTitle(screenTitle: string) {
  useLayoutEffect(() => {
    document.title = fill(tabletCopy['title.format'], {
      'screen title': screenTitle,
      'app title': tabletCopy['app.title'],
    });
  }, [screenTitle]);
}
