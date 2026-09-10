import { z } from 'zod';
import { create } from 'zustand';
import type { PersistStorage } from 'zustand/middleware';
import { persist } from 'zustand/middleware';

const colorThemes = ['light', 'dark'] as const;

export type ColorTheme = (typeof colorThemes)[number];

const themeStorageVersion = 1;

const persistedThemeSchema = z.object({
  state: z.object({
    theme: z.enum(colorThemes),
  }),
  version: z.literal(themeStorageVersion),
});

export const themeStorageKey = 'interview-base:theme';

type ThemeStorageBackend = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

type PersistedThemeState = Readonly<{
  theme: ColorTheme;
}>;

type ThemeState = PersistedThemeState & {
  toggleTheme: () => void;
};

const getSystemTheme = (): ColorTheme => {
  try {
    return typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
};

const createValidatedStorage = (
  backend: ThemeStorageBackend,
): PersistStorage<PersistedThemeState> => ({
  getItem: (name) => {
    try {
      const rawValue = backend.getItem(name);

      if (rawValue === null) {
        return null;
      }

      const parsedValue: unknown = JSON.parse(rawValue);
      const result = persistedThemeSchema.safeParse(parsedValue);

      return result.success ? result.data : null;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      backend.setItem(name, JSON.stringify(value));
    } catch {
      // The selected theme remains available in memory when storage is unavailable.
    }
  },
  removeItem: (name) => {
    try {
      backend.removeItem(name);
    } catch {
      // The in-memory theme remains usable when storage is unavailable.
    }
  },
});

const unavailableStorage: ThemeStorageBackend = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

const getBrowserStorage = (): ThemeStorageBackend => {
  try {
    return typeof window === 'undefined' ? unavailableStorage : window.localStorage;
  } catch {
    return unavailableStorage;
  }
};

export const createThemeStore = (backend: ThemeStorageBackend) =>
  create<ThemeState>()(
    persist<ThemeState, [], [], PersistedThemeState>(
      (set) => ({
        theme: getSystemTheme(),
        toggleTheme: () => {
          set(({ theme }) => ({ theme: theme === 'light' ? 'dark' : 'light' }));
        },
      }),
      {
        name: themeStorageKey,
        version: themeStorageVersion,
        storage: createValidatedStorage(backend),
        partialize: ({ theme }) => ({ theme }),
      },
    ),
  );

export const useThemeStore = createThemeStore(getBrowserStorage());
