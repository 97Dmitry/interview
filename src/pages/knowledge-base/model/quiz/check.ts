import type { QuestionId } from '@/entities/question';

export type Choice = readonly [label: string, explanation: string];
export type Check = Readonly<{
  task: string;
  correct: Choice;
  alternatives: readonly [Choice, Choice];
}>;

// The key is the lesson to show after grading. The quiz poses a different example.
export type Checks = Readonly<Partial<Record<QuestionId, Check>>>;

export const check = (task: string, correct: Choice, first: Choice, second: Choice): Check => ({
  task,
  correct,
  alternatives: [first, second],
});
