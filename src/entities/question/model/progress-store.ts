import { create } from 'zustand';
import type { PersistStorage } from 'zustand/middleware';
import { persist } from 'zustand/middleware';

import { questionIds } from '../content/topics';
import type { QuestionId } from '../content/topics';
import { persistedProgressSchema, progressStorageVersion } from './progress-schema';
import type { QuestionStatus } from './question';

export const progressStorageKey = 'interview-base:progress';

export type ProgressStorageBackend = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

type QuestionStatuses = Partial<Record<QuestionId, QuestionStatus>>;

type PersistedProgressState = Readonly<{
  statuses: QuestionStatuses;
}>;

export type ProgressState = PersistedProgressState & {
  setStatus: (questionId: QuestionId, status: QuestionStatus) => void;
  clearProgress: () => void;
};

export const getQuestionStatus = (
  statuses: QuestionStatuses,
  questionId: QuestionId,
): QuestionStatus => statuses[questionId] ?? 'learning';

const isQuestionId = (value: string): value is QuestionId => questionIds.has(value as QuestionId);

const sanitizeStatuses = (statuses: Record<string, QuestionStatus>): QuestionStatuses =>
  Object.fromEntries(Object.entries(statuses).filter(([questionId]) => isQuestionId(questionId)));

const createValidatedStorage = (
  backend: ProgressStorageBackend,
): PersistStorage<PersistedProgressState> => ({
  getItem: (name) => {
    try {
      const rawValue = backend.getItem(name);

      if (rawValue === null) {
        return null;
      }

      const parsedValue: unknown = JSON.parse(rawValue);
      const result = persistedProgressSchema.safeParse(parsedValue);

      if (!result.success) {
        return null;
      }

      return {
        state: { statuses: sanitizeStatuses(result.data.state.statuses) },
        version: result.data.version,
      };
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      backend.setItem(name, JSON.stringify(value));
    } catch {
      // Progress remains available in memory when browser storage is unavailable.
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

export const createProgressStore = (backend: ProgressStorageBackend) =>
  create<ProgressState>()(
    persist<ProgressState, [], [], PersistedProgressState>(
      (set) => ({
        statuses: {},
        setStatus: (questionId, status) => {
          set(({ statuses }) => {
            const nextStatuses = { ...statuses };

            if (status === 'learning') {
              delete nextStatuses[questionId];
            } else {
              nextStatuses[questionId] = status;
            }

            return { statuses: nextStatuses };
          });
        },
        clearProgress: () => {
          set({ statuses: {} });
        },
      }),
      {
        name: progressStorageKey,
        version: progressStorageVersion,
        storage: createValidatedStorage(backend),
        partialize: ({ statuses }) => ({ statuses }),
      },
    ),
  );

const unavailableStorage: ProgressStorageBackend = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

const getBrowserStorage = (): ProgressStorageBackend => {
  try {
    return typeof window === 'undefined' ? unavailableStorage : window.localStorage;
  } catch {
    return unavailableStorage;
  }
};

export const useProgressStore = createProgressStore(getBrowserStorage());
