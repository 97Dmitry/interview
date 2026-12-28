import { describe, expect, it } from 'vitest';

import { defineTopic, findQuestion, flattenQuestions } from './question';

const topic = defineTopic({
  id: 'sample',
  title: 'Sample',
  description: 'Sample topic',
  questions: [
    {
      id: 'sample-one',
      level: 'basic',
      title: 'One?',
      summary: 'First summary',
      answer: [{ kind: 'paragraph', text: 'First answer' }],
    },
    {
      id: 'sample-two',
      level: 'advanced',
      title: 'Two?',
      summary: 'Second summary',
      answer: [{ kind: 'paragraph', text: 'Second answer' }],
    },
  ],
});

describe('question model', () => {
  it('flattens topics without changing question order', () => {
    expect(flattenQuestions([topic]).map(({ id }) => id)).toEqual(['sample-one', 'sample-two']);
  });

  it('finds an existing question and returns undefined for an unknown id', () => {
    expect(findQuestion([topic], 'sample-two')?.title).toBe('Two?');
    expect(findQuestion([topic], 'missing')).toBeUndefined();
  });
});
