# Source-backed Question Catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Пересобрать каталог в проверяемую базу из 14 тем и 140 вопросов для Middle+/Senior Full-stack TypeScript, сохранив популярные основы и добавив NestJS, Testing, Security и Algorithms & Data Structures.

**Architecture:** Учебный контент остаётся статическими TypeScript-модулями внутри `entities/question`; provenance и уровни фиксируются только в редакционных Markdown-документах и не попадают в runtime-модель. GitHub-банки определяют востребованность тем, а технические ответы проверяются по официальной документации, спецификациям и RFC.

**Tech Stack:** TypeScript 7, React 19, Vitest 5, TanStack Router, Zod, Oxlint, Oxfmt, Steiger.

**Spec:** `docs/superpowers/specs/2026-09-11-source-backed-question-catalog-design.md`

## Global Constraints

- Итоговый каталог: ровно 14 тем, по 10 вопросов, всего 140 вопросов.
- Редакционный баланс каждой темы: 4 `fundamental`, 4 `applied`, 2 `advanced`.
- UI и учебный контент пишутся по-русски; identifiers и код остаются на английском.
- `Question`, `AnswerBlock`, progress schema, URL contract и browser-storage contract не меняются.
- При смыслово эквивалентной редактуре вопрос сохраняет ID; при замене знания получает новый ID.
- Сторонние репозитории используются как discovery-источник, но не как источник технической истины.
- Изменчивые детали React, TypeScript, Node.js и NestJS проверяются по актуальной официальной документации через Context7.
- Не добавлять backend, CMS, live GitHub integration, новые dependencies или runtime provenance.
- Использовать текущий checkout. Не удалять и не откатывать существующие незакоммиченные изменения.
- Каждый коммит индексирует только перечисленные в задаче файлы.
- Финальный gate: `npm run check`.

## File Map

- `src/entities/question/content/topics.test.ts` — глобальные инварианты 14/140, уникальность ID и нормализованных заголовков, минимальная содержательность.
- `src/entities/question/content/topics.ts` — единственный runtime-реестр четырнадцати тем.
- `src/entities/question/content/nestjs.ts` — десять вопросов NestJS.
- `src/entities/question/content/testing.ts` — десять вопросов о тестировании.
- `src/entities/question/content/security.ts` — десять вопросов о прикладной безопасности.
- `src/entities/question/content/algorithms.ts` — десять вопросов об алгоритмах и структурах данных.
- `src/entities/question/content/{nestjs,testing,security,algorithms}.test.ts` — локальные structural/smoke-проверки новых тем.
- `src/entities/question/content/{backend,frontend,react,javascript,typescript,nodejs,sql,nosql,http-networking,system-design}.ts` — проверенный итог существующих тем; точечные замены выполняются здесь.
- `src/entities/question/content/{backend,frontend,react,javascript,typescript,nodejs,sql,nosql,http-networking}.test.ts` — существующие topic-level проверки, сохраняемые вместе с расширенным контентом.
- `src/app/App.test.tsx`, `src/pages/knowledge-base/model/knowledge-base.test.ts`, `src/pages/knowledge-base/ui/KnowledgeBasePage.test.tsx` — consumer-проверки, не зависящие от старых значений 10/100.
- `docs/question-sources.md` — долгоживущий реестр банков вопросов и primary/reference-источников.
- `docs/question-audit.md` — снимок решений для всех 140 итоговых ID.
- `README.md` — пользовательское описание объёма каталога.
- `AGENTS.md` — редакционный контракт будущих расширений.

---

### Task 1: Зафиксировать глобальные инварианты каталога

**Files:**
- Modify: `src/entities/question/content/topics.test.ts`

**Interfaces:**
- Consumes: `topics: readonly Topic[]`, `getQuestionById(questionId)` из `./topics`.
- Produces: executable contract на 14 тем, 140 вопросов и уникальные нормализованные заголовки.

- [ ] **Step 1: Переписать catalog-level тест под итоговый контракт**

Добавить локальную функцию нормализации и заменить старые ожидания 10/100:

