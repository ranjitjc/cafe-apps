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

/**
 * A client-supplied value (a client id, an Origin header) made safe to put in a one-line log:
 * control characters, including line breaks, and the Unicode line and paragraph separators become
 * `?`, and it is cut to `max` characters. Anything a client sends goes through this before it is
 * logged, so a client can't forge a log line.
 */
export function logSafe(value: unknown, max = 100): string {
  return (
    String(value)
      .slice(0, max)
      // eslint-disable-next-line no-control-regex -- control characters are exactly what is removed
      .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, '?')
  );
}
