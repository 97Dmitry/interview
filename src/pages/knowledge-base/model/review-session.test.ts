import { describe, expect, it } from 'vitest';

import type { QuestionId, QuestionStatus } from '@/entities/question';

import { createReviewQueue } from './review-session';

describe('createReviewQueue', () => {
  it('creates a stable, unique snapshot of learning questions', () => {
    const statuses = {
      'javascript-event-loop': 'mastered',
      'javascript-closures': 'learning',
    } satisfies Partial<Record<QuestionId, QuestionStatus>>;
    const reverse = <T>(items: readonly T[]): T[] => [...items].reverse();

    const queue = createReviewQueue(statuses, reverse);

    expect(queue).not.toContain('javascript-event-loop');
    expect(queue).toContain('javascript-closures');
    expect(new Set(queue).size).toBe(queue.length);
    expect(queue).toEqual(createReviewQueue(statuses, reverse));
  });
});
