/**
 * Server settings from environment variables (see the repo's .env.example). No secrets in the
 * repo: VAPID keys come from the environment only. Every variable is listed in .env.example and
 * in docs/build/order-ahead.md §9.
 */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  defaultConfig,
  makeConfig,
  parsePushHostSuffixes,
  type OrdersConfig,
} from '@levelbrew/orders';
import { parseBaristaPasscode, requirePasscodeForHost } from './passcode.ts';

export interface ServerConfig {
  /** HTTP and WebSocket port (ws://HOST:PORT/ws). */
  port: number;
  /** 127.0.0.1 by default; 0.0.0.0 to serve on the local network. */
  host: string;
  /** SQLite database file, under apps/server/data/ (gitignored). */
  databasePath: string;
  /** Web push (VAPID). Push is off when any is missing; in-app status always works. */
  vapid: { publicKey: string; privateKey: string; subject: string } | null;
  /** Accept dev-panel messages (?dev in the apps): fail next payment, move the clock, drop sockets. */
  devTools: boolean;
  /**
   * Extra browser origins allowed to open the WebSocket, as full origins (ALLOWED_ORIGINS), on top
   * of http(s)://localhost and http(s)://127.0.0.1 on any port. Only browsers send an Origin.
   */
  allowedOrigins: string[];
  /**
   * Extra host-name suffixes a push endpoint may use (PUSH_ALLOWED_HOST_SUFFIXES), on top of the
   * known push services in `KNOWN_PUSH_HOST_SUFFIXES`. Normally empty; tests list their own hosts.
   */
  pushAllowedHostSuffixes: string[];
  /**
   * The cafe's barista passcode, 6 to 8 digits (BARISTA_PASSCODE), or null for none. With none the
   * server only starts on a loopback HOST and behaves as it did before the passcode existed. With
   * one, the barista role needs a device token in every mode, DEV_TOOLS=1 included.
   */
  baristaPasscode: string | null;
  orders: OrdersConfig;
}

/** Parses ALLOWED_ORIGINS: comma-separated full origins ("http://192.168.1.20:5173"), no wildcards. */
export function parseAllowedOrigins(value: string | undefined): string[] {
  if (!value?.trim()) return [];
  return value.split(',').map((raw) => {
    const entry = raw.trim();
    const bad = (why: string) =>
      new Error(
        `ALLOWED_ORIGINS entries must be full origins such as http://192.168.1.20:5173 (${why}), got "${entry}"`,
      );
    if (entry.includes('*')) throw bad('no wildcards');
    let url: URL;
    try {
      url = new URL(entry);
    } catch {
      throw bad('not a URL');
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') throw bad('http or https only');
    if (url.origin !== entry) throw bad('no path, query or trailing slash');
    return url.origin;
  });
}

/** True when the Origin header names this machine, on any port: localhost or 127.0.0.1. */
export function isLocalOrigin(origin: string): boolean {
  try {
    const url = new URL(origin);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      (url.hostname === 'localhost' || url.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
}

const serverDir = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const dataDir = resolve(serverDir, 'data');
/** Relative DATABASE_PATH values are read from the repo root, as written in .env.example. */
const repoRoot = resolve(serverDir, '../..');

export function loadConfig(env: Record<string, string | undefined> = process.env): ServerConfig {
  const port = Number(env.PORT ?? 8787);
  if (!Number.isInteger(port) || port <= 0 || port > 65535)
    throw new Error(`PORT must be a whole number from 1 to 65535, got ${env.PORT}`);
  const vapid =
    env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY && env.VAPID_SUBJECT
      ? {
          publicKey: env.VAPID_PUBLIC_KEY,
          privateKey: env.VAPID_PRIVATE_KEY,
          subject: env.VAPID_SUBJECT,
        }
      : null;
  const host = env.HOST ?? '127.0.0.1';
  const baristaPasscode = parseBaristaPasscode(env.BARISTA_PASSCODE);
  requirePasscodeForHost(host, baristaPasscode);
  return {
    port,
    host,
    databasePath: env.DATABASE_PATH
      ? env.DATABASE_PATH === ':memory:'
        ? ':memory:'
        : resolve(repoRoot, env.DATABASE_PATH)
      : resolve(dataDir, 'orders.db'),
    vapid,
    devTools: env.DEV_TOOLS === '1',
    allowedOrigins: parseAllowedOrigins(env.ALLOWED_ORIGINS),
    pushAllowedHostSuffixes: parsePushHostSuffixes(env.PUSH_ALLOWED_HOST_SUFFIXES),
    baristaPasscode,
    orders: makeConfig({
      timeZone: env.CAFE_TIME_ZONE ?? defaultConfig.timeZone,
      openingHours: {
        open: env.CAFE_OPENS ?? defaultConfig.openingHours.open,
        close: env.CAFE_CLOSES ?? defaultConfig.openingHours.close,
      },
    }),
  };
}
