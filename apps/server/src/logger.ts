/**
 * Plain one-line logs: `[server] ...`. Never log access tokens, push endpoints in full or VAPID
 * keys. Tests pass a silent logger.
 */
export interface Logger {
  info(message: string): void;
  warn(message: string): void;
  error(message: string, error?: unknown): void;
}

export const consoleLogger: Logger = {
  info: (m) => console.log(`[server] ${m}`),
  warn: (m) => console.warn(`[server] ${m}`),
  error: (m, e) => console.error(`[server] ${m}`, e instanceof Error ? e.message : (e ?? '')),
};

export const silentLogger: Logger = { info: () => {}, warn: () => {}, error: () => {} };
