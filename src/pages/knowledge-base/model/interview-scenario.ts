import { shuffle } from 'es-toolkit/array';

import type { QuestionId, TopicId } from '@/entities/question';

import type { PlanId, StudyPlan } from './study-plans';

// Two technical questions and one longer practical case. Resolve topics within
// the plan so language-specific subsets carry over to the interview.
const roleTopics: Record<PlanId, readonly [TopicId, TopicId, TopicId]> = {
  interview: ['git', 'algorithms', 'sql-practice'],
  frontend: ['javascript', 'react', 'live-coding'],
  node: ['typescript', 'nodejs', 'live-coding'],
  go: ['go', 'backend', 'live-coding'],
  rust: ['rust', 'operating-systems', 'live-coding'],
  dotnet: ['csharp', 'sql', 'live-coding'],
  python: ['python', 'http-networking', 'live-coding'],
  java: ['java', 'messaging', 'live-coding'],
  qa: ['testing', 'api-design', 'qa-practice'],
  analyst: ['systems-analysis', 'api-design', 'sql-practice'],
  product: ['analytics', 'sql', 'sql-practice'],
  data: ['data-engineering', 'messaging', 'sql-practice'],
  ml: ['machine-learning', 'analytics', 'live-coding'],
  mobile: ['mobile', 'http-networking', 'qa-practice'],
  platform: ['devops', 'cloud', 'sre'],
  design: ['system-design', 'software-design', 'design-cases'],
  lead: ['leadership', 'systems-analysis', 'design-cases'],
};

const experience = [
  'behavioral-failure',
  'behavioral-disagreement',
  'behavioral-feedback-receive',
  'behavioral-initiative',
] as const satisfies readonly QuestionId[];

const caseCriteria: Partial<Record<TopicId, string>> = {
  'live-coding':
    'Уточнили вход и результат? Объяснили инвариант, проверили пустой и граничный случаи, оценили время и память?',
  'sql-practice':
    'Что означает одна строка результата? Проверьте повторяющиеся ключи, NULL, отсутствие совпадений и порядок при равных значениях.',
  'qa-practice':
    'Какой риск вы проверяете, при каких условиях он проявится и по какому наблюдаемому результату вы примете решение?',
  'design-cases':
    'Назвали ограничения и масштаб? Проследили один запрос, разобрали сбой и объяснили цену выбранного решения?',
  sre: 'Разделили наблюдения и гипотезы? Назвали способ проверки, безопасное действие и критерий восстановления?',
};

export type InterviewStage = Readonly<{
  id: QuestionId;
  label: string;
  seconds: number;
  criteria: string;
}>;

type StageOptions = Readonly<{
  candidates: readonly QuestionId[];
  label: string;
  minutes: number;
  criteria: string;
}>;

export const getScenarioSchedule = (plan: StudyPlan): readonly StageOptions[] => {
  const technical = roleTopics[plan.id].map((id, index) => {
    const topic = plan.topics.find((step) => step.id === id);
    if (!topic?.questions.length) throw new Error(`Empty interview topic ${plan.id}/${id}`);
    const practical = index === 2;
    return {
      candidates: topic.questions.map((question) => question.id),
      label: `${practical ? 'Практика' : 'Техническая секция'} · ${topic.title}`,
      minutes: practical ? 15 : 4,
      criteria: practical
        ? (caseCriteria[id] ?? 'Объясните выбор решения и способ проверки.')
        : 'Дали прямой ответ, объяснили механизм на своём примере и назвали ограничение или контрпример?',
    };
  });

  return [
    {
      candidates: ['interview-intro'],
      label: 'Знакомство',
      minutes: 1,
      criteria:
        'Понятны ваша специализация, личный вклад и связь опыта с вакансией? Уложились бы в минуту?',
    },
    ...technical,
    {
      candidates: experience,
      label: 'Опыт работы',
      minutes: 4,
      criteria:
        'Уточнили контекст и свою ответственность? Опишите конкретное действие, измеримый или наблюдаемый результат и вывод.',
    },
    {
      candidates: ['interview-manager'],
      label: 'Вопросы команде',
      minutes: 2,
      criteria:
        'Проверьте два вопроса: помогут ли ответы принять решение и можно ли попросить недавний пример из работы команды?',
    },
  ];
};

export const createScenario = (
  schedule: readonly StageOptions[],
  timed: boolean,
): readonly InterviewStage[] =>
  schedule.map(({ candidates, label, minutes, criteria }) => {
    const id = shuffle(candidates)[0];
    if (!id) throw new Error(`Missing interview question for stage: ${label}`);
    return { id, label, criteria, seconds: timed ? minutes * 60 : 0 };
  });
