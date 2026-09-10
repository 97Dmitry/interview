import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  createThemeStore,
  getSystemTheme,
  selectAppearance,
  themeStorageKey,
  type ThemeStorageBackend,
} from './theme';

const persisted = (theme: string, version: unknown = 1) =>
  JSON.stringify({ state: { theme }, version });

type MediaListener = (event: { matches: boolean }) => void;

/**
 * Minimal `matchMedia` stand-in that also hands back the registered listener, so
 * a test can drive an operating system appearance change.
 */
const stubMatchMedia = (prefersDark: boolean) => {
  const listeners: MediaListener[] = [];

  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: prefersDark,
      addEventListener: (_: string, listener: MediaListener) => listeners.push(listener),
    })),
  );

  return {
    emit: (matches: boolean) => {
      for (const listener of listeners) {
        listener({ matches });
      }
    },
  };
};

describe('theme store', () => {
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('follows the system appearance until a choice is made', () => {
    stubMatchMedia(true);

    const store = createThemeStore(localStorage);

    expect(store.getState().theme).toBe('system');
    expect(selectAppearance(store.getState())).toBe('dark');
  });

  it('cycles light, dark, system and back', () => {
    const store = createThemeStore(localStorage);
    store.getState().setTheme('light');

    const seen = [store.getState().theme];

    for (let step = 0; step < 3; step += 1) {
      store.getState().cycleTheme();
      seen.push(store.getState().theme);
    }

    expect(seen).toEqual(['light', 'dark', 'system', 'light']);
  });

  it('returns to the system appearance after an explicit choice', () => {
    stubMatchMedia(true);
    const store = createThemeStore(localStorage);

    store.getState().setTheme('light');
    expect(selectAppearance(store.getState())).toBe('light');

    store.getState().setTheme('system');
    expect(selectAppearance(store.getState())).toBe('dark');
  });

  it('tracks a system appearance change while the preference is system', () => {
    const media = stubMatchMedia(false);
    const store = createThemeStore(localStorage);

    media.emit(true);

    expect(selectAppearance(store.getState())).toBe('dark');
  });

  it('ignores a system appearance change while an explicit choice is active', () => {
    const media = stubMatchMedia(false);
    const store = createThemeStore(localStorage);
    store.getState().setTheme('light');

    media.emit(true);

    expect(selectAppearance(store.getState())).toBe('light');
  });

  it('persists the preference', () => {
    const store = createThemeStore(localStorage);

    store.getState().setTheme('dark');

    expect(localStorage.getItem(themeStorageKey)).toBe(persisted('dark'));
  });

  it('does not persist the system appearance alongside the preference', () => {
    stubMatchMedia(true);
    const store = createThemeStore(localStorage);

    store.getState().setTheme('system');

    expect(localStorage.getItem(themeStorageKey)).toBe(persisted('system'));
  });

  it('hydrates a stored preference', () => {
    localStorage.setItem(themeStorageKey, persisted('dark'));

    expect(createThemeStore(localStorage).getState().theme).toBe('dark');
  });

  it('still honours an appearance stored before the system preference existed', () => {
    stubMatchMedia(true);
    localStorage.setItem(themeStorageKey, persisted('light'));

    expect(selectAppearance(createThemeStore(localStorage).getState())).toBe('light');
  });

  it('ignores malformed data', () => {
    localStorage.setItem(themeStorageKey, '{not-json');

    expect(createThemeStore(localStorage).getState().theme).toBe('system');
  });

  it('ignores an unknown preference', () => {
    localStorage.setItem(themeStorageKey, persisted('solarized'));

    expect(createThemeStore(localStorage).getState().theme).toBe('system');
  });

  it('ignores a stored value from another schema version', () => {
    localStorage.setItem(themeStorageKey, persisted('dark', 2));

    expect(createThemeStore(localStorage).getState().theme).toBe('system');
  });

  it('keeps in-memory updates when storage throws', () => {
    const brokenStorage: ThemeStorageBackend = {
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
    const store = createThemeStore(brokenStorage);

    store.getState().setTheme('dark');

    expect(store.getState().theme).toBe('dark');
  });

  it('survives a browser without matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined);

    const store = createThemeStore(localStorage);

    expect(selectAppearance(store.getState())).toBe('light');
  });
});

describe('getSystemTheme', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reports the dark system appearance', () => {
    stubMatchMedia(true);

    expect(getSystemTheme()).toBe('dark');
  });

  it('falls back to light when matchMedia throws', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => {
        throw new TypeError('unsupported');
      }),
    );

    expect(getSystemTheme()).toBe('light');
  });
});
