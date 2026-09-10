import { defineTopic } from '../model/question';

export const httpNetworkingTopic = defineTopic({
  id: 'http-networking',
  title: 'HTTP & Networking',
  description: 'Путь сетевого запроса, HTTP-семантика, кэширование и browser security boundaries.',
  questions: [
    {
      id: 'http-request-path',
      title: 'Что происходит после ввода HTTPS URL в браузере?',
      summary:
        'Проследите путь от разбора URL и DNS до защищённого соединения и обработки response.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Браузер разбирает URL и проверяет navigation/cache/policy. Для неизвестного адреса resolver получает IP через DNS. Затем создаётся или переиспользуется connection: TCP плюс TLS для HTTP/1.1 или HTTP/2, либо QUIC с TLS для HTTP/3.',
        },
        {
          kind: 'list',
          items: [
            'TLS handshake проверяет сертификат и согласует ключи защищённого канала.',
            'Браузер отправляет HTTP request с методом, target, headers и при необходимости body.',
            'CDN, reverse proxy и application могут последовательно обработать запрос; каждый hop добавляет latency и отказной контракт.',
            'После headers/body браузер применяет security и cache rules, разбирает контент и запускает rendering pipeline.',
            'Connection reuse, multiplexing и caching означают, что не каждый запрос повторяет все этапы с нуля.',
          ],
        },
      ],
    },
    {
      id: 'http-method-semantics',
      title: 'Что означают safe и idempotent HTTP methods?',
      summary:
        'Используйте семантику метода, чтобы клиент и инфраструктура безопасно обрабатывали повтор запроса.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Safe method предназначен для чтения и не должен запрашивать изменение server state; к ним относятся GET и HEAD. Idempotent method допускает повтор одного запроса с тем же целевым эффектом: GET, HEAD, PUT и DELETE семантически идемпотентны, хотя response и логи могут отличаться.',
        },
        {
          kind: 'list',
          items: [
            'POST обычно создаёт отдельную операцию и требует idempotency key, если клиент будет повторять его после неизвестного исхода.',
            'PUT заменяет представление по известному URI; повтор приводит к тому же целевому ресурсу.',
            'PATCH может быть идемпотентным по дизайну конкретного patch document, но это не гарантируется самим методом.',
            'Идемпотентность описывает состояние сервера, а не одинаковый status code: повтор DELETE может вернуть 404 после первого 204.',
          ],
        },
      ],
    },
    {
      id: 'http-status-errors',
      title: 'Как проектировать HTTP status codes и error response?',
      summary:
        'Разделите успешный результат, ошибку клиента и отказ сервера и сохраните machine-readable контракт.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Status code сообщает общий класс результата, а body — стабильные прикладные детали. 2xx означает успешную обработку, 4xx — запрос нельзя выполнить в текущем виде или контексте клиента, 5xx — сервер не выполнил корректный запрос из-за своего состояния или зависимости.',
        },
        {
          kind: 'list',
          items: [
            '400 — синтаксически неверный request; 401 — нет действительной аутентификации; 403 — действие запрещено.',
            '404 скрывает или сообщает отсутствие ресурса; 409 выражает конфликт состояния; 422 — семантически неприемлемые данные.',
            '429 должен сопровождаться понятным retry contract, а 5xx не раскрывает stack trace и секреты.',
            'Body содержит стабильный code, безопасное message, field details при необходимости и correlation ID.',
          ],
        },
        {
          kind: 'note',
          tone: 'warning',
          text: 'Возврат 200 с полем error ломает retry, cache, monitoring и общий HTTP-контракт для всех клиентов.',
        },
      ],
    },
    {
      id: 'http-caching',
      title: 'Как работают Cache-Control, ETag и conditional requests?',
      summary:
        'Отделите freshness response от повторной проверки устаревшего представления у origin.',
      answer: [
        {
          kind: 'paragraph',
          text: '`Cache-Control: max-age` задаёт время freshness. `public` разрешает shared cache, `private` ограничивает browser cache, `no-store` запрещает хранение, а `no-cache` разрешает хранить, но требует revalidation перед использованием.',
        },
        {
          kind: 'list',
          items: [
            'ETag идентифицирует версию представления; клиент отправляет `If-None-Match` при revalidation.',
            'Если представление не изменилось, origin отвечает 304 без повторного body.',
            '`Vary` сообщает, какие request headers входят в cache key, например negotiated encoding.',
            'Персонализированный response нельзя случайно сделать public; authorization и cookies входят в оценку cacheability.',
            'Stale-while-revalidate может снизить latency, но пользовательский контракт допускает временно устаревшие данные.',
          ],
        },
      ],
    },
    {
      id: 'http-cors-csrf',
      title: 'Чем отличаются CORS, CSRF и XSS?',
      summary:
        'Не смешивайте browser read policy, подделку авторизованного запроса и выполнение чужого скрипта.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Same-origin policy ограничивает чтение ответа другим origin, а CORS headers позволяют серверу осознанно расширить это разрешение. CORS не является аутентификацией и не блокирует отправку каждого cross-origin запроса: часть запросов браузер способен отправить без preflight.',
        },
        {
          kind: 'list',
          items: [
            'CSRF заставляет браузер отправить credentialed request от имени пользователя; защищают SameSite cookies, CSRF token и проверка Origin согласно сценарию.',
            'XSS выполняет атакующий JavaScript внутри доверенного origin и позволяет действовать с правами приложения.',
            'От XSS защищают контекстное escaping, безопасные DOM APIs, sanitization разрешённого HTML и строгая CSP как дополнительный слой.',
            'Разрешение `Access-Control-Allow-Origin: *` несовместимо с credentialed CORS response и не лечит XSS/CSRF автоматически.',
          ],
        },
      ],
    },
  ],
});
