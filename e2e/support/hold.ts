/**
 * A pass-through for an app's WebSocket that can hold back the server's `order_updated` messages
 * for a while, so a test can reproduce "the customer has not heard yet" (the contract's crossed-
 * action rows, for example C4 cancel too late) against the real server, with no sleeps.
 * It can also send each `checkout` twice (a double send on the wire).
 * Everything else (replies, pongs, snapshots, closes) passes straight through.
 */
import type { Page, WebSocketRoute } from '@playwright/test';

export class MessageHold {
  private holding = false;
  /** When true, every `checkout` the page sends goes to the server twice (same request id and key). */
  duplicateCheckouts = false;
  private queue: { route: WebSocketRoute; data: string | Buffer }[] = [];

  static async install(page: Page): Promise<MessageHold> {
    const hold = new MessageHold();
    await page.routeWebSocket(/\/ws$/, (ws) => {
      const server = ws.connectToServer();
      ws.onMessage((m) => {
        server.send(m);
        if (hold.duplicateCheckouts && typeof m === 'string' && isType(m, 'checkout'))
          server.send(m);
      });
      server.onMessage((m) => {
        if (hold.holding && typeof m === 'string' && isType(m, 'order_updated')) {
          hold.queue.push({ route: ws, data: m });
        } else {
          ws.send(m);
        }
      });
    });
    return hold;
  }

  /** From now on, `order_updated` messages for this page wait until `release()`. */
  start(): void {
    this.holding = true;
  }

  /** Delivers everything held, in order, and stops holding. */
  release(): void {
    this.holding = false;
    for (const { route, data } of this.queue.splice(0)) route.send(data);
  }

  get heldCount(): number {
    return this.queue.length;
  }
}

function isType(raw: string, type: string): boolean {
  try {
    return (JSON.parse(raw) as { type?: string }).type === type;
  } catch {
    return false;
  }
}