```ts
const normalizeTitle = (title: string): string =>
  title
    .normalize('NFKC')
    .toLocaleLowerCase('ru-RU')
    .replaceAll('ё', 'е')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

it('contains fourteen topics, ten questions each and globally unique ids and titles', () => {
  const questions = topics.flatMap(({ questions }) => questions);
  const normalizedTitles = questions.map(({ title }) => normalizeTitle(title));

  expect(topics).toHaveLength(14);
  expect(topics.every(({ questions }) => questions.length === 10)).toBe(true);
  expect(questions).toHaveLength(140);
  expect(new Set(topics.map(({ id }) => id)).size).toBe(14);
  expect(new Set(questions.map(({ id }) => id)).size).toBe(140);
  expect(new Set(normalizedTitles).size).toBe(140);
  expect(
    questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2),
  ).toBe(true);
});
```

Удалить отдельный тест, который проверяет только длину `systemDesignTopic`: глобальный контракт уже покрывает это без специального исключения.

- [ ] **Step 2: Убедиться, что тест падает по правильной причине**

Run: `npm test -- --run src/entities/question/content/topics.test.ts`

Expected: FAIL на `expect(topics).toHaveLength(14)` при фактических 10 темах.

- [ ] **Step 3: Зафиксировать исполнимый контракт**

```bash
git add src/entities/question/content/topics.test.ts
git commit -m "test: define expanded question catalog contract"
```

---

### Task 2: Добавить темы NestJS и Testing

**Files:**
- Create: `src/entities/question/content/nestjs.ts`
- Create: `src/entities/question/content/nestjs.test.ts`
- Create: `src/entities/question/content/testing.ts`
- Create: `src/entities/question/content/testing.test.ts`

**Interfaces:**
- Consumes: `defineTopic({ id, title, description, questions })` из `../model/question`.
- Produces: `nestjsTopic` с topic ID `nestjs`; `testingTopic` с topic ID `testing`.

- [ ] **Step 1: Написать failing structural tests**

Каждый тест импортирует соответствующий topic и проверяет точный ID, 10 вопросов, уникальные question ID, `summary.length >= 40` и минимум два answer blocks:

```ts
expect(topic.id).toBe('nestjs');
expect(topic.questions).toHaveLength(10);
expect(new Set(topic.questions.map(({ id }) => id)).size).toBe(10);
expect(topic.questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2)).toBe(true);
```

Для второго файла использовать ID `testing`.

- [ ] **Step 2: Запустить тесты до реализации**

Run: `npm test -- --run src/entities/question/content/nestjs.test.ts src/entities/question/content/testing.test.ts`

Expected: FAIL с ошибками unresolved import для `./nestjs` и `./testing`.

- [ ] **Step 3: Реализовать `nestjsTopic`**

Создать десять самостоятельных вопросов в таком порядке и с такими ID:

| Tier | ID | Проверяемое знание |
|---|---|---|
| fundamental | `nestjs-modules-controllers-providers` | роли modules, controllers и providers |
| fundamental | `nestjs-dependency-injection` | constructor injection, tokens и provider registration |
| fundamental | `nestjs-request-lifecycle` | порядок middleware, guards, interceptors, pipes и filters |
| fundamental | `nestjs-pipes-validation` | validation/transform pipes и граница недоверенного input |
| applied | `nestjs-guards-auth` | authentication/authorization через guards и metadata |
| applied | `nestjs-interceptors` | cross-cutting behavior без бизнес-логики в interceptor |
| applied | `nestjs-exception-filters` | mapping domain/transport errors и сохранение корректного status |
| applied | `nestjs-testing-overrides` | unit/e2e testing и `overrideProvider` |
| advanced | `nestjs-provider-scopes` | singleton/request/transient scopes и стоимость request scope |
| advanced | `nestjs-dynamic-modules` | `forRoot`/`forRootAsync`, configurable providers и границы module API |

Каждый ответ должен содержать основной `paragraph` и список из 3–5 тезисов; для validation и testing добавить короткий TypeScript example. Не утверждать, что guards выполняются раньше всего lifecycle: middleware предшествует guards, а exception filters обрабатывают необработанные исключения в своей области.

- [ ] **Step 4: Реализовать `testingTopic`**

Создать десять вопросов:

| Tier | ID | Проверяемое знание |
|---|---|---|
| fundamental | `testing-test-levels` | unit, integration, contract и end-to-end tests |
| fundamental | `testing-test-structure` | Arrange-Act-Assert, один observable behavior, ясное имя |
| fundamental | `testing-doubles` | fake, stub, spy и mock без тестирования реализации |
| fundamental | `testing-determinism` | контроль времени, randomness, concurrency и внешнего I/O |
| applied | `testing-boundaries` | где ставить test seam и что не следует mock-ить |
| applied | `testing-async-code` | rejected promises, fake timers и завершение async assertions |
| applied | `testing-database` | isolation, fixtures, rollback и реальная semantics СУБД |
| applied | `testing-http-contracts` | status, headers, body-parser failures и consumer contracts |
| advanced | `testing-flaky-tests` | диагностика race/order/resource leaks вместо blind retry |
| advanced | `testing-property-mutation` | property-based и mutation testing как проверка силы suite |

