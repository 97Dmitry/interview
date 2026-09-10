# Interview Knowledge Base Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Создать локальную React-базу знаний из 50 вопросов с типобезопасным контентом, прогрессом `learning | mastered`, случайным повторением и интерактивной визуализацией event loop.

**Architecture:** Приложение строится на актуальной FSD 2.1 без лишних слоёв: `app` собирает приложение, `pages/knowledge-base` владеет единственным экраном и review session, `features/question-status` переиспользует смену статуса, `entities/question` хранит модель, контент, progress store и представление ответа. Zustand сохраняет только progress slice, Zod проверяет данные из `localStorage`, а React Flow отображает фиксированную учебную схему.

**Tech Stack:** React 19, Vite 8, TypeScript 7, Zustand, Zod 4, Radix UI, Lucide React, React Flow, es-toolkit, IBM Plex через Fontsource, Vitest, Testing Library, Oxlint, Oxfmt, Steiger.

**Spec:** `docs/superpowers/specs/2026-09-10-interview-knowledge-base-design.md`

## Общие ограничения

- Использовать стабильную ветку TypeScript 7.x; `@typescript/native-preview` не устанавливать.
- Перед установкой разрешить актуальные npm dist-tags, установить последние стабильные версии и зафиксировать результат `package-lock.json`.
- Использовать актуальную Feature-Sliced Design 2.1: импорты только вниз по слоям, внешний доступ к slice только через `index.ts`.
- Не создавать `widgets`, router, backend, auth, CMS и синхронизацию между устройствами.
- Все пользовательские тексты и учебный контент писать по-русски; идентификаторы и программные статусы — по-английски.
- Ровно 10 тем и ровно 5 вопросов в каждой теме.
- Единственные статусы: `learning` и `mastered`; отсутствие записи означает `learning`.
- Любые данные из `localStorage` считать `unknown` до успешной проверки Zod.
- Использовать библиотеку, когда она закрывает нетривиальную инфраструктурную или UI-задачу; не добавлять зависимость для простой фильтрации, композиции React или предметного правила.
- Не добавлять ESLint или Prettier: lint выполняет Oxlint, форматирование — Oxfmt.
- Не ослаблять TypeScript, Oxlint, Steiger или тесты через `any`, `@ts-ignore`, отключение правил или фиктивные assertions.

## Карта файлов

```text
AGENTS.md                                      # важные локальные соглашения
README.md                                      # назначение, запуск, архитектура, добавление контента
package.json
package-lock.json
index.html
tsconfig.json
tsconfig.app.json
tsconfig.node.json
vite.config.ts
vitest.config.ts
vitest.setup.ts
oxlint.config.ts
oxfmt.config.ts
src/
  app/
    App.tsx                                    # корневая композиция и Theme provider
    App.test.tsx
    entrypoint.tsx
    styles/global.css                          # reset, tokens, общая типографика
  pages/
    knowledge-base/
      index.ts
      model/knowledge-base.ts                  # поиск, фильтры, агрегированный прогресс
      model/knowledge-base.test.ts
      model/review-session.ts                  # стабильная случайная очередь
      model/review-session.test.ts
      ui/KnowledgeBasePage.tsx
      ui/KnowledgeBasePage.test.tsx
      ui/KnowledgeBasePage.module.css
      ui/TopicNavigation.tsx
      ui/QuestionList.tsx
      ui/ReviewDialog.tsx
  features/
    question-status/
      index.ts
      ui/QuestionStatusControl.tsx
      ui/QuestionStatusControl.test.tsx
      ui/QuestionStatusControl.module.css
  entities/
    question/
      index.ts
      model/question.ts                        # доменные контракты и чистые функции
      model/question.test.ts
      model/progress-schema.ts                 # Zod-контракт persisted Zustand value
      model/progress-store.ts                  # Zustand store и безопасный storage
      model/progress-store.test.ts
      content/backend.ts
      content/frontend.ts
      content/react.ts
      content/javascript.ts
      content/typescript.ts
      content/nodejs.ts
      content/sql.ts
      content/nosql.ts
      content/http-networking.ts
      content/system-design.ts
      content/*.test.ts                        # контракт каждого набора
      content/topics.ts                        # реестр и литеральные TopicId/QuestionId
      content/topics.test.ts
      ui/AnswerContent.tsx
      ui/AnswerContent.test.tsx
      ui/AnswerContent.module.css
      ui/QuestionItem.tsx
      ui/QuestionItem.module.css
      ui/event-loop/event-loop-scenario.ts
      ui/event-loop/event-loop-scenario.test.ts
      ui/event-loop/EventLoopNode.tsx
      ui/event-loop/EventLoopVisualization.tsx
      ui/event-loop/EventLoopVisualization.test.tsx
      ui/event-loop/EventLoopVisualization.module.css
  shared/
    ui/
      index.ts
      EmptyState.tsx
      ErrorFallback.tsx
```

## Task 1: Toolchain, локальные правила и запускаемый shell

**Files:**

- Create: `package.json`
- Create: `package-lock.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.app.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Create: `oxlint.config.ts`
- Create: `oxfmt.config.ts`
- Create: `AGENTS.md`
- Create: `src/app/App.test.tsx`
- Create: `src/app/App.tsx`
- Create: `src/app/entrypoint.tsx`
- Create: `src/app/styles/global.css`

**Responsibility:** Зафиксировать воспроизводимый toolchain без ESLint/Prettier и получить первый проходящий smoke test.

**Public contract:** `App` экспортируется из `src/app/App.tsx`; HTML содержит `#root`; scripts `dev`, `build`, `typecheck`, `lint`, `format`, `format:check`, `test`, `fsd:check`, `check` являются стабильным интерфейсом проекта.

- [ ] **Step 1: Создать package manifest со scripts**

```json
{
  "name": "interview-knowledge-base",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "typecheck": "tsc -b",
    "lint": "oxlint --type-aware --deny-warnings .",
    "format": "oxfmt .",
    "format:check": "oxfmt --check .",
    "test": "vitest",
    "fsd:check": "steiger ./src",
    "check": "npm run typecheck && npm run lint && npm run format:check && npm test -- --run && npm run fsd:check && npm run build"
  }
}
```

- [ ] **Step 2: Установить актуальные стабильные зависимости**

Сначала проверить runtime requirement установленного Vite, не полагаясь на
устаревающее число в плане:

```sh
node --version
npm --version
npm view vite@latest engines --json
```

Если текущий Node.js не входит в заявленный `engines`, не обходить проверку и
не применять `--force`: сначала обновить Node.js в окружении.

```sh
npm install react@latest react-dom@latest zustand@latest zod@latest \
  @radix-ui/themes@latest @radix-ui/react-accordion@latest \
  @xyflow/react@latest es-toolkit@latest lucide-react@latest \
  react-error-boundary@latest @fontsource-variable/ibm-plex-sans@latest \
  @fontsource/ibm-plex-mono@latest

npm install --save-dev typescript@7 vite@latest @vitejs/plugin-react@latest \
  @types/react@latest @types/react-dom@latest @types/node@latest \
  vitest@latest jsdom@latest @testing-library/react@latest \
  @testing-library/jest-dom@latest @testing-library/user-event@latest \
  oxlint@latest oxlint-tsgolint@latest oxfmt@latest steiger@latest \
  @feature-sliced/steiger-plugin@latest
```

Сразу проверить отсутствие prerelease-версий, кроме случаев, когда официальный
`latest` сам является prerelease, и записать разрешённые версии в рабочий лог:

```sh
npm ls --depth=0
npm outdated || true
```

- [ ] **Step 3: Добавить строгую конфигурацию TypeScript 7 и Vite**

`tsconfig.app.json` должен включать как минимум:

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "useDefineForClassFields": true,
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "noEmit": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "erasableSyntaxOnly": true,
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "useUnknownInCatchVariables": true,
    "paths": { "@/*": ["./src/*"] },
    "types": ["vite/client"]
  },
  "include": ["src"]
}
```

Корневой `tsconfig.json` содержит project references на `tsconfig.app.json` и
`tsconfig.node.json`. Node-конфигурация включает `vite.config.ts`,
`vitest.config.ts`, `oxlint.config.ts` и `oxfmt.config.ts`, использует
`module: "ESNext"`, `moduleResolution: "Bundler"`, `strict: true`,
`noEmit: true` и `types: ["node"]`.

`vite.config.ts` и `vitest.config.ts` должны использовать встроенное в Vite 8
разрешение `tsconfig` paths:

```ts
resolve: { tsconfigPaths: true }
```

Vitest настраивается на `environment: "jsdom"`, `globals: false`,
`setupFiles: ["./vitest.setup.ts"]`, а setup импортирует
`@testing-library/jest-dom/vitest`.

- [ ] **Step 4: Настроить Oxlint и Oxfmt типизированными config-файлами**

```ts
// oxfmt.config.ts
import { defineConfig } from "oxfmt";

