import {
  getQuestionStatus,
  type CodeLanguage,
  type ProgressState,
  type TopicId,
} from '@/entities/question';

import { catalog, type CatalogTopic } from './knowledge-base';

const topicById = new Map(catalog.map((topic) => [topic.id, topic]));

const getTopic = (id: TopicId): CatalogTopic => {
  const topic = topicById.get(id);
  if (!topic) throw new Error(`Missing catalog topic: ${id}`);
  return topic;
};

type Section = Readonly<{ title: string; topics: readonly CatalogTopic[] }>;

const section = (title: string, ...ids: TopicId[]): Section => ({
  title,
  topics: ids.map(getTopic),
});

export const catalogSections = [
  section('Собеседование', 'interview', 'behavioral', 'leadership'),
  section('Языки', 'javascript', 'typescript', 'go', 'rust', 'csharp', 'python', 'java'),
  section(
    'Приложения и веб',
    'backend',
    'frontend',
    'html-css',
    'react',
    'nodejs',
    'nestjs',
    'mobile',
    'http-networking',
    'api-design',
    'security',
  ),
  section('Практика', 'live-coding', 'sql-practice', 'design-cases', 'qa-practice'),
  section(
    'Основы разработки',
    'algorithms',
    'software-design',
    'operating-systems',
    'git',
    'testing',
  ),
  section('Данные и архитектура', 'sql', 'nosql', 'messaging', 'system-design'),
  section(
    'Аналитика и ML',
    'systems-analysis',
    'analytics',
    'data-engineering',
    'machine-learning',
  ),
  section('Инфраструктура', 'devops', 'cloud', 'sre'),
];

const plan = <const Id extends string>(
  id: Id,
  title: string,
  goal: string,
  ids: readonly TopicId[],
  languages?: readonly CodeLanguage[],
) => ({
  id,
  title,
  goal,
  topics: ids.map((topicId) => {
    const topic = getTopic(topicId);
    // A language-specific plan should not ask a Go candidate to fix a C# task.
    if (topicId !== 'live-coding' || !languages) return topic;
    return {
      ...topic,
      questions: topic.questions.filter(({ answer }) =>
        answer.some((block) => block.kind === 'code' && languages.includes(block.language)),
      ),
    };
  }),
});

const serviceTopics = [
  'backend',
  'http-networking',
  'api-design',
  'sql',
  'messaging',
  'testing',
  'security',
  'system-design',
  'design-cases',
  'behavioral',
] as const;

