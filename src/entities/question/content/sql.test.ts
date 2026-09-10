import { describe, expect, it } from 'vitest';

import { sqlTopic } from './sql';

describe('sqlTopic', () => {
  it('contains five complete and uniquely identified questions', () => {
    expect(sqlTopic.questions).toHaveLength(5);
    expect(new Set(sqlTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(
      sqlTopic.questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2),
    ).toBe(true);
  });
});
