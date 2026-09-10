import { shuffle } from 'es-toolkit/array';

import {
  getQuestionStatus,
  questionIds,
  type ProgressState,
  type QuestionId,
} from '@/entities/question';

type Randomize = <T>(items: readonly T[]) => T[];

export const createReviewQueue = (
  statuses: ProgressState['statuses'],
  randomize: Randomize = shuffle,
): readonly QuestionId[] => {
  const learningQuestions = [...questionIds].filter(
    (questionId) => getQuestionStatus(statuses, questionId) === 'learning',
  );

  return randomize(learningQuestions);
};
