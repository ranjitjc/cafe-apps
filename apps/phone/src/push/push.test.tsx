/**
 * Web push (phone flow §4.15 PN-1 to PN-10, P6-N5 to P6-N8; build notes §9.8, §10.4; design
 * system 0.4.0 patterns.md §19.3): the service worker's push and tap handling, the support checks,
 * the notifications card and closing an order's notification when its page is seen.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { phoneCopy } from '@levelbrew/orders';
import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { order42, setup, user, view } from '../test/harness.tsx';
import { isIosBrowserTab, pushSupport, urlBase64ToUint8Array } from './push.ts';

/* ------------------------------------------------------------------ sw.js */

type Handler = (event: Record<string, unknown>) => void;

function loadWorker(
  windows: { url: string; focus: () => Promise<unknown> }[] = [],
  workerPath?: string,
) {
  const handlers: Record<string, Handler> = {};
  const self = {
    addEventListener: (type: string, h: Handler) => {
      handlers[type] = h;
    },
    skipWaiting: vi.fn(),
    location: { origin: 'https://cafe.example', pathname: workerPath },
    registration: { showNotification: vi.fn(async () => undefined) },
    clients: {
      claim: vi.fn(async () => undefined),
      matchAll: vi.fn(async () => windows),
      openWindow: vi.fn(async () => null),
    },
  };
  // A tiny in-memory Cache Storage, for the font cache (design system 0.8.0 patterns.md §21).
  const stores = new Map<string, Map<string, unknown>>();
  const caches = {
    stores,
    open: async (name: string) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name)!;
      return {
        addAll: async (urls: string[]) => {
          for (const u of urls) store.set(new URL(u, 'https://cafe.example').href, `body:${u}`);
        },
      };
    },
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
    match: async (req: { url: string }) => {
      for (const store of stores.values()) if (store.has(req.url)) return store.get(req.url);
      return undefined;
    },
  };
  const fetchMock = vi.fn(async (req: { url: string }) => `network:${req.url}`);
  const code = readFileSync(resolve(import.meta.dirname, '../../public/sw.js'), 'utf8');
  new Function('self', 'URL', 'caches', 'fetch', code)(self, URL, caches, fetchMock);
  const fire = async (type: string, event: Record<string, unknown>) => {
    let wait: Promise<unknown> = Promise.resolve();
    handlers[type]!({ ...event, waitUntil: (p: Promise<unknown>) => (wait = p) });
    await wait;
  };
  return { self, handlers, fire, caches, fetchMock };
}

const payload = {
  key: 'ready',
  title: 'Order 42',
  body: 'Order 42 is ready. Pick it up at the counter.',
  orderId: 'order-1',
  orderNumber: 42,
  tag: 'order-order-1',
  renotify: true,
};

