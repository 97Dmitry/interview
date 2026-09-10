import { defineTopic } from '../model/question';

export const typescriptTopic = defineTopic({
  id: 'typescript',
  title: 'TypeScript',
  description: 'Моделирование типов, narrowing, generics и граница compile-time проверки.',
  questions: [
    {
      id: 'typescript-any-unknown-never',
      title: 'Чем отличаются any, unknown и never?',
      summary:
        'Используйте эти типы как разные контракты, а не как взаимозаменяемые способы убрать ошибку.',
      answer: [
        {
          kind: 'paragraph',
          text: '`any` фактически отключает проверку операций и распространяет потерю типобезопасности дальше. `unknown` принимает любое значение, но требует narrowing перед использованием. `never` описывает значение, которое не может существовать, например недостижимую ветку исчерпывающего union.',
        },
        {
          kind: 'list',
          items: [
            'Внешние данные начинают как unknown и проходят parser или type guard.',
            'any оставляют только на узкой границе несовместимой библиотеки и не экспортируют наружу.',
            'Функция, которая всегда выбрасывает исключение, может возвращать never.',
            'Присваивание оставшегося union-варианта переменной never делает новый необработанный вариант compile-time ошибкой.',
          ],
        },
      ],
    },
    {
      id: 'typescript-narrowing',
      title: 'Как работают union types и narrowing?',
      summary: 'Покажите, как runtime-проверка сужает набор допустимых вариантов для TypeScript.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Union описывает значение, которое соответствует одному из нескольких контрактов. TypeScript анализирует control flow и после проверки `typeof`, `in`, equality, predicate или discriminant разрешает операции конкретного варианта.',
        },
        {
          kind: 'code',
          language: 'typescript',
          code: "type Result =\n  | { status: 'ok'; value: string }\n  | { status: 'error'; message: string };\n\nconst text = (result: Result) => {\n  switch (result.status) {\n    case 'ok': return result.value;\n    case 'error': return result.message;\n  }\n};",
        },
        {
          kind: 'note',
          tone: 'info',
          text: 'Discriminated union надёжнее набора независимых optional-полей: невозможное сочетание данных нельзя сконструировать без ошибки типов.',
        },
      ],
    },
    {
      id: 'typescript-type-interface',
      title: 'Когда использовать type, а когда interface?',
      summary:
        'Разделите реальные семантические различия и командный стиль, не создавая ложного универсального правила.',
      answer: [
        {
          kind: 'paragraph',
          text: 'И interface, и object type alias описывают форму объекта и участвуют в structural typing. Interface поддерживает declaration merging и удобно расширяется через `extends`; type alias также представляет unions, primitives, tuples и условные типы.',
        },
        {
          kind: 'list',
          items: [
            'Для публичной расширяемой формы interface может быть осознанным контрактом.',
            'Для union и вычисляемой композиции требуется type alias.',
            'Intersection не полностью равен interface extends: конфликтующие поля могут дать `never` вместо ранней понятной ошибки.',
            'Если различия не важны, последовательность кодовой базы полезнее личного предпочтения.',
          ],
        },
      ],
    },
    {
      id: 'typescript-generics',
      title: 'Зачем нужны generics и constraints?',
      summary:
        'Сохраняйте связь между входными и выходными типами вместо перечисления несвязанных union-значений.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Generic type parameter позволяет функции или контейнеру работать с семейством типов, сохраняя информацию конкретного вызова. Constraint ограничивает допустимые типы возможностями, которые действительно использует реализация.',
        },
        {
          kind: 'code',
          language: 'typescript',
          code: "const getProperty = <T, K extends keyof T>(value: T, key: K): T[K] => value[key];\n\nconst user = { id: 42, name: 'Ada' };\nconst id = getProperty(user, 'id'); // number",
        },
        {
          kind: 'note',
          tone: 'warning',
          text: 'Generic, который встречается только один раз и не связывает позиции, часто не добавляет гарантии: достаточно конкретного типа или unknown.',
        },
      ],
    },
    {
      id: 'typescript-satisfies-assertion',
      title: 'Чем satisfies отличается от type annotation и assertion?',
      summary:
        'Сравните проверку совместимости, widening и небезопасное обещание компилятору через as.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Аннотация задаёт тип переменной и может расширить литеральные свойства до общего контракта. `satisfies` проверяет совместимость выражения с контрактом, но сохраняет более точный inferred type самого выражения. Assertion `as` просит компилятор считать значение типом и способна скрыть реальное несоответствие.',
        },
        {
          kind: 'code',
          language: 'typescript',
          code: "type Route = { path: `/${string}` };\n\nconst route = { path: '/topics' } satisfies Route;\n// route.path сохраняет литеральный тип '/topics'",
        },
        {
          kind: 'note',
          tone: 'warning',
          text: 'Ни annotation, ни satisfies, ни as не валидируют runtime-данные. JSON и localStorage всё равно требуют runtime schema.',
        },
      ],
    },
  ],
});
