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
} from '@levelbrew/orders';
import type { Logger } from './logger.ts';
import type { PushSubscriptionJson, Store } from './store.ts';

/**
 * The one notification tag per order (phone flow 4.15, rev 2026-12-05b): every kind of push for an
 * order shares it, so a newer notification replaces the older one. Defined here only; the service
 * worker uses the payload's `tag`, never builds its own.
 */
export const pushTag = (orderId: string): string => `order-${orderId}`;

/**
 * What the phone's service worker receives (JSON). The worker calls
 * `showNotification(title, { body, tag, renotify, data: { orderId } })` with these fields as sent.
 */
export interface PushPayload {
  /** Copy-deck key of the body, e.g. "push.ready". */
  key: PhoneCopyKey;
  /** `push.title` "Order {n}", filled. The same for every kind (4.15 PN-1). */
  title: string;
  /** The filled body text, word for word from the copy deck (locked `push.*`). */
  body: string;
  orderId: string;
  orderNumber: number;
  /** `pushTag(orderId)`: one notification per order; a newer one replaces an older one. */
  tag: string;
  /** Always true: a replacing notification alerts again (4.15). */
  renotify: true;
}

/** The push-worthy messages for one order update, in event order. */
export function pushMessagesFor(order: Order, events: DomainEvent[]): PushPayload[] {
  const n = order.orderNumber;
  const out: PushPayload[] = [];
  const title = phoneText('push.title', { n });
  const tag = pushTag(order.id);
  const make = (key: PhoneCopyKey, values: Record<string, string | number>) =>
    out.push({
      key,
      title,
      body: phoneText(key, values),
      orderId: order.id,
      orderNumber: n,
      tag,
      renotify: true,
    });
  const mine = events.filter((e) => 'orderId' in e && e.orderId === order.id);
  const systemRefund = mine.some((e) => e.type === 'item_refunded' && e.by === 'system');
  const cancelledLast = mine.some(
    (e) => e.type === 'order_cancelled' && e.reason === 'all_items_unavailable' && !e.sweep,
  );
  for (const e of mine) {
    switch (e.type) {
      case 'ready_confirmed':
        make('push.ready', { n });
        break;
      case 'item_unavailable':
        make('push.item_unavailable', { item: e.itemName });
        break;
      case 'item_refunded':
        // Not the last item: one per item. The last item gets only the cancellation push (S1).
        if (e.by === 'system' && !cancelledLast)
          make('push.window_ended', { amount: formatMoney(e.amount), item: e.itemName });
        break;
      case 'order_cancelled':
        if (e.sweep)
          make('push.closing_sweep', {
            n,
            'customer reason label': reasonLabel(e.reason, 'customer'),
          });
        else if (e.reason === 'all_items_unavailable' && systemRefund)
          make('push.window_ended_last', { n });
        break;
      case 'pickup_overdue_started':
        make('push.pickup_overdue', { n });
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
    /** Called again before every send, so a stored endpoint that is no longer allowed is skipped. */
    private endpointAllowed: (endpoint: string) => boolean = () => true,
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
    if (!this.endpointAllowed(sub.endpoint)) {
      this.log.warn(`push: skipped, ${hostOf(sub.endpoint)} is not an allowed push service host`);
      return;
    }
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
