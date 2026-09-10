# Interview Knowledge Base

Локальная база знаний для подготовки к техническим собеседованиям. В каталоге 50 вопросов по десяти темам: Backend, Frontend, React, JavaScript, TypeScript, Node.js, SQL, NoSQL, HTTP & Networking и System Design.

Приложение позволяет раскрывать готовые ответы, искать по всему содержимому, фильтровать вопросы по статусу и повторять неизученные вопросы в случайном порядке. Светлая и тёмная темы учитывают системные настройки при первом запуске и сохраняют выбор в браузере. Вопрос про JavaScript event loop содержит пошаговую интерактивную схему.

## Запуск

Нужен Node.js `^22.22.2`, `^24.15.0` или `>=26.0.0`. Это пересечение runtime requirements Vite 8 и используемой версии jsdom; тот же диапазон зафиксирован в `package.json#engines`.

```bash
npm install
npm run dev
```

Production-сборка:

```bash
npm run build
```

## Архитектура

Проект следует Feature-Sliced Design 2.1 и использует только оправданные текущим объёмом слои:

```text
src/
  app/                    # providers, application shell, global styles
  pages/knowledge-base/   # экран каталога и сценарий повторения
  entities/question/      # модель, контент, progress store, UI вопроса
  shared/ui/              # независимые UI-состояния
```

`features` и `widgets` не добавлены: в одностраничном приложении они создавали бы slice с единственным потребителем и не давали повторного использования. Router также не нужен — продукт состоит из одного экрана. Backend отсутствует по замыслу, поэтому приложение можно использовать полностью локально.

## Контент

Темы находятся в `src/entities/question/content`. Для добавления вопроса используется `defineTopic`; TypeScript проверяет структуру на этапе сборки.

```ts
export const exampleTopic = defineTopic({
  id: 'example',
  title: 'Example',
  description: 'Описание темы.',
  questions: [
    {
      id: 'example-question',
      title: 'Текст вопроса?',
      summary: 'Краткое пояснение.',
      answer: [{ kind: 'paragraph', text: 'Ответ.' }],
    },
  ],
});
```

Ответ собирается из закрытого union-типа `AnswerBlock`:

- `paragraph` — абзац;
- `list` — список тезисов;
- `code` — блок кода с языком;
- `note` — информационное или предупреждающее примечание;
- `visualization` — зарегистрированная интерактивная визуализация.

Новую тему нужно добавить в `src/entities/question/content/topics.ts`. Инвариант текущего каталога — ровно пять вопросов на каждую из десяти тем.

## Прогресс

У вопроса два статуса: `learning` и `mastered`. По умолчанию запись отсутствует и трактуется как `learning`; в `localStorage` сохраняются только изменения, а не 50 одинаковых значений. Persisted-данные проверяются Zod перед загрузкой, неизвестные ID отбрасываются. Прогресс локален для текущего браузера и не синхронизируется между устройствами.

## Проверки

Полный локальный quality gate:

```bash
npm run check
```

Команда запускает TypeScript, Oxlint, Oxfmt, существующие Vitest-проверки, Steiger для границ FSD и production-сборку Vite.
