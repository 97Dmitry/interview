import { describe, expect, it } from 'vitest';

import { topics } from '@/entities/question';

import { filterQuestions, getTopicProgress } from './knowledge-base';

describe('knowledge base model', () => {
  const javascriptTopic = topics[3];

  it('searches across the question content', () => {
    expect(
      filterQuestions(javascriptTopic.questions, {
        query: 'microtask',
        filter: 'all',
        statuses: {},
      }).map(({ id }) => id),
    ).toEqual(['javascript-event-loop']);
  });

  it('filters questions by their effective status', () => {
    expect(
      filterQuestions(javascriptTopic.questions, {
        query: '',
        filter: 'mastered',
        statuses: { 'javascript-closures': 'mastered' },
      }).map(({ id }) => id),
    ).toEqual(['javascript-closures']);
  });

  it('counts mastered questions within a topic', () => {
    expect(
      getTopicProgress(javascriptTopic, {
        'javascript-event-loop': 'mastered',
        'javascript-closures': 'mastered',
      }),
    ).toEqual({ mastered: 2, total: 5 });
  });
});
