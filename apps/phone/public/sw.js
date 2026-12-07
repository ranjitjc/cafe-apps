/* Kirk's Cafe phone: service worker for web push only (no offline caching).
 *
 * Phone flow §4.15 (PN-1 to PN-10), build notes §10.4, design system 0.4.0 patterns.md §19.3:
 *  - show exactly what the server sends: title "Order {n}", the locked body text, the tag
 *    `order-{orderId}` (one notification per order, newest replaces) and renotify (alert again).
 *    The worker never builds its own title or tag.
 *  - icon = the 192 px app icon; badge = the 96 px monochrome badge; no `vibrate` (the phone's
 *    own alert settings decide), not silent, no requireInteraction, no image or actions.
 *  - tap: close it; focus a window already showing that order's page (PN-3), otherwise open a
 *    new window on it (PN-4), leaving other windows alone. The page refreshes itself from the
 *    server, so the notification's older news is never shown as current (PN-5).
 */
/* global self, URL */

const ICON = '/icon-192.png';
const BADGE = '/badge-96.png';

function orderPath(orderId) {
  return '/order/' + encodeURIComponent(orderId);
}

function readPayload(data) {
  if (!data) return null;
  try {
    const p = data.json();
    if (
      !p ||
      typeof p.title !== 'string' ||
      typeof p.tag !== 'string' ||
      typeof p.orderId !== 'string'
    )
      return null;
    return p;
  } catch {
    return null;
  }
}

function notificationOptions(p) {
  return {
    body: typeof p.body === 'string' ? p.body : '',
    tag: p.tag,
    renotify: p.renotify === true,
    icon: ICON,
    badge: BADGE,
    lang: 'en-GB',
    dir: 'auto',
    data: { orderId: p.orderId },
  };
}

async function openOrder(orderId) {
  const path = orderPath(orderId);
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const w of windows) {
    let pathname = '';
    try {
      pathname = new URL(w.url).pathname;
    } catch {
      pathname = '';
    }
    if (pathname === path && 'focus' in w) return w.focus();
  }
  return self.clients.openWindow(new URL(path, self.location.origin).href);
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  const p = readPayload(event.data);
  if (!p) return;
  event.waitUntil(self.registration.showNotification(p.title, notificationOptions(p)));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const orderId = event.notification.data && event.notification.data.orderId;
  if (typeof orderId !== 'string') return;
  event.waitUntil(openOrder(orderId));
});
