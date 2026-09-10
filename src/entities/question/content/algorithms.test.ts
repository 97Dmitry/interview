import { describe, expect, it } from 'vitest';

import { algorithmsTopic } from './algorithms';

describe('algorithmsTopic', () => {
  it('contains ten complete and uniquely identified questions', () => {
    expect(algorithmsTopic.id).toBe('algorithms');
    expect(algorithmsTopic.questions).toHaveLength(10);
    expect(new Set(algorithmsTopic.questions.map(({ id }) => id)).size).toBe(10);
    expect(
      algorithmsTopic.questions.every(
        ({ summary, answer }) => summary.length >= 40 && answer.length >= 2,
      ),
    ).toBe(true);
  });
});