export default defineConfig({
  printWidth: 100,
  semi: true,
  singleQuote: true,
});
```

```ts
// oxlint.config.ts
import { defineConfig } from "oxlint";

export default defineConfig({
  env: { browser: true },
  plugins: ["typescript", "react", "react-perf", "jsx-a11y", "import", "unicorn", "vitest"],
  settings: { react: { version: "19.2" } },
  rules: {
    "eqeqeq": "error",
    "import/no-cycle": "error",
    "react/jsx-no-useless-fragment": "error"
  }
});
```

Если актуальная версия изменила имена встроенных plugins или config API,
скорректировать только синтаксис по официальной документации, не ослабляя
категории correctness, TypeScript, React и accessibility.

- [ ] **Step 5: Записать локальный `AGENTS.md`**

Он должен кратко фиксировать: TypeScript 7, FSD 2.1 и public APIs, русский
контент, `learning | mastered`, проверку `localStorage` через Zod, ровно пять
вопросов на тему и команды из `npm run check`. Не дублировать спецификацию.

- [ ] **Step 6: Написать падающий smoke test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renders the knowledge base shell", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "База знаний" })).toBeInTheDocument();
  });
});
```

- [ ] **Step 7: Запустить smoke test и убедиться, что он падает из-за отсутствующего `App`**

```sh
npm test -- --run src/app/App.test.tsx
```

- [ ] **Step 8: Реализовать минимальный shell и entrypoint**

`App` оборачивает содержимое в `Theme` из Radix Themes и пока показывает один
`main` с `h1`. `entrypoint.tsx` импортирует шрифты, Radix styles и global CSS,
проверяет наличие `#root` и монтирует `<App />` через `createRoot`.

- [ ] **Step 9: Проверить shell и toolchain**

```sh
npm test -- --run src/app/App.test.tsx
npm run typecheck
npm run lint
npm run format
npm run format:check
npm run build
```

Ожидание: все команды завершаются с кодом 0; production HTML и assets
появляются в `dist/`.

- [ ] **Step 10: Зафиксировать toolchain**

```sh
git add AGENTS.md package.json package-lock.json index.html tsconfig*.json \
  vite.config.ts vitest.config.ts vitest.setup.ts oxlint.config.ts \
  oxfmt.config.ts src/app
git commit -m "chore: scaffold interview knowledge base"
```

## Task 2: Типобезопасная модель вопроса

**Files:**

- Create: `src/entities/question/model/question.ts`
- Create: `src/entities/question/model/question.test.ts`

**Responsibility:** Определить закрытый union блоков ответа и чистые операции над темами без привязки к React или persistence.

**Public contract:** `QuestionStatus`, `CodeLanguage`, `AnswerBlock`, `Question`, `Topic`, `defineTopic`, `flattenQuestions`, `findQuestion`, `assertNever`.

- [ ] **Step 1: Написать падающие тесты чистых операций**

```ts
const topic = defineTopic({
  id: "sample",
  title: "Sample",
  description: "Sample topic",
  questions: [
    { id: "sample-one", title: "One?", summary: "Summary", answer: [{ kind: "paragraph", text: "Answer" }] }
  ]
});

expect(flattenQuestions([topic])).toEqual(topic.questions);
expect(findQuestion([topic], "sample-one")).toEqual(topic.questions[0]);
expect(findQuestion([topic], "missing")).toBeUndefined();
```

- [ ] **Step 2: Запустить тест и подтвердить отсутствие модели**

```sh
npm test -- --run src/entities/question/model/question.test.ts
```

- [ ] **Step 3: Реализовать доменные контракты**

```ts
export const questionStatuses = ["learning", "mastered"] as const;
export type QuestionStatus = (typeof questionStatuses)[number];
export type CodeLanguage = "javascript" | "typescript" | "sql" | "json" | "http" | "text";

export type AnswerBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: readonly string[] }
  | { kind: "code"; language: CodeLanguage; code: string }
  | { kind: "note"; tone: "info" | "warning"; text: string }
  | { kind: "visualization"; visualization: "event-loop" };

export type Question = {
  id: string;
  title: string;
  summary: string;
  answer: readonly AnswerBlock[];
};

export type Topic = {
  id: string;
  title: string;
  description: string;
  questions: readonly Question[];
};

export const defineTopic = <const T extends Topic>(topic: T): T => topic;
```

`flattenQuestions` использует `flatMap`, `findQuestion` возвращает
`Question | undefined`, `assertNever(value: never): never` выбрасывает ошибку
с диагностикой недоступного варианта.

- [ ] **Step 4: Запустить тесты и typecheck**

```sh
npm test -- --run src/entities/question/model/question.test.ts
npm run typecheck
```

- [ ] **Step 5: Зафиксировать модель**

```sh
git add src/entities/question/model
git commit -m "feat: define typed question model"
```

## Task 3: Контент Backend

**Files:**

- Create: `src/entities/question/content/backend.ts`
- Create: `src/entities/question/content/backend.test.ts`

**Responsibility:** Дать пять вопросов о границах и эксплуатационных свойствах backend-систем, не дублируя SQL и Node.js.

**Public contract:** `backendTopic`, созданный через `defineTopic` с `id: "backend"`.

- [ ] **Step 1: Написать контрактный тест темы**

```ts
import { describe, expect, it } from "vitest";
import { backendTopic } from "./backend";

describe("backendTopic", () => {
  it("contains five complete and uniquely identified questions", () => {
    expect(backendTopic.questions).toHaveLength(5);
    expect(new Set(backendTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(backendTopic.questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2)).toBe(true);
  });
});
```

- [ ] **Step 2: Запустить тест и подтвердить отсутствие темы**

```sh
npm test -- --run src/entities/question/content/backend.test.ts
```

- [ ] **Step 3: Добавить пять вопросов и содержательные ответы**

Точные идентификаторы, заголовки и обязательное покрытие:

1. `backend-request-lifecycle` — «Что происходит с HTTP-запросом внутри backend-приложения?» Ответ: listener, middleware, auth/validation, application service, repository/external client, transaction boundary, serialization, centralized error mapping; отдельно отметить, что controller не должен владеть бизнес-правилами.
2. `backend-idempotency` — «Что такое идемпотентность и как реализовать её для API?» Ответ: семантика метода против повторной доставки, idempotency key, атомарная запись результата, одинаковый request fingerprint, TTL и конкурентные запросы; привести POST-пример.
3. `backend-sync-async` — «Когда выбирать синхронное, а когда асинхронное взаимодействие?» Ответ: latency/consistency contract, queue, acknowledgement, retry, ordering, dead-letter queue, observability; не утверждать, что очередь автоматически гарантирует exactly-once.
4. `backend-cache-invalidation` — «Какие стратегии кэширования применяют на backend?» Ответ: cache-aside/read-through/write-through, TTL, invalidation, stampede protection, stale data, cache key; показать trade-off, а не универсальный рецепт.
5. `backend-horizontal-scaling` — «Что требуется backend-сервису для горизонтального масштабирования?» Ответ: stateless instances, shared durable state, load balancer, health/readiness, graceful shutdown, session strategy, capacity bottlenecks и observability.

Каждый ответ должен начинаться прямым определением, затем объяснять механизм и завершаться практическими рисками. Добавить code block только к idempotency; декоративный код не добавлять.

- [ ] **Step 4: Проверить тему**

```sh
npm test -- --run src/entities/question/content/backend.test.ts
npm run typecheck
```

- [ ] **Step 5: Зафиксировать Backend**

```sh
git add src/entities/question/content/backend.*
git commit -m "content: add backend interview questions"
```

## Task 4: Контент Frontend

**Files:**

- Create: `src/entities/question/content/frontend.ts`
- Create: `src/entities/question/content/frontend.test.ts`

**Responsibility:** Покрыть браузер, производительность и доступность на уровне frontend-платформы, не сводя тему к React.

**Public contract:** `frontendTopic` с `id: "frontend"`.

- [ ] **Step 1: Написать контрактный тест темы**

```ts
import { describe, expect, it } from "vitest";
import { frontendTopic } from "./frontend";

describe("frontendTopic", () => {
  it("contains five complete and uniquely identified questions", () => {
    expect(frontendTopic.questions).toHaveLength(5);
    expect(new Set(frontendTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(frontendTopic.questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2)).toBe(true);
  });
});
```

- [ ] **Step 2: Запустить падающий тест**

