import { defineTopic } from '../model/question';

export const nodejsTopic = defineTopic({
  id: 'nodejs',
  title: 'Node.js',
  description: 'Runtime, event loop, streams, параллельные вычисления и модули Node.js.',
  questions: [
    {
      id: 'nodejs-event-loop-phases',
      title: 'Чем event loop Node.js отличается от браузерного?',
      summary:
        'Опишите роль libuv phases и не переносите порядок браузерных очередей на Node.js без контекста.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Node.js использует libuv event loop с фазами для timers, I/O polling, check и close callbacks. Между callbacks runtime также обрабатывает специальные очереди: `process.nextTick` и microtasks Promise/queueMicrotask, поэтому одной формулы “таймеры всегда раньше” недостаточно.',
        },
        {
          kind: 'list',
          items: [
            '`setImmediate` выполняется в check phase, а timer — когда наступил его порог и event loop дошёл до обработки timers.',
            'После I/O callback `setImmediate` обычно имеет предсказуемое преимущество перед созданным там нулевым timer, но вне этого контекста порядок не гарантируют.',
            '`process.nextTick` обрабатывается до продолжения event loop и способен starving I/O при рекурсивной постановке.',
            'У ESM top-level evaluation уже выполняется как microtask, поэтому пример порядка nextTick и Promise может отличаться от CommonJS.',
          ],
        },
      ],
    },
    {
      id: 'nodejs-streams-backpressure',
      title: 'Как Node.js streams управляют backpressure?',
      summary:
        'Покажите, как producer узнаёт, что consumer временно не успевает обрабатывать данные.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Stream передаёт данные частями и ограничивает внутренний buffer через highWaterMark. Если `writable.write(chunk)` возвращает false, producer должен остановить запись и дождаться события `drain`; иначе очередь в памяти продолжит расти быстрее, чем consumer её освобождает.',
        },
        {
          kind: 'code',
          language: 'javascript',
          code: "const write = (stream, chunk) => {\n  if (!stream.write(chunk)) {\n    return new Promise((resolve) => stream.once('drain', resolve));\n  }\n  return Promise.resolve();\n};",
        },
        {
          kind: 'note',
          tone: 'info',
          text: '`pipeline` связывает потоки, передаёт backpressure, распространяет ошибки и выполняет cleanup надёжнее ручной цепочки событий.',
        },
      ],
    },
    {
      id: 'nodejs-cpu-work',
      title: 'Что делать с CPU-bound работой в Node.js?',
      summary:
        'Отделите конкурентный asynchronous I/O от параллельного исполнения тяжёлого JavaScript.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Долгое CPU-вычисление на основном JavaScript thread блокирует callbacks всех запросов этого процесса. Worker threads выполняют JavaScript параллельно и подходят вычислительным задачам; обычно используют pool, потому что создание worker на каждый короткий запрос само дорого.',
        },
        {
          kind: 'list',
          items: [
            'Worker threads могут передавать ArrayBuffer или разделять SharedArrayBuffer, но требуют протокола владения данными.',
            'Child process даёт отдельную память и более сильную изоляцию ценой IPC и ресурсов процесса.',
            'Несколько application instances распределяют независимые запросы, но одна тяжёлая задача всё равно блокирует свой instance.',
            'Встроенный asynchronous I/O уже использует runtime/OS; переносить его в worker обычно бессмысленно.',
          ],
        },
      ],
    },
    {
      id: 'nodejs-esm-commonjs',
      title: 'Чем ESM отличается от CommonJS в Node.js?',
      summary:
        'Сравните загрузчики, способ объявления модуля, bindings и практические точки interop.',
      answer: [
        {
          kind: 'paragraph',
          text: 'ESM использует `import`/`export`, статически анализируемый dependency graph и live bindings. CommonJS вызывает `require` и присваивает `module.exports`. Node.js определяет режим по расширению `.mjs`/`.cjs`, полю `type` и правилам конкретного файла; package authors должны задавать его явно.',
        },
        {
          kind: 'list',
          items: [
            'Dynamic `import()` всегда использует ESM loader и доступен из CommonJS.',
            'В ESM нет обычных `require`, `module.exports` и `__dirname`; URL получают через `import.meta.url`.',
            'Interop default/named exports зависит от направления и версии Node.js, поэтому public package проверяют в обоих consumers.',
            'ESM evaluation асинхронна и поддерживает top-level await, что влияет на запуск dependency graph.',
          ],
        },
      ],
    },
    {
      id: 'nodejs-async-errors',
      title: 'Как обрабатывать ошибки асинхронного Node.js-кода?',
      summary:
        'Доведите ошибку до границы, где можно выбрать response, retry, compensation или shutdown.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Promise нужно вернуть или await, чтобы rejection оставался частью текущего control flow. На request/job boundary ожидаемая operational error преобразуется в безопасный контракт и логируется с контекстом; programmer error обычно требует исправления и контролируемого завершения повреждённого процесса.',
        },
        {
          kind: 'list',
          items: [
            'Retry разрешён только для временной ошибки, ограничен deadline/backoff и учитывает идемпотентность.',
            'Лог содержит исходную cause, request/job ID и operation, но не секреты или полный пользовательский payload.',
            'Unhandled rejection и uncaught exception не являются обычным механизмом обработки запроса.',
            'После фатальной ошибки процесс прекращает принимать новую работу, завершает допустимые операции и перезапускается supervisor-ом.',
          ],
        },
        {
          kind: 'note',
          tone: 'warning',
          text: 'Продолжение работы после uncaught exception опасно: application state мог остаться частично изменённым и уже не соответствовать инвариантам.',
        },
      ],
    },
  ],
});
