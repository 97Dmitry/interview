import { shuffle } from 'es-toolkit/array';

import { getQuestionById, type Question, type QuestionId } from '@/entities/question';

import { applicationChecks } from './applications';
import type { Check, Choice } from './check';
import { engineeringChecks } from './engineering';
import { languageChecks } from './languages';
import { practiceChecks } from './practice';
import { professionChecks } from './professions';

// Each file covers a subset, but the combined bank must cover the whole catalog.
const checks: Readonly<Record<QuestionId, Check>> = {
  ...applicationChecks,
  ...engineeringChecks,
  ...languageChecks,
  ...practiceChecks,
  ...professionChecks,
};

export type QuizItem = Readonly<{
  id: QuestionId;
  lesson: Question;
  check: Check;
  choices: readonly Choice[];
}>;

export const prepareItem = (id: QuestionId): QuizItem => {
  const check = checks[id];
  const lesson = getQuestionById(id);
  if (!lesson) throw new Error(`Missing lesson: ${id}`);
  return { id, check, lesson, choices: shuffle([check.correct, ...check.alternatives]) };
};

export const prepareQuiz = (ids: readonly QuestionId[]): readonly QuizItem[] =>
  ids.map(prepareItem);
