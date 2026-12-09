/**
 * Server settings from environment variables (see the repo's .env.example). No secrets in the
 * repo: VAPID keys come from the environment only. Every variable is listed in .env.example and
 * in docs/build/order-ahead.md §9.
 */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultConfig, makeConfig, type OrdersConfig } from '@kirks/orders';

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
  orders: OrdersConfig;
}

const serverDir = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const dataDir = resolve(serverDir, 'data');
/** Relative DATABASE_PATH values are read from the repo root, as written in .env.example. */
const repoRoot = resolve(serverDir, '../..');

export function loadConfig(env: Record<string, string | undefined> = process.env): ServerConfig {
  const port = Number(env.PORT ?? 8787);
  if (!Number.isInteger(port) || port <= 0)
    throw new Error(`PORT must be a positive integer, got ${env.PORT}`);
  const vapid =
    env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY && env.VAPID_SUBJECT
      ? {
          publicKey: env.VAPID_PUBLIC_KEY,
          privateKey: env.VAPID_PRIVATE_KEY,
          subject: env.VAPID_SUBJECT,
        }
      : null;
  return {
    port,
    host: env.HOST ?? '127.0.0.1',
    databasePath: env.DATABASE_PATH
      ? env.DATABASE_PATH === ':memory:'
        ? ':memory:'
        : resolve(repoRoot, env.DATABASE_PATH)
      : resolve(dataDir, 'orders.db'),
    vapid,
    devTools: env.DEV_TOOLS === '1',
    orders: makeConfig({
      timeZone: env.CAFE_TIME_ZONE ?? defaultConfig.timeZone,
      openingHours: {
        open: env.CAFE_OPENS ?? defaultConfig.openingHours.open,
        close: env.CAFE_CLOSES ?? defaultConfig.openingHours.close,
      },
    }),
  };
}