```sh
npm test -- --run src/entities/question/content/frontend.test.ts
```

- [ ] **Step 3: Добавить пять вопросов и ответы**

1. `frontend-rendering-pipeline` — «Как браузер превращает HTML и CSS в изображение?» Покрыть DOM, CSSOM, render tree, layout, paint, compositing, причины forced synchronous layout и безопасное пакетирование чтений/записей.
2. `frontend-rendering-strategies` — «Чем отличаются CSR, SSR и SSG?» Покрыть место генерации HTML, hydration, TTFB, SEO, интерактивность, стоимость инфраструктуры и критерии выбора; не обещать, что SSR автоматически улучшает все Web Vitals.
3. `frontend-core-web-vitals` — «Что измеряют Core Web Vitals и как их улучшать?» Объяснить LCP, INP, CLS, полевые против лабораторных данных, изображения/шрифты, long tasks и резервирование размеров.
4. `frontend-accessibility` — «Из чего складывается доступность интерфейса?» Покрыть semantic HTML, keyboard flow, focus, accessible name, contrast, announcements, testing; ARIA использовать после нативных элементов.
5. `frontend-browser-storage` — «Чем отличаются cookies, localStorage, sessionStorage и IndexedDB?» Сравнить автоматическую отправку, объём и API, синхронность, срок жизни, XSS/CSRF; не называть localStorage безопасным местом для секретов.

- [ ] **Step 4: Проверить тему**

```sh
npm test -- --run src/entities/question/content/frontend.test.ts
npm run typecheck
```

- [ ] **Step 5: Зафиксировать Frontend**

```sh
git add src/entities/question/content/frontend.*
git commit -m "content: add frontend interview questions"
```

## Task 5: Контент React

**Files:**

- Create: `src/entities/question/content/react.ts`
- Create: `src/entities/question/content/react.test.ts`

**Responsibility:** Объяснить актуальную модель React 19 без устаревших lifecycle-рецептов и мифов о Virtual DOM.

**Public contract:** `reactTopic` с `id: "react"`.

- [ ] **Step 1: Написать контрактный тест темы**

```ts
import { describe, expect, it } from "vitest";
import { reactTopic } from "./react";

describe("reactTopic", () => {
  it("contains five complete and uniquely identified questions", () => {
    expect(reactTopic.questions).toHaveLength(5);
    expect(new Set(reactTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(reactTopic.questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2)).toBe(true);
  });
});
```

- [ ] **Step 2: Запустить падающий тест**

```sh
npm test -- --run src/entities/question/content/react.test.ts
```

- [ ] **Step 3: Добавить пять вопросов и ответы**

1. `react-render-reconciliation` — «Что происходит во время render и commit в React?» Покрыть pure render, reconciliation, commit, state snapshot, возможный повтор render, отсутствие гарантии немедленного DOM update.
2. `react-list-keys` — «Зачем React нужны keys в списках?» Покрыть identity среди siblings, сохранение state, insert/reorder, стабильные domain IDs и опасность index/random keys.
3. `react-state-batching` — «Как React обрабатывает несколько обновлений state?» Покрыть batching, functional updater, stale closure, immutable updates и отличие render state от изменяемого ref.
4. `react-effects` — «Для чего нужен useEffect и когда он не нужен?» Покрыть синхронизацию с external system, dependency list, cleanup, development remount в Strict Mode, derived data/event handlers без Effect.
5. `react-context-store` — «Когда достаточно Context, а когда нужен внешний store?» Сравнить редко меняющиеся cross-cutting values, provider boundaries, rerenders, selectors, external subscriptions и цену зависимости.

Примеры React писать функциональными компонентами с актуальным JSX runtime; не добавлять `import React` без фактического использования namespace.

- [ ] **Step 4: Проверить тему**

```sh
npm test -- --run src/entities/question/content/react.test.ts
npm run typecheck
```

- [ ] **Step 5: Зафиксировать React**

```sh
git add src/entities/question/content/react.*
git commit -m "content: add React interview questions"
```

## Task 6: Контент JavaScript

**Files:**

- Create: `src/entities/question/content/javascript.ts`
- Create: `src/entities/question/content/javascript.test.ts`

**Responsibility:** Покрыть механизмы языка и включить единственную ссылку на визуализацию event loop.

**Public contract:** `javascriptTopic` с `id: "javascript"`; вопрос `javascript-event-loop` содержит ровно один block `{ kind: "visualization", visualization: "event-loop" }`.

- [ ] **Step 1: Написать контрактный тест с проверкой visualization block**

```ts
import { describe, expect, it } from "vitest";
import { javascriptTopic } from "./javascript";

describe("javascriptTopic", () => {
  it("contains five complete questions and the event-loop visualization", () => {
    expect(javascriptTopic.questions).toHaveLength(5);
    expect(new Set(javascriptTopic.questions.map(({ id }) => id)).size).toBe(5);
    const eventLoop = javascriptTopic.questions.find(({ id }) => id === "javascript-event-loop");
    expect(eventLoop?.answer).toContainEqual({ kind: "visualization", visualization: "event-loop" });
  });
});
```

- [ ] **Step 2: Запустить падающий тест**

```sh
npm test -- --run src/entities/question/content/javascript.test.ts
```

- [ ] **Step 3: Добавить пять вопросов и ответы**

1. `javascript-event-loop` — «Как event loop выполняет синхронный код, microtasks и tasks?» Дать пример `A/E/C/D/B` из спецификации, объяснить stack, host APIs, queues и draining microtasks; добавить visualization block после текстового объяснения.
2. `javascript-closures` — «Что такое closure и где оно применяется?» Объяснить lexical environment, сохранение ссылки на binding, factory/encapsulation/callback, цикл с `let` против `var`, удержание памяти.
3. `javascript-this` — «Как определяется значение this?» Покрыть call site, method call, explicit bind/call/apply, constructor, arrow lexical `this`, потерю контекста при передаче функции.
4. `javascript-prototype-chain` — «Как работают prototypes и наследование в JavaScript?» Объяснить own property, lookup chain, `Object.create`, `class` syntax sugar, shadowing, стоимость mutation built-in prototypes.
5. `javascript-promises-errors` — «Как распространяются значения и ошибки в Promise chain?» Покрыть return/adoption, throw/rejection, `then/catch/finally`, `Promise.all` fail-fast, необходимость обработать detached promise.

- [ ] **Step 4: Проверить тему**

```sh
npm test -- --run src/entities/question/content/javascript.test.ts
npm run typecheck
```

- [ ] **Step 5: Зафиксировать JavaScript**

```sh
git add src/entities/question/content/javascript.*
git commit -m "content: add JavaScript interview questions"
```

## Task 7: Контент TypeScript

**Files:**

- Create: `src/entities/question/content/typescript.ts`
- Create: `src/entities/question/content/typescript.test.ts`

**Responsibility:** Покрыть применимые на собеседовании концепции TypeScript 7 и подчеркнуть границу compile-time/runtime.

**Public contract:** `typescriptTopic` с `id: "typescript"`.

- [ ] **Step 1: Написать контрактный тест темы**

```ts
import { describe, expect, it } from "vitest";
import { typescriptTopic } from "./typescript";

describe("typescriptTopic", () => {
  it("contains five complete and uniquely identified questions", () => {
    expect(typescriptTopic.questions).toHaveLength(5);
    expect(new Set(typescriptTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(typescriptTopic.questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2)).toBe(true);
  });
});
```

- [ ] **Step 2: Запустить падающий тест**

```sh
npm test -- --run src/entities/question/content/typescript.test.ts
```

- [ ] **Step 3: Добавить пять вопросов и ответы**

1. `typescript-any-unknown-never` — «Чем отличаются any, unknown и never?» Объяснить отключение проверки, обязательное narrowing, невозможное значение/control flow и практические границы API.
2. `typescript-narrowing` — «Как работают union types и narrowing?» Покрыть discriminant, `typeof`, `in`, predicates, exhaustiveness с `never`; показать короткий пример AnswerBlock.
3. `typescript-type-interface` — «Когда использовать type, а когда interface?» Объяснить общие возможности, declaration merging, extends/intersection, ошибки конфликтующих properties; не выдавать стилистический выбор за семантическую необходимость.
4. `typescript-generics` — «Зачем нужны generics и constraints?» Показать сохранение связи input/output, `extends`, `keyof`, inference и случай, где generic не добавляет информации.
5. `typescript-satisfies-assertion` — «Чем satisfies отличается от type annotation и assertion?» Покрыть проверку совместимости с сохранением узкого inferred type, widening annotation, потенциально небезопасный `as`, отсутствие runtime validation.

