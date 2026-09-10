import { describe, expect, it } from 'vitest';

import type { Question } from '../model/question';
import { systemDesignTopic } from './system-design';
import { getQuestionById, topics } from './topics';

describe('question catalog', () => {
  it('contains ten topics, five questions each and globally unique ids', () => {
    const questions: Question[] = [];
    for (const topic of topics) {
      questions.push(...topic.questions);
    }

    expect(topics).toHaveLength(10);
    expect(topics.every(({ questions }) => questions.length === 5)).toBe(true);
    expect(questions).toHaveLength(50);
    expect(new Set(topics.map(({ id }) => id)).size).toBe(10);
    expect(new Set(questions.map(({ id }) => id)).size).toBe(50);
    expect(
      questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2),
    ).toBe(true);
  });

  it('finds a question by its literal id', () => {
    expect(getQuestionById('javascript-event-loop')?.title).toMatch(/event loop/i);
  });

  it('keeps the system design topic complete', () => {
    expect(systemDesignTopic.questions).toHaveLength(5);
  });
});
