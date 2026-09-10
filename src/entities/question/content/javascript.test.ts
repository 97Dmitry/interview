import { describe, expect, it } from 'vitest';

import { javascriptTopic } from './javascript';

describe('javascriptTopic', () => {
  it('contains five complete questions and the event-loop visualization', () => {
    expect(javascriptTopic.questions).toHaveLength(5);
    expect(new Set(javascriptTopic.questions.map(({ id }) => id)).size).toBe(5);

    const eventLoop = javascriptTopic.questions.find(({ id }) => id === 'javascript-event-loop');
    expect(eventLoop?.answer).toContainEqual({
      kind: 'visualization',
      visualization: 'event-loop',
    });
  });
});
