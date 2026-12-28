import { describe, expect, it } from 'vitest';

import {
  catalog,
  filterQuestions,
  filterTopics,
  formatQuestionCount,
  getTopicProgress,
} from './knowledge-base';

describe('knowledge base model', () => {
  const javascriptTopic = catalog.find((topic) => topic.id === 'javascript');
  if (!javascriptTopic) throw new Error('Missing JavaScript topic');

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
    ).toEqual({ mastered: 2, total: javascriptTopic.questions.length });
  });

  it('combines a language alias, an exercise prompt, level and saved progress', () => {
    const options = {
      query: '  GOLANG   base[:2]  ',
      level: 'intermediate',
      filter: 'mastered',
      statuses: { 'go-slice-capacity': 'mastered' },
    } as const;
    const groups = filterTopics(catalog, options);
    expect(groups.map((group) => group.id)).toEqual(['go']);
    expect(groups.flatMap((group) => group.questions.map(({ id }) => id))).toEqual([
      'go-slice-capacity',
    ]);
    expect(filterTopics(catalog, { ...options, level: 'advanced' })).toEqual([]);
    expect(filterTopics(catalog, { ...options, statuses: {} })).toEqual([]);
  });

  it('finds a language in worked solutions and normalizes spelling in follow-ups', () => {
    const search = (query: string) =>
      filterTopics(catalog, { query, filter: 'all', statuses: {} }).flatMap((group) =>
        group.questions.map(({ id }) => id),
      );
    expect(search('JS pair([4')).toContain('coding-pair');
    expect(search('СОХРАНЁННОГО отсутствующего  нуля')).toContain('go-zero-values');
    expect(search('CSharp')).toContain('csharp-record');
    expect(search('Java')).toContain('java-string');
    expect(search('Java')).not.toContain('javascript-closures');
    expect(search('JDK PriorityQueue')).toContain('coding-kth');
    expect(search('Python Counter')).toContain('coding-anagrams');
    expect(search('Питон генератор')).toContain('python-iteration');
    expect(search('Rust E0502')).toContain('rust-borrowing');
  });

  it.each([
    ['JS closure', 'javascript-closures'],
    ['JS prototype chain', 'javascript-prototype-chain'],
    ['JS property descriptors', 'javascript-property-descriptors'],
    ['TS narrowing union types', 'typescript-narrowing'],
    ['TS generics constraints', 'typescript-generics'],
    ['TS structural typing', 'typescript-structural-typing'],
  ])('finds Russian lessons by the English interview term "%s"', (query, id) => {
    const groups = filterTopics(catalog, { query, filter: 'all', statuses: {} });
    expect(groups.flatMap((topic) => topic.questions.map((question) => question.id))).toContain(id);
  });

  it('uses Russian plural forms including the teens', () => {
    expect([0, 1, 2, 5, 11, 14, 21, 32].map(formatQuestionCount)).toEqual([
      '0 вопросов',
      '1 вопрос',
      '2 вопроса',
      '5 вопросов',
      '11 вопросов',
      '14 вопросов',
      '21 вопрос',
      '32 вопроса',
    ]);
  });
});
