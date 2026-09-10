import { beforeEach, describe, expect, it } from 'vitest';

import {
  createProgressStore,
  getQuestionStatus,
  progressStorageKey,
  type ProgressStorageBackend,
} from './progress-store';

describe('progress store', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('treats a missing status as learning', () => {
    expect(getQuestionStatus({}, 'javascript-event-loop')).toBe('learning');
  });

  it('persists a mastered status', () => {
    const store = createProgressStore(localStorage);

    store.getState().setStatus('javascript-event-loop', 'mastered');

    expect(localStorage.getItem(progressStorageKey)).toContain('mastered');
  });

  it('drops unknown question ids during hydration', () => {
    localStorage.setItem(
      progressStorageKey,
      JSON.stringify({
        state: {
          statuses: {
            'javascript-event-loop': 'mastered',
            missing: 'mastered',
          },
        },
        version: 1,
      }),
    );

    const store = createProgressStore(localStorage);

    expect(store.getState().statuses).toEqual({ 'javascript-event-loop': 'mastered' });
  });

  it('falls back to an empty map for malformed data', () => {
    localStorage.setItem(progressStorageKey, '{not-json');

    expect(createProgressStore(localStorage).getState().statuses).toEqual({});
  });

  it('keeps in-memory updates when storage throws', () => {
    const brokenStorage: ProgressStorageBackend = {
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
    const store = createProgressStore(brokenStorage);

    store.getState().setStatus('javascript-event-loop', 'mastered');

    expect(store.getState().statuses['javascript-event-loop']).toBe('mastered');
  });

  it('clears all persisted progress', () => {
    const store = createProgressStore(localStorage);
    store.getState().setStatus('javascript-event-loop', 'mastered');

    store.getState().clearProgress();

    expect(store.getState().statuses).toEqual({});
    expect(localStorage.getItem(progressStorageKey)).not.toContain('mastered');
  });
});
