/**
 * Browser storage on this phone (phone flow U3 to U5, A12; build notes §7). Everything is kept in
 * localStorage under versioned keys, read defensively (a broken value reads as "nothing"), and
 * observable: same-tab writes and other tabs' writes (the `storage` event) notify subscribers,
 * so two tabs of the site agree on the basket and the saved orders.
 *
 * Nothing secret beyond the guest order tokens is stored, and those never leave this phone except
 * to the order server (hello, watch_order, customer_action, push_subscribe).
 */
export const KEYS = {
  clientId: 'kirks.phone.client.v1',
  basket: 'kirks.phone.basket.v1',
  draft: 'kirks.phone.draft.v1',
  firstName: 'kirks.phone.first-name.v1',
  orders: 'kirks.phone.orders.v1',
  pendingCheckout: 'kirks.phone.pending-checkout.v1',
  notifications: 'kirks.phone.notifications.v1',
  savedNoteSeen: 'kirks.phone.saved-note.v1',
} as const;

export type StorageKey = (typeof KEYS)[keyof typeof KEYS];

type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function readJson<T>(key: StorageKey, guard: (v: unknown) => v is T): T | null {
  const raw = storage()?.getItem(key);
  if (raw == null) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return guard(value) ? value : null;
  } catch {
    return null;
  }
}

export function writeJson(key: StorageKey, value: unknown): void {
  try {
    if (value === null || value === undefined) storage()?.removeItem(key);
    else storage()?.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (private mode): the app keeps working for this page only.
  }
  notify(key);
}

export function readString(key: StorageKey): string | null {
  try {
    return storage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writeString(key: StorageKey, value: string | null): void {
  try {
    if (value === null) storage()?.removeItem(key);
    else storage()?.setItem(key, value);
  } catch {
    // ignore, as writeJson
  }
  notify(key);
}

function notify(key: string) {
  for (const l of listeners.get(key) ?? []) l();
}

export function subscribeKey(key: StorageKey, listener: Listener): () => void {
  let set = listeners.get(key);
  if (!set) listeners.set(key, (set = new Set()));
  set.add(listener);
  return () => set.delete(listener);
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === null) for (const key of listeners.keys()) notify(key);
    else notify(e.key);
  });
}

export function newId(): string {
  const c: Partial<Crypto> = typeof crypto === 'undefined' ? {} : crypto;
  if (c.randomUUID) return c.randomUUID();
  // randomUUID needs a secure context (not plain http on the LAN); getRandomValues does not.
  // Either way the id is at least 16 characters, which the server requires of a checkout key.
  if (c.getRandomValues)
    return Array.from(c.getRandomValues(new Uint8Array(16)), (b: number) =>
      b.toString(16).padStart(2, '0'),
    ).join('');
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** Stable per browser (build notes §9.3 step 2). */
export function clientId(): string {
  const existing = readString(KEYS.clientId);
  if (existing && existing.length >= 8 && existing.length <= 100) return existing;
  const id = newId();
  writeString(KEYS.clientId, id);
  return id;
}

export const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
