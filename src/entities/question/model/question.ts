export const questionStatuses = ['learning', 'mastered'] as const;

export type QuestionStatus = (typeof questionStatuses)[number];

export type CodeLanguage = 'javascript' | 'typescript' | 'sql' | 'json' | 'http' | 'text';

export type AnswerBlock =
  | Readonly<{ kind: 'paragraph'; text: string }>
  | Readonly<{ kind: 'list'; items: readonly string[] }>
  | Readonly<{ kind: 'code'; language: CodeLanguage; code: string }>
  | Readonly<{ kind: 'note'; tone: 'info' | 'warning'; text: string }>
  | Readonly<{ kind: 'visualization'; visualization: 'event-loop' }>;

export type Question = Readonly<{
  id: string;
  title: string;
  summary: string;
  answer: readonly AnswerBlock[];
}>;

export type Topic = Readonly<{
  id: string;
  title: string;
  description: string;
  questions: readonly Question[];
}>;

export const defineTopic = <const T extends Topic>(topic: T): T => topic;

export const flattenQuestions = (topics: readonly Topic[]): readonly Question[] =>
  topics.flatMap(({ questions }) => questions);

export const findQuestion = (topics: readonly Topic[], questionId: string): Question | undefined =>
  topics.flatMap(({ questions }) => questions).find(({ id }) => id === questionId);

export const assertNever = (value: never): never => {
  throw new Error(`Unexpected question model variant: ${String(value)}`);
};
