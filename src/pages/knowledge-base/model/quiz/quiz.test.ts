import { describe, expect, it } from 'vitest';

import { questionIds } from '@/entities/question';

import { applicationChecks } from './applications';
import { engineeringChecks } from './engineering';
import { languageChecks } from './languages';
import { practiceChecks } from './practice';
import { professionChecks } from './professions';
import { prepareQuiz } from './quiz';

describe('self-check exercises', () => {
  it('keeps each task attached to exactly one lesson and explains all three distinct choices', () => {
    const ids = [
      applicationChecks,
      engineeringChecks,
      languageChecks,
      practiceChecks,
      professionChecks,
    ].flatMap((group) => Object.keys(group));
    expect([...questionIds].toSorted()).toEqual(ids.toSorted());
    const items = prepareQuiz([...questionIds]);
    expect(new Set(items.map(({ check }) => check.task)).size).toBe(questionIds.size);
    for (const { id, check, lesson, choices } of items) {
      expect(lesson.id).toBe(id);
      expect(check.task).not.toBe(lesson.title);
      expect(check.task.trim().length).toBeGreaterThan(20);
      expect(choices).toHaveLength(3);
      expect(new Set(choices.map(([label]) => label.trim().toLowerCase())).size).toBe(3);
      expect(new Set(choices.map(([, reason]) => reason.trim())).size).toBe(3);
      expect(choices.filter((choice) => choice === check.correct)).toHaveLength(1);
      for (const [label, explanation] of choices) {
        expect(label.trim()).not.toBe('');
        expect(explanation.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it('preserves the requested lesson order and only shuffles choices', () => {
    const ids = ['go-slice-capacity', 'javascript-event-loop'] as const;
    expect(prepareQuiz(ids).map(({ id }) => id)).toEqual(ids);
    expect(prepareQuiz([])).toEqual([]);
  });
});
