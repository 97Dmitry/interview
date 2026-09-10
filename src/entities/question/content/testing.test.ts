import { describe, expect, it } from 'vitest';

import { testingTopic } from './testing';

describe('testingTopic', () => {
  it('contains ten complete and uniquely identified questions', () => {
    expect(testingTopic.id).toBe('testing');
    expect(testingTopic.questions).toHaveLength(10);
    expect(new Set(testingTopic.questions.map(({ id }) => id)).size).toBe(10);
    expect(
      testingTopic.questions.every(
        ({ summary, answer }) => summary.length >= 40 && answer.length >= 2,
      ),
    ).toBe(true);
  });
});