Все snippets должны успешно проверяться TypeScript 7 или явно помечаться как ожидаемая compile-time ошибка в комментарии.

- [ ] **Step 4: Проверить тему**

```sh
npm test -- --run src/entities/question/content/typescript.test.ts
npm run typecheck
```

- [ ] **Step 5: Зафиксировать TypeScript**

```sh
git add src/entities/question/content/typescript.*
git commit -m "content: add TypeScript interview questions"
```

## Task 8: Контент Node.js

**Files:**

- Create: `src/entities/question/content/nodejs.ts`
- Create: `src/entities/question/content/nodejs.test.ts`

**Responsibility:** Отделить устройство Node.js runtime от общих JavaScript и backend-вопросов.

**Public contract:** `nodejsTopic` с `id: "nodejs"`.

- [ ] **Step 1: Написать контрактный тест темы**

```ts
import { describe, expect, it } from "vitest";
import { nodejsTopic } from "./nodejs";

describe("nodejsTopic", () => {
  it("contains five complete and uniquely identified questions", () => {
    expect(nodejsTopic.questions).toHaveLength(5);
    expect(new Set(nodejsTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(nodejsTopic.questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2)).toBe(true);
  });
});
```

- [ ] **Step 2: Запустить падающий тест**

```sh
npm test -- --run src/entities/question/content/nodejs.test.ts
```

- [ ] **Step 3: Добавить пять вопросов и ответы**

1. `nodejs-event-loop-phases` — «Чем event loop Node.js отличается от браузерного?» Покрыть libuv phases на концептуальном уровне, timers/poll/check, `setImmediate`, Promise microtasks и `process.nextTick`; не обещать порядок timer/immediate без контекста.
2. `nodejs-streams-backpressure` — «Как Node.js streams управляют backpressure?» Объяснить readable/writable, `write()` boolean, `drain`, `pipe`/`pipeline`, bounded memory и обработку ошибок.
3. `nodejs-cpu-work` — «Что делать с CPU-bound работой в Node.js?» Сравнить worker threads, child processes и horizontal instances; отделить I/O concurrency от parallel CPU execution.
4. `nodejs-esm-commonjs` — «Чем ESM отличается от CommonJS в Node.js?» Покрыть static imports, live bindings, async loading, `package.json` type, interop и отсутствие прямых `__dirname`/`require` в ESM.
5. `nodejs-async-errors` — «Как обрабатывать ошибки асинхронного Node.js-кода?» Покрыть rejected promises, boundary handling, operational/programmer errors, logging context, graceful shutdown; `uncaughtException` не использовать для продолжения обычной работы.

- [ ] **Step 4: Проверить тему**

```sh
npm test -- --run src/entities/question/content/nodejs.test.ts
npm run typecheck
```

- [ ] **Step 5: Зафиксировать Node.js**

```sh
git add src/entities/question/content/nodejs.*
git commit -m "content: add Node.js interview questions"
```

## Task 9: Контент SQL

**Files:**

- Create: `src/entities/question/content/sql.ts`
- Create: `src/entities/question/content/sql.test.ts`

**Responsibility:** Дать vendor-neutral основу SQL с аккуратными оговорками там, где поведение зависит от СУБД.

**Public contract:** `sqlTopic` с `id: "sql"`.

- [ ] **Step 1: Написать контрактный тест темы**

```ts
import { describe, expect, it } from "vitest";
import { sqlTopic } from "./sql";

describe("sqlTopic", () => {
  it("contains five complete and uniquely identified questions", () => {
    expect(sqlTopic.questions).toHaveLength(5);
    expect(new Set(sqlTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(sqlTopic.questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2)).toBe(true);
  });
});
```

- [ ] **Step 2: Запустить падающий тест**

```sh
npm test -- --run src/entities/question/content/sql.test.ts
```

- [ ] **Step 3: Добавить пять вопросов и ответы**

1. `sql-joins` — «Чем отличаются INNER, LEFT, RIGHT и FULL JOIN?» Объяснить сохранение строк, `NULL` на отсутствующей стороне, влияние predicate в `ON` против `WHERE`; дать небольшой SQL-пример.
2. `sql-indexes` — «Как индексы ускоряют чтение и почему не бывают бесплатными?» Покрыть lookup/order, B-tree как распространённый вариант, composite order/selectivity, write amplification, storage и необходимость смотреть plan.
3. `sql-isolation` — «Какие аномалии предотвращают уровни изоляции транзакций?» Объяснить dirty/non-repeatable/phantom/lost update, стандартные уровни и vendor differences; serializable требует обработки abort/retry.
4. `sql-normalization` — «Зачем нужна нормализация и когда оправдана денормализация?» Покрыть dependencies, 1NF–3NF на практическом уровне, anomalies, constraints, измеренный read path и цену синхронизации копий.
5. `sql-explain` — «Как читать план выполнения SQL-запроса?» Покрыть scan/join/sort, estimated vs actual rows, loops, filters, memory/spill, полный runtime; не сводить анализ к наличию index scan.

- [ ] **Step 4: Проверить тему**

```sh
npm test -- --run src/entities/question/content/sql.test.ts
npm run typecheck
```

- [ ] **Step 5: Зафиксировать SQL**

```sh
git add src/entities/question/content/sql.*
git commit -m "content: add SQL interview questions"
```

## Task 10: Контент NoSQL

**Files:**

- Create: `src/entities/question/content/nosql.ts`
- Create: `src/entities/question/content/nosql.test.ts`

**Responsibility:** Показать, что NoSQL — набор моделей и trade-offs, а не единая замена реляционной базе.

**Public contract:** `nosqlTopic` с `id: "nosql"`.

- [ ] **Step 1: Написать контрактный тест темы**

```ts
import { describe, expect, it } from "vitest";
import { nosqlTopic } from "./nosql";

describe("nosqlTopic", () => {
  it("contains five complete and uniquely identified questions", () => {
    expect(nosqlTopic.questions).toHaveLength(5);
    expect(new Set(nosqlTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(nosqlTopic.questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2)).toBe(true);
  });
});
```

- [ ] **Step 2: Запустить падающий тест**

```sh
npm test -- --run src/entities/question/content/nosql.test.ts
```

- [ ] **Step 3: Добавить пять вопросов и ответы**

1. `nosql-models` — «Какие задачи решают key-value, document, wide-column и graph базы?» Для каждой модели назвать доступы, сильную сторону и плохой fit; выбор начинать с query/invariant model.
2. `nosql-cap` — «Что на самом деле утверждает CAP theorem?» Объяснить network partition, выбор consistency/availability во время partition и почему обычная latency не является буквой P; избежать ярлыков “CA database”.
3. `nosql-embed-reference` — «Когда в document database встраивать данные, а когда хранить ссылки?» Сравнить read locality, bounded growth, update together, duplication, fan-out и document limits.
4. `nosql-partition-key` — «Как выбрать partition key?» Покрыть равномерность, hot partitions, query routing, cardinality, time-series skew и цену cross-partition операций.
5. `nosql-consistency` — «Что такое eventual consistency и какие гарантии важны кроме неё?» Объяснить read-your-writes, monotonic reads, quorum как implementation-dependent подход, conflict resolution и пользовательский контракт.

- [ ] **Step 4: Проверить тему**

```sh
npm test -- --run src/entities/question/content/nosql.test.ts
npm run typecheck
```

- [ ] **Step 5: Зафиксировать NoSQL**

```sh
git add src/entities/question/content/nosql.*
git commit -m "content: add NoSQL interview questions"
```

## Task 11: Контент HTTP & Networking

**Files:**

- Create: `src/entities/question/content/http-networking.ts`
- Create: `src/entities/question/content/http-networking.test.ts`

**Responsibility:** Связать сетевой путь запроса с HTTP-семантикой и безопасностью браузера.

**Public contract:** `httpNetworkingTopic` с `id: "http-networking"`.

- [ ] **Step 1: Написать контрактный тест темы**

```ts
import { describe, expect, it } from "vitest";
import { httpNetworkingTopic } from "./http-networking";

describe("httpNetworkingTopic", () => {
  it("contains five complete and uniquely identified questions", () => {
    expect(httpNetworkingTopic.questions).toHaveLength(5);
    expect(new Set(httpNetworkingTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(httpNetworkingTopic.questions.every(({ summary, answer }) => summary.length >= 40 && answer.length >= 2)).toBe(true);
  });
});
```

- [ ] **Step 2: Запустить падающий тест**

```sh
npm test -- --run src/entities/question/content/http-networking.test.ts
```

- [ ] **Step 3: Добавить пять вопросов и ответы**

