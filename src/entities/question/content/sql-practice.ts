import { defineTopic } from '../model/question';
import { explain, followUp, snippet, warning } from './answer';

export const sqlPracticeTopic = defineTopic({
  id: 'sql-practice',
  title: 'Задачи по SQL',
  description:
    'От соединений до оконных функций и рекурсии. Примеры для PostgreSQL: сначала определите, что означает одна строка результата.',
  resources: [
    { label: 'Учебник PostgreSQL', url: 'https://www.postgresql.org/docs/current/tutorial.html' },
    {
      label: 'Оконные функции',
      url: 'https://www.postgresql.org/docs/current/functions-window.html',
    },
  ],
  questions: [
    {
      id: 'practice-sql-zero',
      level: 'basic',
      title: 'Посчитайте оплаченные заказы, сохранив клиентов без покупок',
      summary:
        'Нужна одна строка на клиента с количеством оплаченных заказов, включая ноль. Идентификаторы первичных ключей не пусты.',
      prompt: snippet(
        'text',
        'customers(id): 1, 2, 3\norders(id, customer_id, status):\n(10, 1, paid), (11, 1, paid), (12, 2, new)\nОжидается: (1, 2), (2, 0), (3, 0)',
      ),
      answer: explain(
        'Ведущая таблица — клиенты. Ограничение статуса относится к подходящим заказам, поэтому помещаем его в условие соединения. `LEFT JOIN` сохранит клиента даже при отсутствии подходящего заказа.',
        snippet(
          'sql',
          `SELECT c.id, COUNT(o.id) AS paid_count
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id
ORDER BY c.id;`,
        ),
        'У клиентов 2 и 3 после соединения будет по одной строке с NULL в полях заказа. `COUNT(o.id)` пропускает NULL. `COUNT(*)` дал бы по единице, а фильтр по статусу в WHERE удалил бы обе строки.',
        followUp(
          'Поможет ли WHERE status = paid OR status IS NULL?',
          'Клиент 2 уже соединился с заказом new, поэтому строки с NULL у него нет. Проверка в WHERE всё равно исключит его.',
        ),
      ),
    },
    {
      id: 'practice-sql-duplicates',
      level: 'basic',
      title: 'Найдите повторяющиеся адреса почты',
      summary:
        'Сравните непустые адреса после удаления крайних пробелов и приведения к нижнему регистру. Покажите число вхождений.',
      prompt: snippet(
        'text',
        'users(email): " A@X.IO ", "a@x.io", "b@x.io", NULL, "  "\nРезультат: ("a@x.io", 2)',
      ),
      answer: explain(
        'Сначала вычислите ключ сравнения и исключите пропуски. После этого сгруппируйте по ключу. Условие на число строк относится уже к группе, поэтому используется `HAVING`.',
        snippet(
          'sql',
          `WITH normalized AS (
  SELECT LOWER(TRIM(email)) AS address
  FROM users
)
SELECT address, COUNT(*) AS copies
FROM normalized
WHERE address <> ''
GROUP BY address
HAVING COUNT(*) > 1
ORDER BY address;`,
        ),
        'Для NULL результат сравнения с пустой строкой неизвестен, и строка не проходит WHERE. По условию задачи регистр игнорируется для всего адреса. В реальном продукте правила канонизации согласуйте отдельно, включая пробельные символы и локаль.',
        followUp(
          'Как показать и исходные строки?',
          'Посчитайте `COUNT(*) OVER (PARTITION BY address)` без сворачивания строк и во внешнем запросе оставьте группы с количеством больше одного.',
        ),
      ),
    },
    {
      id: 'practice-sql-anti',
      level: 'basic',
      title: 'Выберите пользователей без единого события',
      summary:
        'В журнале допускаются анонимные события с пустым user_id. Объясните, почему простой NOT IN может вернуть пустой набор.',
      prompt: snippet('text', 'users(id): 1, 2, 3\nevents(user_id): 1, 1, NULL\nРезультат: 2, 3'),
      answer: explain(
        'Для каждой строки пользователей сформулируйте условие отсутствия совпадающего события. `NOT EXISTS` достаточно проверить факт существования строки, поэтому конкретное значение в SELECT подзапроса несущественно.',
        snippet(
          'sql',
          `SELECT u.id
FROM users AS u
WHERE NOT EXISTS (
  SELECT 1 FROM events AS e WHERE e.user_id = u.id
)
ORDER BY u.id;`,
        ),
        'Для пользователя 2 выражение `2 NOT IN (1, NULL)` требует истинности обоих сравнений на неравенство. Второе даёт UNKNOWN, и WHERE не пропустит строку. В подзапросе NULL просто не даёт совпадения с id.',
        followUp(
          'Нужен ли DISTINCT в подзапросе?',
          'Нет. Один или десять совпавших рядов дают одинаковое значение EXISTS. Индекс по `events.user_id` может ускорить поиск, конкретный план зависит от статистики.',
        ),
      ),
    },
    {
      id: 'practice-sql-ratio',
      level: 'basic',
      title: 'Вычислите долю успешных запросов по каждому сервису',
      summary:
        'Успешны коды от 200 до 299 включительно. Таймаут с NULL входит в знаменатель. Верните долю от нуля до единицы.',
      prompt: snippet(
        'text',
        'requests(service, code): (A, 200), (A, NULL), (B, 304)\nРезультат: (A, 0.5), (B, 0)',
      ),
      answer: explain(
        'Сохраните все запросы для знаменателя и примените `FILTER` только к числителю. Умножение на десятичное число до деления предотвращает потерю дробной части.',
        snippet(
          'sql',
          `SELECT service,
       1.0 * COUNT(*) FILTER (WHERE code BETWEEN 200 AND 299)
         / COUNT(*) AS success_rate
FROM requests
GROUP BY service
ORDER BY service;`,
        ),
        'Для A получаем один успешный запрос из двух. `COUNT(code)` пропустил бы таймаут и ошибочно дал 100%. Группа здесь существует только при наличии хотя бы одной строки, поэтому знаменатель положителен.',
        followUp(
          'Что вернуть для сервиса без трафика?',
          'Начните со справочника сервисов и LEFT JOIN. Считайте по непустому id запроса и делите на `NULLIF(COUNT(r.id), 0)`. NULL явно покажет, что данных для оценки нет.',
        ),
      ),
    },
    {
      id: 'practice-sql-latest',
      level: 'intermediate',
      title: 'Верните последнюю запись каждого устройства',
      summary:
        'Время может совпасть. Тогда выигрывает больший уникальный id. Время и идентификаторы обязательны.',
      prompt: snippet(
        'text',
        'readings(device, ts, id, value):\n(a, 10, 1, 70), (a, 10, 3, 45), (b, 7, 2, 12)\nДля a нужно значение 45 из записи 3.',
      ),
      answer: explain(
        'Задайте полный порядок внутри каждого устройства и пронумеруйте строки. Внешний запрос фильтрует уже вычисленный номер; WHERE того же уровня выполнялся бы до окна.',
        snippet(
          'sql',
          `WITH numbered AS (
  SELECT r.*,
         ROW_NUMBER() OVER (
           PARTITION BY device ORDER BY ts DESC, id DESC
         ) AS rn
  FROM readings AS r
)
SELECT device, ts, id, value
FROM numbered
WHERE rn = 1
ORDER BY device;`,
        ),
        'Максимальное время само по себе выбрало бы обе записи a. Независимый `MAX(value)` дал бы 70 из другой строки. Уникальный id устраняет неоднозначность и сохраняет все поля одного измерения.',
        followUp(
          'Как вернуть все записи с последним временем?',
          'Используйте `RANK()` по убыванию только ts и выберите ранг 1. Добавление уникального id в порядок окна разрушило бы группу равных времён.',
        ),
      ),
    },
    {
      id: 'practice-sql-rank',
      level: 'intermediate',
      title: 'Найдите сотрудников с двумя наибольшими различными окладами отдела',
      summary:
        'Сохраните всех сотрудников с одинаковым окладом. Записи с неизвестным окладом исключите.',
      prompt: snippet(
        'text',
        'employees(id, dept, salary):\n(1, A, 100), (2, A, 100), (3, A, 80), (4, A, 70)\nОжидаются id 1, 2, 3.',
      ),
      answer: explain(
        '`DENSE_RANK()` присваивает одинаковым значениям одинаковое место и не пропускает следующее. В окно передаём только оклад. Полный порядок для показа результата задаём отдельно.',
        snippet(
          'sql',
          `WITH ranked AS (
  SELECT id, dept, salary,
         DENSE_RANK() OVER (
           PARTITION BY dept ORDER BY salary DESC
         ) AS position_no
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT id, dept, salary
FROM ranked
WHERE position_no <= 2
ORDER BY dept, salary DESC, id;`,
        ),
        'Для окладов 100, 100, 80, 70 плотные ранги равны 1, 1, 2, 3. Обычный `RANK()` вернул бы 1, 1, 3, 4, а `ROW_NUMBER()` пронумеровал бы каждую строку отдельно.',
        followUp(
          'Что если в отделе всего один известный оклад?',
          'Все сотрудники с этим окладом имеют ранг 1 и пройдут условие. Для требования «ровно два различных оклада» понадобится отдельная проверка наличия второго значения.',
        ),
      ),
    },
    {
      id: 'practice-sql-running',
      level: 'intermediate',
      title: 'Посчитайте баланс счёта после каждой операции',
      summary:
        'Начальный баланс нулевой. Операции одного времени идут по id. Сумма со знаком задана в целых копейках.',
      prompt: snippet(
        'text',
        'ledger(account_id, ts, id, amount):\n(7, 10, 1, 500), (7, 10, 2, -200), (7, 11, 3, 50)\nБаланс: 500, 300, 350.',
      ),
      answer: explain(
        'Обычный GROUP BY потерял бы отдельные операции. Оконная сумма сохраняет строки и ограничивает расчёт от начала истории счёта до данной операции в однозначном порядке.',
        snippet(
          'sql',
          `SELECT account_id, ts, id, amount,
       SUM(amount) OVER (
         PARTITION BY account_id ORDER BY ts, id
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS balance
FROM ledger
ORDER BY account_id, ts, id;`,
        ),
        'Если упорядочить только по времени и положиться на стандартную рамку PostgreSQL с ORDER BY, обе операции времени 10 получат сумму 300. `ROWS` определяет физические строки, а id упорядочивает их при совпадении времени.',
        followUp(
          'Почему фильтр «показать последний месяц» опасен внутри запроса?',
          'WHERE уберёт ранние движения до вычисления окна. Посчитайте баланс по полной истории и отфильтруйте снаружи либо добавьте проверенный остаток на начало периода.',
        ),
      ),
    },
    {
      id: 'practice-sql-fanout',
      level: 'intermediate',
      title: 'Почему после двух JOIN выручка выросла в три раза?',
      summary:
        'У заказа несколько товарных строк и несколько платежей. Выведите отдельно сумму товаров и оплат для каждого заказа.',
      prompt: snippet(
        'text',
        'orders(id): 1, 2\nitems(order_id, amount): (1, 30), (1, 30)\npayments(order_id, amount): (1, 10), (1, 20), (1, 30)\nРезультат: (1, 60, 60), (2, 0, 0)',
      ),
      answer: explain(
        'Соединение обеих дочерних таблиц по заказу создаёт 2 × 3 строки. Каждая товарная строка учитывается трижды, каждый платёж дважды. Сведите каждую дочернюю таблицу к одной строке на заказ до соединения.',
        snippet(
          'sql',
          `WITH goods AS (
  SELECT order_id, SUM(amount) AS total FROM items GROUP BY order_id
), paid AS (
  SELECT order_id, SUM(amount) AS total FROM payments GROUP BY order_id
)
SELECT o.id, COALESCE(g.total, 0) AS goods_total,
       COALESCE(p.total, 0) AS paid_total
FROM orders AS o
LEFT JOIN goods AS g ON g.order_id = o.id
LEFT JOIN paid AS p ON p.order_id = o.id
ORDER BY o.id;`,
        ),
        warning(
          '`SUM(DISTINCT amount)` ошибочно объединит два разных товара по 30. Уникальность операции определяется идентификатором, а равные суммы вполне допустимы.',
        ),
        followUp(
          'Почему `SUM(DISTINCT amount)` может уменьшить правильную выручку?',
          'У двух разных платежей может оказаться одна сумма. DISTINCT по сумме оставит одно значение и потеряет второй платёж. Сначала восстановите правильную детализацию по идентификатору операции.',
        ),
      ),
    },
    {
      id: 'practice-sql-sessions',
      level: 'advanced',
      title: 'Разбейте события пользователя на сессии',
      summary:
        'Новая сессия начинается после перерыва строго больше 30 минут. ts — целая минута, id уникален. Сессии нумеруются с единицы.',
      prompt: snippet(
        'text',
        'events(user_id, ts, id):\n(1, 0, 1), (1, 30, 2), (1, 61, 3), (1, 61, 4)\nНомера сессий: 1, 1, 2, 2.',
      ),
      answer: explain(
        'Вначале найдите время предыдущего события через `LAG`. Первую строку пользователя и строки после длинного разрыва пометьте единицей. Накопительная сумма меток даёт номер сессии. Два уровня нужны, чтобы второе окно использовало результат первого.',
        snippet(
          'sql',
          `WITH previous AS (
  SELECT user_id, ts, id,
         LAG(ts) OVER (PARTITION BY user_id ORDER BY ts, id) AS prev_ts
  FROM events
)
SELECT user_id, ts, id,
       SUM(CASE WHEN prev_ts IS NULL OR ts - prev_ts > 30
                THEN 1 ELSE 0 END) OVER (
         PARTITION BY user_id ORDER BY ts, id
         ROWS UNBOUNDED PRECEDING
       ) AS session_no
FROM previous
ORDER BY user_id, ts, id;`,
        ),
        'Пауза 30 минут продолжает сессию, 31 открывает новую. При равных отметках времени оба окна используют один и тот же порядок. Важно проверить, что первый ряд каждого пользователя получает единицу.',
        followUp(
          'Что изменит опоздавшее событие на минуте 45?',
          'Оно соединит две сессии: разрывы 15 и 16 минут укладываются в порог. При инкрементальном расчёте пересматривайте затронутый диапазон и избегайте использования порядкового номера как неизменного внешнего ключа.',
        ),
      ),
    },
    {
      id: 'practice-sql-streak',
      level: 'advanced',
      title: 'Определите самую длинную серию дней активности',
      summary:
        'Дни — целые порядковые номера в одной временной зоне. За день может быть несколько событий. Нужна длина лучшей серии каждого активного пользователя.',
      prompt: snippet(
        'text',
        'activity(user_id, day_no): (5, 2), (5, 2), (5, 3), (5, 5), (5, 6), (5, 7)\nДля пользователя 5 ответ 3: дни 5, 6, 7.',
      ),
      answer: explain(
        'Сначала удалите повторы пар «пользователь, день». В последовательности соседних дней и номер дня, и номер строки возрастают на один, поэтому их разность постоянна. После пропуска разность возрастает и помечает новую серию.',
        snippet(
          'sql',
          `WITH days AS (
  SELECT DISTINCT user_id, day_no FROM activity
), numbered AS (
  SELECT user_id, day_no - ROW_NUMBER() OVER (
    PARTITION BY user_id ORDER BY day_no
  ) AS island
  FROM days
), streaks AS (
  SELECT user_id, island, COUNT(*) AS len
  FROM numbered GROUP BY user_id, island
)
SELECT user_id, MAX(len) AS best
FROM streaks GROUP BY user_id ORDER BY user_id;`,
        ),
        'После удаления повтора дни 2, 3, 5, 6, 7 превращаются в метки 1, 1, 2, 2, 2. Длины групп 2 и 3. Отдельный пользователь должен заново начинать нумерацию.',
        followUp(
          'Как вывести начало и конец лучшей серии?',
          'Агрегируйте также MIN и MAX дня внутри серии. Затем ранжируйте серии пользователя по длине и при равенстве по дате начала, если нужен ровно один победитель.',
        ),
      ),
    },
    {
      id: 'practice-sql-reach',
      level: 'advanced',
      title: 'Найдите все достижимые вершины при наличии циклов',
      summary:
        'Даны ориентированные рёбра. Включите стартовую вершину 1 и выведите каждый достижимый id только один раз.',
      prompt: snippet(
        'text',
        'edges(src, dst): (1, 2), (2, 3), (3, 2), (1, 3), (4, 1)\nРезультат: 1, 2, 3.',
      ),
      answer: explain(
        'Рекурсивный CTE начинается со стартовой строки. Каждый шаг идёт по исходящим рёбрам уже найденных вершин. `UNION` удаляет дубли по всей строке, в данном случае только по идентификатору.',
        snippet(
          'sql',
          `WITH RECURSIVE reachable(id) AS (
  SELECT 1
  UNION
  SELECT e.dst
  FROM edges AS e
  JOIN reachable AS r ON e.src = r.id
)
SELECT id FROM reachable ORDER BY id;`,
        ),
        'После добавления 2 и 3 переходы внутри цикла не дадут новых id. У вершины 4 ребро направлено к старту, поэтому из 1 в 4 пути нет. Для большого графа оцените число вершин и индекс по src.',
        warning(
          'Если добавить растущую глубину в рекурсивную строку, очередной обход цикла уже не будет дубликатом. Для путей нужна отдельная проверка повторного посещения или явно заданная граница задачи.',
        ),
        followUp(
          'Что изменится, если добавить глубину в рекурсивный результат с UNION?',
          'Строки с той же вершиной и новой глубиной больше не дубликаты. Цикл может породить бесконечно много разных строк. Для путей отдельно контролируйте посещённые вершины или используйте подходящее ограничение обхода.',
        ),
      ),
    },
    {
      id: 'practice-sql-cohorts',
      level: 'advanced',
      title: 'Посчитайте удержание на следующий день по когортам регистрации',
      summary:
        'Одна регистрация на пользователя. День 10 полностью завершён. Не включайте когорты, для которых ещё нет полного дня наблюдения.',
      prompt: snippet(
        'text',
        'signups(user_id, day_no): (1, 8), (2, 8), (3, 9), (4, 10)\nactivity(user_id, day_no): (1, 9), (1, 9), (3, 9)\nРезультат: (8, 0.5), (9, 0).',
      ),
      answer: explain(
        'Берём пользователей, чей следующий календарный день уже закончился. Для каждого проверяем наличие хотя бы одного события в этот день. Среднее индикаторов 0 или 1 внутри дня регистрации даёт долю вернувшихся.',
        snippet(
          'sql',
          `WITH retention AS (
  SELECT s.day_no,
         CASE WHEN EXISTS (
           SELECT 1 FROM activity AS a
           WHERE a.user_id = s.user_id AND a.day_no = s.day_no + 1
         ) THEN 1.0 ELSE 0.0 END AS returned
  FROM signups AS s
  WHERE s.day_no + 1 <= 10
)
SELECT day_no, AVG(returned) AS day_one
FROM retention GROUP BY day_no ORDER BY day_no;`,
        ),
        'Два события пользователя 1 дают один успех. Пользователь 3 активен только в день регистрации и не попадает в числитель. День 10 нельзя считать провальным: наблюдение ещё не завершено.',
        followUp(
          'Чем это отличается от окна через 24–48 часов?',
          'Календарный день зависит от часового пояса и момента внутри дня регистрации. Для скользящего окна нужны точные временные отметки и полуоткрытый интервал относительно регистрации каждого пользователя.',
        ),
      ),
    },
  ],
});
