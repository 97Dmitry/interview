import type { PersistStorage, StorageValue } from 'zustand/middleware';

/**
 * The subset of the Storage API the persisted stores need. Narrowing it keeps
 * the backend injectable, so tests can supply a stub instead of a real browser
 * storage.
 */
export type StorageBackend = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const unavailableStorage: StorageBackend = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

/**
 * Reading `window.localStorage` throws in browsers configured to block site
 * data, so the access itself has to be guarded, not just the operations on it.
 */
export const getBrowserStorage = (): StorageBackend => {
  try {
    return typeof window === 'undefined' ? unavailableStorage : window.localStorage;
  } catch {
    return unavailableStorage;
  }
};

/**
 * Wraps a storage backend so persisted state is treated as `unknown` and passed
 * through `parseStoredValue` before hydration. Anything unreadable, malformed or
 * rejected by the caller's schema hydrates as absent state rather than failing.
 *
 * Writes never throw: when storage is unavailable the state stays in memory for
 * the current session.
 */
export const createValidatedStorage = <TState>(
  backend: StorageBackend,
  parseStoredValue: (value: unknown) => StorageValue<TState> | null,
): PersistStorage<TState> => ({
  getItem: (name) => {
    try {
      const rawValue = backend.getItem(name);

      if (rawValue === null) {
        return null;
      }

      const parsedValue: unknown = JSON.parse(rawValue);

      return parseStoredValue(parsedValue);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      backend.setItem(name, JSON.stringify(value));
    } catch {
      // The state remains available in memory when browser storage is unavailable.
    }
  },
  removeItem: (name) => {
    try {
      backend.removeItem(name);
    } catch {
      // Clearing the in-memory state is still sufficient for the current session.
    }
  },
});
