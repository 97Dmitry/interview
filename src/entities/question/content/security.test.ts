import { describe, expect, it } from 'vitest';

import { securityTopic } from './security';

describe('securityTopic', () => {
  it('contains ten complete and uniquely identified questions', () => {
    expect(securityTopic.id).toBe('security');
    expect(securityTopic.questions).toHaveLength(10);
    expect(new Set(securityTopic.questions.map(({ id }) => id)).size).toBe(10);
    expect(
      securityTopic.questions.every(
        ({ summary, answer }) => summary.length >= 40 && answer.length >= 2,
      ),
    ).toBe(true);
  });
});
