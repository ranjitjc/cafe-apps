/**
 * Web push on the phone (phone flow §4.15 PN-1 to PN-10, P6-N5 to P6-N8; build notes §9.8, §10.4;
 * design system 0.4.0 patterns.md §19.3).
 *
 *  - Push is offered only when the server has a VAPID public key (snapshot `pushPublicKey`) AND
 *    this browser can do web push here. Without the key nothing about notifications shows.
 *  - An iPhone using the site in Safari (not opened from the Home Screen) can't receive web push:
 *    P6-N8, and no add-to-home-screen prompt (CoS Q10).
 *  - The subscription is sent with every order saved today (subscriptions are stored per order),
 *    again after each new order and on every reconnect; turning off sends push_unsubscribe.
 *  - sw.js shows what the server sends (title, body, tag `order-{orderId}`, renotify) and opens or
 *    focuses the order page on tap. The page closes an order's notification when it is seen.
 */
import { newId } from '../lib/storage.ts';
import type { SavedOrder } from '../state/saved.ts';
import type { SyncClient } from '../sync/SyncClient.ts';

// Under the app's base path: '/sw.js' locally, '/cafe-apps/phone/sw.js' on GitHub Pages.
export const SW_URL = `${import.meta.env.BASE_URL}sw.js`;

export type PushSupport = 'off' | 'supported' | 'unsupported' | 'denied';

interface Env {
  navigator: Navigator;
  window: Window & typeof globalThis;
}

const defaultEnv = (): Env => ({ navigator, window });

/** iPhone or iPad Safari, not opened from the Home Screen (web push needs the Home Screen app). */
export function isIosBrowserTab(env: Env = defaultEnv()): boolean {
  const ua = env.navigator.userAgent;
  const ios =
    /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && env.navigator.maxTouchPoints > 1);
  if (!ios) return false;
  const standalone =
    (env.navigator as Navigator & { standalone?: boolean }).standalone === true ||
    env.window.matchMedia?.('(display-mode: standalone)').matches === true;
  return !standalone;
}

export function pushSupport(publicKey: string | null, env: Env = defaultEnv()): PushSupport {
  if (!publicKey) return 'off';
  if (isIosBrowserTab(env)) return 'unsupported';
  const w = env.window as unknown as Record<string, unknown>;
  if (!('serviceWorker' in env.navigator) || !w.PushManager || !w.Notification)
    return 'unsupported';
  if ((w.Notification as typeof Notification).permission === 'denied') return 'denied';
  return 'supported';
}

export function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    return await navigator.serviceWorker.register(SW_URL);
  } catch (err) {
    console.warn('[phone] service worker registration failed', err);
    return null;
  }
}

async function registration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    return (await navigator.serviceWorker.getRegistration()) ?? (await registerServiceWorker());
  } catch {
    return null;
  }
}

/** PN-8: close this order's notification still in the list (the page shows the same news). */
export async function closeOrderNotifications(orderId: string): Promise<void> {
  const reg = await registration();
  if (!reg?.getNotifications) return;
  try {
    const list = await reg.getNotifications({ tag: `order-${orderId}` });
    for (const n of list) n.close();
  } catch {
    // not supported here
  }
}

/**
 * Turn notifications on (from a tap): permission, subscription, push_subscribe. Resolves to the
 * resulting state: 'on', or 'unsupported' / 'denied' (P6-N8).
 */
export async function turnOnNotifications(
  client: SyncClient,
  publicKey: string,
  orders: SavedOrder[],
): Promise<'on' | 'denied' | 'unsupported'> {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return 'denied';
    const ok = await ensurePushSubscription(client, publicKey, orders);
    return ok ? 'on' : 'unsupported';
  } catch (err) {
    console.warn('[phone] notifications could not be turned on', err);
    return 'unsupported';
  }
}

/** Subscribe (or reuse the subscription) and send it with today's orders. */
export async function ensurePushSubscription(
  client: SyncClient,
  publicKey: string | null,
  orders: SavedOrder[],
): Promise<boolean> {
  if (!publicKey || typeof Notification === 'undefined' || Notification.permission !== 'granted')
    return false;
  const reg = await registration();
  if (!reg?.pushManager) return false;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }
  const json = sub.toJSON();
  if (!orders.length || !json.endpoint || !json.keys?.p256dh || !json.keys.auth) return true;
  if (!client.connected()) return true; // sent again on the next snapshot
  try {
    await client.request({
      type: 'push_subscribe',
      requestId: newId(),
      access: orders.slice(-50).map((o) => ({ orderId: o.orderId, token: o.token })),
      subscription: {
        endpoint: json.endpoint,
        expirationTime: json.expirationTime ?? null,
        keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
      },
    });
  } catch {
    // sent again on the next snapshot
  }
  return true;
}

/** C7 off: tell the server and drop the browser subscription. */
export async function turnOffNotifications(client: SyncClient): Promise<void> {
  const reg = await registration();
  const sub = await reg?.pushManager?.getSubscription();
  if (!sub) return;
  if (client.connected()) {
    try {
      await client.request({
        type: 'push_unsubscribe',
        requestId: newId(),
        endpoint: sub.endpoint,
      });
    } catch {
      // the browser subscription is dropped below anyway, so nothing more arrives
    }
  }
  try {
    await sub.unsubscribe();
  } catch {
    // ignore
  }
}