1. `http-request-path` — «Что происходит после ввода HTTPS URL в браузере?» Покрыть URL/cache, DNS, connection, TLS, HTTP request, server/CDN, response parsing; оговорить connection reuse и HTTP/2/3.
2. `http-method-semantics` — «Что означают safe и idempotent HTTP methods?» Объяснить семантику GET/HEAD/PUT/DELETE/POST/PATCH, повтор после timeout и отличие идемпотентности от одинакового response code.
3. `http-status-errors` — «Как проектировать HTTP status codes и error response?» Покрыть 2xx/4xx/5xx, 400/401/403/404/409/422/429, machine-readable code, safe message, correlation ID; не возвращать 200 для ошибки.
4. `http-caching` — «Как работают Cache-Control, ETag и conditional requests?» Покрыть freshness, `max-age`, private/public, `no-cache` против `no-store`, validators, 304 и cache key/Vary.
5. `http-cors-csrf` — «Чем отличаются CORS, CSRF и XSS?» Объяснить same-origin policy, CORS как browser read permission, cookie-based CSRF и token/SameSite mitigations, XSS и output encoding/CSP.

- [ ] **Step 4: Проверить тему**

```sh
npm test -- --run src/entities/question/content/http-networking.test.ts
npm run typecheck
```

- [ ] **Step 5: Зафиксировать HTTP & Networking**

```sh
git add src/entities/question/content/http-networking.*
git commit -m "content: add HTTP and networking questions"
```

## Task 12: Контент System Design и полный реестр

**Files:**

- Create: `src/entities/question/content/system-design.ts`
- Create: `src/entities/question/content/topics.ts`
- Create: `src/entities/question/content/topics.test.ts`
- Create: `src/entities/question/index.ts`

**Responsibility:** Завершить десятый набор, собрать единый типизированный реестр и доказать инварианты 10 × 5.

**Public contract:** `systemDesignTopic`, `topics`, `TopicId`, `QuestionId`, `questionIds`, `getQuestionById`; public API entity экспортирует доменные типы и read-only контент, но пока не progress UI.

- [ ] **Step 1: Написать тест System Design и глобальных инвариантов**

```ts
import { describe, expect, it } from "vitest";
import { systemDesignTopic } from "./system-design";
import { getQuestionById, topics } from "./topics";

describe("question catalog", () => {
  it("contains ten topics, five questions each and globally unique ids", () => {
    const questions = topics.flatMap(({ questions }) => questions);
    expect(topics).toHaveLength(10);
    expect(topics.every(({ questions }) => questions.length === 5)).toBe(true);
    expect(questions).toHaveLength(50);
    expect(new Set(topics.map(({ id }) => id)).size).toBe(10);
    expect(new Set(questions.map(({ id }) => id)).size).toBe(50);
  });

  it("finds a question by its literal id", () => {
    expect(getQuestionById("javascript-event-loop")?.title).toMatch(/event loop/i);
  });

  it("keeps the system design topic complete", () => {
    expect(systemDesignTopic.questions).toHaveLength(5);
  });
});
```

- [ ] **Step 2: Запустить падающий тест**

```sh
npm test -- --run src/entities/question/content/topics.test.ts
```

- [ ] **Step 3: Добавить пять вопросов System Design**

1. `system-design-requirements` — «С чего начинать system design?» Покрыть functional/non-functional requirements, scale estimates, read/write ratio, SLO, consistency, constraints и проверку assumptions.
2. `system-design-load-balancing` — «Как работает балансировка нагрузки?» Покрыть L4/L7, health checks, algorithms, sticky sessions trade-off, overload и single point of failure.
3. `system-design-cache-aside` — «Как спроектировать cache-aside без скрытых ошибок?» Покрыть miss/read/fill, invalidation, TTL, stampede/single-flight, stale reads, negative caching и metrics.
4. `system-design-message-delivery` — «Что означают at-most-once и at-least-once delivery?» Объяснить ack/retry, duplicates, idempotent consumer, ordering scope, outbox; exactly-once называть ограниченной end-to-end гарантией, а не свойством одной queue.
5. `system-design-data-partitioning` — «Как выбирать стратегию партиционирования данных?» Покрыть range/hash/directory, locality, resharding, hot keys, cross-partition operations и replication как отдельное измерение.

- [ ] **Step 4: Собрать реестр с литеральными ID**

```ts
export const topics = [
  backendTopic,
  frontendTopic,
  reactTopic,
  javascriptTopic,
  typescriptTopic,
  nodejsTopic,
  sqlTopic,
  nosqlTopic,
  httpNetworkingTopic,
  systemDesignTopic
] as const satisfies readonly Topic[];

export type TopicId = (typeof topics)[number]["id"];
export type QuestionId = (typeof topics)[number]["questions"][number]["id"];
```

Создать read-only `questionIds: ReadonlySet<QuestionId>` и индекс для
`getQuestionById(id: QuestionId): Question | undefined`. Не экспортировать
изменяемый `Map`.

- [ ] **Step 5: Запустить весь content suite**

```sh
npm test -- --run src/entities/question/content
npm run typecheck
```

Первый `fsd:check` выполняется в Task 15 после подключения entity и feature к
странице. До этого Steiger корректно считает изолированный slice незначимым;
не добавлять фиктивный consumer и не отключать правило.

- [ ] **Step 6: Зафиксировать System Design и реестр**

```sh
git add src/entities/question/content src/entities/question/index.ts
git commit -m "content: complete interview question catalog"
```

## Task 13: Типобезопасный progress store и защищённый `localStorage`

**Files:**

- Create: `src/entities/question/model/progress-schema.ts`
- Create: `src/entities/question/model/progress-store.ts`
- Create: `src/entities/question/model/progress-store.test.ts`
- Modify: `src/entities/question/index.ts`

**Responsibility:** Хранить только карту статусов, безопасно восстанавливать её из недоверенного browser storage и не ломать приложение при исключениях Storage API.

**Public contract:** `ProgressState`, `getQuestionStatus(statuses, id)`, `useProgressStore`, `createProgressStore`; actions `setStatus(id, status)` и `clearProgress()`.

- [ ] **Step 1: Написать тесты default, persistence, sanitation и storage failure**

```ts
import { beforeEach, describe, expect, it } from "vitest";
import { createProgressStore, getQuestionStatus, progressStorageKey } from "./progress-store";

describe("progress store", () => {
  beforeEach(() => localStorage.clear());

  it("treats a missing status as learning", () => {
    expect(getQuestionStatus({}, "javascript-event-loop")).toBe("learning");
  });

  it("persists a mastered status", () => {
    const store = createProgressStore(localStorage);
    store.getState().setStatus("javascript-event-loop", "mastered");
    expect(localStorage.getItem(progressStorageKey)).toContain("mastered");
  });

  it("drops unknown question ids during hydration", () => {
    localStorage.setItem(progressStorageKey, JSON.stringify({
      state: { statuses: { "javascript-event-loop": "mastered", missing: "mastered" } },
      version: 1
    }));
    const store = createProgressStore(localStorage);
    expect(store.getState().statuses).toEqual({ "javascript-event-loop": "mastered" });
  });

  it("falls back to an empty map for malformed data", () => {
    localStorage.setItem(progressStorageKey, "{not-json");
    expect(createProgressStore(localStorage).getState().statuses).toEqual({});
  });

  it("keeps in-memory updates when storage throws", () => {
    const brokenStorage = {
      getItem: () => { throw new DOMException("blocked"); },
      setItem: () => { throw new DOMException("blocked"); },
      removeItem: () => { throw new DOMException("blocked"); }
    };
    const store = createProgressStore(brokenStorage);
    store.getState().setStatus("javascript-event-loop", "mastered");
    expect(store.getState().statuses["javascript-event-loop"]).toBe("mastered");
  });
});
```

Тип `brokenStorage` оформить через минимальный `ProgressStorageBackend`, а не
принудительный cast к полному DOM `Storage`.

- [ ] **Step 2: Запустить тест и подтвердить отсутствие store**

```sh
npm test -- --run src/entities/question/model/progress-store.test.ts
```

- [ ] **Step 3: Реализовать Zod-схему persisted value**

```ts
const questionStatusSchema = z.enum(questionStatuses);

export const persistedProgressSchema = z.object({
  state: z.object({ statuses: z.record(z.string(), questionStatusSchema) }),
  version: z.literal(1)
});
```

После `safeParse` оставить только entries, для которых
`questionIds.has(id as QuestionId)` истинно. Cast разрешён только после этой
runtime-проверки и должен находиться внутри одной функции sanitation.

- [ ] **Step 4: Реализовать safe Zustand storage и store factory**