Ответы должны разделять test level и test type, предупреждать против общего transaction rollback при проверке commit-time behavior и не выдавать coverage percentage за качество тестов.

- [ ] **Step 5: Запустить topic-level тесты**

Run: `npm test -- --run src/entities/question/content/nestjs.test.ts src/entities/question/content/testing.test.ts`

Expected: PASS, 2 files.

- [ ] **Step 6: Зафиксировать две новые темы**

```bash
git add src/entities/question/content/nestjs.ts src/entities/question/content/nestjs.test.ts src/entities/question/content/testing.ts src/entities/question/content/testing.test.ts
git commit -m "feat: add NestJS and testing interview topics"
```

---

### Task 3: Добавить темы Security и Algorithms & Data Structures

**Files:**
- Create: `src/entities/question/content/security.ts`
- Create: `src/entities/question/content/security.test.ts`
- Create: `src/entities/question/content/algorithms.ts`
- Create: `src/entities/question/content/algorithms.test.ts`

**Interfaces:**
- Consumes: `defineTopic` и закрытый `AnswerBlock` union.
- Produces: `securityTopic` с ID `security`; `algorithmsTopic` с ID `algorithms`.

- [ ] **Step 1: Написать failing structural tests**

Повторить structural assertions из Task 2 для topic IDs `security` и `algorithms`.

- [ ] **Step 2: Подтвердить failing state**

Run: `npm test -- --run src/entities/question/content/security.test.ts src/entities/question/content/algorithms.test.ts`

Expected: FAIL с unresolved imports.

- [ ] **Step 3: Реализовать `securityTopic`**

Создать вопросы:

| Tier | ID | Проверяемое знание |
|---|---|---|
| fundamental | `security-authentication-authorization` | distinction authentication/authorization and deny by default |
| fundamental | `security-password-storage` | salted adaptive password hashing and reset flow |
| fundamental | `security-xss` | output encoding, safe sinks, CSP as defense in depth |
| fundamental | `security-csrf-cors` | why CORS is not CSRF protection; SameSite/token/origin checks |
| applied | `security-input-injection` | allow-list validation plus parameterized queries/commands |
| applied | `security-session-tokens` | opaque sessions vs JWT, expiry, rotation and revocation |
| applied | `security-secrets` | secret storage, least privilege, rotation and log redaction |
| applied | `security-abuse-limits` | rate/concurrency/body limits and graceful rejection |
| advanced | `security-oauth-oidc-pkce` | OAuth authorization, OIDC identity, state/nonce/PKCE |
| advanced | `security-threat-model-supply-chain` | assets/trust boundaries/abuse cases plus locked and reviewed dependencies |

Не описывать JWT как автоматически более безопасный или stateless во всех архитектурах; не смешивать hashing passwords с reversible encryption.

- [ ] **Step 4: Реализовать `algorithmsTopic`**

Создать вопросы:

| Tier | ID | Проверяемое знание |
|---|---|---|
| fundamental | `algorithms-complexity` | time/space complexity, amortized and input assumptions |
| fundamental | `algorithms-array-linked-list` | locality, random access and mutation trade-offs |
| fundamental | `algorithms-stack-queue` | LIFO/FIFO and practical use cases |
| fundamental | `algorithms-hash-table` | hashing, collisions, resize and worst case |
| applied | `algorithms-binary-search` | invariant and boundary-safe binary search |
| applied | `algorithms-sorting` | stable/in-place/comparison trade-offs and standard library choice |
| applied | `algorithms-tree-traversal` | DFS variants, BFS, recursion depth and iterative alternative |
| applied | `algorithms-graph-search` | BFS/DFS, visited set and shortest unweighted path |
| advanced | `algorithms-dynamic-programming` | state/transition/base case and when memoization helps |
| advanced | `algorithms-problem-solving` | clarify contract, choose data structure, prove, test edge cases |

Для binary search и graph search включить корректные TypeScript snippets. Не обещать `O(1)` hash-table lookup без average-case qualification; не писать ручную сортировку как production-рекомендацию, если подходит standard library.

- [ ] **Step 5: Запустить topic-level тесты**

