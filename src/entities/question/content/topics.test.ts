import { describe, expect, it } from 'vitest';

import { flattenQuestions, questionLevels, type Topic } from '../model/question';
import { getQuestionById, questionIds, topics } from './topics';

const normalizeTitle = (title: string): string =>
  title
    .normalize('NFKC')
    .toLocaleLowerCase('ru-RU')
    .replaceAll('ё', 'е')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

describe('question catalog', () => {
  it('uses URL-safe slugs and globally unique identifiers and titles', () => {
    const questions = flattenQuestions(topics);
    const normalizedTitles = questions.map(({ title }) => normalizeTitle(title));
    expect(new Set(topics.map(({ id }) => id)).size).toBe(topics.length);
    expect(questionIds.size).toBe(questions.length);
    expect(new Set(normalizedTitles).size).toBe(questions.length);
    for (const { id } of [...topics, ...questions]) {
      expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
    }
  });

  it.each<readonly [Topic]>(topics.map((topic) => [topic] as const))(
    'includes complete, searchable explanations for $0.id',
    (topic) => {
      expect(topic.resources?.length).toBeGreaterThanOrEqual(2);
      for (const { url, label } of topic.resources ?? []) {
        expect(new URL(url).protocol).toBe('https:');
        expect(label.trim()).not.toBe('');
      }
      expect(topic.questions.length).toBeGreaterThanOrEqual(10);
      expect(new Set(topic.questions.map(({ level }) => level))).toEqual(new Set(questionLevels));
      for (const question of topic.questions) {
        expect(question.summary.trim().length).toBeGreaterThanOrEqual(40);
        expect(question.answer.length).toBeGreaterThanOrEqual(2);
        expect(question.answer.some((part) => part.kind === 'paragraph')).toBe(true);
        expect(question.prompt?.code.trim()).not.toBe('');
        for (const block of question.answer.filter((part) => part.kind === 'code')) {
          expect(block.code.trim()).not.toBe('');
        }
        for (const block of question.answer.filter((part) => part.kind === 'trace')) {
          expect(block.steps.flat().every((field) => field.trim().length > 0)).toBe(true);
        }
        const prompts = question.answer.filter((part) => part.kind === 'follow-up');
        expect(prompts.length).toBeGreaterThan(0);
        for (const block of prompts) {
          expect(block.question.trim()).toMatch(/\?$/u);
          expect(block.answer.trim().length).toBeGreaterThan(30);
        }
      }
    },
  );

  it.each(['javascript', 'typescript', 'go', 'rust', 'csharp'])(
    'covers %s at all levels with code exercises and references',
    (id) => {
      const topic: Topic | undefined = topics.find((topic) => topic.id === id);
      expect(topic?.questions.length).toBeGreaterThanOrEqual(24);
      expect(topic?.questions.some(({ prompt }) => prompt?.language === id)).toBe(true);
      expect(topic?.resources?.length).toBeGreaterThanOrEqual(2);
    },
  );

  it('finds a question by its literal id', () => {
    expect(getQuestionById('javascript-event-loop')?.title).toMatch(/event loop/i);
  });
});
