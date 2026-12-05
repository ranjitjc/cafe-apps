/**
 * Order server entry point. Phase 5 step 2 implements it: WebSocket sync (ws) speaking the
 * protocol in @kirks/orders, SQLite storage (node:sqlite) under apps/server/data/, the stubbed
 * payment, timers (nextTimerAt), the closing sweep and web push. See docs/build/order-ahead.md.
 */
import { PROTOCOL_VERSION, SYNC_PATH } from '@kirks/orders';
import { loadConfig } from './config.ts';

const config = loadConfig();
// TODO(phase5-step2): start the HTTP + WebSocket server here.
console.log(
  `@kirks/server shell (protocol v${PROTOCOL_VERSION}). Not implemented yet: Phase 5 step 2 serves ws://${config.host}:${config.port}${SYNC_PATH}`,
);
