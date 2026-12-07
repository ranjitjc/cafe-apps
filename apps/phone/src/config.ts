/**
 * Runtime configuration for the phone app (read once at start-up).
 *  - Sync URL: VITE_SYNC_URL from the root .env (build notes §9.2). When it points at localhost but
 *    the page was opened on another host (a phone on the local network), the page's host is used
 *    instead, so `pnpm --filter @kirks/phone dev:lan` works without editing .env.
 *  - Cafe time zone: CAFE_TIME_ZONE from the same root .env the server reads (vite.config.ts exposes
 *    only that one non-VITE variable). Times are shown in the cafe's zone (A8).
 *  - Dev panel: only when the page was loaded with `?dev` in the URL (never stored).
 */
import { defaultConfig, SYNC_PATH } from '@kirks/orders';

export function isValidTimeZone(tz: string | undefined): tz is string {
  if (!tz) return false;
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function resolveTimeZone(raw: string | undefined): string {
  if (isValidTimeZone(raw)) return raw;
  if (raw)
    console.warn(
      `[phone] CAFE_TIME_ZONE "${raw}" is not an IANA time zone; using ${defaultConfig.timeZone}`,
    );
  return defaultConfig.timeZone;
}

export function resolveSyncUrl(
  raw: string | undefined,
  loc: Pick<Location, 'hostname' | 'protocol'>,
): string {
  const fallback = `${loc.protocol === 'https:' ? 'wss' : 'ws'}://${loc.hostname || 'localhost'}:8787${SYNC_PATH}`;
  if (!raw) return fallback;
  try {
    const url = new URL(raw);
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    const pageLocal = loc.hostname === 'localhost' || loc.hostname === '127.0.0.1' || !loc.hostname;
    if (local && !pageLocal) url.hostname = loc.hostname;
    return url.toString();
  } catch {
    return fallback;
  }
}

export interface PhoneConfig {
  syncUrl: string;
  timeZone: string;
  dev: boolean;
}

export function loadConfig(): PhoneConfig {
  const env = import.meta.env;
  return {
    syncUrl: resolveSyncUrl(env.VITE_SYNC_URL, window.location),
    timeZone: resolveTimeZone(env.CAFE_TIME_ZONE),
    dev: new URLSearchParams(window.location.search).has('dev'),
  };
}
