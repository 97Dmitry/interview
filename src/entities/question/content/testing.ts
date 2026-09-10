import { defineTopic } from '../model/question';

export const testingTopic = defineTopic({
  id: 'testing',
  title: 'Testing',
  description:
    'Стратегия тестирования, управляемые границы, детерминизм и доказательная сила test suite.',
  questions: [
    {
      id: 'testing-test-levels',
      title: 'Чем отличаются unit, integration, contract и end-to-end tests?',
      summary:
        'Разделите уровень охваченной системы и тип проверяемого свойства, чтобы выбрать достаточную границу теста.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Test level отвечает на вопрос, какой объём работающей системы охвачен: один unit, несколько интегрированных компонентов или весь пользовательский путь. Contract test описывает цель — совместимость на публичной границе — и может выполняться на разных уровнях. Другие test types тоже отвечают, какое свойство проверяется, например functional behavior, performance, security или property invariant.',
        },
        {
          kind: 'list',
          items: [
            'Unit test быстро изолирует правило небольшого компонента и локализует причину failure.',
            'Integration test проверяет реальное взаимодействие компонентов, например repository с выбранной СУБД.',
            'Contract test фиксирует обещание между producer и consumer и не является взаимоисключающей альтернативой уровням.',
            'End-to-end test проходит через production-like entry point и даёт широкую уверенность ценой скорости и диагностики.',
            'Набор строят по рискам: много узких проверок и меньше широких сценариев на критических seams.',
          ],
        },
      ],
    },
    {
      id: 'testing-test-structure',
      title: 'Как структура Arrange–Act–Assert делает тест полезным?',
      summary:
        'Покажите один наблюдаемый behavior с ясным именем и ожидаемым результатом, выведенным независимо.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Arrange создаёт существенные входы и начальное состояние, Act выполняет одно наблюдаемое действие, Assert проверяет результат на публичной границе. Ясное имя описывает условие и ожидаемое поведение. Такая структура делает failure диагностируемым и не связывает тест со случайной последовательностью внутренних вызовов.',
        },
        {
          kind: 'list',
          items: [
            'Один test проверяет один observable behavior, хотя для него может понадобиться несколько согласованных assertions.',
            'Expected value задают literal или независимо рассчитанной fixture, а не тем же helper, что использует production code.',
            'Act обычно один: несколько несвязанных действий скрывают, на каком transition нарушен contract.',
            'Имя вроде «rejects a paid order when cancellation is requested» полезнее номера case или названия метода.',
            'Повторяющийся setup можно вынести, если helper не скрывает важные входы и причину failure.',
          ],
        },
      ],
    },
    {
      id: 'testing-doubles',
      title: 'Чем отличаются fake, stub, spy и mock?',
      summary:
        'Выбирайте test double по нужному контролю и не подменяйте проверку поведения проверкой реализации.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Fake — упрощённая рабочая реализация, stub возвращает заранее заданные ответы, spy записывает взаимодействия, а mock задаёт ожидаемый protocol вызовов. Термины иногда смешиваются библиотеками, поэтому важнее явно назвать, что заменено и какое наблюдаемое поведение тест остаётся способен доказать.',
        },
        {
          kind: 'list',
          items: [
            'Stub полезен, когда dependency должна вернуть controlled success или error для выбора ветки.',
            'Spy оправдан, если внешний side effect сам является contract, например отправка одного idempotent event после commit.',
            'Fake должен сохранять существенную semantics интерфейса; in-memory repository часто не воспроизводит constraints и transactions реальной БД.',
            'Проверка каждого private call закрепляет текущую реализацию и ломается при безопасном refactoring.',
            'Если setup double сложнее сценария, надёжнее поднять реальную локальную dependency или выбрать более узкий seam.',
          ],
        },
      ],
    },
    {
      id: 'testing-determinism',
      title: 'Как сделать тесты детерминированными?',
      summary:
        'Возьмите под контроль время, randomness, concurrency и внешний I/O, не скрывая реальные race conditions.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Детерминированный тест при одном состоянии и входах даёт один результат независимо от машины и порядка запуска. Для этого volatile sources делают явными dependencies: clock, random generator, scheduler barrier и I/O adapter. Контроль не должен устранять проверяемую concurrency semantics — нужные interleavings организуют намеренно.',
        },
        {
          kind: 'list',
          items: [
            'Clock фиксируют или внедряют, а не сравнивают результат с текущей миллисекундой процесса.',
            'Random seed записывают в failure, чтобы property case можно было точно воспроизвести.',
            'Конкурентный тест синхронизируют barrier-ами и событиями вместо произвольного `sleep(100)`.',
            'Network, filesystem и queue либо поднимают в контролируемом окружении, либо заменяют на contract-preserving adapter.',
            'Каждый тест владеет fixtures и cleanup, поэтому параллельный запуск не делит имена, ports или mutable singleton state.',
          ],
        },
      ],
    },
    {
      id: 'testing-boundaries',
      title: 'Где размещать test seam и что не следует mock-ить?',
      summary:
        'Подменяйте медленную или внешнюю границу ниже проверяемого поведения, сохраняя собственную композицию реальной.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Test seam — явная точка, где dependency можно контролировать без изменения проверяемого contract. Обычно это собственный port к платежам, clock, queue или remote API. Подмена располагается ниже поведения, которое нужно доказать: application service остаётся реальным, а внешний adapter заменяется или запускается локально.',
        },
        {
          kind: 'list',
          items: [
            'Не mock-ят объект только потому, что он dependency; чистые быстрые collaborators надёжнее использовать реально.',
            'Не стоит тестировать, что framework вызвал зарегистрированный handler: это его contract, а не поведение приложения.',
            'ORM mock не доказывает SQL semantics, constraints, locking и transaction isolation; для этого нужен integration test с реальной СУБД.',
            'Adapter contract проверяют отдельно, чтобы fake и production implementation соглашались о входах, выходах и errors.',
            'Seam, который невозможно назвать на языке архитектуры, часто указывает на скрытую связанность production design.',
          ],
        },
      ],
    },
    {
      id: 'testing-async-code',
      title: 'Как надёжно тестировать promises, timers и async failures?',
      summary:
        'Дождитесь завершения assertion, проверьте rejection и управляйте временем без незавершённых фоновых задач.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Async test должен вернуть или `await`-нуть promise, который завершается после всех проверяемых assertions. Rejection проверяют как outcome promise, а не через `try/catch`, способный пропустить отсутствие ошибки. Fake timers отделяют виртуальное время от wall clock, но после их продвижения иногда нужно дождаться связанной microtask queue.',
        },
        {
          kind: 'list',
          items: [
            'Используйте `await expect(operation()).rejects...`, чтобы fulfilled promise сделал тест красным.',
            'Timer переводят к точной границе сценария и проверяют состояние до и после неё, не ожидая реальных секунд.',
            'Не смешивайте callback `done` и returned promise: двойной completion создаёт неоднозначный lifecycle теста.',
            'Подписки, servers и pending timers закрывают в teardown, иначе они дают hangs и влияние на следующий test.',
            'Unhandled rejection или забытый `await` должен считаться дефектом теста, даже если runner завершил case зелёным.',
          ],
        },
      ],
    },
    {
      id: 'testing-database',
      title: 'Как тестировать код, зависящий от базы данных?',
      summary:
        'Сохраните реальную semantics СУБД, изолируйте fixtures и не прячьте commit-time behavior общим rollback.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Integration test с той же СУБД проверяет то, чего не воспроизводит repository mock: constraints, query plans, locks, isolation и commit semantics. Tests должны получать независимые fixtures и очищаемое пространство. Оборачивать каждый case во внешнюю transaction удобно только когда проверяемое поведение происходит до commit.',
        },
        {
          kind: 'list',
          items: [
            'Rollback-isolated test быстр и удобен для CRUD, но внешний transaction может скрыть настоящий application commit.',
            'Outbox publication, deferred constraints, commit hooks и видимость другой connection проверяют с реальным commit, затем очищают данные отдельно.',
            'Unique schema, database или tenant key на worker предотвращает конфликты параллельных tests.',
            'Fixtures должны быть минимальными и выражать domain state, а migration применяется тем же механизмом, что и в целевой среде.',
            'Concurrency test использует отдельные connections и контролируемые barriers, иначе одна transaction не доказывает race behavior.',
          ],
        },
      ],
    },
    {
      id: 'testing-http-contracts',
      title: 'Что должен проверять HTTP boundary test?',
      summary:
        'Проверяйте наблюдаемый transport contract, включая status, headers, body и ошибки до вызова handler.',
      answer: [
        {
          kind: 'paragraph',
          text: 'HTTP test отправляет реальный запрос через настроенный server pipeline и проверяет то, что видит consumer: status, обязательные headers и schema body. Важно проверять не только handler: body parser, content negotiation, size limits, auth middleware и error mapping могут завершить запрос раньше application code.',
        },
        {
          kind: 'list',
          items: [
            'Success и error responses проверяют по публичной schema, не по внутреннему DTO или entity instance.',
            'Malformed JSON, превышение body limit и неподдерживаемый media type должны сохранять ожидаемые 4xx, например 413 или 415.',
            'Headers вроде `Content-Type`, caching, location или idempotency могут быть частью contract наравне с body.',
            'Consumer-driven contract подтверждает совместимость конкретных ожиданий клиента, но не заменяет server behavior tests.',
            'Transport test не должен обходить filters и parsers прямым вызовом controller method, если именно pipeline входит в риск.',
          ],
        },
      ],
    },
    {
      id: 'testing-flaky-tests',
      title: 'Как диагностировать flaky test?',
      summary:
        'Ищите race, зависимость от порядка и утечку ресурсов, а не маскируйте симптом автоматическим retry.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Flaky test имеет недекларированную переменную: scheduling, shared state, clock, случайные данные, внешний service или незакрытый ресурс. Сначала воспроизводят failure многократным запуском с сохранением seed, порядка, worker и timing, затем сужают interleaving. Blind retry уменьшает видимость дефекта и делает CI недостоверным.',
        },
        {
          kind: 'list',
          items: [
            'Запускайте case отдельно, в suite и с перемешанным порядком: различие выявляет скрытую зависимость между tests.',
            'Логируйте correlation IDs и моменты synchronization, но не добавляйте произвольные sleeps как постоянный fix.',
            'Проверяйте незакрытые timers, sockets, subscriptions, database connections и изменения process-global state.',
            'Для race создайте barrier, который гарантированно приводит обе операции в критическую точку.',
            'Quarantine допустим лишь как временная мера с владельцем и сроком; retry не является доказательством исправления.',
          ],
        },
      ],
    },
    {
      id: 'testing-property-mutation',
      title: 'Что дают property-based и mutation testing?',
      summary:
        'Используйте генерацию входов и намеренные изменения кода, чтобы оценить invariants и силу assertions.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Property-based test генерирует множество входов и проверяет общий invariant, сохраняя минимальный counterexample. Mutation testing намеренно меняет production code и проверяет, станет ли suite красным. Вместе они находят пробелы в input space и слабые assertions, которые обычный coverage report не показывает.',
        },
        {
          kind: 'list',
          items: [
            'Property формулируют предметно: round-trip, монотонность, сохранение суммы или эквивалентность модели, а не «не падает».',
            'Generators учитывают валидные и невалидные границы; shrinking превращает сложный failure в воспроизводимый малый case.',
            'Выживший mutant показывает, что изменение behavior не замечено, либо строка несущественна и требует review.',
            'Высокий line coverage означает лишь исполнение строк и не доказывает правильность expected values или полноту сценариев.',
            'Mutation score тоже не самоцель: эквивалентные mutants и стоимость запуска оценивают вместе с риском компонента.',
          ],
        },
      ],
    },
  ],
});
