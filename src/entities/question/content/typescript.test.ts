import { describe, expect, it } from 'vitest';

import { typescriptTopic } from './typescript';

describe('typescriptTopic', () => {
  it('contains five complete and uniquely identified questions', () => {
    expect(typescriptTopic.questions).toHaveLength(5);
    expect(new Set(typescriptTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(
      typescriptTopic.questions.every(
        ({ summary, answer }) => summary.length >= 40 && answer.length >= 2,
      ),
    ).toBe(true);
  });
});
