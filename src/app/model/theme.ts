import { z } from 'zod';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createValidatedStorage, getBrowserStorage } from '@/shared/lib/storage';
import type { StorageBackend } from '@/shared/lib/storage';

const darkSchemeQuery = '(prefers-color-scheme: dark)';

const colorThemes = ['light', 'dark'] as const;

/**
 * The appearance actually rendered. `system` is a preference, never an
 * appearance, so it is deliberately absent here.
 */
export type ColorTheme = (typeof colorThemes)[number];

/**
 * What the visitor asked for. `system` keeps following the operating system,
 * which is the default and the state the toggle can always return to.
 */
const themePreferences = ['light', 'dark', 'system'] as const;

export type ThemePreference = (typeof themePreferences)[number];

const themeStorageVersion = 1;

/**
 * `system` widens the version 1 enum instead of replacing it, so an appearance
 * stored before the preference existed still validates and is still honoured.
 */
const persistedThemeSchema = z.object({
  state: z.object({
    theme: z.enum(themePreferences),
  }),
  version: z.literal(themeStorageVersion),
});

export const themeStorageKey = 'interview-base:theme';

export type ThemeStorageBackend = StorageBackend;

type PersistedThemeState = Readonly<{
  theme: ThemePreference;
}>;

type ThemeState = PersistedThemeState & {
  /**
   * Mirrors the operating system. External state rather than a stored choice,
   * so it is kept out of `partialize`.
   */
  systemTheme: ColorTheme;
  setTheme: (theme: ThemePreference) => void;
  cycleTheme: () => void;
};

/**
 * `matchMedia` is missing in jsdom and throws in some embedded browsers, so both
 * the lookup and the call are guarded.
 *
 * `index.html` repeats this fallback inline to pick the appearance before the
 * first paint; keep the two in sync.
 */
export const getSystemTheme = (): ColorTheme => {
  try {
    return typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia(darkSchemeQuery).matches
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
};

/**
 * Resolves the preference against the operating system. Derived on read so the
 * rendered appearance can never drift out of sync with what produced it.
 */
export const selectAppearance = (state: ThemeState): ColorTheme =>
  state.theme === 'system' ? state.systemTheme : state.theme;

const nextPreference: Record<ThemePreference, ThemePreference> = {
  light: 'dark',
  dark: 'system',
  system: 'light',
};

const parseStoredTheme = (value: unknown) => {
  const result = persistedThemeSchema.safeParse(value);

  return result.success ? result.data : null;
};

/**
 * Keeps `systemTheme` current while the preference is `system`, so changing the
 * operating system appearance is reflected without a reload.
 */
const watchSystemTheme = (onChange: (theme: ColorTheme) => void): void => {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    window.matchMedia(darkSchemeQuery).addEventListener('change', (event) => {
      onChange(event.matches ? 'dark' : 'light');
    });
  } catch {
    // Without a listener the appearance simply stays as it was resolved.
  }
};

export const createThemeStore = (backend: ThemeStorageBackend) => {
  const store = create<ThemeState>()(
    persist<ThemeState, [], [], PersistedThemeState>(
      (set) => ({
        theme: 'system',
        systemTheme: getSystemTheme(),
        setTheme: (theme) => {
          set({ theme });
        },
        cycleTheme: () => {
          set(({ theme }) => ({ theme: nextPreference[theme] }));
        },
      }),
      {
        name: themeStorageKey,
        version: themeStorageVersion,
        storage: createValidatedStorage(backend, parseStoredTheme),
        partialize: ({ theme }) => ({ theme }),
      },
    ),
  );

  watchSystemTheme((systemTheme) => {
    store.setState({ systemTheme });
  });

  return store;
};

export const useThemeStore = createThemeStore(getBrowserStorage());
