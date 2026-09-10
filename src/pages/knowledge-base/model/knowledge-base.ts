import {
  assertNever,
  getQuestionStatus,
  questionStatuses,
  type AnswerBlock,
  type ProgressState,
  type Question,
  type QuestionId,
  type Topic,
  type TopicId,
} from '@/entities/question';

export const questionFilters = ['all', ...questionStatuses] as const;

export type QuestionFilter = (typeof questionFilters)[number];

export type CatalogQuestion = Question & Readonly<{ id: QuestionId }>;

export type CatalogTopic = Omit<Topic, 'id' | 'questions'> &
  Readonly<{
    id: TopicId;
    questions: readonly CatalogQuestion[];
  }>;

type FilterOptions = Readonly<{
  query: string;
  filter: QuestionFilter;
  statuses: ProgressState['statuses'];
}>;

const getBlockSearchText = (block: AnswerBlock): string => {
  switch (block.kind) {
    case 'paragraph':
    case 'note':
      return block.text;
    case 'list':
      return block.items.join(' ');
    case 'code':
      return block.code;
    case 'visualization':
      return block.visualization.replace('-', ' ');
    default:
      return assertNever(block);
  }
};

const normalizeSearchText = (value: string): string => value.toLocaleLowerCase('ru-RU').trim();

const getQuestionSearchText = (question: Question): string =>
  normalizeSearchText(
    [question.title, question.summary, ...question.answer.map(getBlockSearchText)].join(' '),
  );

export const filterQuestions = <T extends CatalogQuestion>(
  questions: readonly T[],
  { query, filter, statuses }: FilterOptions,
): readonly T[] => {
  const normalizedQuery = normalizeSearchText(query);

  return questions.filter((question) => {
    const matchesQuery =
      normalizedQuery.length === 0 || getQuestionSearchText(question).includes(normalizedQuery);
    const matchesStatus = filter === 'all' || getQuestionStatus(statuses, question.id) === filter;

    return matchesQuery && matchesStatus;
  });
};

export const getTopicProgress = (
  topic: CatalogTopic,
  statuses: ProgressState['statuses'],
): Readonly<{ mastered: number; total: number }> => ({
  mastered: topic.questions.filter(({ id }) => getQuestionStatus(statuses, id) === 'mastered')
    .length,
  total: topic.questions.length,
});
