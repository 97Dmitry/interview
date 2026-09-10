import { defineTopic } from '../model/question';

export const reactTopic = defineTopic({
  id: 'react',
  title: 'React',
  description: 'Render-модель React 19, состояние, effects и границы управления данными.',
  questions: [
    {
      id: 'react-render-reconciliation',
      title: 'Что происходит во время render и commit в React?',
      summary:
        'Разделите вычисление следующего UI и применение изменений к DOM и внешним системам.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Во время render React вызывает компоненты и вычисляет следующий снимок дерева. Этот этап должен быть чистым: React вправе прервать, повторить или отбросить вычисление. Reconciliation сопоставляет элементы по типу, позиции и key, чтобы понять, что можно сохранить.',
        },
        {
          kind: 'list',
          items: [
            'Во время commit React применяет рассчитанные изменения к DOM и обновляет refs.',
            'State внутри конкретного render — неизменяемый snapshot; вызов setter планирует следующий render.',
            'Effect выполняется после commit и нужен для синхронизации с внешней системой, а не для изменения DOM во время render.',
            'Повторный вызов компонента не означает обязательную запись каждого узла в DOM: commit содержит только нужные изменения.',
          ],
        },
      ],
    },
    {
      id: 'react-list-keys',
      title: 'Зачем React нужны keys в списках?',
      summary:
        'Покажите связь стабильного key с identity элемента и сохранением его локального состояния.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Key задаёт identity элемента среди соседей. При вставке, удалении или перестановке React использует key вместе с типом элемента, чтобы связать новый элемент с прежним компонентом и сохранить правильное состояние.',
        },
        {
          kind: 'list',
          items: [
            'Лучший key — стабильный domain ID, который уже принадлежит данным.',
            'Index допустим только для действительно неизменяемого по составу и порядку списка.',
            'Случайный key на каждом render заставляет React размонтировать и создать компонент заново.',
            'Key не передаётся компоненту как обычный prop; нужный ID передают отдельно.',
          ],
        },
        {
          kind: 'note',
          tone: 'warning',
          text: 'Неверный key проявляется не только лишними render: состояние input может визуально переехать к другой строке.',
        },
      ],
    },
    {
      id: 'react-state-batching',
      title: 'Как React обрабатывает несколько обновлений state?',
      summary:
        'Объясните batching, snapshot текущего render и functional updater для зависимых обновлений.',
      answer: [
        {
          kind: 'paragraph',
          text: 'React группирует обновления состояния, чтобы не выполнять лишний commit после каждого setter. Код обработчика продолжает видеть snapshot того render, в котором обработчик был создан, поэтому несколько setCount(count + 1) используют одно старое значение.',
        },
        {
          kind: 'code',
          language: 'typescript',
          code: 'setCount((current) => current + 1);\nsetCount((current) => current + 1);',
        },
        {
          kind: 'list',
          items: [
            'Functional updater получает результат предыдущего queued update и сохраняет связь между обновлениями.',
            'Объекты и массивы state заменяют новыми значениями вместо mutation существующей ссылки.',
            'Ref хранит изменяемое значение между render, но его изменение само по себе не перерисовывает UI.',
          ],
        },
      ],
    },
    {
      id: 'react-effects',
      title: 'Для чего нужен useEffect и когда он не нужен?',
      summary:
        'Отличите синхронизацию с внешней системой от вычислений и действий внутри React flow.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Effect синхронизирует компонент с системой вне React: подпиской, browser API, network connection или сторонним widget. Dependency list перечисляет reactive values, используемые setup, а cleanup отменяет соответствующую подписку или освобождает ресурс перед повторным setup и unmount.',
        },
        {
          kind: 'list',
          items: [
            'Derived value вычисляют во время render, а не копируют в state через Effect.',
            'Действие, вызванное конкретным кликом, выполняют в event handler, где известна причина.',
            'В development Strict Mode React может выполнить дополнительный setup-cleanup cycle, чтобы обнаружить несимметричный cleanup.',
            'Объекты и функции, создаваемые на каждом render, могут без необходимости перезапускать Effect; сначала упрощают зависимости.',
          ],
        },
      ],
    },
    {
      id: 'react-context-store',
      title: 'Когда достаточно Context, а когда нужен внешний store?',
      summary:
        'Выбирайте механизм по частоте обновлений, размеру аудитории и требуемой изоляции подписок.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Context удобно передаёт значение через глубину дерева без prop drilling: theme, locale или ограниченный state конкретного subtree. Когда value меняет identity, consumers этого Context получают новое значение, поэтому один широкий часто меняющийся provider может создать лишнюю связанность.',
        },
        {
          kind: 'list',
          items: [
            'Сначала достаточно локального state и композиции компонентов.',
            'Несколько Context можно разделить по частоте и ответственности обновлений.',
            'Внешний store оправдан для состояния с несколькими независимыми consumers, selector-подписками, persistence или использованием вне React tree.',
            'Store не заменяет server cache автоматически: remote data имеет собственные freshness, retry и invalidation contracts.',
          ],
        },
      ],
    },
  ],
});
