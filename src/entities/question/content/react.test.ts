import { describe, expect, it } from 'vitest';

import { reactTopic } from './react';

describe('reactTopic', () => {
  it('contains five complete and uniquely identified questions', () => {
    expect(reactTopic.questions).toHaveLength(5);
    expect(new Set(reactTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(
      reactTopic.questions.every(
        ({ summary, answer }) => summary.length >= 40 && answer.length >= 2,
      ),
    ).toBe(true);
  });
});
