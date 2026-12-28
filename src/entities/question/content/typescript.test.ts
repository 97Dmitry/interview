import { describe, expect, it } from 'vitest';

import { typescriptTopic } from './typescript';

describe('typescriptTopic', () => {
  it('includes a worked example of input validation at the runtime boundary', () => {
    const validation = typescriptTopic.questions.find(({ id }) => id === 'typescript-runtime');
    expect(validation?.answer).toContainEqual(
      expect.objectContaining({
        kind: 'code',
        language: 'typescript',
        code: expect.stringContaining('value: unknown'),
      }),
    );
  });
});
