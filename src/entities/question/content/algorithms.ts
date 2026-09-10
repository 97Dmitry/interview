import { defineTopic } from '../model/question';

export const algorithmsTopic = defineTopic({
  id: 'algorithms',
  title: 'Algorithms & Data Structures',
  description: 'Оценка сложности, выбор структур данных и доказуемо корректные алгоритмы.',
  questions: [
    {
      id: 'algorithms-complexity',
      title: 'Как оценивать time и space complexity алгоритма?',
      summary:
        'Назовите размер входа, модель операций, сценарий оценки и дополнительные затраты памяти.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Complexity описывает рост требуемых ресурсов относительно выбранного размера входа `n`, а не точное время в миллисекундах. Перед выводом Big O фиксируют, что считается элементарной операцией, какой случай рассматривается и какие свойства входа предполагаются; иначе одинаковая запись может скрывать разные контракты.',
        },
        {
          kind: 'list',
          items: [
            'Различайте worst, average и best case и называйте распределение, если утверждаете average case.',
            'Amortized analysis распределяет редкие дорогие операции по последовательности, например resize динамического массива по многим append.',
            'Space complexity отдельно учитывает дополнительную память алгоритма и при необходимости сам вход или output.',
            'Константы и locality важны в production, хотя асимптотика отбрасывает их; после анализа решение подтверждают измерением на репрезентативных данных.',
          ],
        },
      ],
    },
    {
      id: 'algorithms-array-linked-list',
      title: 'Когда выбрать array, а когда linked list?',
      summary:
        'Сравните random access, memory locality и реальную стоимость вставок с учётом поиска позиции.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Array хранит элементы последовательно, даёт доступ по индексу за `O(1)` и обычно хорошо использует cache locality. Linked list переходит по ссылкам за `O(n)` и хранит дополнительные pointers. Вставка рядом с известной позицией может стоить `O(1)`; удаление требует `O(1)` у doubly linked list с известным node или у singly linked list с известным predecessor, иначе predecessor ищут за `O(n)`.',
        },
        {
          kind: 'list',
          items: [
            'Вставка в list не бесплатна, если сначала нужно за `O(n)` найти позицию; контракт должен объяснять, откуда взялся node.',
            'Dynamic array обычно даёт amortized `O(1)` append, а редкий resize копирует элементы.',
            'Последовательный обход array часто быстрее теоретически похожего обхода list благодаря locality и меньшим allocation overhead.',
            'Выбор делают по преобладающим операциям, ограничениям памяти и фактическому runtime, а не по одной клетке complexity table.',
          ],
        },
      ],
    },
    {
      id: 'algorithms-stack-queue',
      title: 'Какие задачи моделируют stack и queue?',
      summary:
        'Свяжите LIFO и FIFO с порядком обработки, а также выберите операции без скрытой линейной цены.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Stack выдаёт последним добавленный элемент по правилу LIFO, поэтому естественен для call stack, undo, разбора скобок и итеративного DFS. Queue выдаёт первым самый ранний элемент по FIFO и подходит для BFS, планирования и выравнивания producer с consumer.',
        },
        {
          kind: 'list',
          items: [
            'Для stack у массива достаточно `push` и `pop`, которые обычно имеют amortized `O(1)`.',
            'Queue на массиве лучше реализовать head-index или deque, а не многократным `shift`, который может сдвигать оставшиеся элементы.',
            'Bounded queue задаёт backpressure; бесконечная очередь маскирует перегрузку ростом памяти и ожидания.',
            'Priority queue нарушает FIFO намеренно: следующий элемент выбирается по priority, обычно через heap.',
          ],
        },
      ],
    },
    {
      id: 'algorithms-hash-table',
      title: 'Как устроена hash table и откуда берётся её сложность?',
      summary:
        'Объясните hash, collisions, load factor, resize и границы expected constant-time операций.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Hash table преобразует key в bucket index, а collisions разрешает chaining или open addressing. Lookup, insert и delete дают expected average `O(1)` только при подходящей hash function, контролируемом load factor и разумном распределении keys; в худшем случае операция деградирует до `O(n)`.',
        },
        {
          kind: 'list',
          items: [
            'Equality обязана быть согласована с hashing: равные keys должны иметь одинаковый hash.',
            'Рост load factor увеличивает collisions, поэтому table расширяют и перераспределяют entries; отдельный resize стоит `O(n)`.',
            'При геометрическом росте стоимость resize обычно амортизируется по многим inserts.',
            'Недоверенные keys требуют реализации, устойчивой к collision attacks, иначе adversary может превратить ожидаемую константу в линейную работу.',
          ],
        },
      ],
    },
    {
      id: 'algorithms-binary-search',
      title: 'Как написать boundary-safe binary search?',
      summary:
        'Зафиксируйте sorted input и half-open invariant, чтобы обновления границ гарантировали прогресс.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Для массива, отсортированного по возрастанию, удобно хранить half-open интервал `[left, right)`. Инвариант: если `target` присутствует среди ещё не исключённых элементов, то его индекс лежит в этом интервале. Каждая ветка удаляет `middle` или правую половину и строго уменьшает интервал.',
        },
        {
          kind: 'code',
          language: 'typescript',
          code: `const binarySearch = (items: readonly number[], target: number): number => {
  let left = 0;
  let right = items.length;

  while (left < right) {
    const middle = left + Math.floor((right - left) / 2);
    const value = items[middle]!;

    if (value === target) return middle;
    if (value < target) left = middle + 1;
    else right = middle;
  }

  return -1;
};`,
        },
        {
          kind: 'note',
          tone: 'info',
          text: 'Цикл выполняет `O(log n)` сравнений и использует `O(1)` дополнительной памяти. Для first occurrence или insertion point нужен другой, заранее сформулированный invariant, а не случайная правка границ.',
        },
      ],
    },
    {
      id: 'algorithms-sorting',
      title: 'Как выбирать алгоритм и контракт сортировки?',
      summary:
        'Сопоставьте stable, in-place и comparison sorting с ограничениями данных и стандартной библиотекой.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Сначала определяют comparator, допустимую мутацию, требование stability, объём данных и память. Comparison sorts в общей модели имеют нижнюю границу `Ω(n log n)`, а counting или radix sort обходят её лишь благодаря дополнительным ограничениям на keys.',
        },
        {
          kind: 'list',
          items: [
            'Stable sort сохраняет исходный порядок элементов с равным key; это важно при последовательных сортировках.',
            'In-place означает малую дополнительную память, но не гарантирует stability или хорошую worst-case complexity.',
            'В production предпочитайте проверенную стандартную сортировку, если её comparator, stability и mutation contract подходят; ручной алгоритм нужен для обучения или особых ограничений.',
            'В JavaScript задавайте numeric comparator явно; `sort` мутирует array, а `toSorted` возвращает копию.',
          ],
        },
      ],
    },
    {
      id: 'algorithms-tree-traversal',
      title: 'Чем отличаются DFS и BFS обходы дерева?',
      summary:
        'Выберите порядок посещения под задачу и учтите глубину recursion и ширину frontier.',
      answer: [
        {
          kind: 'paragraph',
          text: 'DFS углубляется по ветке и для binary tree имеет варианты preorder, inorder и postorder в зависимости от момента обработки node. BFS посещает дерево по уровням через queue. Оба обхода рассматривают каждый node один раз, то есть работают за `O(n)` при постоянной работе на node.',
        },
        {
          kind: 'list',
          items: [
            'Preorder удобен для сериализации структуры, inorder у binary search tree выдаёт keys по порядку, postorder — для вычисления результата из детей.',
            'BFS естественно находит ближайший уровень, но queue может хранить до ширины дерева.',
            'Recursive DFS хранит до высоты дерева stack frames и на глубоком вырожденном дереве может переполнить call stack.',
            'Итеративный DFS с явным stack сохраняет порядок управляемым и подходит, когда глубина входа не ограничена.',
          ],
        },
      ],
    },
    {
      id: 'algorithms-graph-search',
      title: 'Как найти кратчайший путь в невзвешенном графе?',
      summary: 'Примените BFS с visited при enqueue и восстановите путь через predecessor map.',
      answer: [
        {
          kind: 'paragraph',
          text: 'BFS исследует невзвешенный граф слоями расстояния от старта, поэтому первое обнаружение вершины даёт путь с минимальным числом edges. Вершину отмечают visited при добавлении в queue, иначе несколько соседей успеют поставить её повторно; predecessor хранит дерево поиска для восстановления пути.',
        },
        {
          kind: 'code',
          language: 'typescript',
          code: `type Graph = ReadonlyMap<string, readonly string[]>;

const shortestPath = (graph: Graph, start: string, goal: string): string[] | null => {
  if (start === goal) return [start];

  const queue = [start];
  let head = 0;
  const visited = new Set<string>([start]);
  const previous = new Map<string, string>();

  while (head < queue.length) {
    const current = queue[head++]!;

    for (const neighbor of graph.get(current) ?? []) {
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);
      previous.set(neighbor, current);

      if (neighbor === goal) {
        const path = [goal];
        let vertex = goal;
        while (vertex !== start) {
          vertex = previous.get(vertex)!;
          path.push(vertex);
        }
        return path.reverse();
      }

      queue.push(neighbor);
    }
  }

  return null;
};`,
        },
        {
          kind: 'note',
          tone: 'info',
          text: 'С adjacency list время равно `O(V + E)`, а память — `O(V)`. DFS также проверяет достижимость, но не гарантирует кратчайший невзвешенный путь; для weighted edges нужен алгоритм, учитывающий веса.',
        },
      ],
    },
    {
      id: 'algorithms-dynamic-programming',
      title: 'Когда задача подходит для dynamic programming?',
      summary:
        'Сформулируйте state, transition и base cases, затем проверьте overlapping subproblems.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Dynamic programming применимо, когда решение можно выразить через повторяющиеся subproblems и их результаты достаточно полно описываются компактным state. До кода задают смысл state, transition, base cases и порядок зависимостей; без этого cache лишь скрывает экспоненциальный перебор под Map.',
        },
        {
          kind: 'list',
          items: [
            'Top-down memoization близка к рекурсивной формулировке и вычисляет только посещённые states, но расходует call stack.',
            'Bottom-up tabulation явно задаёт порядок и часто позволяет оставить только предыдущий слой, уменьшая память.',
            'Ключ memoization обязан включать всё состояние, влияющее на ответ; неполный key переиспользует неверный результат.',
            'Если subproblems почти не повторяются или state space огромно, memoization добавит память без существенного выигрыша.',
          ],
        },
      ],
    },
    {
      id: 'algorithms-problem-solving',
      title: 'Как системно решать алгоритмическую задачу?',
      summary:
        'Уточните контракт, выберите структуру данных, докажите корректность и проверьте границы.',
      answer: [
        {
          kind: 'paragraph',
          text: 'Сначала перескажите input, output, ограничения, допустимую мутацию и поведение для неоднозначных случаев. Затем получите простой correct baseline, найдите его bottleneck и выберите структуру данных, операции которой соответствуют требуемому доступу, а не вспоминайте алгоритм только по названию задачи.',
        },
        {
          kind: 'list',
          items: [
            'Сформулируйте invariant или induction argument: почему состояние истинно сначала, сохраняется шагом и даёт ответ при завершении.',
            'Оцените time и space через реальные ограничения и назовите assumptions, от которых зависит average или amortized bound.',
            'Проверьте empty и singleton input, duplicates, уже упорядоченные данные, отсутствующий ответ, минимальные и максимальные значения.',
            'Сравните с baseline на маленьких сгенерированных примерах и добавьте focused tests на найденные boundary cases.',
          ],
        },
      ],
    },
  ],
});