Run: `npm test -- --run src/entities/question/content/security.test.ts src/entities/question/content/algorithms.test.ts`

Expected: PASS, 2 files.

- [ ] **Step 6: Зафиксировать темы**

```bash
git add src/entities/question/content/security.ts src/entities/question/content/security.test.ts src/entities/question/content/algorithms.ts src/entities/question/content/algorithms.test.ts
git commit -m "feat: add security and algorithms interview topics"
```

---

### Task 4: Подключить четырнадцать тем к runtime-каталогу

**Files:**
- Modify: `src/entities/question/content/topics.ts`
- Test: `src/entities/question/content/topics.test.ts`

**Interfaces:**
- Consumes: `nestjsTopic`, `testingTopic`, `securityTopic`, `algorithmsTopic`.
- Produces: literal unions `TopicId`/`QuestionId`, maps и type guards, автоматически охватывающие 14/140.

- [ ] **Step 1: Импортировать и зарегистрировать новые темы**

Добавить imports и расположить новые темы после существующих десяти:

```ts
import { algorithmsTopic } from './algorithms';
import { nestjsTopic } from './nestjs';
import { securityTopic } from './security';
import { testingTopic } from './testing';

// ...existing topics,
nestjsTopic,
testingTopic,
securityTopic,
algorithmsTopic,
```

- [ ] **Step 2: Запустить глобальный контракт**

Run: `npm test -- --run src/entities/question/content/topics.test.ts`

Expected: PASS с 14 темами, 140 question IDs и 140 нормализованными заголовками.

- [ ] **Step 3: Проверить типизацию literal IDs**

Run: `npm run typecheck`

Expected: PASS; новые topic/question IDs входят в unions без ручного перечисления.

- [ ] **Step 4: Зафиксировать registry change**

```bash
git add src/entities/question/content/topics.ts
git commit -m "feat: register expanded interview catalog"
```

---

### Task 5: Провести source-backed аудит десяти существующих тем

**Files:**
- Modify: `src/entities/question/content/backend.ts`
- Modify: `src/entities/question/content/frontend.ts`
- Modify: `src/entities/question/content/react.ts`
- Modify: `src/entities/question/content/javascript.ts`
- Modify: `src/entities/question/content/typescript.ts`
- Modify: `src/entities/question/content/nodejs.ts`
- Modify: `src/entities/question/content/sql.ts`
- Modify: `src/entities/question/content/nosql.ts`
- Modify: `src/entities/question/content/http-networking.ts`
- Modify: `src/entities/question/content/system-design.ts`
- Test: existing topic test files and `topics.test.ts`

**Interfaces:**
- Consumes: текущие 100 questions и ID-compatibility rule из спецификации.
- Produces: десять проверенных тем без trivia, смысловых дублей и устаревших assertions.

- [ ] **Step 1: Проверить востребованность всех текущих ID минимум по двум банкам**

Использовать банки из Task 6. Для каждого вопроса определить `kept`, `rewritten` или `replaced`; не принимать ответы репозитория без primary/reference verification.

Обязательные смысловые замены:

- `javascript-property-descriptors` заменить новым ID `javascript-scope-hoisting-tdz`: lexical/function scope, declaration hoisting и temporal dead zone более репрезентативны для интервью; старый ID не переиспользовать.
- `nosql-ttl-expiration` заменить новым ID `nosql-atomicity-transactions`: atomicity boundary, single-document guarantees, conditional writes и необходимость сверять multi-document/distributed transactions с конкретной СУБД; старый ID не переиспользовать.

Остальные IDs сохранять, если изменяется только точность формулировки. Удалить либо квалифицировать version-dependent absolutes, universal database claims и смешение browser/Node event-loop semantics.

- [ ] **Step 2: Проверить изменчивые framework/runtime утверждения**

Через Context7 отдельно запросить актуальные официальные материалы для:

- React render/commit, state preservation, Effects, Suspense и transitions;
- TypeScript narrowing, `satisfies`, conditional/mapped types и variance;
- Node.js event loop, streams/backpressure, ESM, AsyncLocalStorage и process shutdown;
- NestJS lifecycle, DI scopes, guards, interceptors, filters, testing и dynamic modules.

Для Web Platform и JavaScript использовать MDN/ECMAScript; для HTTP — RFC 9110/9111, RFC 9112/9113/9114 и RFC 6265bis/MDN с явным различением нормативного и browser-specific поведения; для SQL/NoSQL квалифицировать vendor-specific guarantees.

