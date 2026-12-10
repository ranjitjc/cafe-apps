/**
 * The device token (passcode.md decision 1): issued by the server when the passcode is entered,
 * kept in this browser's localStorage, sent in `hello`. Never shown, never logged. It does not
 * expire; the server stops accepting it when the passcode changes. Clearing the browser's data
 * signs the tablet out.
 */
export interface TokenStore {
  get(): string | null;
  set(token: string): void;
  clear(): void;
}

export const TOKEN_KEY = 'kirks.tablet.deviceToken';

export function browserTokenStore(
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | undefined = typeof localStorage ===
  'undefined'
    ? undefined
    : localStorage,
): TokenStore {
  // A browser that won't store (private mode) still works for this visit: keep it in memory.
  let memory: string | null = null;
  return {
    get() {
      try {
        return storage?.getItem(TOKEN_KEY) || memory;
      } catch {
        return memory;
      }
    },
    set(token) {
      memory = token;
      try {
        storage?.setItem(TOKEN_KEY, token);
      } catch {
        /* kept in memory */
      }
    },
    clear() {
      memory = null;
      try {
        storage?.removeItem(TOKEN_KEY);
      } catch {
        /* nothing stored */
      }
    },
  };
}

export function memoryTokenStore(
  initial: string | null = null,
): TokenStore & { value: string | null } {
  const store = {
    value: initial,
    get: () => store.value,
    set: (t: string) => void (store.value = t),
    clear: () => void (store.value = null),
  };
  return store;
}