```ts
export type ProgressState = {
  statuses: Partial<Record<QuestionId, QuestionStatus>>;
  setStatus: (id: QuestionId, status: QuestionStatus) => void;
  clearProgress: () => void;
};

export const getQuestionStatus = (
  statuses: ProgressState["statuses"],
  id: QuestionId
): QuestionStatus => statuses[id] ?? "learning";
```

`createProgressStore(backend)` создаёт новый Zustand store с middleware
`persist`, `name: "interview-base:progress"`, `version: 1`, `partialize` только
для `statuses` и custom `PersistStorage`. Методы custom storage:

- `getItem` ловит ошибки чтения/JSON, вызывает Zod и возвращает sanitized value или `null`;
- `setItem` сериализует Zustand `StorageValue`, ловит ошибку записи и не пробрасывает её в UI;
- `removeItem` также безопасен;
- in-memory `set` всегда выполняется независимо от результата persistence.

Экспортировать singleton для браузерного UI. Получение `window.localStorage`
также обернуть в `try/catch`, потому что сам getter может выбросить
`SecurityError`; при ошибке использовать no-op backend. Не читать storage
вручную из React-компонентов.

- [ ] **Step 5: Запустить progress suite**

```sh
npm test -- --run src/entities/question/model/progress-store.test.ts
npm run typecheck
npm run lint
```

- [ ] **Step 6: Расширить public API entity и проверить FSD**

Экспортировать только необходимые типы, selector/helper и store hook из
`src/entities/question/index.ts`; `progressStorageKey` оставить внутренним,
а тест импортирует его из соседнего model-файла.

```sh
npm run fsd:check
```

- [ ] **Step 7: Зафиксировать progress store**

```sh
git add src/entities/question
git commit -m "feat: persist validated question progress"
```

## Task 14: Представление ответа и смена статуса

**Files:**

- Create: `src/entities/question/ui/AnswerContent.tsx`
- Create: `src/entities/question/ui/AnswerContent.test.tsx`
- Create: `src/entities/question/ui/AnswerContent.module.css`
- Create: `src/entities/question/ui/QuestionItem.tsx`
- Create: `src/entities/question/ui/QuestionItem.module.css`
- Modify: `src/entities/question/index.ts`
- Create: `src/features/question-status/ui/QuestionStatusControl.tsx`
- Create: `src/features/question-status/ui/QuestionStatusControl.test.tsx`
- Create: `src/features/question-status/ui/QuestionStatusControl.module.css`
- Create: `src/features/question-status/index.ts`

**Responsibility:** Показать типизированные answer blocks и вынести переиспользуемое изменение статуса в самостоятельную feature без обратного импорта из entity.

**Public contract:** `AnswerContent({ blocks })`, `QuestionItem({ question, index, statusControl })`, `QuestionStatusControl({ questionId, compact? })`.

- [ ] **Step 1: Написать падающие тесты answer renderer и accordion**

```tsx
render(<AnswerContent blocks={[
  { kind: "paragraph", text: "Описание" },
  { kind: "list", items: ["Первый пункт", "Второй пункт"] },
  { kind: "code", language: "javascript", code: "const ready = true;" },
  { kind: "note", tone: "warning", text: "Проверяйте границы." }
]} />);

expect(screen.getByText("Описание")).toBeInTheDocument();
expect(screen.getByRole("list")).toBeInTheDocument();
expect(screen.getByText("const ready = true;")).toBeInTheDocument();
expect(screen.getByRole("note")).toHaveTextContent("Проверяйте границы.");
```

Отдельный тест `QuestionItem` кликает «Показать ответ» и проверяет появление
ответа, передавая `statusControl={<span>status slot</span>}`.

- [ ] **Step 2: Запустить entity UI tests и увидеть падение**

```sh
npm test -- --run src/entities/question/ui
```

- [ ] **Step 3: Реализовать exhaustive `AnswerContent`**

Для каждого `block.kind` использовать семантический элемент. Code block
получает подпись языка и `<pre><code>`. Note получает `role="note"`. Ветка
`visualization` временно возвращает именованный slot
`<div data-visualization="event-loop">Интерактивная схема загружается…</div>`;
она будет заменена в Task 17. `default` вызывает `assertNever(block)`.

- [ ] **Step 4: Реализовать `QuestionItem` на Radix Accordion**

Accordion trigger должен содержать вопрос и состояние раскрытия, а slot
`statusControl` размещается вне trigger, чтобы вложенные кнопки не создавали
невалидную интерактивную разметку. Компонент entity не импортирует feature.

- [ ] **Step 5: Написать падающий тест смены статуса**

```tsx
render(<QuestionStatusControl questionId="javascript-event-loop" />);
await user.click(screen.getByRole("radio", { name: "Изучено" }));
expect(useProgressStore.getState().statuses["javascript-event-loop"]).toBe("mastered");
```

Перед каждым тестом очищать singleton store и `localStorage`.

- [ ] **Step 6: Реализовать feature через Radix Themes SegmentedControl**

Два видимых значения: «Изучаю» → `learning`, «Изучено» → `mastered`.
Компонент получает текущий статус selector-ом Zustand и вызывает `setStatus`.
`compact` меняет только presentation, но не поведение и accessible names.

- [ ] **Step 7: Проверить entity, feature и границы**

```sh
npm test -- --run src/entities/question/ui src/features/question-status
npm run typecheck
npm run lint
npm run fsd:check
```

- [ ] **Step 8: Зафиксировать answer UI и status feature**

```sh
git add src/entities/question src/features/question-status
git commit -m "feat: render answers and update question status"
```

## Task 15: Каталог тем, поиск и фильтры

**Files:**

- Create: `src/pages/knowledge-base/model/knowledge-base.ts`
- Create: `src/pages/knowledge-base/model/knowledge-base.test.ts`
- Create: `src/pages/knowledge-base/ui/TopicNavigation.tsx`
- Create: `src/pages/knowledge-base/ui/QuestionList.tsx`
- Create: `src/pages/knowledge-base/ui/KnowledgeBasePage.tsx`
- Create: `src/pages/knowledge-base/ui/KnowledgeBasePage.test.tsx`
- Create: `src/pages/knowledge-base/ui/KnowledgeBasePage.module.css`
- Create: `src/pages/knowledge-base/index.ts`
- Create: `src/shared/ui/EmptyState.tsx`
- Create: `src/shared/ui/index.ts`
- Modify: `src/app/App.tsx`
- Modify: `src/app/App.test.tsx`

**Responsibility:** Собрать основной экран: темы, прогресс, поиск, status filter и список вопросов.

**Public contract:** `KnowledgeBasePage`; page-local `QuestionFilter = "all" | QuestionStatus`, `filterQuestions`, `getTopicProgress`.

- [ ] **Step 1: Написать падающие unit tests поиска, фильтра и прогресса**

```ts
expect(filterQuestions(javascriptTopic.questions, {
  query: "microtask",
  filter: "all",
  statuses: {}
}).map(({ id }) => id)).toEqual(["javascript-event-loop"]);

expect(filterQuestions(javascriptTopic.questions, {
  query: "",
  filter: "mastered",
  statuses: { "javascript-closures": "mastered" }
}).map(({ id }) => id)).toEqual(["javascript-closures"]);

expect(getTopicProgress(javascriptTopic, {
  "javascript-event-loop": "mastered",
  "javascript-closures": "mastered"
})).toEqual({ mastered: 2, total: 5 });
```

- [ ] **Step 2: Запустить model test и подтвердить отсутствие функций**

```sh
npm test -- --run src/pages/knowledge-base/model/knowledge-base.test.ts
```

- [ ] **Step 3: Реализовать чистую модель каталога**

Поиск строит одну lower-case строку из `title`, `summary` и всех текстовых
частей `AnswerBlock`; для code учитывает `code`, для visualization — стабильную
метку «event loop». Использовать `toLocaleLowerCase("ru-RU")`. Фильтр статуса
обращается только к `getQuestionStatus`. Не мутировать catalog arrays.

- [ ] **Step 4: Написать падающий компонентный тест страницы**

Тест должен:

1. увидеть десять тем и пять вопросов Backend по умолчанию;
2. выбрать JavaScript;
3. найти «event loop» через search;
4. переключить filter на «Изучено» и получить понятное empty state;
5. отметить event loop как `mastered` и увидеть его в фильтре «Изучено»;
6. проверить обновление общего текста прогресса «1 из 50 изучено».

- [ ] **Step 5: Реализовать `TopicNavigation` и `QuestionList`**

