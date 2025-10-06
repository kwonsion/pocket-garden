/**
 * A tiny, namespaced LocalStorage adapter with JSON serialization.
 * Falls back gracefully when LocalStorage is unavailable (SSR or disabled).
 */

type Storable = unknown;

const isBrowser = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

export interface StorageAdapter {
  load<T>(key: string, defaultValue: T): T;
  save<T extends Storable>(key: string, value: T): void;
  clear(key?: string): void;
}

/**
 * Create a namespaced storage adapter. All keys are prefixed to avoid collisions.
 */
export function createStorage(namespace: string): StorageAdapter {
  const prefix = `${namespace}:`;

  const safeParse = <T>(raw: string | null, fallback: T): T => {
    if (raw == null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  };

  return {
    load<T>(key: string, defaultValue: T): T {
      if (!isBrowser) return defaultValue;
      const raw = window.localStorage.getItem(prefix + key);
      return safeParse<T>(raw, defaultValue);
    },

    save<T extends Storable>(key: string, value: T): void {
      if (!isBrowser) return;
      try {
        window.localStorage.setItem(prefix + key, JSON.stringify(value));
      } catch {
        // ignore quota or serialization errors
      }
    },

    clear(key?: string): void {
      if (!isBrowser) return;
      if (key) {
        window.localStorage.removeItem(prefix + key);
        return;
      }
      // Clear all keys under this namespace only
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(prefix)) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => window.localStorage.removeItem(k));
    }
  };
}

// Default app storage
export const storage = createStorage('pocket-garden');





