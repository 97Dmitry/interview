export const questionStatuses = ['learning', 'mastered'] as const;

export type QuestionStatus = (typeof questionStatuses)[number];

export const questionLevels = ['basic', 'intermediate', 'advanced'] as const;
export type QuestionLevel = (typeof questionLevels)[number];

export const levelLabels: Record<QuestionLevel, string> = {
  basic: 'Базовый',
  intermediate: 'Средний',
  advanced: 'Продвинутый',
};

export type CodeLanguage =
  | 'javascript'
  | 'typescript'
  | 'go'
  | 'rust'
  | 'csharp'
  | 'python'
  | 'java'
  | 'html'
  | 'css'
  | 'sql'
  | 'json'
  | 'http'
  | 'text';

export type CodeBlock = Readonly<{ kind: 'code'; language: CodeLanguage; code: string }>;

export type TraceStep = readonly [operation: string, state: string, explanation: string];
export type TraceBlock = Readonly<{
  kind: 'trace';
  title: string;
  steps: readonly [TraceStep, TraceStep, ...TraceStep[]];
}>;

export type AnswerBlock =
  | Readonly<{ kind: 'paragraph'; text: string }>
  | Readonly<{ kind: 'list'; items: readonly string[] }>
  | CodeBlock
  | TraceBlock
  | Readonly<{ kind: 'note'; tone: 'info' | 'warning'; text: string }>
  | Readonly<{ kind: 'follow-up'; question: string; answer: string }>
  | Readonly<{ kind: 'visualization'; visualization: 'event-loop' }>;

export type Question = Readonly<{
  id: string;
  level: QuestionLevel;
  title: string;
  summary: string;
  prompt?: CodeBlock;
  answer: readonly AnswerBlock[];
}>;

export type Topic = Readonly<{
  id: string;
  title: string;
  description: string;
  resources?: readonly Readonly<{ label: string; url: `https://${string}` }>[];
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
