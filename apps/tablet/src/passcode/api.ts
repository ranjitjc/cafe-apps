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
import { parseServerMessage, type ClientMessage, type ServerMessage } from '@kirks/orders';
import { REQUEST_TIMEOUT_MS } from '../config.ts';
import type { WebSocketLike } from '../sync/connection.ts';

export type PasscodeApiError = 'offline' | 'failed';

export class PasscodeError extends Error {
  constructor(readonly kind: PasscodeApiError) {
    super(kind);
  }
}

export type PasscodeStatus = Extract<ServerMessage, { type: 'passcode_state' }>;
export type PasscodeOutcome = Extract<ServerMessage, { type: 'passcode_result' }>['outcome'];

export interface PasscodeApi {
  status(): Promise<{ required: boolean; lockedForMs: number }>;
  check(passcode: string): Promise<PasscodeOutcome>;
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
      const timer = setTimeout(() => finish(() => reject(new PasscodeError('offline'))), timeoutMs);
      try {
        socket = createSocket(url);
      } catch {
        finish(() => reject(new PasscodeError('offline')));
        return;
      }
      socket.onopen = () => {
        try {
          socket?.send(JSON.stringify(message));
        } catch {
          finish(() => reject(new PasscodeError('offline')));
        }
      };
      socket.onmessage = (ev) => {
        let data: unknown;
        try {
          data = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
        } catch {
          return;
        }
        const parsed = parseServerMessage(data);
        if (!parsed.ok) return finish(() => reject(new PasscodeError('failed')));
        const m = parsed.message;
        if (m.type === 'error' && m.requestId === message.requestId)
          return finish(() => reject(new PasscodeError('failed')));
        if ('requestId' in m && m.requestId !== message.requestId) return;
        const picked = pick(m);
        if (picked !== undefined) finish(() => resolve(picked));
      };
      socket.onerror = () => {};
      socket.onclose = () => finish(() => reject(new PasscodeError('offline')));
    });
  }

  return {
    status: () => {
      const requestId = crypto.randomUUID();
      return ask({ type: 'passcode_status', requestId }, (m) =>
        m.type === 'passcode_state'
          ? { required: m.required, lockedForMs: m.lockedForMs }
          : undefined,
      );
    },
    check: (passcode) => {
      const requestId = crypto.randomUUID();
      return ask({ type: 'passcode_check', requestId, passcode }, (m) =>
        m.type === 'passcode_result' ? m.outcome : undefined,
      );
    },
  };
}
