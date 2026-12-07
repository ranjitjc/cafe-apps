/**
 * Runtime configuration for the counter tablet, read once at start.
 *  - VITE_SYNC_URL: the order server's WebSocket (root .env). When the app is opened from another
 *    device on the local network but the URL says localhost, the page's own host is used instead,
 *    so a real tablet reaches the server on the computer that serves the app.
 *  - CAFE_TIME_ZONE: the same variable the server reads (exposed to the app by `envPrefix` in
 *    vite.config.ts). The snapshot doesn't carry the zone (see docs/build/order-ahead-tablet.md,
 *    open question Q1), so the app reads it from the shared .env and falls back to the server's
 *    default when it is missing or not a valid IANA zone name.
 */
import { defaultConfig, SYNC_PATH } from '@kirks/orders';

export function resolveSyncUrl(
  configured: string | undefined,
  location: { hostname: string; protocol: string } | undefined,
): string {
  const host = location?.hostname || 'localhost';
  const fallback = `${location?.protocol === 'https:' ? 'wss' : 'ws'}://${host}:8787${SYNC_PATH}`;
  if (!configured) return fallback;
  try {
    const url = new URL(configured);
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (local && location && host !== 'localhost' && host !== '127.0.0.1') url.hostname = host;
    return url.toString();
  } catch {
    return fallback;
  }
}

export function resolveTimeZone(configured: string | undefined): string {
  if (configured) {
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: configured });
      return configured;
    } catch {
      console.warn(
        `[tablet] CAFE_TIME_ZONE "${configured}" is not a valid IANA time zone; using ${defaultConfig.timeZone}.`,
      );
    }
  }
  return defaultConfig.timeZone;
}

export const SYNC_URL = resolveSyncUrl(
  import.meta.env.VITE_SYNC_URL,
  typeof window === 'undefined' ? undefined : window.location,
);
export const CAFE_TIME_ZONE = resolveTimeZone(import.meta.env.CAFE_TIME_ZONE);

/** No reply to a request within this long while connected = "no reply" (tablet flow §2.15). */
export const REQUEST_TIMEOUT_MS = 8000;

/** Stable per browser (localStorage): scopes the server's reply cache and "drop self". */
export function stableClientId(storage: Storage | undefined): string {
  const key = 'kirks.tablet.clientId';
  try {
    const existing = storage?.getItem(key);
    if (existing) return existing;
    const id = `tablet-${crypto.randomUUID()}`;
    storage?.setItem(key, id);
    return id;
  } catch {
    return `tablet-${crypto.randomUUID()}`;
  }
}