`TopicNavigation` получает `topics`, `activeTopicId`, `onSelect` и progress
callback; использует Radix ScrollArea. `QuestionList` получает уже
отфильтрованный список и для каждого элемента передаёт в `QuestionItem`
`<QuestionStatusControl questionId={question.id} />`. Пустой список показывает
`EmptyState` с конкретным советом сбросить поиск или фильтр.

- [ ] **Step 6: Реализовать `KnowledgeBasePage`**

Локальный state: `activeTopicId`, `query`, `filter`. Фильтры отображаются
Radix SegmentedControl, progress — Radix Progress. Кнопка review пока имеет
disabled contract и текст `Повторить N`; Task 16 подключит dialog. Страница
использует Zustand selectors, не подписывается на весь store.

- [ ] **Step 7: Подключить страницу в `App` и обновить smoke test**

```tsx
export const App = () => (
  <Theme accentColor="blue" grayColor="slate" radius="medium">
    <KnowledgeBasePage />
  </Theme>
);
```

- [ ] **Step 8: Проверить каталог**

```sh
npm test -- --run src/pages/knowledge-base src/app/App.test.tsx
npm run typecheck
npm run lint
npm run fsd:check
```

- [ ] **Step 9: Зафиксировать основной экран**

```sh
git add src/app src/pages src/shared
git commit -m "feat: browse and filter interview topics"
```

## Task 16: Стабильная случайная review session

**Files:**

- Create: `src/pages/knowledge-base/model/review-session.ts`
- Create: `src/pages/knowledge-base/model/review-session.test.ts`
- Create: `src/pages/knowledge-base/ui/ReviewDialog.tsx`
- Modify: `src/pages/knowledge-base/ui/KnowledgeBasePage.tsx`
- Modify: `src/pages/knowledge-base/ui/KnowledgeBasePage.test.tsx`

**Responsibility:** Создать снимок `learning`-вопросов, перемешать его один раз и провести пользователя по неизменной очереди без ввода ответа.

**Public contract:** page-local `createReviewQueue(statuses, randomize?)`, `ReviewDialog({ open, queue, onOpenChange })`.

- [ ] **Step 1: Написать падающие unit tests очереди**

```ts
const statuses = {
  "javascript-event-loop": "mastered",
  "javascript-closures": "learning"
} satisfies Partial<Record<QuestionId, QuestionStatus>>;

const reverse = <T>(items: readonly T[]) => [...items].reverse();
const queue = createReviewQueue(statuses, reverse);

expect(queue).not.toContain("javascript-event-loop");
expect(queue).toContain("javascript-closures");
expect(new Set(queue).size).toBe(queue.length);
expect(queue).toEqual(createReviewQueue(statuses, reverse));
```

- [ ] **Step 2: Запустить model test и подтвердить отсутствие очереди**

```sh
npm test -- --run src/pages/knowledge-base/model/review-session.test.ts
```

- [ ] **Step 3: Реализовать queue factory через es-toolkit**

По умолчанию `randomize` вызывает `shuffle` из `es-toolkit`; тест может
инъецировать детерминированную функцию. Функция получает все `questionIds`,
оставляет только `getQuestionStatus(...) === "learning"`, копирует массив до
перемешивания и возвращает `readonly QuestionId[]`.

- [ ] **Step 4: Написать падающий сценарный тест dialog**

Тест запускает повторение, проверяет `Вопрос 1 из N`, отсутствие ответа до
клика «Показать ответ», затем выбирает «Изучено», переходит к следующему
вопросу и убеждается, что первый ID не появился повторно. Второй тест с
50 mastered statuses проверяет сообщение «Все вопросы изучены» и отсутствие
пустого dialog.

- [ ] **Step 5: Реализовать `ReviewDialog` на Radix Dialog**

Dialog хранит `currentIndex` и `answerVisible`. При смене вопроса
`answerVisible` сбрасывается. Кнопки после раскрытия ответа:

- «Оставить в изучении» вызывает `setStatus(id, "learning")` и `next()`;
- «Отметить изученным» вызывает `setStatus(id, "mastered")` и `next()`.

После последнего вопроса показать итог session и кнопку закрытия. Escape и
focus trapping предоставляет Radix. Status control в review не дублировать:
использовать существующую feature там, где нужен прямой switch, а outcome
buttons оставить page-specific workflow.

- [ ] **Step 6: Создавать очередь только в обработчике запуска**

`KnowledgeBasePage` хранит `reviewQueue` в `useState<readonly QuestionId[] | null>`.
Кнопка `Повторить N` вызывает `setReviewQueue(createReviewQueue(statuses))`.
Ререндер или изменение status не вызывает повторный shuffle. При закрытии
очередь сбрасывается в `null`.

- [ ] **Step 7: Проверить review session**

```sh
npm test -- --run src/pages/knowledge-base
npm run typecheck
npm run lint
```

- [ ] **Step 8: Зафиксировать review session**

```sh
git add src/pages/knowledge-base
git commit -m "feat: review learning questions in random order"
```

## Task 17: Интерактивная визуализация event loop

**Files:**

- Create: `src/entities/question/ui/event-loop/event-loop-scenario.ts`
- Create: `src/entities/question/ui/event-loop/event-loop-scenario.test.ts`
- Create: `src/entities/question/ui/event-loop/EventLoopNode.tsx`
- Create: `src/entities/question/ui/event-loop/EventLoopVisualization.tsx`
- Create: `src/entities/question/ui/event-loop/EventLoopVisualization.test.tsx`
- Create: `src/entities/question/ui/event-loop/EventLoopVisualization.module.css`
- Modify: `src/entities/question/ui/AnswerContent.tsx`
- Create: `src/shared/ui/ErrorFallback.tsx`
- Modify: `src/shared/ui/index.ts`

**Responsibility:** Пошагово показать движение работы между call stack, host APIs, microtask queue, task queue и console output, не превращая схему в редактируемый graph editor.

**Public contract:** `eventLoopSteps`, `EventLoopStep`, `EventLoopVisualization`; `AnswerContent` отображает visualization block через `EventLoopVisualization` внутри `ErrorBoundary`.

- [ ] **Step 1: Написать падающий unit test сценария**

```ts
import { describe, expect, it } from "vitest";
import { eventLoopSteps } from "./event-loop-scenario";

describe("event loop scenario", () => {
  it("finishes with synchronous output, microtasks and then the timer", () => {
    expect(eventLoopSteps[0]?.output).toEqual([]);
    expect(eventLoopSteps.at(-1)?.output).toEqual(["A", "E", "C", "D", "B"]);
    expect(eventLoopSteps.map(({ id }) => id)).toEqual([
      "script-start",
      "log-a",
      "schedule-timer",
      "schedule-promise",
      "schedule-microtask",
      "log-e",
      "run-promise",
      "run-microtask",
      "run-timer"
    ]);
  });
});
```

- [ ] **Step 2: Запустить тест и подтвердить отсутствие сценария**

```sh
npm test -- --run src/entities/question/ui/event-loop/event-loop-scenario.test.ts
```

- [ ] **Step 3: Реализовать неизменяемый сценарий**

```ts
export type EventLoopArea = "call-stack" | "web-apis" | "microtasks" | "tasks" | "output";

export type EventLoopStep = {
  id: string;
  title: string;
  explanation: string;
  callStack: readonly string[];
  webApis: readonly string[];
  microtasks: readonly string[];
  tasks: readonly string[];
  output: readonly string[];
  activeAreas: readonly EventLoopArea[];
};
```

Девять snapshots должны последовательно отражать:

1. запуск global script;
2. синхронный вывод `A`;
3. регистрацию timer и появление callback в task queue после готовности;
4. постановку Promise reaction `C` в microtask queue;
5. постановку `queueMicrotask` callback `D` после `C`;
6. синхронный вывод `E` и опустевший stack;
7. выполнение microtask `C`;
8. выполнение microtask `D`;
9. выполнение timer task `B`.

В explanation не утверждать, что `setTimeout(..., 0)` выполняется через ровно
0 мс; это минимальная задержка до возможности поставить task.

- [ ] **Step 4: Написать падающий компонентный тест навигации**

```tsx
render(<EventLoopVisualization />);
expect(screen.getByText("Шаг 1 из 9")).toBeInTheDocument();
expect(screen.getByText("Запуск скрипта")).toBeInTheDocument();

await user.click(screen.getByRole("button", { name: "Следующий шаг" }));
expect(screen.getByText("Шаг 2 из 9")).toBeInTheDocument();

await user.click(screen.getByRole("button", { name: "Сначала" }));
expect(screen.getByText("Шаг 1 из 9")).toBeInTheDocument();
expect(screen.getByRole("button", { name: "Назад" })).toBeDisabled();
```

- [ ] **Step 5: Реализовать read-only React Flow**

