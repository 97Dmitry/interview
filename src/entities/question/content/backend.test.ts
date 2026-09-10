import { describe, expect, it } from 'vitest';

import { backendTopic } from './backend';

describe('backendTopic', () => {
  it('contains five complete and uniquely identified questions', () => {
    expect(backendTopic.questions).toHaveLength(5);
    expect(new Set(backendTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(
      backendTopic.questions.every(
        ({ summary, answer }) => summary.length >= 40 && answer.length >= 2,
      ),
    ).toBe(true);
  });
});
