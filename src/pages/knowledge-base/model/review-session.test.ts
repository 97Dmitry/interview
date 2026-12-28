import { describe, expect, it } from 'vitest';

import { questionIds, type QuestionId, type QuestionStatus } from '@/entities/question';

import { catalog } from './knowledge-base';
import { createInterviewQueue, createReviewQueue } from './review-session';

const reverse = <T>(items: readonly T[]): T[] => [...items].reverse();

describe('createReviewQueue', () => {
  it('creates a stable, unique snapshot of learning questions', () => {
    const statuses = {
      'javascript-event-loop': 'mastered',
      'javascript-closures': 'learning',
    } satisfies Partial<Record<QuestionId, QuestionStatus>>;
    const queue = createReviewQueue(statuses, questionIds, reverse);

    expect(queue).not.toContain('javascript-event-loop');
    expect(queue).toContain('javascript-closures');
    expect(new Set(queue).size).toBe(queue.length);
    expect(queue).toEqual(createReviewQueue(statuses, questionIds, reverse));
  });

  it('limits review to the chosen plan', () => {
    expect(
      createReviewQueue({ 'javascript-closures': 'mastered' }, [
        'javascript-closures',
        'javascript-event-loop',
      ]),
    ).toEqual(['javascript-event-loop']);
  });
});

describe('createInterviewQueue', () => {
  const groups = catalog
    .slice(0, 3)
    .map((topic, index) => ({ ...topic, questions: topic.questions.slice(0, index + 1) }));

  it('rotates topics and skips exhausted groups without repeating a question', () => {
    const queue = createInterviewQueue(groups, 10, reverse);
    const topicOrder = queue.map((id) =>
      groups.findIndex(({ questions }) => questions.some((question) => id === question.id)),
    );
    expect(topicOrder).toEqual([2, 1, 0, 2, 1, 2]);
    expect(new Set(queue).size).toBe(6);
    expect(createInterviewQueue(groups, 4, reverse)).toEqual(queue.slice(0, 4));
    expect(createInterviewQueue([], 10)).toEqual([]);
    expect(createInterviewQueue(groups, 0)).toEqual([]);
  });
});