- [ ] **Step 3: Выполнить точечные content changes**

Каждый вопрос оставлять самодостаточным: точный summary, основной paragraph и минимум один дополнительный answer block. Формулировать observable behavior, assumptions и trade-offs; не добавлять provenance/tier в TypeScript objects.

- [ ] **Step 4: Запустить content tests**

Run: `npm test -- --run src/entities/question/content`

Expected: PASS всех topic-level и catalog-level tests; 14/140 сохраняется, removed IDs отсутствуют, два replacement IDs присутствуют.

- [ ] **Step 5: Зафиксировать audited content**

```bash
git add src/entities/question/content/backend.ts src/entities/question/content/frontend.ts src/entities/question/content/react.ts src/entities/question/content/javascript.ts src/entities/question/content/typescript.ts src/entities/question/content/nodejs.ts src/entities/question/content/sql.ts src/entities/question/content/nosql.ts src/entities/question/content/http-networking.ts src/entities/question/content/system-design.ts src/entities/question/content/backend.test.ts src/entities/question/content/frontend.test.ts src/entities/question/content/react.test.ts src/entities/question/content/javascript.test.ts src/entities/question/content/typescript.test.ts src/entities/question/content/nodejs.test.ts src/entities/question/content/sql.test.ts src/entities/question/content/nosql.test.ts src/entities/question/content/http-networking.test.ts
git commit -m "content: audit existing interview questions"
```

---

### Task 6: Сохранить реестр источников и evidence snapshot

**Files:**
- Create: `docs/question-sources.md`
- Create: `docs/question-audit.md`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: окончательные 140 IDs из `topics.ts` и решения Task 5.
- Produces: воспроизводимый процесс расширения без runtime dependency на GitHub.

- [ ] **Step 1: Создать `docs/question-sources.md`**

Зафиксировать дату проверки `2026-09-11`, назначение, покрытие и риски следующих discovery banks:

- `YauhenKavalchuk/interview-questions`
- `lydiahallie/javascript-questions`
- `sudheerj/javascript-interview-questions`
- `sudheerj/reactjs-interview-questions`
- `trekhleb/javascript-algorithms`
- `arialdomartini/Back-End-Developer-Interview-Questions`
- `tamhoang1412/backend-swe-interview-questions`
- `tshemsedinov/NodeJS-Interview-Questions`
- `h5bp/Front-end-Developer-Interview-Questions`
- `yangshun/front-end-interview-handbook`
- `type-challenges/type-challenges`
- `learning-zone/nodejs-basics`
- `keyvanakbary/learning-notes` (DDIA notes)
- `ByteByteGoHq/system-design-101`
- `donnemartin/system-design-primer`
- `karanpratapsingh/system-design`
- `alex/what-happens-when`
- `gasangw/NestJS-Interview-Questions-And-Answers`
- `Xayrulloh/Interview-Preparation` (раздел `backend/nestjs`)
- `goldbergyoni/javascript-testing-best-practices`
- `jassics/security-interview-questions`
- `kh4sh3i/Application-Security-Interview-Questions`
- `Lugriz/typescript-algorithms`
- `Devinterview-io` topic collections как secondary discovery, не authority.

Отдельно указать primary/reference families: React docs, TypeScript Handbook/TSConfig, Node.js docs, NestJS docs, ECMAScript/MDN, WHATWG Web Platform, IETF RFC, OWASP Cheat Sheet Series, PostgreSQL docs, MongoDB docs и устойчивые distributed-systems references. Отметить, что `vasanthk/how-web-works` содержит устаревшие protocol details и не должен использоваться без повторной проверки.

- [ ] **Step 2: Создать `docs/question-audit.md`**

Для каждой темы добавить таблицу:

```markdown
| Question ID | Tier | Discovery banks | Verification | Decision |
|---|---|---|---|---|
| `javascript-event-loop` | fundamental | Lydia Hallie; Sudheer J | ECMAScript; MDN | rewritten |
```

Таблица должна содержать ровно 140 уникальных итоговых IDs. Для существующих IDs решение только `kept` или `rewritten`; для двух удалённых IDs добавить отдельный раздел `Removed/replaced IDs` с replacement ID и причиной; для новых 40 IDs решение `added`. Tier counts в каждой теме: ровно 4/4/2.

- [ ] **Step 3: Проверить полноту snapshot скриптом без записи файлов**

Run:

