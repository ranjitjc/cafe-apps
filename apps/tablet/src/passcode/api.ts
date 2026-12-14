/**
 * Asking the server about the barista passcode before the tablet has a token (passcode.md T0-2,
 * T0-8). Each question uses its own short-lived socket with no `hello`: `passcode_status` ("is a
 * passcode needed, and is the cafe locked out?") and `passcode_check` (the entry). The server's
 * answers are `passcode_state` and `passcode_result` (packages/orders protocol.ts).
 *
 * Failures are told apart the way the screen needs them (T0-13 and T0-14):
 *  - `offline`: no connection, the connection dropped, or no reply in time;
 *  - `failed`: connected, but the server answered with an error or something unreadable.
 */
import { parseServerMessage, type ClientMessage, type ServerMessage } from '@levelbrew/orders';
import { REQUEST_TIMEOUT_MS, newId } from '../config.ts';
import type { WebSocketLike } from '../sync/connection.ts';

export type PasscodeApiError = 'offline' | 'failed';

export class PasscodeError extends Error {
  /**
   * `detail` says why, in words for a developer (never the passcode or a token): it goes to the
   * browser console (Web Inspector on an iPad) so a "tablet is offline" that is not Wi-Fi can be told apart.
   */
  constructor(
    readonly kind: PasscodeApiError,
    readonly detail: string = kind,
  ) {
    super(detail);
  }
}

export type PasscodeStatus = Extract<ServerMessage, { type: 'passcode_state' }>;
export type PasscodeOutcome = Extract<ServerMessage, { type: 'passcode_result' }>['outcome'];

export interface PasscodeApi {
  status(): Promise<{ required: boolean; lockedForMs: number }>;
  check(passcode: string): Promise<PasscodeOutcome>;
}

function describe(e: unknown): string {
  return e instanceof Error ? `${e.name}: ${e.message}` : String(e);
}

export function createPasscodeApi(
  url: string,
  createSocket: (url: string) => WebSocketLike = (u) =>
    new WebSocket(u) as unknown as WebSocketLike,
  timeoutMs = REQUEST_TIMEOUT_MS,
): PasscodeApi {
  function ask<T>(
    message: ClientMessage & { requestId: string },
    pick: (m: ServerMessage) => T | undefined,
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      let socket: WebSocketLike | null = null;
      let done = false;
      const finish = (fn: () => void) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (socket) {
          socket.onopen = socket.onclose = socket.onerror = socket.onmessage = null;
          try {
            socket.close(1000, 'done');
          } catch {
            /* already closed */
          }
        }
        fn();
      };
      const fail = (kind: PasscodeApiError, detail: string) =>
        finish(() => reject(new PasscodeError(kind, `${message.type}: ${detail}`)));
      const timer = setTimeout(() => fail('offline', `no reply in ${timeoutMs} ms`), timeoutMs);
      try {
        socket = createSocket(url);
      } catch (e) {
        fail('offline', `could not open ${url}: ${describe(e)}`);
        return;
      }
      socket.onopen = () => {
        try {
          socket?.send(JSON.stringify(message));
        } catch (e) {
          fail('offline', `send failed: ${describe(e)}`);
        }
      };
      socket.onmessage = (ev) => {
        // A throw here would leave the promise waiting for the 8 s timeout and read as "offline".
        try {
          const raw = ev.data;
          let data: unknown;
          try {
            data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          } catch {
            return;
          }
          const parsed = parseServerMessage(data);
          if (!parsed.ok) return fail('failed', 'the reply was not understood');
          const m = parsed.message;
          if (
            m.type === 'error' &&
            (m.requestId === message.requestId || m.requestId === undefined)
          )
            return fail('failed', `the server answered ${m.code}`);
          if ('requestId' in m && m.requestId !== message.requestId) return;
          const picked = pick(m);
          if (picked !== undefined) finish(() => resolve(picked));
        } catch (e) {
          fail('failed', `reading the reply threw: ${describe(e)}`);
        }
      };
      socket.onerror = () => {};
      socket.onclose = (ev) => {
        const e = ev as { code?: number; reason?: string } | undefined;
        fail(
          'offline',
          `the connection closed before a reply (code ${e?.code ?? '?'} ${e?.reason ?? ''})`.trim(),
        );
      };
    });
  }

  return {
    status: () => {
      const requestId = newId();
      return ask({ type: 'passcode_status', requestId }, (m) =>
        m.type === 'passcode_state'
          ? { required: m.required, lockedForMs: m.lockedForMs }
          : undefined,
      );
    },
    check: (passcode) => {
      const requestId = newId();
      return ask({ type: 'passcode_check', requestId, passcode }, (m) =>
        m.type === 'passcode_result' ? m.outcome : undefined,
      );
    },
  };
}
