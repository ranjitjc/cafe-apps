/**
 * Order server entry point: `pnpm dev` (repo root) or `pnpm --filter @kirks/server start`.
 * Reads the root .env (see .env.example). Stops cleanly on Ctrl+C (SIGINT) or SIGTERM.
 */
import { networkInterfaces } from 'node:os';
import { loadConfig } from './config.ts';
import { consoleLogger } from './logger.ts';
import { startServer } from './server.ts';

const config = loadConfig();
const server = await startServer(config);

if (config.host === '0.0.0.0') {
  const addresses = Object.values(networkInterfaces())
    .flat()
    .filter((a) => a && a.family === 'IPv4' && !a.internal)
    .map((a) => `ws://${a!.address}:${server.port}/ws`);
  for (const a of addresses) consoleLogger.info(`on the local network: ${a}`);
}

let stopping = false;
const shutdown = (signal: string) => {
  if (stopping) return;
  stopping = true;
  consoleLogger.info(`${signal}: shutting down`);
  server
    .stop()
    .then(() => process.exit(0))
    .catch((e: unknown) => {
      consoleLogger.error('shutdown failed', e);
      process.exit(1);
    });
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
