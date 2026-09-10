import { describe, expect, it } from 'vitest';

import type { Question } from '../model/question';
import { getQuestionById, topics } from './topics';

const normalizeTitle = (title: string): string =>
  title
    .normalize('NFKC')
    .toLocaleLowerCase('ru-RU')
    .replaceAll('ё', 'е')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

describe('question catalog', () => {
  it('contains fourteen topics, ten questions each and globally unique ids and titles', () => {
    const questions: Question[] = [];
    for (const topic of topics) {
      questions.push(...topic.questions);
    }
    const normalizedTitles = questions.map(({ title }) => normalizeTitle(title));

    expect(topics).toHaveLength(14);
    expect(topics.every(({ questions }) => questions.length === 10)).toBe(true);
    expect(questions).toHaveLength(140);
    expect(new Set(topics.map(({ id }) => id)).size).toBe(14);
    expect(new Set(questions.map(({ id }) => id)).size).toBe(140);
    expect(new Set(normalizedTitles).size).toBe(140);
    expect(
      questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2),
    ).toBe(true);
  });

  it('finds a question by its literal id', () => {
    expect(getQuestionById('javascript-event-loop')?.title).toMatch(/event loop/i);
  });
});
