import { defineTopic } from '../model/question';

export const nestjsTopic = defineTopic({
  id: 'nestjs',
  title: 'NestJS',
  description:
    'Модульная архитектура NestJS, dependency injection, request lifecycle и проверяемые границы приложения.',
  questions: [
    {
      id: 'nestjs-modules-controllers-providers',
      title: 'Какую роль играют modules, controllers и providers в NestJS?',
      summary:
        'Разделите композицию приложения, транспортную обработку запроса и переиспользуемую бизнес-логику.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Module описывает границу композиции: какие controllers и providers принадлежат контексту, что он импортирует и что экспортирует другим modules. Controller принимает транспортный запрос и переводит его в вызов приложения. Provider инкапсулирует переиспользуемую логику или инфраструктурный адаптер и участвует в dependency injection.',
        },
        {
          kind: 'list',
          items: [
            '`@Module()` связывает `imports`, `controllers`, `providers` и `exports`, но сам по себе не должен становиться хранилищем бизнес-логики.',
            'Controller отвечает за route, параметры, status и форму ответа; domain decisions лучше делегировать provider-у.',
            'Provider доступен внутри объявившего module, а для потребителей другого module его явно экспортируют и импортируют module-владельца.',
            'Такое разделение позволяет тестировать use case без HTTP и менять transport или infrastructure без переписывания правил предметной области.',
          ],
        },
      ],
    },
    {
      id: 'nestjs-dependency-injection',
      title: 'Как работает dependency injection и регистрация providers в NestJS?',
      summary:
        'Объясните constructor injection, injection tokens и варианты регистрации custom provider в module.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Nest строит dependency graph из metadata module и создаёт provider по injection token. Class provider обычно внедряют через параметр constructor: тип класса одновременно служит token. Для interface или конфигурации, которых нет во время выполнения JavaScript, нужен явный string или symbol token и `@Inject(token)`.',
        },
        {
          kind: 'list',
          items: [
            '`providers: [UsersService]` — сокращение для регистрации class token через `useClass`.',
            '`useValue` передаёт готовое значение, `useFactory` вычисляет dependency, `useExisting` создаёт alias, а `useClass` выбирает реализацию.',
            'Factory перечисляет свои tokens в `inject`; это делает зависимости конфигурации явными для container.',
            'Регистрация не делает provider глобальным: module экспортирует token, а потребитель импортирует этот module.',
            'Явные tokens особенно важны для ports: application code зависит от контракта, а composition root выбирает adapter.',
          ],
        },
      ],
    },
    {
      id: 'nestjs-request-lifecycle',
      title: 'В каком порядке NestJS обрабатывает HTTP-запрос?',
      summary:
        'Назовите реальный порядок middleware, guards, interceptors, pipes, handler и exception filters.',
      answer: [
        {
          kind: 'paragraph',
          text: 'На входе запрос проходит middleware, затем guards, pre-controller часть interceptors и pipes, после чего вызывается controller handler. На успешном выходе response проходит обёртки interceptors в обратном порядке. Exception filter включается не как обычный последний шаг, а когда в его области осталось необработанное исключение.',
        },
        {
          kind: 'list',
          items: [
            'Middleware выполняется раньше guards, поэтому утверждение «guards запускаются первыми» неверно.',
            'Guards и pipes разрешаются в порядке global → controller → route; parameter pipes обрабатывают параметры, начиная с последнего.',
            'Interceptors на входе идут global → controller → route, а на выходе разворачиваются route → controller → global.',
            'Filters ищутся от route к controller и global и формируют ответ только для исключения, которое не было обработано раньше.',
            'Точное место механизма определяет ответственность: ранняя аутентификация — guard, input conversion — pipe, обёртка выполнения — interceptor.',
          ],
        },
      ],
    },
    {
      id: 'nestjs-pipes-validation',
      title: 'Где и зачем использовать pipes для validation и transform?',
      summary:
        'Рассмотрите pipe как границу недоверенного transport input, а не как место бизнес-правил.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Pipe получает значение аргумента controller до вызова handler и либо возвращает проверенное или преобразованное значение, либо отклоняет запрос. На этой границе проверяют форму, типы и допустимый transport contract; правила вроде доступного кредитного лимита остаются внутри application или domain layer.',
        },
        {
          kind: 'code',
          language: 'typescript',
          code: '@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))\nupdate(@Body() input: UpdateUserDto) {\n  return this.users.update(input);\n}',
        },
        {
          kind: 'list',
          items: [
            'Validation должна происходить до передачи input в use case, потому что HTTP body, params и query недоверенны.',
            '`transform` может привести plain input к ожидаемому transport type, а built-in pipes вроде `ParseIntPipe` проверяют конкретное преобразование.',
            '`whitelist` удаляет свойства без validation-декораторов, даже если поле объявлено в DTO; `forbidNonWhitelisted: true` вместо удаления отклоняет такой input.',
            'Pipe не должен загружать aggregate и принимать бизнес-решение: это смешивает transport validation с domain invariant.',
          ],
        },
      ],
    },
    {
      id: 'nestjs-guards-auth',
      title: 'Как guards разделяют authentication и authorization?',
      summary:
        'Свяжите решение о допуске запроса с ExecutionContext, identity и metadata требуемой политики.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Guard реализует `CanActivate` и решает, можно ли продолжать обработку текущего execution context. Authentication guard устанавливает и проверяет identity запроса, а authorization guard сопоставляет эту identity с требуемой ролью или policy, которую удобно объявить metadata на controller или handler.',
        },
        {
          kind: 'list',
          items: [
            '`ExecutionContext` даёт доступ к handler, controller class и конкретному transport context.',
            '`Reflector` читает metadata, например список ролей, не заставляя controller вручную вызывать policy service.',
            'Отсутствующая или неверная identity обычно означает authentication failure, а недостаточные права — authorization failure.',
            'Guard оркестрирует решение о доступе; сложное правило доступа лучше держать в отдельном policy provider и тестировать независимо.',
            '`CanActivate` и `ExecutionContext` дают guard route-aware contract решения о допуске; middleware тоже может завершить response, а interceptor — не вызвать `next.handle()`.',
          ],
        },
      ],
    },
    {
      id: 'nestjs-interceptors',
      title: 'Какие задачи решают interceptors и что в них не следует помещать?',
      summary:
        'Используйте обёртку вокруг handler для cross-cutting behavior, сохраняя бизнес-решения в use case.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Interceptor выполняет код до handler и оборачивает его результат через `next.handle()`, поэтому подходит для сквозного поведения вокруг выполнения. Он может измерить время, добавить tracing, преобразовать единообразный response или применить техническое кэширование, не меняя сам use case.',
        },
        {
          kind: 'list',
          items: [
            'Входные interceptors выполняются в порядке привязки, а обработка результата — в обратном порядке.',
            'Операторы Observable позволяют преобразовать success result или технически обработать error path.',
            'Правило «можно ли отменить заказ» не является cross-cutting concern и должно жить в application/domain code.',
            'Interceptor не должен скрывать transport contract неожиданной заменой status или shape только для части routes.',
            'Если задача лишь переводит известную ошибку в HTTP response, exception filter обычно выражает эту ответственность яснее.',
          ],
        },
      ],
    },
    {
      id: 'nestjs-exception-filters',
      title: 'Как проектировать exception filters и не потерять корректный HTTP status?',
      summary:
        'Отделите отображение известных ошибок в transport response от маскировки неожиданных сбоев приложения.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Exception filter превращает необработанное исключение своей области в transport response. Для известной domain ошибки полезен явный mapping на стабильные status и body. Уже корректный `HttpException` нельзя безусловно превращать в 500: filter должен сохранить его status, а неизвестную ошибку безопасно залогировать и скрыть внутренние детали.',
        },
        {
          kind: 'list',
          items: [
            '`@Catch()` определяет классы ошибок, за которые отвечает filter; слишком широкий catch требует явной ветки для известных исключений.',
            '`ArgumentsHost` переключает filter на HTTP, RPC или WebSocket context, поэтому response code не должен зависеть от случайного adapter API.',
            'Route filter имеет приоритет над controller и global filter; поиск идёт наружу только пока исключение не обработано.',
            'Parser и framework могут уже создать осмысленный 4xx; blanket mapping в 500 ломает клиентский контракт.',
            'Response не должен раскрывать stack, SQL или secret, но correlation ID помогает связать безопасный ответ с внутренним логом.',
          ],
        },
      ],
    },
    {
      id: 'nestjs-testing-overrides',
      title: 'Как тестировать NestJS providers и HTTP-приложение через TestingModule?',
      summary:
        'Разделите узкий unit test и e2e test, применяя overrides до compile и закрывая приложение.',
      answer: [
        {
          kind: 'paragraph',
          text: '`Test.createTestingModule(metadata)` собирает контролируемый Nest container для теста. В unit test можно зарегистрировать один provider и его зависимости, а в e2e test — импортировать application module, создать Nest application и проверить реальный HTTP boundary. Замены применяют builder-у до `compile()`.',
        },
        {
          kind: 'code',
          language: 'typescript',
          code: 'const moduleRef = await Test.createTestingModule({ imports: [AppModule] })\n  .overrideProvider(PaymentGateway)\n  .useValue(fakeGateway)\n  .compile();',
        },
        {
          kind: 'list',
          items: [
            '`overrideProvider()` поддерживает `useValue`, `useClass` и `useFactory`; аналогично можно заменить guard, interceptor, filter, pipe или module.',
            'Заменяют внешний I/O или дорогую dependency, а не весь код вокруг проверяемого поведения.',
            'E2e application требует `await app.init()` перед запросами и `await app.close()` в teardown.',
            'Override обязан сохранять реальный contract dependency, иначе зелёный тест подтверждает поведение fake, которого нет в production.',
          ],
        },
      ],
    },
    {
      id: 'nestjs-provider-scopes',
      title: 'Чем отличаются singleton, request и transient scopes?',
      summary:
        'Выберите жизненный цикл provider осознанно и оцените распространение и стоимость request scope.',
      answer: [
        {
          kind: 'paragraph',
          text: 'DEFAULT scope создаёт один общий instance provider и подходит для большинства stateless services. REQUEST создаёт instance на каждый запрос и распространяет этот scope вверх на зависящие controllers и providers. TRANSIENT выдаёт отдельный instance каждому consumer, но сам по себе не превращает consumer в request-scoped.',
        },
        {
          kind: 'list',
          items: [
            'Singleton дешевле по allocation и позволяет безопасно переиспользовать connection pools и stateless adapters.',
            'Mutable request-specific state нельзя класть в singleton: его передают аргументом или изолируют в request context.',
            'REQUEST scope увеличивает число создаваемых objects и может расшириться по dependency graph из-за scope bubbling.',
            'TRANSIENT полезен для независимого state на consumer, но несколько injections могут получить разные instances.',
            'Scope выбирают по владению состоянием и измеренной стоимости, а не как автоматический способ доступа к request.',
          ],
        },
      ],
    },
    {
      id: 'nestjs-dynamic-modules',
      title: 'Для чего нужны dynamic modules и методы forRoot/forRootAsync?',
      summary:
        'Опишите configurable module как публичный composition API с явными providers, imports и exports.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Dynamic module возвращает обычную module metadata, вычисленную из runtime options. Convention `forRoot()` принимает готовую конфигурацию и регистрирует её под token, а `forRootAsync()` строит options через factory или class с injected configuration providers. Это composition mechanism, а не место выполнения бизнес-логики.',
        },
        {
          kind: 'list',
          items: [
            'Возвращаемый `DynamicModule` указывает `module` и при необходимости дополняет `imports`, `providers`, `controllers` и `exports`.',
            'Options provider связывает runtime configuration с явным token, который внедряет внутренний service.',
            '`forRootAsync()` нужен, когда options зависят от другого provider и не могут быть готовы при статическом import.',
            'Module экспортирует только поддерживаемый public API; внутренние tokens и implementation providers оставляют закрытыми.',
            'Глобальный configurable module уменьшает wiring, но создаёт неявную связанность, поэтому global registration должна быть обоснована.',
          ],
        },
      ],
    },
  ],
});
