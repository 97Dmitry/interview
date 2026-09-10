import { describe, expect, it } from 'vitest';

import { nosqlTopic } from './nosql';

describe('nosqlTopic', () => {
  it('contains five complete and uniquely identified questions', () => {
    expect(nosqlTopic.questions).toHaveLength(5);
    expect(new Set(nosqlTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(
      nosqlTopic.questions.every(
        ({ summary, answer }) => summary.length >= 40 && answer.length >= 2,
      ),
    ).toBe(true);
  });
});
