import { describe, expect, it } from 'vitest';

import { javascriptTopic } from './javascript';

describe('javascriptTopic', () => {
  it('retains the interactive event-loop visualization', () => {
    const eventLoop = javascriptTopic.questions.find(({ id }) => id === 'javascript-event-loop');
    expect(eventLoop?.answer).toContainEqual({
      kind: 'visualization',
      visualization: 'event-loop',
    });
  });
});
