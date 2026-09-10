import { defineTopic } from '../model/question';

export const securityTopic = defineTopic({
  id: 'security',
  title: 'Security',
  description: 'Защита идентификации, данных, браузерных сценариев и цепочки поставки.',
  questions: [
    {
      id: 'security-authentication-authorization',
      title: 'Как разделять authentication и authorization в приложении?',
      summary:
        'Разделите подтверждение личности и проверку прав, а затем объясните принцип deny by default.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Authentication отвечает на вопрос «кто это?», а authorization — «может ли этот субъект выполнить конкретное действие над конкретным ресурсом?». Успешный вход сам по себе не даёт доступ ко всем данным: проверку прав выполняют на доверенной серверной границе для каждого защищённого действия, исходя из актуального контекста.',
        },
        {
          kind: 'list',
          items: [
            'Deny by default означает, что отсутствие явного разрешения приводит к отказу, а не к неявному доступу.',
            'Проверяйте не только роль, но и отношение к ресурсу: tenant, owner, состояние операции и область разрешения.',
            'Скрытая кнопка в UI улучшает UX, но не заменяет серверную authorization-проверку.',
            'Не раскрывайте в ошибке лишние сведения о существовании пользователя или недоступного ресурса.',
          ],
        },
      ],
    },
    {
      id: 'security-password-storage',
      title: 'Как безопасно хранить пароли и восстанавливать доступ?',
      summary:
        'Опишите salted adaptive hashing, проверку пароля и безопасный одноразовый reset flow.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Пароль хранят не в открытом виде и не через обратимое encryption, а как результат медленной адаптивной password-hash функции. Современный API, например для Argon2id, создаёт уникальную соль для каждой записи и сохраняет рядом алгоритм и параметры, чтобы стоимость можно было повышать после измерений на своей инфраструктуре.',
        },
        {
          kind: 'list',
          items: [
            'При входе библиотека извлекает параметры из сохранённой строки, повторяет вычисление и сравнивает результат безопасным способом.',
            'Быстрые общие хеши вроде SHA-256 без password KDF не замедляют перебор и для хранения паролей не подходят.',
            'Reset использует случайный короткоживущий одноразовый token, хранит его проверочное представление и инвалидирует после применения.',
            'После reset обычно завершают старые sessions и уведомляют владельца; ответы endpoint не должны выдавать существование account.',
          ],
        },
      ],
    },
    {
      id: 'security-xss',
      title: 'Как предотвращать XSS в веб-приложении?',
      summary:
        'Свяжите контекстное кодирование, safe sinks, sanitization и роль CSP как дополнительной защиты.',
      answer: [
        {
          kind: 'paragraph',
          text: 'XSS возникает, когда недоверенные данные становятся исполняемой разметкой или кодом. Основная защита зависит от контекста вывода: используйте автоматическое escaping фреймворка и safe sinks вроде `textContent`, не собирайте HTML, JavaScript, URL или CSS конкатенацией из пользовательских значений.',
        },
        {
          kind: 'list',
          items: [
            'Если продукт намеренно принимает HTML, его очищают проверенным sanitizer с политикой разрешённых элементов и атрибутов.',
            'Опасные escape hatches вроде `innerHTML` изолируют и применяют только к уже sanitized значению.',
            'Content Security Policy с nonces или hashes ограничивает последствия ошибки, но не заменяет safe sinks и контекстное кодирование.',
            'Входная validation полезна для доменного контракта, однако сама по себе не знает будущий output context и не закрывает XSS.',
          ],
        },
      ],
    },
    {
      id: 'security-csrf-cors',
      title: 'Почему CORS не является защитой от CSRF?',
      summary:
        'Объясните ambient cookies, границы CORS и сочетание SameSite, token и origin checks.',
      answer: [
        {
          kind: 'paragraph',
          text: 'CSRF заставляет браузер отправить нежелательный запрос вместе с ambient credentials, обычно cookies. CORS регулирует доступ чужого origin к cross-origin response и некоторым нестандартным запросам, но простая отправка запроса всё ещё возможна; поэтому CORS не является authorization-механизмом или общей CSRF-защитой.',
        },
        {
          kind: 'list',
          items: [
            'Используйте встроенную защиту фреймворка или непредсказуемый session-bound CSRF token для изменяющих состояние запросов.',
            'Cookie-флаг SameSite снижает риск и выбирается по реальным cross-site сценариям, но не отменяет остальные проверки.',
            'Проверка Origin, а при необходимости Referer, даёт дополнительный сигнал и должна корректно обрабатывать отсутствие заголовка.',
            'GET и другие safe methods не должны менять состояние; XSS в доверенном origin способна обойти многие CSRF-механизмы.',
          ],
        },
      ],
    },
    {
      id: 'security-input-injection',
      title: 'Как защищаться от SQL, command и других injection-атак?',
      summary:
        'Разделите доменную allow-list validation и безопасное связывание данных с командой или запросом.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Injection появляется, когда данные начинают интерпретироваться как синтаксис другого языка. Доменную форму входа ограничивают allow-list правилами, а значение передают через параметризованный API: placeholders в SQL, массив аргументов процесса или специализированный builder вместо строковой конкатенации.',
        },
        {
          kind: 'list',
          items: [
            'Prepared statement отделяет структуру SQL от значений, но динамические имена колонок или направление сортировки всё равно требуют allow-list.',
            'Для запуска процесса передавайте executable и arguments отдельно; shell включайте только когда без его синтаксиса нельзя обойтись.',
            'Escaping зависит от языка и контекста, поэтому универсального “очистить строку” не существует.',
            'Least privilege у database или service account ограничивает ущерб, если ошибка всё же дошла до интерпретатора.',
          ],
        },
      ],
    },
    {
      id: 'security-session-tokens',
      title: 'Как выбрать между opaque session и JWT?',
      summary:
        'Сравните серверную session и self-contained token с учётом expiry, rotation и revocation.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Opaque session identifier ссылается на серверное состояние и позволяет немедленно отозвать доступ; подписанный JWT несёт claims и удобен для ограниченной федерации или распределённой проверки. JWT не становится автоматически безопаснее и не делает всю архитектуру stateless: rotation, revocation, user state и ключи часто требуют отдельного состояния.',
        },
        {
          kind: 'list',
          items: [
            'Проверяйте допустимые algorithm, signature, issuer, audience, expiry и назначение token, а не только корректность подписи.',
            'Делайте access token короткоживущим; refresh token защищайте сильнее, ротируйте и отслеживайте повторное использование.',
            'Session identifier регенерируют после входа и повышения привилегий, чтобы предотвратить fixation.',
            'Выберите явную стратегию logout, компрометации и отзыва до выбора формата token; payload JWT обычно читаем, а не зашифрован.',
          ],
        },
      ],
    },
    {
      id: 'security-secrets',
      title: 'Как управлять secrets приложения?',
      summary:
        'Опишите хранение вне кода, least privilege, rotation и предотвращение утечек через logs.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Secrets не коммитят в repository и не встраивают в client bundle. Приложение получает их во время запуска из предназначенного secret store или защищённой конфигурации, используя отдельную identity и минимально необходимые права для конкретного environment и workload.',
        },
        {
          kind: 'list',
          items: [
            'Rotation должна быть отрепетирована: поддержите короткое перекрытие ключей, переключите потребителей и отзовите старый secret.',
            'Логи, traces, error payloads и crash dumps редактируют по структуре; маскирование только ключа `password` оставляет другие утечки.',
            'Secret, попавший в git или log, считают скомпрометированным и заменяют, а не просто удаляют из последнего commit.',
            'Разделение secrets по сервисам и окружениям уменьшает blast radius и упрощает аудит использования.',
          ],
        },
      ],
    },
    {
      id: 'security-abuse-limits',
      title: 'Какие limits защищают сервис от злоупотребления?',
      summary:
        'Спроектируйте rate, concurrency и body limits с предсказуемым отказом под перегрузкой.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Один rate limit не описывает ресурсную модель. Нужны ограничения размера и сложности запроса, частоты на подходящую identity, числа одновременных дорогих операций, глубины очереди и времени выполнения. Значения выбирают по измерениям и применяют до выделения дефицитного ресурса.',
        },
        {
          kind: 'list',
          items: [
            'Ключ ограничения выбирают по угрозе: account, API key, tenant, IP или их сочетание; один IP может представлять многих пользователей.',
            'Отказ должен быть дешёвым и явным: корректный status, ограниченный response и `Retry-After`, когда повтор позже имеет смысл.',
            'Backpressure и bounded queues сохраняют управляемость; бесконечная очередь лишь превращает перегрузку в рост памяти и latency.',
            'Наблюдайте rejected traffic отдельно от успешного и не допускайте, чтобы высококардинальные метки сами истощали telemetry.',
          ],
        },
      ],
    },
    {
      id: 'security-oauth-oidc-pkce',
      title: 'Как связаны OAuth, OIDC, state, nonce и PKCE?',
      summary:
        'Разведите authorization и identity, затем защитите отдельную authorization transaction.',
      answer: [
        {
          kind: 'paragraph',
          text: 'OAuth — framework делегированной authorization, а OIDC добавляет поверх него identity и authentication semantics через ID Token и UserInfo. Для каждой authorization transaction клиент создаёт новые значения защиты: PKCE verifier с challenge `S256`, а в OIDC flow — nonce; публичные клиенты обязаны использовать PKCE, а confidential clients его применение рекомендуется.',
        },
        {
          kind: 'list',
          items: [
            'Redirect URI должен точно соответствовать зарегистрированному, а authorization code связывается с client и redirect URI.',
            'PKCE связывает code с начавшим transaction клиентом; verifier нельзя переиспользовать или передавать через front channel.',
            'OIDC nonce связывает ID Token с browser transaction и мешает replay чужого authentication response.',
            'Redirect endpoint защищают от CSRF через PKCE или OIDC nonce, либо через безопасно привязанный одноразовый `state` в соответствии с flow.',
          ],
        },
      ],
    },
    {
      id: 'security-threat-model-supply-chain',
      title: 'Как threat model охватывает приложение и supply chain?',
      summary:
        'Покажите путь от assets и trust boundaries до abuse cases, mitigations и контроля dependencies.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Threat modeling начинается с описания assets, actors, data flows и trust boundaries, затем выявляет abuse cases, оценивает риск, выбирает mitigations и проверяет остаточный риск. Модель поддерживают вместе с системой: новая интеграция или поток данных может изменить угрозы даже без изменения публичного UI.',
        },
        {
          kind: 'list',
          items: [
            'Фокусируйтесь на конкретных сценариях и границах доверия, а не на механическом перечислении категорий угроз.',
            'Supply chain включает inventory прямых и транзитивных dependencies, оценку supplier, monitoring advisories и понятный update process.',
            'Lockfile или pinning делает разрешение воспроизводимее, но обновления всё равно проходят review, tests и проверку происхождения artifacts.',
            'Build и publish identities получают минимальные права; защищённый CI и проверяемые artifacts снижают риск подмены выпуска.',
          ],
        },
      ],
    },
  ],
});