```bash
question_count=$(rg -o "^      id: '[^']+'" src/entities/question/content/*.ts | wc -l)
audit_count=$(rg -o '^\| `[^`]+` \| (fundamental|applied|advanced) \|' docs/question-audit.md | wc -l)
test "$question_count" -eq 140 && test "$audit_count" -eq 140
```

Expected: exit 0; обе переменные равны 140. Затем вручную сопоставить множества ID через `comm` и ожидать пустой diff.

- [ ] **Step 4: Дополнить `AGENTS.md` редакционным контрактом**

Добавить правила: начинать расширение с `docs/question-sources.md`; использовать минимум два discovery banks на тему; проверять ответы по primary/reference sources; сохранять популярные основы; не считать 10 постоянным model limit; сохранять ID только при неизменном проверяемом знании; обновлять audit snapshot одновременно с контентом.

- [ ] **Step 5: Проверить документацию**

Run: `git diff --check -- docs/question-sources.md docs/question-audit.md AGENTS.md`

Expected: PASS без whitespace errors и placeholder-маркеров.

- [ ] **Step 6: Зафиксировать editorial evidence**

```bash
git add docs/question-sources.md docs/question-audit.md AGENTS.md
git commit -m "docs: record question sources and audit"
```

---

### Task 7: Обновить consumers, README и выполнить полный gate

**Files:**
- Modify: `src/app/App.test.tsx`
- Modify: `src/pages/knowledge-base/model/knowledge-base.test.ts`
- Modify: `src/pages/knowledge-base/ui/KnowledgeBasePage.test.tsx`
- Modify: `README.md`
- Test: entire repository

**Interfaces:**
- Consumes: runtime catalog 14/140.
- Produces: UI/model tests без stale 10/100 assumptions и актуальное пользовательское описание.

- [ ] **Step 1: Найти и заменить старые cardinality assumptions**

Run: `rg -n "10 тем|десяти тем|100 вопросов|toHaveLength\(10\)|toHaveLength\(100\)|/ 100|из 100" README.md src`

Ожидаемые изменения: тесты прогресса, поиска и review session должны ожидать 140 только там, где действительно используют полный каталог; topic-local ожидания остаются 10. Не ослаблять assertions до `greaterThan(0)`.

- [ ] **Step 2: Обновить README**

Первый абзац должен говорить о 140 вопросах по 14 темам и перечислять NestJS, Testing, Security, Algorithms & Data Structures. В разделе «Контент» сохранить формулировку, что десять — текущий редакционный размер, а не ограничение модели; добавить ссылки на `docs/question-sources.md` и `docs/question-audit.md` как процесс расширения и evidence snapshot.

- [ ] **Step 3: Запустить targeted consumer tests**

Run: `npm test -- --run src/app/App.test.tsx src/pages/knowledge-base/model/knowledge-base.test.ts src/pages/knowledge-base/ui/KnowledgeBasePage.test.tsx`

Expected: PASS; search находит новые темы/вопросы, progress totals равны 140, review session не содержит mastered questions.

- [ ] **Step 4: Запустить formatter и проверить его diff**

Run: `npm run format`

После форматирования выполнить `git diff --check` и проверить, что formatter не изменил несвязанные файлы.

- [ ] **Step 5: Выполнить полный quality gate**

Run: `npm run check`

Expected: typecheck, Oxlint, Oxfmt check, все Vitest tests, Steiger и Vite build завершаются exit 0. Допустимо задокументировать существующий Vite warning о chunk size; ошибки и warnings линтера недопустимы.

- [ ] **Step 6: Выполнить независимый смысловой review**

Проверить все 14 тем на factual errors, дубли между темами, скрытые assumptions, устаревшие framework details и соответствие 4/4/2. Critical/Important замечания исправить и повторить targeted tests плюс `npm run check`.

- [ ] **Step 7: Зафиксировать consumers и documentation**

```bash
git add README.md src/app/App.test.tsx src/pages/knowledge-base/model/knowledge-base.test.ts src/pages/knowledge-base/ui/KnowledgeBasePage.test.tsx
git commit -m "docs: publish expanded interview catalog"
```

- [ ] **Step 8: Проверить состав всей серии коммитов**

Run: `git status --short && git log --oneline --decorate -8`

Expected: все файлы плана закоммичены; отсутствуют случайные generated files и несвязанные изменения. Если рабочее дерево не чисто, каждое оставшееся изменение должно быть явно идентифицировано как пользовательское либо существовавшее до выполнения плана.
