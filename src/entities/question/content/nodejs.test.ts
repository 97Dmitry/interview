import { describe, expect, it } from 'vitest';

import { nodejsTopic } from './nodejs';

describe('nodejsTopic', () => {
  it('contains five complete and uniquely identified questions', () => {
    expect(nodejsTopic.questions).toHaveLength(5);
    expect(new Set(nodejsTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(
      nodejsTopic.questions.every(
        ({ summary, answer }) => summary.length >= 40 && answer.length >= 2,
      ),
    ).toBe(true);
  });
});
