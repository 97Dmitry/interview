import { defineTopic } from '../model/question';

export const javascriptTopic = defineTopic({
  id: 'javascript',
  title: 'JavaScript',
  description: 'Модель выполнения языка, функции, объекты и асинхронные вычисления.',
  questions: [
    {
      id: 'javascript-event-loop',
      title: 'Как event loop выполняет синхронный код, microtasks и tasks?',
      summary:
        'Проследите, когда очищается call stack и почему Promise выполняется раньше таймера.',
      answer: [
        {
          kind: 'paragraph',
          text: 'JavaScript job выполняется на call stack до завершения. Host environment регистрирует таймеры и другие внешние операции, а их callbacks позже попадают в очереди. Когда текущая task и stack закончены, event loop полностью очищает доступную microtask queue перед выбором следующей task.',
        },
        {
          kind: 'code',
          language: 'javascript',
          code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nqueueMicrotask(() => console.log('D'));\nconsole.log('E');",
        },
        {
          kind: 'list',
          items: [
            'Синхронные вызовы печатают A и E в рамках текущей task.',
            'Promise reaction C и callback queueMicrotask D ставятся в microtask queue именно в этом порядке.',
            'Таймер B становится task и ждёт, пока закончатся текущий script и все microtasks.',
            'Результат: A, E, C, D, B. Нулевая задержка таймера означает минимальную задержку, а не немедленный вызов.',
          ],
        },
        { kind: 'visualization', visualization: 'event-loop' },
      ],
    },
    {
      id: 'javascript-closures',
      title: 'Что такое closure и где оно применяется?',
      summary:
        'Объясните, как функция сохраняет доступ к lexical environment после выхода из внешней функции.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Closure — сочетание функции и lexical environment, в котором она была создана. Функция обращается не к копии значения, а к соответствующему binding, поэтому видит его последующие изменения и может жить дольше завершившегося внешнего вызова.',
        },
        {
          kind: 'code',
          language: 'javascript',
          code: 'const createCounter = () => {\n  let value = 0;\n  return () => ++value;\n};',
        },
        {
          kind: 'list',
          items: [
            'Closures используют в factories, callbacks, memoization и сокрытии состояния.',
            'let создаёт отдельный binding на итерацию цикла, тогда как var имеет function scope.',
            'Пока closure достижима, достижимы и захваченные ею объекты; ненужная подписка может удерживать большую память.',
          ],
        },
      ],
    },
    {
      id: 'javascript-this',
      title: 'Как определяется значение this?',
      summary:
        'Определяйте this по форме вызова обычной функции и отдельно рассматривайте arrow functions.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Для обычной функции this в основном определяется call site: `object.method()` передаёт object, `call` и `apply` задают значение явно, `bind` создаёт связанную функцию, а `new` создаёт новый объект. Простой вызов в strict mode получает undefined.',
        },
        {
          kind: 'list',
          items: [
            'Передача `object.method` как callback отделяет функцию от объекта и теряет исходный receiver.',
            'Arrow function не создаёт собственный this и использует lexical this окружающего scope.',
            'Методы объекта обычно пишут обычными функциями, а вложенный callback может быть arrow, если ему нужен внешний this.',
            'Поведение DOM handler и библиотечного callback определяется контрактом вызывающей стороны, а не местом объявления.',
          ],
        },
      ],
    },
    {
      id: 'javascript-prototype-chain',
      title: 'Как работают prototypes и наследование в JavaScript?',
      summary:
        'Разберите поиск свойства по цепочке и отделите instance prototype от свойства constructor.prototype.',
      answer: [
        {
          kind: 'paragraph',
          text: 'У объекта есть внутренняя prototype-ссылка. Если own property не найдено, lookup продолжается в prototype и далее по цепочке до null. `Object.create(proto)` явно задаёт эту ссылку, а class syntax строит поверх той же модели более удобный API.',
        },
        {
          kind: 'list',
          items: [
            'Запись свойства обычно создаёт или меняет own property и тем самым может затенить prototype property.',
            'Методы class находятся в prototype, поэтому экземпляры разделяют одну функцию.',
            '`Object.hasOwn` отличает собственное свойство от унаследованного.',
            'Изменение встроенных prototypes создаёт глобальный неявный контракт и может конфликтовать с платформой или библиотекой.',
          ],
        },
      ],
    },
    {
      id: 'javascript-promises-errors',
      title: 'Как распространяются значения и ошибки в Promise chain?',
      summary: 'Свяжите return и throw внутри handler с состоянием следующего Promise в цепочке.',
      answer: [
        {
          kind: 'paragraph',
          text: '`then` возвращает новый Promise. Обычное return выполняет его значением, return другого Promise принимает его eventual state, а throw делает следующий Promise rejected. `catch` — обработчик rejection, который тоже может восстановить цепочку значением или пробросить новую ошибку.',
        },
        {
          kind: 'list',
          items: [
            '`finally` подходит для cleanup и обычно сохраняет исходный outcome, если сам не выбросил ошибку.',
            '`Promise.all` сохраняет порядок результатов и отклоняется при первом наблюдаемом rejection, но не отменяет остальные операции.',
            'Запущенный и не awaited Promise может породить unhandled rejection и потерять связь с request lifecycle.',
            'Ошибку обрабатывают на границе, которая умеет принять решение: повторить, показать, компенсировать или завершить процесс.',
          ],
        },
      ],
    },
  ],
});