Создать пять фиксированных custom nodes с domain IDs из `EventLoopArea` и
фиксированными positions. `EventLoopNode` получает строго типизированные
`NodeProps<EventLoopNodeType>` и показывает список текущего snapshot. Nodes
пересчитываются через `useMemo` только при смене шага.

Настройки React Flow:

```tsx
<ReactFlow
  nodes={nodes}
  edges={edges}
  nodeTypes={nodeTypes}
  fitView
  nodesDraggable={false}
  nodesConnectable={false}
  elementsSelectable={false}
  zoomOnDoubleClick={false}
  minZoom={0.65}
  maxZoom={1.35}
  aria-label="Схема выполнения event loop"
>
  <Background />
</ReactFlow>
```

Controls вне canvas: «Назад», «Следующий шаг», «Сначала». Активные areas
получают `data-active="true"`; explanation располагается в обычном DOM и
остаётся читаемым screen reader независимо от canvas.

- [ ] **Step 6: Подключить visualization block через готовый error boundary**

В `AnswerContent` заменить временный slot:

```tsx
<ErrorBoundary FallbackComponent={ErrorFallback}>
  <EventLoopVisualization />
</ErrorBoundary>
```

`ErrorFallback` сообщает «Схема недоступна, но текстовое объяснение выше
сохранено» и не скрывает остальные answer blocks.

- [ ] **Step 7: Проверить сценарий, UI и bundle**

```sh
npm test -- --run src/entities/question/ui/event-loop src/entities/question/ui/AnswerContent.test.tsx
npm run typecheck
npm run lint
npm run build
```

- [ ] **Step 8: Зафиксировать визуализацию**

```sh
git add src/entities/question/ui src/shared/ui
git commit -m "feat: visualize JavaScript event loop"
```

## Task 18: Визуальная система, responsive layout и доступность

**Files:**

- Modify: `src/app/styles/global.css`
- Modify: `src/pages/knowledge-base/ui/KnowledgeBasePage.module.css`
- Modify: `src/entities/question/ui/AnswerContent.module.css`
- Modify: `src/entities/question/ui/QuestionItem.module.css`
- Modify: `src/entities/question/ui/event-loop/EventLoopVisualization.module.css`
- Modify: `src/features/question-status/ui/QuestionStatusControl.module.css`
- Modify: `src/pages/knowledge-base/ui/KnowledgeBasePage.test.tsx`
- Modify: `index.html`

**Responsibility:** Превратить рабочий UI в цельный «технический конспект», обеспечить desktop/mobile, keyboard focus и reduced motion.

**Visual contract:** холодный фон `#F6F7FB`, текст `#172033`, blue `#3157D5`, learning `#C47A12`, mastered `#138A5B`, visualization `#6E56CF`; IBM Plex Sans и IBM Plex Mono входят в bundle.

- [ ] **Step 1: Добавить тесты семантики и доступных имён**

Проверить:

```tsx
expect(screen.getByRole("main")).toBeInTheDocument();
expect(screen.getByRole("navigation", { name: "Темы" })).toBeInTheDocument();
expect(screen.getByRole("searchbox", { name: "Найти вопрос" })).toBeInTheDocument();
expect(screen.getByRole("button", { name: /Повторить \d+/ })).toBeInTheDocument();
expect(screen.getByRole("progressbar", { name: "Общий прогресс" })).toHaveAttribute("aria-valuemax", "50");
```

Проверить клавиатурный focus на первом topic control через `user.tab()` и
переход Accordion trigger клавишей Enter.

- [ ] **Step 2: Запустить тест и зафиксировать недостающую семантику**

```sh
npm test -- --run src/pages/knowledge-base/ui/KnowledgeBasePage.test.tsx
```

- [ ] **Step 3: Ввести глобальные design tokens и типографику**

```css
:root {
  color: #172033;
  background: #f6f7fb;
  font-family: "IBM Plex Sans Variable", sans-serif;
  font-synthesis: none;
  --color-ink: #172033;
  --color-canvas: #f6f7fb;
  --color-surface: #ffffff;
  --color-primary: #3157d5;
  --color-learning: #c47a12;
  --color-mastered: #138a5b;
  --color-visualization: #6e56cf;
  --color-line: #dce1eb;
  --content-max: 1440px;
}
```

Добавить предсказуемый box sizing, body margin reset, readable line-height,
code font и `:focus-visible` outline. Не использовать uppercase eyebrow labels,
декоративные gradients и одинаковые shadow-card для каждого блока.

- [ ] **Step 4: Реализовать desktop layout**

На ширине более 860 px:

- header остаётся компактным и содержит название, общий progress и review CTA;
- topics занимают левую колонку 240–280 px;
- content column имеет комфортную строку не более 80 символов в ответе;
- вопросы разделяются линиями и отступами, а не набором одинаковых floating cards;
- единственный насыщенный визуальный блок — event loop.

- [ ] **Step 5: Реализовать mobile layout**

В `@media (max-width: 860px)` убрать sticky sidebar, превратить темы в
горизонтальную ScrollArea, перенести header controls на две строки и дать
question actions полную доступную ширину. На 360 px не должно быть
горизонтальной прокрутки body; React Flow canvas может pan внутри своей области.

- [ ] **Step 6: Уважить reduced motion и state colors**

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
```

Цвет никогда не является единственным носителем статуса: рядом всегда есть
«Изучаю» или «Изучено». `index.html` получает `lang="ru"`, осмысленный title и
meta description.

- [ ] **Step 7: Проверить responsive и accessibility contracts**

```sh
npm test -- --run src/pages/knowledge-base src/entities/question/ui src/features/question-status
npm run typecheck
npm run lint
npm run format:check
npm run build
```

Дополнительно запустить dev server и проверить HTTP-выдачу production-equivalent
entrypoint:

```sh
npm run dev -- --host 127.0.0.1
curl --fail --head http://127.0.0.1:5173/
```

После проверки корректно остановить dev server.

- [ ] **Step 8: Зафиксировать визуальный слой**

```sh
git add index.html src/app/styles src/pages src/entities/question/ui src/features/question-status
git commit -m "style: finish responsive knowledge base interface"
```

## Task 19: README и полный quality gate

**Files:**

- Create: `README.md`
- Modify: только файлы, которые потребуются для устранения реальных ошибок финальных проверок

**Responsibility:** Документировать продукт и доказать, что контент, архитектура и сборка соответствуют утверждённой спецификации.

**Completion contract:** Чистый `npm run check`, 10 тем/50 вопросов, актуальный lockfile, чистый git status после финального коммита.

- [ ] **Step 1: Написать README, ориентированный на использование**

README содержит короткие разделы:

1. что это за база знаний и какие сценарии поддерживает;
2. требования к Node.js из актуальной документации Vite 8;
3. `npm install`, `npm run dev`, `npm run build`;
4. FSD 2.1 structure и причины отсутствия `widgets`/router/backend;
5. как добавить вопрос через `defineTopic` и доступные `AnswerBlock` variants;
6. формат `learning | mastered` и локальность progress;
7. одну краткую секцию проверок с `npm run check`.

Не добавлять историю агентской работы, перечень коммитов или длинный раздел о
тестовой инфраструктуре.

- [ ] **Step 2: Проверить версии и supply-chain состояние**

```sh
npm ls --depth=0
npm outdated
npm audit --omit=dev
```

Если `npm outdated` показывает стабильное обновление, обновить только этот
пакет до `@latest`, сохранить lockfile и повторить полный gate. Prerelease не
устанавливать вместо stable. Результат `npm audit` не исправлять автоматически
через `--force`; сначала оценить реальную достижимость и breaking changes.

- [ ] **Step 3: Выполнить полный automated gate**

```sh
npm run format
npm run check
git diff --check
```

Ожидание: TypeScript, Oxlint, Oxfmt check, Vitest, Steiger и Vite build
завершаются с кодом 0.

- [ ] **Step 4: Сверить критерии продукта по фактам**

Проверить test output и UI:

- catalog test сообщает 10 тем и 50 уникальных вопросов;
- новый storage показывает 50 `learning` через fallback, не записывая 50
  избыточных entries;
- после смены одного статуса и reload он остаётся `mastered`;
- review count уменьшается и session не меняет порядок после status update;
- event loop доходит до `A → E → C → D → B`;
- русский UI работает на desktop и 360 px без body overflow.

- [ ] **Step 5: Проверить рабочее дерево и зафиксировать документацию**

```sh
git status --short
git add README.md package.json package-lock.json src
git commit -m "docs: document interview knowledge base"
git status --short --branch
```

Не включать `dist/`, временные screenshots, editor state и посторонние файлы.
