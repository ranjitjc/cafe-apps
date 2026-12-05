/**
 * Web push (contract §6 push table, OQ 6; 5.9). Real web push through the `web-push` library
 * with VAPID keys from the environment. When the keys are missing push is quietly off: nothing
 * is sent, the snapshot's `pushPublicKey` is null, and in-app status still works in full.
 *
 * Only the events the orders package marks as push-worthy send anything (events.ts):
 *   ready_confirmed                                   push.ready
 *   item_unavailable (one per item)                   push.item_unavailable
 *   item_refunded by system, order not cancelled      push.window_ended
 *   order_cancelled all_items_unavailable after S1    push.window_ended_last
 *   order_cancelled by the closing sweep              push.closing_sweep
 *   pickup_overdue_started (once)                     push.pickup_overdue
 */
import * as webpush from 'web-push';
import {
  formatMoney,
  phoneText,
  reasonLabel,
  type DomainEvent,
  type Order,
  type PhoneCopyKey,
} from '@kirks/orders';
import type { Logger } from './logger.ts';
import type { PushSubscriptionJson, Store } from './store.ts';

/** What the phone's service worker receives (JSON). The worker shows `body`. */
export interface PushPayload {
  /** Copy-deck key, e.g. "push.ready". */
  key: PhoneCopyKey;
  /** The filled text, word for word from the copy deck. */
  body: string;
  orderId: string;
  orderNumber: number;
  /** One notification per order and kind; a newer one replaces an older one. */
  tag: string;
}

/** The push-worthy messages for one order update, in event order. */
export function pushMessagesFor(order: Order, events: DomainEvent[]): PushPayload[] {
  const n = order.orderNumber;
  const out: PushPayload[] = [];
  const make = (key: PhoneCopyKey, values: Record<string, string | number>, tag: string) =>
    out.push({ key, body: phoneText(key, values), orderId: order.id, orderNumber: n, tag });
  const mine = events.filter((e) => 'orderId' in e && e.orderId === order.id);
  const systemRefund = mine.some((e) => e.type === 'item_refunded' && e.by === 'system');
  const cancelledLast = mine.some(
    (e) => e.type === 'order_cancelled' && e.reason === 'all_items_unavailable' && !e.sweep,
  );
  for (const e of mine) {
    switch (e.type) {
      case 'ready_confirmed':
        make('push.ready', { n }, `ready-${order.id}`);
        break;
      case 'item_unavailable':
        make('push.item_unavailable', { item: e.itemName }, `unavailable-${e.itemId}`);
        break;
      case 'item_refunded':
        // Not the last item: one per item. The last item gets only the cancellation push (S1).
        if (e.by === 'system' && !cancelledLast)
          make(
            'push.window_ended',
            { amount: formatMoney(e.amount), item: e.itemName },
            `refunded-${e.itemId}`,
          );
        break;
      case 'order_cancelled':
        if (e.sweep)
          make(
            'push.closing_sweep',
            { n, 'customer reason label': reasonLabel(e.reason, 'customer') },
            `cancelled-${order.id}`,
          );
        else if (e.reason === 'all_items_unavailable' && systemRefund)
          make('push.window_ended_last', { n }, `cancelled-${order.id}`);
        break;
      case 'pickup_overdue_started':
        make('push.pickup_overdue', { n }, `overdue-${order.id}`);
        break;
      default:
        break;
    }
  }
  return out;
}

/** The parts of the web-push library the server uses (tests mock the library itself). */
export interface WebPushLike {
  setVapidDetails(subject: string, publicKey: string, privateKey: string): void;
  sendNotification(
    subscription: PushSubscriptionJson,
    payload: string,
    options?: { TTL?: number; urgency?: 'very-low' | 'low' | 'normal' | 'high' },
  ): Promise<unknown>;
}

export class PushService {
  readonly enabled: boolean;
  readonly publicKey: string | null;
  private pending = new Set<Promise<void>>();

  constructor(
    vapid: { publicKey: string; privateKey: string; subject: string } | null,
    private store: Store,
    private log: Logger,
    private lib: WebPushLike = webpush as unknown as WebPushLike,
  ) {
    this.enabled = false;
    this.publicKey = null;
    if (!vapid) return;
    try {
      this.lib.setVapidDetails(vapid.subject, vapid.publicKey, vapid.privateKey);
      this.enabled = true;
      this.publicKey = vapid.publicKey;
    } catch (e) {
      // Bad keys: stay off rather than crash; in-app status still works.
      this.log.warn(`push: off (the VAPID settings were refused: ${(e as Error).message})`);
    }
  }

  /** Send the push-worthy messages for these order updates. Never throws; never blocks a reply. */
  notify(changes: { order: Order; events: DomainEvent[] }[]): void {
    if (!this.enabled) return;
    for (const { order, events } of changes) {
      const messages = pushMessagesFor(order, events);
      if (!messages.length) continue;
      const subs = this.store.pushSubscriptionsFor(order.id);
      for (const payload of messages) for (const sub of subs) this.track(this.send(sub, payload));
    }
  }

  private async send(sub: PushSubscriptionJson, payload: PushPayload): Promise<void> {
    try {
      await this.lib.sendNotification(sub, JSON.stringify(payload), {
        TTL: 3600,
        urgency: payload.key === 'push.ready' ? 'high' : 'normal',
      });
      this.log.info(`push: sent ${payload.key} for order ${payload.orderNumber}`);
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) {
        // The browser dropped the subscription: forget it everywhere.
        this.store.deletePushEndpoint(sub.endpoint);
        this.log.info(`push: subscription gone (${status}), removed (${hostOf(sub.endpoint)})`);
      } else {
        this.log.warn(
          `push: failed ${payload.key} for order ${payload.orderNumber} via ${hostOf(sub.endpoint)}: ${status ?? (e as Error).message}`,
        );
      }
    }
  }

  private track(p: Promise<void>): void {
    this.pending.add(p);
    void p.finally(() => this.pending.delete(p));
  }

  /** Resolves when every push started so far has finished (tests, shutdown). */
  async idle(): Promise<void> {
    while (this.pending.size) await Promise.all([...this.pending]);
  }
}

/** Log the push service's host only: the full endpoint is a capability URL. */
function hostOf(endpoint: string): string {
  try {
    return new URL(endpoint).host;
  } catch {
    return 'unknown host';
  }
}
