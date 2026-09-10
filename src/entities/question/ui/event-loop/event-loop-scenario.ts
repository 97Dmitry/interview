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

export const eventLoopSteps = [
  {
    id: 'script-start',
    title: 'Запуск скрипта',
    explanation: 'Global script становится текущей task и помещается в call stack.',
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
    explanation: 'Первый console.log выполняется сразу в рамках текущего script job.',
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
      'Host регистрирует таймер. Нулевая задержка — минимальное ожидание до готовности callback, а не гарантия немедленного запуска; готовый callback B ждёт в task queue.',
    callStack: ['global script'],
    webApis: ['setTimeout(…, 0)'],
    microtasks: [],
    tasks: ['timer callback → B'],
    output: ['A'],
    activeAreas: ['web-apis', 'tasks'],
  },
  {
    id: 'schedule-promise',
    title: 'Promise ставит microtask',
    explanation:
      'Reaction завершённого Promise попадает в microtask queue и будет обработана раньше следующей task.',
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
      'Callback D добавляется после Promise reaction C: внутри одной microtask queue сохраняется порядок постановки.',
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
      'Script печатает E и заканчивается. Только после освобождения call stack начинается microtask checkpoint.',
    callStack: [],
    webApis: [],
    microtasks: ['Promise reaction → C', 'queueMicrotask → D'],
    tasks: ['timer callback → B'],
    output: ['A', 'E'],
    activeAreas: ['call-stack', 'output'],
  },
  {
    id: 'run-promise',
    title: 'Выполнение microtask C',
    explanation:
      'Event loop берёт первую microtask. Она печатает C, а checkpoint продолжается до опустошения очереди.',
    callStack: ['Promise reaction → C'],
    webApis: [],
    microtasks: ['queueMicrotask → D'],
    tasks: ['timer callback → B'],
    output: ['A', 'E', 'C'],
    activeAreas: ['call-stack', 'microtasks', 'output'],
  },
  {
    id: 'run-microtask',
    title: 'Выполнение microtask D',
    explanation:
      'Вторая microtask печатает D. Task с таймером всё ещё не может начаться, пока checkpoint не завершён.',
    callStack: ['queueMicrotask → D'],
    webApis: [],
    microtasks: [],
    tasks: ['timer callback → B'],
    output: ['A', 'E', 'C', 'D'],
    activeAreas: ['call-stack', 'microtasks', 'output'],
  },
  {
    id: 'run-timer',
    title: 'Выполнение timer task B',
    explanation:
      'Microtask queue пуста, поэтому event loop выбирает следующую task. Callback таймера печатает B последним.',
    callStack: ['timer callback → B'],
    webApis: [],
    microtasks: [],
    tasks: [],
    output: ['A', 'E', 'C', 'D', 'B'],
    activeAreas: ['call-stack', 'tasks', 'output'],
  },
] as const satisfies readonly EventLoopStep[];
