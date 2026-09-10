import { flattenQuestions } from '../model/question';
import type { Question, Topic } from '../model/question';
import { backendTopic } from './backend';
import { algorithmsTopic } from './algorithms';
import { frontendTopic } from './frontend';
import { httpNetworkingTopic } from './http-networking';
import { javascriptTopic } from './javascript';
import { nestjsTopic } from './nestjs';
import { nodejsTopic } from './nodejs';
import { nosqlTopic } from './nosql';
import { reactTopic } from './react';
import { securityTopic } from './security';
import { sqlTopic } from './sql';
import { systemDesignTopic } from './system-design';
import { testingTopic } from './testing';
import { typescriptTopic } from './typescript';

export const topics = [
  backendTopic,
  frontendTopic,
  reactTopic,
  javascriptTopic,
  typescriptTopic,
  nodejsTopic,
  sqlTopic,
  nosqlTopic,
  httpNetworkingTopic,
  systemDesignTopic,
  nestjsTopic,
  testingTopic,
  securityTopic,
  algorithmsTopic,
] as const satisfies readonly Topic[];

export type TopicId = (typeof topics)[number]['id'];
export type QuestionId = (typeof topics)[number]['questions'][number]['id'];

const questions = flattenQuestions(topics);
const questionById = new Map<string, Question>(
  questions.map((question) => [question.id, question]),
);

export const questionIds: ReadonlySet<QuestionId> = new Set(
  questions.map(({ id }) => id as QuestionId),
);

export const getQuestionById = (questionId: QuestionId): Question | undefined =>
  questionById.get(questionId);

export const isTopicId = (value: string): value is TopicId => topics.some(({ id }) => id === value);

export const isQuestionId = (value: string): value is QuestionId =>
  questionIds.has(value as QuestionId);
