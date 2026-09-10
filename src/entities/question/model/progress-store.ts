import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createValidatedStorage, getBrowserStorage } from '@/shared/lib/storage';
import type { StorageBackend } from '@/shared/lib/storage';

import { questionIds } from '../content/topics';
import type { QuestionId } from '../content/topics';
import { persistedProgressSchema, progressStorageVersion } from './progress-schema';
import type { QuestionStatus } from './question';

export const progressStorageKey = 'interview-base:progress';

export type ProgressStorageBackend = StorageBackend;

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

const parseStoredProgress = (value: unknown) => {
  const result = persistedProgressSchema.safeParse(value);

  if (!result.success) {
    return null;
  }

  return {
    state: { statuses: sanitizeStatuses(result.data.state.statuses) },
    version: result.data.version,
  };
};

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
        storage: createValidatedStorage(backend, parseStoredProgress),
        partialize: ({ statuses }) => ({ statuses }),
      },
    ),
  );

export const useProgressStore = createProgressStore(getBrowserStorage());
