import { flattenQuestions } from '../model/question';
import type { Question, Topic } from '../model/question';
import { algorithmsTopic } from './algorithms';
import { analyticsTopic } from './analytics';
import { apiDesignTopic } from './api-design';
import { backendTopic } from './backend';
import { behavioralTopic } from './behavioral';
import { cloudTopic } from './cloud';
import { csharpTopic } from './csharp';
import { dataEngineeringTopic } from './data-engineering';
import { designCasesTopic } from './design-cases';
import { devopsTopic } from './devops';
import { frontendTopic } from './frontend';
import { gitTopic } from './git';
import { goTopic } from './go';
import { htmlCssTopic } from './html-css';
import { httpNetworkingTopic } from './http-networking';
import { interviewTopic } from './interview';
import { javaTopic } from './java';
import { javascriptTopic } from './javascript';
import { leadershipTopic } from './leadership';
import { liveCodingTopic } from './live-coding';
import { machineLearningTopic } from './machine-learning';
import { messagingTopic } from './messaging';
import { mobileTopic } from './mobile';
import { nestjsTopic } from './nestjs';
import { nodejsTopic } from './nodejs';
import { nosqlTopic } from './nosql';
import { operatingSystemsTopic } from './operating-systems';
import { pythonTopic } from './python';
import { qaPracticeTopic } from './qa-practice';
import { reactTopic } from './react';
import { rustTopic } from './rust';
import { securityTopic } from './security';
import { softwareDesignTopic } from './software-design';
import { sqlTopic } from './sql';
import { sqlPracticeTopic } from './sql-practice';
import { sreTopic } from './sre';
import { systemDesignTopic } from './system-design';
import { systemsAnalysisTopic } from './systems-analysis';
import { testingTopic } from './testing';
import { typescriptTopic } from './typescript';

export const topics = [
  backendTopic,
  frontendTopic,
  reactTopic,
  javascriptTopic,
  typescriptTopic,
  goTopic,
  rustTopic,
  csharpTopic,
  pythonTopic,
  javaTopic,
  nodejsTopic,
  sqlTopic,
  nosqlTopic,
  httpNetworkingTopic,
  systemDesignTopic,
  nestjsTopic,
  testingTopic,
  securityTopic,
  algorithmsTopic,
  interviewTopic,
  behavioralTopic,
  liveCodingTopic,
  sqlPracticeTopic,
  designCasesTopic,
  softwareDesignTopic,
  operatingSystemsTopic,
  gitTopic,
  devopsTopic,
  messagingTopic,
  sreTopic,
  htmlCssTopic,
  apiDesignTopic,
  qaPracticeTopic,
  systemsAnalysisTopic,
  dataEngineeringTopic,
  analyticsTopic,
  machineLearningTopic,
  cloudTopic,
  mobileTopic,
  leadershipTopic,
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
