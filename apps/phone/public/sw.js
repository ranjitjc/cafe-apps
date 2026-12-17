/* LEVEL Brew phone: service worker for web push, plus a small cache for the two font files.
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
 *  - fonts (design system 0.8.0, patterns.md §21): the two same-origin woff2 files are cached so
 *    the brand fonts are there offline. Nothing else is cached; every other request goes to the
 *    network untouched. Change FONT_CACHE when the font files change (bumps the version).
 */
/* global self, URL, caches, fetch */

// The folder the app is served from, taken from this file's own address, without its trailing
// slash: '' locally, '/cafe-apps/phone' on GitHub Pages (ADR 0006). Every app path starts from it.
const ROOT = String((self.location && self.location.pathname) || '/').replace(/\/[^/]*$/, '');

const ICON = ROOT + '/icon-192.png';
const BADGE = ROOT + '/badge-96.png';

const FONT_CACHE = 'level-brew-fonts-v1';
const FONT_FILES = [
  ROOT + '/fonts/PublicSans-latin-wght.woff2',
  ROOT + '/fonts/Fraunces-latin-600-700.woff2',
];

function orderPath(orderId) {
  return ROOT + '/order/' + encodeURIComponent(orderId);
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
    lang: 'en-US',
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

self.addEventListener('install', (event) => {
  // A failed font download must not stop the worker (push matters more than fonts).
  event.waitUntil(
    caches
      .open(FONT_CACHE)
      .then((cache) => cache.addAll(FONT_FILES))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('level-brew-fonts-') && k !== FONT_CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .catch(() => undefined)
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    !FONT_FILES.includes(url.pathname)
  )
    return;
  event.respondWith(caches.match(event.request).then((hit) => hit || fetch(event.request)));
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
