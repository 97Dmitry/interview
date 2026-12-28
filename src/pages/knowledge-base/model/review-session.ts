import { shuffle } from 'es-toolkit/array';

import {
  getQuestionStatus,
  questionIds,
  type ProgressState,
  type QuestionId,
} from '@/entities/question';

import type { CatalogTopic } from './knowledge-base';

type Randomize = <T>(items: readonly T[]) => T[];

export const createReviewQueue = (
  statuses: ProgressState['statuses'],
  candidates: Iterable<QuestionId> = questionIds,
  randomize: Randomize = shuffle,
): readonly QuestionId[] => {
  const learningQuestions = [...candidates].filter(
    (questionId) => getQuestionStatus(statuses, questionId) === 'learning',
  );

  return randomize(learningQuestions);
};

// Take one question per topic before giving any topic a second turn.
export const createInterviewQueue = (
  topics: readonly CatalogTopic[],
  limit: number,
  randomize: Randomize = shuffle,
): readonly QuestionId[] => {
  const groups = randomize(topics).map(({ questions }) => randomize(questions));
  const queue: QuestionId[] = [];
  for (let round = 0; queue.length < limit; round++) {
    const previousSize = queue.length;
    for (const group of groups) {
      const question = group[round];
      if (question) queue.push(question.id);
      if (queue.length === limit) break;
    }
    if (queue.length === previousSize) break;
  }
  return queue;
};
