import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createValidatedStorage, getBrowserStorage } from '@/shared/lib/storage';
import type { StorageBackend } from '@/shared/lib/storage';

import { isQuestionId } from '../content/topics';
import type { QuestionId } from '../content/topics';
import { persistedProgressSchema, progressStorageVersion } from './progress-schema';
import type { QuestionStatus } from './question';

export const progressStorageKey = 'interview-base:progress';

export type ProgressStorageBackend = StorageBackend;

type QuestionStatuses = Partial<Record<QuestionId, QuestionStatus>>;

type PersistedProgressState = Readonly<{
  statuses: QuestionStatuses;
  bookmarks: readonly QuestionId[];
}>;

export type ProgressState = PersistedProgressState & {
  setStatus: (questionId: QuestionId, status: QuestionStatus) => void;
  setBookmarked: (ids: readonly QuestionId[], bookmarked: boolean) => void;
  clearProgress: () => void;
};

export const getQuestionStatus = (
  statuses: QuestionStatuses,
  questionId: QuestionId,
): QuestionStatus => statuses[questionId] ?? 'learning';

const sanitizeStatuses = (statuses: Record<string, QuestionStatus>): QuestionStatuses =>
  Object.fromEntries(Object.entries(statuses).filter(([questionId]) => isQuestionId(questionId)));

const parseStoredProgress = (value: unknown) => {
  const result = persistedProgressSchema.safeParse(value);

  if (!result.success) {
    return null;
  }

  return {
    state: {
      statuses: sanitizeStatuses(result.data.state.statuses),
      bookmarks: [...new Set(result.data.state.bookmarks.filter(isQuestionId))],
    },
    version: result.data.version,
  };
};

export const createProgressStore = (backend: ProgressStorageBackend) =>
  create<ProgressState>()(
    persist<ProgressState, [], [], PersistedProgressState>(
      (set) => ({
        statuses: {},
        bookmarks: [],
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
        setBookmarked: (ids, bookmarked) => {
          set(({ bookmarks }) => {
            const next = new Set(bookmarks);
            for (const id of ids) {
              if (bookmarked) next.add(id);
              else next.delete(id);
            }
            return { bookmarks: [...next] };
          });
        },
        clearProgress: () => {
          set({ statuses: {}, bookmarks: [] });
        },
      }),
      {
        name: progressStorageKey,
        version: progressStorageVersion,
        storage: createValidatedStorage<PersistedProgressState>(backend, parseStoredProgress),
        partialize: ({ statuses, bookmarks }) => ({ statuses, bookmarks }),
      },
    ),
  );

export const useProgressStore = createProgressStore(getBrowserStorage());
