/**
 * Runtime configuration for the counter tablet, read once at start.
 *  - VITE_SYNC_URL: the order server's WebSocket (root .env). When the app is opened from another
 *    device on the local network but the URL says localhost, the page's own host is used instead,
 *    so a real tablet reaches the server on the computer that serves the app.
 * The cafe's time zone is not configured here: it arrives in the server's snapshot
 * (`TabletState.timeZone`, build notes §11.1, answering tablet Q1).
 */
import { SYNC_PATH } from '@levelbrew/orders';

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

export const SYNC_URL = resolveSyncUrl(
  import.meta.env.VITE_SYNC_URL,
  typeof window === 'undefined' ? undefined : window.location,
);

/** No reply to a request within this long while connected = "no reply" (tablet flow §2.15). */
export const REQUEST_TIMEOUT_MS = 8000;

/**
 * A fresh random id. `crypto.randomUUID` exists only in a secure context (https or localhost), so
 * on a tablet opened over plain http on the LAN (`pnpm dev:lan`) it is undefined; `getRandomValues`
 * works everywhere. Never call `crypto.randomUUID` directly in this app.
 */
export function newId(): string {
  const c: Partial<Crypto> = typeof crypto === 'undefined' ? {} : crypto;
  if (c.randomUUID) return c.randomUUID();
  if (c.getRandomValues)
    return Array.from(c.getRandomValues(new Uint8Array(16)), (b: number) =>
      b.toString(16).padStart(2, '0'),
    ).join('');
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** Stable per browser (localStorage): scopes the server's reply cache and "drop self". */
export function stableClientId(storage: Storage | undefined): string {
  const key = 'kirks.tablet.clientId';
  try {
    const existing = storage?.getItem(key);
    if (existing) return existing;
    const id = `tablet-${newId()}`;
    storage?.setItem(key, id);
    return id;
  } catch {
    return `tablet-${newId()}`;
  }
}
