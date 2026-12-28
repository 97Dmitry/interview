import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  getQuestionElementId,
  questionIds,
  topics,
  useProgressStore,
  type ProgressState,
} from '@/entities/question';

import { renderKnowledgeBasePage } from './test-router';

const answerTriggerAt = (index: number): HTMLElement => {
  const trigger = screen.getAllByRole('button', { name: /Показать ответ/ })[index];

  if (trigger === undefined) {
    throw new Error(`Question card #${index} is not rendered`);
  }

  return trigger;
};

describe('KnowledgeBasePage', () => {
  beforeEach(() => {
    useProgressStore.getState().clearProgress();
    localStorage.clear();
  });

  it('browses, searches and filters the catalog while updating progress', async () => {
    const user = userEvent.setup();
    await renderKnowledgeBasePage();

    const topicNavigation = screen.getByRole('navigation', { name: 'Темы' });
    expect(within(topicNavigation).getAllByRole('link')).toHaveLength(topics.length);
    expect(screen.getAllByRole('article')).toHaveLength(topics[0].questions.length);

    await user.click(within(topicNavigation).getByRole('link', { name: /JavaScript/ }));
    await user.type(screen.getByRole('searchbox', { name: 'Поиск по вопросам' }), 'event loop');

    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(
      screen.getByText('Как event loop в браузере упорядочивает задачи и микрозадачи?'),
    ).toBeInTheDocument();

    const filterControl = screen.getByRole('radiogroup', { name: 'Фильтр вопросов' });
    await user.click(within(filterControl).getByRole('radio', { name: 'Изучено' }));
    expect(screen.getByText('Ничего не найдено')).toBeInTheDocument();

    await user.click(within(filterControl).getByRole('radio', { name: 'Все' }));
    const statusControl = screen.getByRole('radiogroup', { name: /^Статус вопроса:/ });
    await user.click(within(statusControl).getByRole('radio', { name: 'Изучено' }));
    await user.click(within(filterControl).getByRole('radio', { name: 'Изучено' }));

    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(useProgressStore.getState().statuses['javascript-event-loop']).toBe('mastered');
  });

  it('starts a review session from a snapshot of learning questions', async () => {
    const user = userEvent.setup();
    await renderKnowledgeBasePage();

    await user.click(screen.getByRole('button', { name: `Повторить ${questionIds.size}` }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(`Вопрос 1 из ${questionIds.size}`)).toBeInTheDocument();
  });

  it('collects questions from different topics and lets the user practice or remove bookmarks', async () => {
    const user = userEvent.setup();
    useProgressStore.getState().setBookmarked(['go-slice-capacity'], true);
    const router = await renderKnowledgeBasePage('/javascript');
    const bookmark = screen.getByRole('button', { name: /^Закладка: Как event loop/ });
    expect(bookmark).toHaveAttribute('aria-pressed', 'false');
    await user.click(bookmark);
    expect(bookmark).toHaveAttribute('aria-pressed', 'true');
    expect(useProgressStore.getState().statuses).toEqual({});
    await user.selectOptions(screen.getByRole('combobox', { name: 'Область поиска' }), 'saved');
    expect(router.state.location.search).toEqual({ scope: 'saved' });
    expect(screen.getByText('2 вопроса')).toBeVisible();
    expect(screen.getByRole('link', { name: /Как event loop/ })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Пробное интервью' }));
    expect(screen.getByText(/В сессии: 2 вопроса без повторов/)).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Отмена' }));
    await user.click(screen.getByRole('button', { name: /^Закладка: Как event loop/ }));
    expect(screen.getByRole('button', { name: 'Повторить 1' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: /^Закладка:/ }));
    expect(screen.getByText('В закладках пока пусто')).toBeVisible();
    expect(useProgressStore.getState().bookmarks).toEqual([]);
  });

  it('opens the exercise for the expanded lesson and returns to it without changing progress', async () => {
    const user = userEvent.setup();
    const router = await renderKnowledgeBasePage('/go?question=go-slice-capacity');
    const trigger = screen.getByRole('button', { name: 'Проверить себя' });
    await user.click(trigger);
    // The first open loads the quiz module. Keep retries inside the dialog,
    // away from the status radios on every lesson behind it.
    const dialog = within(screen.getByRole('dialog'));
    await user.click(await dialog.findByRole('radio', { name: '2 и 9' }, { timeout: 3000 }));
    await user.click(dialog.getByRole('button', { name: 'Проверить ответ' }));
    expect(dialog.getByText('Верно')).toBeVisible();
    await user.click(dialog.getByRole('button', { name: 'Вернуться к вопросу' }));
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(router.state.location.search.question).toBe('go-slice-capacity');
    expect(useProgressStore.getState().statuses).toEqual({});
  });

  it('does not open an empty review when every question is mastered', async () => {
    const statuses: ProgressState['statuses'] = {};

    for (const questionId of questionIds) {
      statuses[questionId] = 'mastered';
    }

    useProgressStore.setState({ statuses });
    await renderKnowledgeBasePage();

    expect(screen.getByText('Все вопросы изучены')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('restores the keyboard position after a dialog even when the last review button disappears', async () => {
    const user = userEvent.setup();
    await renderKnowledgeBasePage('/go?q=base%5B%3A2%5D');
    for (const label of ['Пробное интервью', 'Тест с проверкой']) {
      const trigger = screen.getByRole('button', { name: label });
      await user.click(trigger);
      await user.click(await screen.findByRole('button', { name: 'Отмена' }));
      await waitFor(() => expect(trigger).toHaveFocus());
    }

    await user.click(screen.getByRole('button', { name: 'Повторить 1' }));
    await user.click(screen.getByRole('button', { name: 'Показать ответ' }));
    await user.click(screen.getByRole('button', { name: 'Отметить изученным' }));
    await user.click(screen.getByRole('button', { name: 'Закрыть' }));
    expect(screen.queryByRole('button', { name: 'Повторить 1' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Пробное интервью' })).toHaveFocus();
  });
});

describe('URL state', () => {
  beforeEach(() => {
    useProgressStore.getState().clearProgress();
    localStorage.clear();
  });

  it('restores the search query, the status filter and the open question from the URL', async () => {
    await renderKnowledgeBasePage(
      '/javascript?q=event%20loop&filter=learning&question=javascript-event-loop',
    );

    expect(screen.getByRole('searchbox', { name: 'Поиск по вопросам' })).toHaveValue('event loop');

    const filterControl = screen.getByRole('radiogroup', { name: 'Фильтр вопросов' });
    expect(within(filterControl).getByRole('radio', { name: 'Изучаю' })).toBeChecked();

    expect(screen.getAllByRole('article')[0]).toHaveAttribute('data-highlighted', 'true');
    expect(screen.getByRole('button', { name: /Показать ответ/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('writes the filter immediately and the search query after the debounce', async () => {
    const user = userEvent.setup();
    const router = await renderKnowledgeBasePage('/javascript');

    const filterControl = screen.getByRole('radiogroup', { name: 'Фильтр вопросов' });
    await user.click(within(filterControl).getByRole('radio', { name: 'Изучаю' }));
    expect(router.state.location.search.filter).toBe('learning');

    await user.type(screen.getByRole('searchbox', { name: 'Поиск по вопросам' }), 'event loop');
    await waitFor(() => {
      expect(router.state.location.search.q).toBe('event loop');
    });

    // Default values do not clutter the address.
    await user.click(within(filterControl).getByRole('radio', { name: 'Все' }));
    expect(router.state.location.search.filter).toBeUndefined();
  });

  it('points the URL at the question opened last and clears it on collapse', async () => {
    const user = userEvent.setup();
    const router = await renderKnowledgeBasePage('/javascript');

    await user.click(answerTriggerAt(0));
    const firstQuestionId = router.state.location.search.question;
    expect(firstQuestionId).toBeDefined();

    await user.click(answerTriggerAt(1));
    expect(router.state.location.search.question).not.toBe(firstQuestionId);
    // The first answer stays open: opening a card is local to that card.
    expect(answerTriggerAt(0)).toHaveAttribute('aria-expanded', 'true');

    await user.click(answerTriggerAt(1));
    expect(router.state.location.search.question).toBeUndefined();
  });

  it('ignores a question that does not belong to the active topic', async () => {
    await renderKnowledgeBasePage('/javascript?question=react-keys');

    for (const card of screen.getAllByRole('article')) {
      expect(card).not.toHaveAttribute('data-highlighted');
    }
  });

  it('opens a new deep link on the current route and preserves the previous answer', async () => {
    const router = await renderKnowledgeBasePage('/javascript?question=javascript-closures');
    expect(answerTriggerAt(0)).toHaveAttribute('aria-expanded', 'false');
    expect(answerTriggerAt(1)).toHaveAttribute('aria-expanded', 'true');
    await act(async () => {
      await router.navigate({
        to: '/$topicId',
        params: { topicId: 'javascript' },
        search: { question: 'javascript-event-loop' },
        replace: true,
        resetScroll: false,
      });
    });
    expect(answerTriggerAt(0)).toHaveAttribute('aria-expanded', 'true');
    expect(answerTriggerAt(1)).toHaveAttribute('aria-expanded', 'true');
  });

  it('falls back to defaults when the URL carries an unusable filter', async () => {
    await renderKnowledgeBasePage('/javascript?filter=whatever');

    const filterControl = screen.getByRole('radiogroup', { name: 'Фильтр вопросов' });
    expect(within(filterControl).getByRole('radio', { name: 'Все' })).toBeChecked();
    const javascript = topics.find(({ id }) => id === 'javascript');
    expect(screen.getAllByRole('article').map((card) => card.id)).toEqual(
      javascript?.questions.map(({ id }) => getQuestionElementId(id)),
    );
  });

  it('preserves typed input across a scope switch, links to an answer and clears incompatible plan filters', async () => {
    const user = userEvent.setup();
    const router = await renderKnowledgeBasePage('/javascript?track=frontend');
    await user.type(screen.getByRole('searchbox'), 'Golang base');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Область поиска' }), 'all');
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Уровень сложности' }),
      'intermediate',
    );
    expect(router.state.location.search).toMatchObject({
      q: 'Golang base',
      scope: 'all',
      level: 'intermediate',
    });
    await user.click(screen.getByRole('link', { name: /Когда append перезапишет/ }));
    expect(router.state.location.pathname).toBe('/go');
    expect(router.state.location.search).toEqual({ question: 'go-slice-capacity' });
    expect(screen.getByRole('button', { name: /Показать ответ: Когда append/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('navigates through a language plan, keeps only relevant exercises and restores the full topic', async () => {
    const user = userEvent.setup();
    const router = await renderKnowledgeBasePage('/backend?q=api');
    const picker = screen.getByRole('combobox', { name: 'План подготовки' });
    await user.selectOptions(picker, 'go');
    expect(router.state.location.pathname).toBe('/go');
    expect(router.state.location.search).toEqual({ track: 'go' });
    const nav = screen.getByRole('navigation', { name: 'Темы' });
    await user.click(within(nav).getByRole('link', { name: /Live coding/ }));
    expect(router.state.location.pathname).toBe('/live-coding');
    const plannedCount = screen.getAllByRole('article').length;
    expect(plannedCount).toBeGreaterThan(0);
    await user.selectOptions(picker, '');
    expect(router.state.location.search.track).toBeUndefined();
    expect(screen.getAllByRole('article').length).toBeGreaterThan(plannedCount);
  });

  it('uses the search selection for both practice modes, even inside a plan', async () => {
    const user = userEvent.setup();
    await renderKnowledgeBasePage('/go?track=go&q=base%5B%3A2%5D');
    await user.click(screen.getByRole('button', { name: 'Повторить 1' }));
    expect(screen.getByText('Вопрос 1 из 1')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Закрыть сессию' }));
    await user.click(screen.getByRole('button', { name: 'Пробное интервью' }));
    expect(screen.getByRole('combobox', { name: 'Набор вопросов' })).toHaveValue('selection');
    expect(screen.getByText(/В сессии: 1 вопрос/)).toBeVisible();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Формат интервью' }), 'scenario');
    expect(screen.getByRole('combobox', { name: 'Профиль собеседования' })).toHaveValue('go');
  });

  it('shows a linked exercise even when the plan excludes its language', async () => {
    await renderKnowledgeBasePage('/live-coding?track=rust&question=coding-pair');
    expect(screen.getByRole('combobox', { name: 'План подготовки' })).toHaveValue('');
    expect(
      screen.getByRole('button', { name: /Показать ответ: Найдите два разных индекса/ }),
    ).toHaveAttribute('aria-expanded', 'true');
  });
});