describe('sw.js', () => {
  it('served under a base path (GitHub Pages): icon, badge, order page and fonts all stay under it', async () => {
    const w = loadWorker([], '/cafe-apps/phone/sw.js');
    await w.fire('push', { data: { json: () => payload } });
    expect(w.self.registration.showNotification).toHaveBeenCalledWith(
      'Order 42',
      expect.objectContaining({
        icon: '/cafe-apps/phone/icon-192.png',
        badge: '/cafe-apps/phone/badge-96.png',
      }),
    );
    await w.fire('notificationclick', {
      notification: { close: vi.fn(), data: { orderId: 'order-1' } },
    });
    expect(w.self.clients.openWindow).toHaveBeenCalledWith(
      'https://cafe.example/cafe-apps/phone/order/order-1',
    );
    await w.fire('install', {});
    expect([...(w.caches.stores.get('level-brew-fonts-v1')?.keys() ?? [])].sort()).toEqual([
      'https://cafe.example/cafe-apps/phone/fonts/Fraunces-latin-600-700.woff2',
      'https://cafe.example/cafe-apps/phone/fonts/PublicSans-latin-wght.woff2',
    ]);
  });

  it('PN-1 / PN-2: shows exactly the server title, body, tag (order-{orderId}: a newer push for the same order replaces the older one) and renotify (it alerts again), with the app icon and badge, and no vibrate', async () => {
    const w = loadWorker();
    await w.fire('push', { data: { json: () => payload } });
    expect(w.self.registration.showNotification).toHaveBeenCalledWith('Order 42', {
      body: payload.body,
      tag: 'order-order-1',
      renotify: true,
      icon: '/icon-192.png',
      badge: '/badge-96.png',
      lang: 'en-US',
      dir: 'auto',
      data: { orderId: 'order-1' },
    });
    const options = (w.self.registration.showNotification.mock.calls[0] as unknown[])[1] as object;
    expect(options).not.toHaveProperty('vibrate');
    expect(options).not.toHaveProperty('silent');
    expect(options).not.toHaveProperty('requireInteraction');
  });

  it('ignores a push without a usable payload (never builds its own title or tag)', async () => {
    const w = loadWorker();
    w.handlers.push!({ data: { json: () => ({ body: 'x' }) }, waitUntil: vi.fn() });
    w.handlers.push!({
      data: {
        json: () => {
          throw new Error('not json');
        },
      },
      waitUntil: vi.fn(),
    });
    w.handlers.push!({ data: null, waitUntil: vi.fn() });
    expect(w.self.registration.showNotification).not.toHaveBeenCalled();
  });

  it('PN-3: tap with the order page already open: close it and focus that window, nothing opened', async () => {
    const focus = vi.fn(async () => undefined);
    const other = vi.fn(async () => undefined);
    const w = loadWorker([
      { url: 'https://cafe.example/basket', focus: other },
      { url: 'https://cafe.example/order/order-1', focus },
    ]);
    const close = vi.fn();
    await w.fire('notificationclick', { notification: { close, data: { orderId: 'order-1' } } });
    expect(close).toHaveBeenCalled();
    expect(focus).toHaveBeenCalled();
    expect(other).not.toHaveBeenCalled();
    expect(w.self.clients.openWindow).not.toHaveBeenCalled();
  });

  it('PN-4: tap with no window on that order: a new window on the order page; other windows left alone', async () => {
    const other = vi.fn(async () => undefined);
    const w = loadWorker([{ url: 'https://cafe.example/order/order-9', focus: other }]);
    await w.fire('notificationclick', {
      notification: { close: vi.fn(), data: { orderId: 'order-1' } },
    });
    expect(w.self.clients.openWindow).toHaveBeenCalledWith('https://cafe.example/order/order-1');
    expect(other).not.toHaveBeenCalled();
  });

  it('install caches the two font files and skips waiting; activate drops older font caches and claims the clients', async () => {
    const w = loadWorker();
    await w.caches.open('level-brew-fonts-v0');
    await w.caches.open('something-else');
    await w.fire('install', {});
    expect(w.self.skipWaiting).toHaveBeenCalled();
    const cached = [...(w.caches.stores.get('level-brew-fonts-v1')?.keys() ?? [])];
    expect(cached).toEqual([
      'https://cafe.example/fonts/PublicSans-latin-wght.woff2',
      'https://cafe.example/fonts/Fraunces-latin-600-700.woff2',
    ]);
    await w.fire('activate', {});
    expect(w.self.clients.claim).toHaveBeenCalled();
    expect([...w.caches.stores.keys()].sort()).toEqual(['level-brew-fonts-v1', 'something-else']);
  });

  it('fetch: only the two font files are answered from the cache; every other request is left alone', async () => {
    const w = loadWorker();
    await w.fire('install', {});
    const respond = async (url: string, method = 'GET') => {
      const respondWith = vi.fn();
      w.handlers.fetch!({ request: { url, method }, respondWith });
      return respondWith.mock.calls[0]?.[0] as Promise<unknown> | undefined;
    };
    expect(await respond('https://cafe.example/fonts/PublicSans-latin-wght.woff2')).toBe(
      'body:/fonts/PublicSans-latin-wght.woff2',
    );
    expect(await respond('https://cafe.example/api/menu')).toBeUndefined();
    expect(await respond('https://cafe.example/')).toBeUndefined();
    expect(
      await respond('https://other.example/fonts/PublicSans-latin-wght.woff2'),
    ).toBeUndefined();
    expect(
      await respond('https://cafe.example/fonts/PublicSans-latin-wght.woff2', 'POST'),
    ).toBeUndefined();
  });
});

