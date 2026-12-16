/**
 * Dev-panel side channel. Dev actions go over their own short-lived socket (role customer, a
 * separate client id; with a barista passcode on the server, role barista with the tablet's device
 * token, because the server accepts dev messages from a signed-in tablet only), so the panel keeps working while the tablet itself is offline or its
 * reconnects are refused: "Restore connections" must reach the server even then. Dropping
 * "this tablet" goes over the tablet's own connection instead (target `self`).
 * Accepted by the server only with DEV_TOOLS=1 (build notes §9.7).
 */
import { PROTOCOL_VERSION, parseServerMessage, type ClientMessage } from '@levelbrew/orders';
import { newId } from '../config.ts';
import type { WebSocketLike } from '../sync/connection.ts';

export type DevAction = Extract<ClientMessage, { type: 'dev' }>['action'];
export type DevOutcome = 'ok' | 'not_allowed' | 'unreachable' | 'error';

export function sendDevAction(
  url: string,
  clientId: string,
  action: DevAction,
  createSocket: (url: string) => WebSocketLike = (u) =>
    new WebSocket(u) as unknown as WebSocketLike,
  timeoutMs = 5000,
  deviceToken: string | null = null,
): Promise<DevOutcome> {
  return new Promise((resolve) => {
    let done = false;
    let socket: WebSocketLike;
    const finish = (outcome: DevOutcome) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (socket) {
        socket.onopen = socket.onclose = socket.onerror = socket.onmessage = null;
        socket.close(1000, 'dev done');
      }
      resolve(outcome);
    };
    const timer = setTimeout(() => finish('unreachable'), timeoutMs);
    const requestId = newId();
    try {
      socket = createSocket(url);
    } catch {
      finish('unreachable');
      return;
    }
    socket.onopen = () => {
      socket.send(
        JSON.stringify({
          type: 'hello',
          protocol: PROTOCOL_VERSION,
          // With a token the panel is the tablet's own side channel (a passcode is set).
          role: deviceToken ? 'barista' : 'customer',
          clientId: `${clientId}.dev`,
          ...(deviceToken ? { deviceToken } : {}),
        }),
      );
    };
    socket.onmessage = (ev) => {
      let data: unknown;
      try {
        data = JSON.parse(String(ev.data));
      } catch {
        return;
      }
      const parsed = parseServerMessage(data);
      if (!parsed.ok) return;
      const msg = parsed.message;
      if (msg.type === 'snapshot') {
        if (!msg.devTools) return finish('not_allowed');
        socket.send(JSON.stringify({ type: 'dev', requestId, action }));
      } else if (msg.type === 'result' && msg.requestId === requestId) {
        finish(msg.ok ? 'ok' : 'error');
      } else if (msg.type === 'error' && msg.requestId === requestId) {
        finish(msg.code === 'not_allowed' ? 'not_allowed' : 'error');
      }
    };
    socket.onerror = () => {};
    socket.onclose = () => finish('unreachable');
  });
}