export const studyPlans = [
  plan(
    'interview',
    'Первое интервью',
    'Подготовьте рассказ о себе, пройдите техническую секцию и разберите вопросы к команде.',
    [
      'interview',
      'behavioral',
      'git',
      'algorithms',
      'live-coding',
      'testing',
      'http-networking',
      'sql',
      'sql-practice',
    ],
  ),
  plan(
    'frontend',
    'Frontend · React',
    'От устройства языка и браузера до компонентов, доступности и диагностики интерфейса.',
    [
      'javascript',
      'typescript',
      'html-css',
      'frontend',
      'react',
      'http-networking',
      'security',
      'testing',
      'algorithms',
      'live-coding',
      'behavioral',
      'interview',
    ],
    ['javascript', 'typescript'],
  ),
  plan(
    'node',
    'Backend · Node.js',
    'Свяжите асинхронный код с работой сервиса, базой данных и надёжной доставкой сообщений.',
    ['javascript', 'typescript', 'nodejs', 'nestjs', 'live-coding', ...serviceTopics],
    ['javascript', 'typescript'],
  ),
  plan(
    'go',
    'Backend · Go',
    'От срезов и каналов до конкурентного сервиса с ограниченным временем ответа.',
    ['go', 'operating-systems', 'algorithms', 'live-coding', ...serviceTopics],
    ['go'],
  ),
  plan(
    'rust',
    'Системная разработка · Rust',
    'Объясните владение, смоделируйте ошибки и обоснуйте безопасный обмен данными между потоками.',
    [
      'rust',
      'operating-systems',
      'algorithms',
      'live-coding',
      'software-design',
      'testing',
      'http-networking',
      'messaging',
      'system-design',
      'sre',
      'behavioral',
    ],
    ['rust'],
  ),
  plan(
    'dotnet',
    'Backend · C# и .NET',
    'Потренируйте проектирование контрактов, асинхронный код и согласованную работу с данными.',
    ['csharp', 'software-design', 'live-coding', ...serviceTopics],
    ['csharp'],
  ),
  plan(
    'python',
    'Backend · Python',
    'Объясните модель объектов, проверьте граничные случаи в коде и оцените ограничения конкурентного сервиса.',
    ['python', 'algorithms', 'live-coding', 'operating-systems', ...serviceTopics],
    ['python'],
  ),
  plan(
    'java',
    'Backend · Java',
    'От контрактов классов, коллекций и модели памяти JVM до проектирования серверной части.',
    ['java', 'software-design', 'algorithms', 'live-coding', ...serviceTopics],
    ['java'],
  ),
  plan(
    'qa',
    'Тестирование · QA',
    'Переведите требования в проверяемые сценарии, локализуйте сбой и определите границы автоматизации.',
    [
      'testing',
      'qa-practice',
      'systems-analysis',
      'http-networking',
      'api-design',
      'frontend',
      'backend',
      'sql',
      'sql-practice',
      'security',
      'git',
      'devops',
      'behavioral',
    ],
  ),
  plan(
    'analyst',
    'Системный аналитик',
    'Опишите процесс, договоритесь о критериях приёмки и спроектируйте обмен данными между сервисами.',
    [
      'systems-analysis',
      'http-networking',
      'api-design',
      'sql',
      'sql-practice',
      'messaging',
      'qa-practice',
      'design-cases',
      'behavioral',
      'interview',
    ],
  ),
  plan(
    'product',
    'Продуктовый аналитик',
    'Определите метрику, подготовьте данные и объясните результат эксперимента с учётом ограничений.',
    [
      'analytics',
      'sql',
      'sql-practice',
      'data-engineering',
      'systems-analysis',
      'behavioral',
      'interview',
    ],
  ),
  plan(
    'data',
    'Инженер данных',
    'Пройдите путь от изменений в источнике до потоковой обработки, витрин и контроля качества.',
    [
      'sql',
      'sql-practice',
      'python',
      'live-coding',
      'data-engineering',
      'messaging',
      'nosql',
      'analytics',
      'cloud',
      'sre',
      'system-design',
      'behavioral',
    ],
    ['python'],
  ),
  plan(
    'ml',
    'Машинное обучение',
    'Обоснуйте разбиение выборки и метрики, разберите ошибки модели и спроектируйте её эксплуатацию.',
    [
      'analytics',
      'machine-learning',
      'python',
      'live-coding',
      'sql',
      'sql-practice',
      'data-engineering',
      'api-design',
      'testing',
      'sre',
      'behavioral',
    ],
    ['python'],
  ),
  plan(
    'mobile',
    'Мобильная разработка',
    'Разберите жизненный цикл приложения, работу без сети, синхронизацию, надёжность и выпуск.',
    [
      'mobile',
      'operating-systems',
      'http-networking',
      'api-design',
      'security',
      'sql',
      'software-design',
      'testing',
      'qa-practice',
      'behavioral',
    ],
  ),
  plan(
    'platform',
    'DevOps · SRE',
    'Проследите путь изменения от коммита до релиза и отработайте реакции на отказы.',
    [
      'operating-systems',
      'git',
      'http-networking',
      'devops',
      'cloud',
      'sre',
      'security',
      'messaging',
      'system-design',
      'design-cases',
      'behavioral',
    ],
  ),
  plan(
    'design',
    'Архитектура · Senior',
    'Разберите ограничения продукта, оцените нагрузку и защитите решение при изменении требований.',
    [
      'software-design',
      'system-design',
      'design-cases',
      'sql',
      'nosql',
      'messaging',
      'security',
      'cloud',
      'sre',
      'behavioral',
      'interview',
    ],
  ),
  plan(
    'lead',
    'Технический руководитель',
    'Свяжите инженерные решения с целями команды, рисками поставки и развитием сотрудников.',
    [
      'leadership',
      'behavioral',
      'systems-analysis',
      'analytics',
      'software-design',
      'system-design',
      'design-cases',
      'devops',
      'sre',
      'interview',
    ],
  ),
] as const;

export type StudyPlan = (typeof studyPlans)[number];
export type PlanId = StudyPlan['id'];

export const getPlan = (id: string | undefined): StudyPlan | undefined =>
  studyPlans.find((item) => item.id === id);

export const getNextTopic = (items: readonly CatalogTopic[], statuses: ProgressState['statuses']) =>
  items.find((topic) =>
    topic.questions.some(({ id }) => getQuestionStatus(statuses, id) === 'learning'),
  );
