import type { AnswerBlock, CodeBlock, CodeLanguage, TraceBlock } from '../model/question';

type Part = string | AnswerBlock;

/** Keep plain prose readable in the catalog; the renderer only receives typed blocks. */
export const explain = (...parts: [string, Part, ...Part[]]): readonly AnswerBlock[] =>
  parts.map((part) => (typeof part === 'string' ? { kind: 'paragraph', text: part } : part));

export const snippet = (language: CodeLanguage, code: string): CodeBlock => ({
  kind: 'code',
  language,
  code,
});

export const list = (...items: [string, string, ...string[]]): AnswerBlock => ({
  kind: 'list',
  items,
});

export const trace = (title: string, ...steps: TraceBlock['steps']): TraceBlock => ({
  kind: 'trace',
  title,
  steps,
});

export const warning = (text: string): AnswerBlock => ({ kind: 'note', tone: 'warning', text });

export const followUp = (question: string, answer: string): AnswerBlock => ({
  kind: 'follow-up',
  question,
  answer,
});
