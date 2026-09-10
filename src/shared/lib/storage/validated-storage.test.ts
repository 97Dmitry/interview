import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  createValidatedStorage,
  getBrowserStorage,
  type StorageBackend,
} from './validated-storage';

const storageKey = 'test-key';

type StoredValue = { state: { value: string }; version: number };

type ParseStoredValue = (value: unknown) => StoredValue | null;

const acceptAll: ParseStoredValue = (value) => value as StoredValue;

const throwingBackend: StorageBackend = {
  getItem: () => {
    throw new DOMException('blocked');
  },
  setItem: () => {
    throw new DOMException('blocked');
  },
  removeItem: () => {
    throw new DOMException('blocked');
  },
};

describe('createValidatedStorage', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('passes the parsed value to the caller schema', () => {
    const parseStoredValue = vi.fn<ParseStoredValue>(acceptAll);
    localStorage.setItem(storageKey, JSON.stringify({ state: { value: 'a' }, version: 1 }));

    void createValidatedStorage(localStorage, parseStoredValue).getItem(storageKey);

    expect(parseStoredValue).toHaveBeenCalledWith({ state: { value: 'a' }, version: 1 });
  });

  it('returns null for a missing key without consulting the schema', () => {
    const parseStoredValue = vi.fn<ParseStoredValue>(acceptAll);

    expect(createValidatedStorage(localStorage, parseStoredValue).getItem(storageKey)).toBeNull();
    expect(parseStoredValue).not.toHaveBeenCalled();
  });

  it('returns null for malformed JSON without consulting the schema', () => {
    const parseStoredValue = vi.fn<ParseStoredValue>(acceptAll);
    localStorage.setItem(storageKey, '{not-json');

    expect(createValidatedStorage(localStorage, parseStoredValue).getItem(storageKey)).toBeNull();
    expect(parseStoredValue).not.toHaveBeenCalled();
  });

  it('returns null when the schema rejects the value', () => {
    localStorage.setItem(storageKey, JSON.stringify({ unexpected: true }));

    expect(createValidatedStorage(localStorage, () => null).getItem(storageKey)).toBeNull();
  });

  it('returns null when reading throws', () => {
    expect(createValidatedStorage(throwingBackend, acceptAll).getItem(storageKey)).toBeNull();
  });

  it('serializes the state on write', () => {
    createValidatedStorage(localStorage, acceptAll).setItem(storageKey, {
      state: { value: 'a' },
      version: 1,
    });

    expect(localStorage.getItem(storageKey)).toBe(
      JSON.stringify({ state: { value: 'a' }, version: 1 }),
    );
  });

  it('swallows a failing write', () => {
    const storage = createValidatedStorage(throwingBackend, acceptAll);

    expect(() => {
      storage.setItem(storageKey, { state: { value: 'a' }, version: 1 });
    }).not.toThrow();
  });

  it('swallows a failing removal', () => {
    const storage = createValidatedStorage(throwingBackend, acceptAll);

    expect(() => {
      storage.removeItem(storageKey);
    }).not.toThrow();
  });
});

describe('getBrowserStorage', () => {
  const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');

  afterEach(() => {
    if (originalDescriptor !== undefined) {
      Object.defineProperty(window, 'localStorage', originalDescriptor);
    }
  });

  it('returns the browser storage when it is reachable', () => {
    expect(getBrowserStorage()).toBe(window.localStorage);
  });

  it('falls back to a no-op backend when access is blocked', () => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get: () => {
        throw new DOMException('blocked');
      },
    });

    const storage = getBrowserStorage();

    expect(storage.getItem(storageKey)).toBeNull();
    expect(() => {
      storage.setItem(storageKey, 'a');
      storage.removeItem(storageKey);
    }).not.toThrow();
  });
});
