import { describe, expect, it } from 'vitest';

import { nestjsTopic } from './nestjs';

describe('nestjsTopic', () => {
  it('contains ten complete and uniquely identified questions', () => {
    expect(nestjsTopic.id).toBe('nestjs');
    expect(nestjsTopic.questions).toHaveLength(10);
    expect(new Set(nestjsTopic.questions.map(({ id }) => id)).size).toBe(10);
    expect(
      nestjsTopic.questions.every(
        ({ summary, answer }) => summary.length >= 40 && answer.length >= 2,
      ),
    ).toBe(true);
  });
});
