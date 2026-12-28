import {
  assertNever,
  getQuestionStatus,
  questionStatuses,
  topics,
  type AnswerBlock,
  type CodeLanguage,
  type ProgressState,
  type Question,
  type QuestionId,
  type QuestionLevel,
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

export const catalog: readonly CatalogTopic[] = topics;

type FilterOptions = Readonly<{
  query: string;
  filter: QuestionFilter;
  statuses: ProgressState['statuses'];
  level?: QuestionLevel | undefined;
  includedIds?: ReadonlySet<QuestionId> | undefined;
  topicName?: string;
}>;

const getBlockSearchText = (block: AnswerBlock): string => {
  switch (block.kind) {
    case 'paragraph':
    case 'note':
      return block.text;
    case 'list':
      return block.items.join(' ');
    case 'code':
      return `${block.language} ${aliases[block.language] ?? ''} ${block.code}`;
    case 'follow-up':
      return `${block.question} ${block.answer}`;
    case 'trace':
      return `${block.title} ${block.steps.flat().join(' ')}`;
    case 'visualization':
      return block.visualization.replace('-', ' ');
    default:
      return assertNever(block);
  }
};

const normalizeSearchText = (value: string): string =>
  value.normalize('NFKC').toLocaleLowerCase('ru-RU').replaceAll('ё', 'е').trim();

// The catalog is immutable. Only index the answers that a search actually touches.
const searchIndex = new WeakMap<Question, string>();

const getQuestionSearchText = (question: Question): string => {
  const cached = searchIndex.get(question);
  if (cached !== undefined) return cached;
  const text = normalizeSearchText(
    [
      question.title,
      question.summary,
      question.prompt && getBlockSearchText(question.prompt),
      ...question.answer.map(getBlockSearchText),
    ].join(' '),
  );
  searchIndex.set(question, text);
  return text;
};

// Match short technology names as words: "Java" must not include every JavaScript
// answer, "Go" should not match MongoDB, and "TS" should not match "requests".
const wholeWords = new Map(
  ['java', 'go', 'js', 'ts', 'ml', 'qa'].map(
    (word) => [word, new RegExp(`\\b${word}\\b`, 'u')] as const,
  ),
);

const containsTerm = (text: string, term: string) =>
  wholeWords.get(term)?.test(text) ?? text.includes(term);

export const filterQuestions = <T extends CatalogQuestion>(
  questions: readonly T[],
  { query, filter, statuses, level, includedIds, topicName = '' }: FilterOptions,
): readonly T[] => {
  const topicText = normalizeSearchText(topicName);
  const terms = normalizeSearchText(query)
    .split(/\s+/u)
    .filter((term) => !containsTerm(topicText, term));

  return questions.filter((question) => {
    if (includedIds && !includedIds.has(question.id)) return false;
    if (level !== undefined && level !== question.level) return false;
    if (filter !== 'all' && getQuestionStatus(statuses, question.id) !== filter) return false;
    return terms.every((term) => containsTerm(getQuestionSearchText(question), term));
  });
};

const aliases: Partial<Record<TopicId | CodeLanguage, string>> = {
  javascript: 'JS ECMAScript',
  typescript: 'TS',
  csharp: 'C Sharp CSharp C# dotnet',
  go: 'Golang',
  python: 'CPython Питон',
  java: 'JDK Джава',
  security: 'security',
  testing: 'testing QA',
  'qa-practice': 'testing тестирование тест-дизайн',
  'api-design': 'API design',
  'systems-analysis': 'System Analyst',
  'data-engineering': 'Data Engineering Data Engineer',
  analytics: 'Data Analyst Product Analytics',
  'machine-learning': 'ML AI Machine Learning',
  mobile: 'mobile',
  leadership: 'team lead тимлид',
  cloud: 'cloud',
  'operating-systems': 'Linux',
  'system-design': 'архитектура систем',
  'http-networking': 'networking',
};

export const filterTopics = (
  items: readonly CatalogTopic[],
  options: FilterOptions,
): readonly CatalogTopic[] =>
  items
    .map((topic) => ({
      ...topic,
      questions: filterQuestions(topic.questions, {
        ...options,
        topicName: `${topic.title} ${aliases[topic.id] ?? ''}`,
      }),
    }))
    .filter((topic) => topic.questions.length > 0);

export const countQuestions = (items: readonly CatalogTopic[]): number =>
  items.reduce((total, topic) => total + topic.questions.length, 0);

const pluralRules = new Intl.PluralRules('ru');

export const formatQuestionCount = (count: number): string => {
  const form = pluralRules.select(count);
  return `${count} ${form === 'one' ? 'вопрос' : form === 'few' ? 'вопроса' : 'вопросов'}`;
};

export const getTopicProgress = (
  topic: CatalogTopic,
  statuses: ProgressState['statuses'],
): Readonly<{ mastered: number; total: number }> => ({
  mastered: topic.questions.filter(({ id }) => getQuestionStatus(statuses, id) === 'mastered')
    .length,
  total: topic.questions.length,
});
