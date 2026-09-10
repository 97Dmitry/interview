import { describe, expect, it } from 'vitest';

import { frontendTopic } from './frontend';

describe('frontendTopic', () => {
  it('contains five complete and uniquely identified questions', () => {
    expect(frontendTopic.questions).toHaveLength(5);
    expect(new Set(frontendTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(
      frontendTopic.questions.every(
        ({ summary, answer }) => summary.length >= 40 && answer.length >= 2,
      ),
    ).toBe(true);
  });
});