/* ------------------------------------------------------------------ support checks */

function env(
  ua: string,
  opts: {
    standalone?: boolean;
    touch?: number;
    sw?: boolean;
    push?: boolean;
    permission?: string;
  } = {},
) {
  const navigator = {
    userAgent: ua,
    maxTouchPoints: opts.touch ?? 0,
    ...(opts.standalone ? { standalone: true } : {}),
    ...(opts.sw === false ? {} : { serviceWorker: {} }),
  } as unknown as Navigator;
  const window = {
    matchMedia: () => ({ matches: !!opts.standalone }),
    ...(opts.push === false ? {} : { PushManager: function PushManager() {} }),
    Notification: { permission: opts.permission ?? 'default' },
  } as unknown as Window & typeof globalThis;
  return { navigator, window };
}

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID =
  'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36';

describe('push support', () => {
  it('off without a VAPID key: nothing about notifications is offered', () => {
    expect(pushSupport(null, env(ANDROID))).toBe('off');
  });
  it('PN-10: iPhone Safari outside the Home Screen app is unsupported (P6-N8); from the Home Screen it is supported', () => {
    expect(isIosBrowserTab(env(IPHONE))).toBe(true);
    expect(pushSupport('key', env(IPHONE))).toBe('unsupported');
    expect(pushSupport('key', env(IPHONE, { standalone: true }))).toBe('supported');
    // iPadOS reports a Mac user agent with touch.
    expect(
      isIosBrowserTab(
        env('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', { touch: 5 }),
      ),
    ).toBe(true);
  });
  it('unsupported without a service worker or PushManager; denied when blocked', () => {
    expect(pushSupport('key', env(ANDROID, { sw: false }))).toBe('unsupported');
    expect(pushSupport('key', env(ANDROID, { push: false }))).toBe('unsupported');
    expect(pushSupport('key', env(ANDROID, { permission: 'denied' }))).toBe('denied');
    expect(pushSupport('key', env(ANDROID))).toBe('supported');
  });
  it('decodes the base64url VAPID key', () => {
    expect([...urlBase64ToUint8Array('AQID_-8')]).toEqual([1, 2, 3, 255, 239]);
  });
});

/* ------------------------------------------------------------------ the card and PN-8 */

