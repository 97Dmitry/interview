export type EventLoopArea = 'call-stack' | 'web-apis' | 'microtasks' | 'tasks' | 'output';

export type EventLoopStep = Readonly<{
  id: string;
  title: string;
  explanation: string;
  callStack: readonly string[];
  webApis: readonly string[];
  microtasks: readonly string[];
  tasks: readonly string[];
  output: readonly string[];
  activeAreas: readonly EventLoopArea[];
}>;

export type AreaState = Readonly<{
  id: EventLoopArea;
  label: string;
  items: readonly string[];
  active: boolean;
}>;

export const getAreaStates = (step: EventLoopStep): readonly AreaState[] => {
  const area = (id: EventLoopArea, label: string, items: readonly string[]): AreaState => ({
    id,
    label,
    items,
    active: step.activeAreas.includes(id),
  });
  return [
    area('call-stack', 'Стек вызовов', step.callStack),
    area('web-apis', 'Среда браузера', step.webApis),
    area('microtasks', 'Очередь микрозадач', step.microtasks),
    area('tasks', 'Очередь задач', step.tasks),
    area('output', 'Консоль', step.output),
  ];
};

export const eventLoopSteps = [
  {
    id: 'script-start',
    title: 'Запуск скрипта',
    explanation:
      'Браузер начинает выполнять скрипт в рамках текущей задачи. В стеке вызовов появляется контекст скрипта.',
    callStack: ['global script'],
    webApis: [],
    microtasks: [],
    tasks: [],
    output: [],
    activeAreas: ['call-stack'],
  },
  {
    id: 'log-a',
    title: 'Синхронный вывод A',
    explanation:
      'Первый console.log выполняется сразу. В консоли появляется A, и управление возвращается скрипту.',
    callStack: ["console.log('A')", 'global script'],
    webApis: [],
    microtasks: [],
    tasks: [],
    output: ['A'],
    activeAreas: ['call-stack', 'output'],
  },
  {
    id: 'schedule-timer',
    title: 'Регистрация таймера',
    explanation:
      'Браузер регистрирует таймер. Когда задержка истечёт, обработчик B попадёт в очередь задач. Даже при нулевой задержке он не прервёт скрипт.',
    callStack: ['global script'],
    webApis: ['setTimeout(…, 0)'],
    microtasks: [],
    tasks: [],
    output: ['A'],
    activeAreas: ['web-apis'],
  },
  {
    id: 'schedule-promise',
    title: 'Обработчик Promise попадает в очередь',
    explanation:
      'Promise уже выполнен, поэтому обработчик C сразу становится микрозадачей. Считаем, что к этому моменту таймер тоже готов. Даже если он будет готов позже, порядок вывода останется тем же.',
    callStack: ['global script'],
    webApis: [],
    microtasks: ['Promise reaction → C'],
    tasks: ['timer callback → B'],
    output: ['A'],
    activeAreas: ['microtasks'],
  },
  {
    id: 'schedule-microtask',
    title: 'Добавление queueMicrotask',
    explanation:
      'В той же очереди появляется микрозадача D. Она встала за C, поэтому выполнится второй.',
    callStack: ['global script'],
    webApis: [],
    microtasks: ['Promise reaction → C', 'queueMicrotask → D'],
    tasks: ['timer callback → B'],
    output: ['A'],
    activeAreas: ['microtasks'],
  },
  {
    id: 'log-e',
    title: 'Синхронный вывод E',
    explanation:
      'Скрипт печатает E и заканчивается. Стек вызовов опустел, теперь браузер может обработать накопившиеся микрозадачи.',
    callStack: [],
    webApis: [],
    microtasks: ['Promise reaction → C', 'queueMicrotask → D'],
    tasks: ['timer callback → B'],
    output: ['A', 'E'],
    activeAreas: ['call-stack', 'output'],
  },
  {
    id: 'run-promise',
    title: 'Выполнение микрозадачи C',
    explanation:
      'Первой из очереди извлекается микрозадача C. В очереди осталась D, поэтому к таймеру переходить ещё рано.',
    callStack: ['Promise reaction → C'],
    webApis: [],
    microtasks: ['queueMicrotask → D'],
    tasks: ['timer callback → B'],
    output: ['A', 'E', 'C'],
    activeAreas: ['call-stack', 'microtasks', 'output'],
  },
  {
    id: 'run-microtask',
    title: 'Выполнение микрозадачи D',
    explanation:
      'Вторая микрозадача печатает D. Если бы она добавила новые микрозадачи, браузер выполнил бы и их до следующей задачи.',
    callStack: ['queueMicrotask → D'],
    webApis: [],
    microtasks: [],
    tasks: ['timer callback → B'],
    output: ['A', 'E', 'C', 'D'],
    activeAreas: ['call-stack', 'microtasks', 'output'],
  },
  {
    id: 'run-timer',
    title: 'Запуск обработчика таймера B',
    explanation:
      'Очередь микрозадач пуста. В примере следующая готовая задача — обработчик таймера. Он печатает B последним.',
    callStack: ['timer callback → B'],
    webApis: [],
    microtasks: [],
    tasks: [],
    output: ['A', 'E', 'C', 'D', 'B'],
    activeAreas: ['call-stack', 'tasks', 'output'],
  },
] as const satisfies readonly EventLoopStep[];
