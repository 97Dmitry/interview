import { defineTopic } from '../model/question';

export const systemDesignTopic = defineTopic({
  id: 'system-design',
  title: 'System Design',
  description: 'Требования, масштабирование, кэш, доставка сообщений и распределение данных.',
  questions: [
    {
      id: 'system-design-requirements',
      title: 'С чего начинать system design?',
      summary:
        'Сначала уточните пользовательский контракт и ограничения, затем рисуйте компоненты и хранилища.',
      answer: [
        {
          kind: 'paragraph',
          text: 'System design начинают с нескольких главных пользовательских сценариев и явно исключённого scope. Затем уточняют non-functional requirements: latency и availability SLO, durability, consistency, безопасность, географию и ожидаемый рост.',
        },
        {
          kind: 'list',
          items: [
            'Оцените active users, requests per second, read/write ratio, payload и retention хотя бы порядком величины.',
            'Назовите источники истины и инварианты, которые система не имеет права нарушать.',
            'Зафиксируйте assumptions и вернитесь к ним, если решение требует другой нагрузки или гарантии.',
            'Сначала покажите простой end-to-end data flow, затем углубляйте bottleneck или отказной сценарий.',
            'Объясняйте trade-off каждого дополнительного компонента: какую измеримую проблему он решает.',
          ],
        },
      ],
    },
    {
      id: 'system-design-load-balancing',
      title: 'Как работает балансировка нагрузки?',
      summary:
        'Распределяйте запросы только по готовым экземплярам и проектируйте отказ самого balancing layer.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Load balancer принимает трафик и выбирает healthy backend по алгоритму вроде round-robin, least connections или consistent hashing. L4 работает с transport-соединениями, L7 понимает HTTP и может маршрутизировать по host/path/header, завершать TLS и применять policy.',
        },
        {
          kind: 'list',
          items: [
            'Health check должен отличать живой процесс от готового обслуживать реальную зависимость.',
            'Sticky session упрощает stateful legacy flow, но ухудшает равномерность и failover; предпочтительнее вынести session state.',
            'Балансировщик сам требует redundancy, capacity, connection draining и наблюдения saturation.',
            'Retry на balancing layer ограничивают, чтобы не умножать нагрузку во время деградации.',
          ],
        },
      ],
    },
    {
      id: 'system-design-cache-aside',
      title: 'Как спроектировать cache-aside без скрытых ошибок?',
      summary:
        'Определите источник истины, допустимую устарелость и поведение при одновременном cache miss.',
      answer: [
        {
          kind: 'paragraph',
          text: 'При cache-aside приложение читает cache, при miss загружает authoritative storage и записывает результат с TTL. При изменении источник обновляют первым, затем invalidates cache; обратный порядок может оставить старое значение после гонки с reader.',
        },
        {
          kind: 'list',
          items: [
            'Single-flight или lock объединяет одновременные miss одного ключа и защищает storage от stampede.',
            'TTL получает jitter, чтобы множество ключей не истекли одновременно.',
            'Negative caching ограниченно хранит подтверждённое отсутствие, но может скрыть только что созданный объект.',
            'Stale-while-revalidate снижает latency только если домен допускает явно ограниченную устарелость.',
            'Нужны hit/miss ratio, load latency, evictions, stale incidents и нагрузка на источник.',
          ],
        },
      ],
    },
    {
      id: 'system-design-message-delivery',
      title: 'Что означают at-most-once и at-least-once delivery?',
      summary:
        'Свяжите момент acknowledgement с риском потери или дубля и защитите итоговый side effect.',
      answer: [
        {
          kind: 'paragraph',
          text: 'At-most-once не повторяет неподтверждённую доставку и поэтому допускает потерю, но не duplicate delivery. At-least-once повторяет до acknowledgement и не теряет принятое сообщение при поддержанных отказах, но consumer может увидеть его несколько раз.',
        },
        {
          kind: 'list',
          items: [
            'Consumer подтверждает сообщение только после durable результата или атомарной записи inbox/deduplication key.',
            'Idempotent side effect делает повтор наблюдаемо безопасным; простая проверка памяти процесса недостаточна.',
            'Ordering обычно ограничен partition/key и ломается параллелизмом или retry без специальной стратегии.',
            'Transactional outbox связывает изменение business data и намерение publish одной database transaction.',
          ],
        },
        {
          kind: 'note',
          tone: 'warning',
          text: 'Exactly-once — end-to-end свойство ограниченного протокола, а не магический флаг одной очереди при произвольном внешнем side effect.',
        },
      ],
    },
    {
      id: 'system-design-data-partitioning',
      title: 'Как выбирать стратегию партиционирования данных?',
      summary:
        'Распределите объём и throughput, сохранив локальность главных запросов и контролируемый resharding.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Range partitioning сохраняет соседние значения вместе и помогает range scan, но текущий диапазон может стать горячим. Hash равномернее распределяет keys, но разбрасывает диапазон. Directory mapping даёт гибкость размещения ценой отдельного metadata service.',
        },
        {
          kind: 'list',
          items: [
            'Ключ выбирают по query routing, cardinality, skew и границам атомарной операции.',
            'Cross-partition join и transaction дороже и требуют явного протокола или изменения модели.',
            'Hot tenant/key может потребовать subsharding, rate limit или отдельное placement решение.',
            'Resharding проектируют заранее: online copy, двойная маршрутизация, cutover и проверка полноты.',
            'Replication решает доступность и чтение копий, но является отдельным измерением от partitioning.',
          ],
        },
      ],
    },
  ],
});