describe('notifications on the order page', () => {
  const VAPID =
    'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U';
  let reg: {
    pushManager: { getSubscription: ReturnType<typeof vi.fn>; subscribe: ReturnType<typeof vi.fn> };
    getNotifications: ReturnType<typeof vi.fn>;
  };
  const sub = {
    endpoint: 'https://push.example/abc',
    toJSON: () => ({
      endpoint: 'https://push.example/abc',
      expirationTime: null,
      keys: { p256dh: 'p'.repeat(20), auth: 'a'.repeat(10) },
    }),
    unsubscribe: vi.fn(async () => true),
  };
  const notice = { close: vi.fn() };

  beforeEach(() => {
    reg = {
      pushManager: { getSubscription: vi.fn(async () => null), subscribe: vi.fn(async () => sub) },
      getNotifications: vi.fn(async () => [notice]),
    };
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { register: vi.fn(async () => reg), getRegistration: vi.fn(async () => reg) },
    });
    vi.stubGlobal('PushManager', function PushManager() {});
    vi.stubGlobal('Notification', {
      permission: 'default',
      requestPermission: vi.fn(async () => 'granted'),
    });
  });
  afterEach(() => {
    delete (navigator as unknown as Record<string, unknown>).serviceWorker;
  });

  async function onOrder(key: string | null = VAPID) {
    const o = order42();
    const h = setup({ path: '/order/order-1', saved: [o] });
    await h.connect({ orders: [view(o)], pushPublicKey: key });
    return h;
  }

  it('no VAPID key: no notifications card at all', async () => {
    const h = await onOrder(null);
    expect(h.page.queryByText(phoneCopy['notify.offer'])).toBeNull();
    expect(h.page.queryByText(phoneCopy['notify.unsupported'])).toBeNull();
  });

  it('P6-N5 offer → "Turn on notifications": permission, subscribe with the server key, push_subscribe with the order access; P6-N6', async () => {
    const h = await onOrder();
    expect(h.page.getByText(phoneCopy['notify.offer'])).toBeInTheDocument();
    (Notification as unknown as { permission: string }).permission = 'default';
    const requestPermission = Notification.requestPermission as unknown as ReturnType<typeof vi.fn>;
    requestPermission.mockImplementation(async () => {
      (Notification as unknown as { permission: string }).permission = 'granted';
      return 'granted';
    });
    await user().click(screen.getByRole('button', { name: phoneCopy['notify.turn_on'] }));
    await h.tick(20);
    expect(reg.pushManager.subscribe).toHaveBeenCalledWith({
      userVisibleOnly: true,
      applicationServerKey: expect.any(Uint8Array),
    });
    const req = h.last('push_subscribe');
    expect(req.access).toEqual([{ orderId: 'order-1', token: expect.any(String) }]);
    expect(req.subscription.endpoint).toBe('https://push.example/abc');
    await h.send({ type: 'result', requestId: req.requestId, ok: true });
    await h.tick(20);
    expect(h.page.getByText(phoneCopy['notify.on'])).toBeInTheDocument();
    expect(document.activeElement).toHaveAccessibleName(phoneCopy['notify.turn_off']);
  });

  it('P6-N7 "Not now" → off with the keep-the-page-open reminder; "Turn off" sends push_unsubscribe (PN-9)', async () => {
    const h = await onOrder();
    const u = user();
    await u.click(screen.getByRole('button', { name: phoneCopy['notify.not_now'] }));
    expect(h.page.getByText(phoneCopy['notify.off'])).toBeInTheDocument();
    localStorage.setItem('kirks.phone.notifications.v1', 'on');
    window.dispatchEvent(new StorageEvent('storage', { key: 'kirks.phone.notifications.v1' }));
    await h.tick(10);
    reg.pushManager.getSubscription.mockImplementation(async () => sub);
    await u.click(screen.getByRole('button', { name: phoneCopy['notify.turn_off'] }));
    const req = h.last('push_unsubscribe');
    expect(req.endpoint).toBe('https://push.example/abc');
    await h.send({ type: 'result', requestId: req.requestId, ok: true });
    await h.tick(20);
    expect(sub.unsubscribe).toHaveBeenCalled();
    expect(h.page.getByText(phoneCopy['notify.off'])).toBeInTheDocument();
  });

  it('P6-N8: permission denied: a plain note and no button', async () => {
    (Notification as unknown as { permission: string }).permission = 'denied';
    const h = await onOrder();
    expect(h.page.getByText(phoneCopy['notify.unsupported'])).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: phoneCopy['notify.turn_on'] })).toBeNull();
  });

  it("PN-8: the order page closes that order's notification when shown and when it becomes visible again", async () => {
    const h = await onOrder();
    await h.tick(10);
    expect(reg.getNotifications).toHaveBeenCalledWith({ tag: 'order-order-1' });
    expect(notice.close).toHaveBeenCalled();
    reg.getNotifications.mockClear();
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await h.tick(10);
    expect(reg.getNotifications).toHaveBeenCalledWith({ tag: 'order-order-1' });
  });

  it('PN-3/PN-5 landing: nothing announced and no Ready alert replayed on arrival (rule 1)', async () => {
    const h = await onOrder();
    await h.tick(300);
    expect(screen.getByTestId('live-polite')).toHaveTextContent('');
    expect(screen.getByTestId('live-assertive')).toHaveTextContent('');
  });
});
