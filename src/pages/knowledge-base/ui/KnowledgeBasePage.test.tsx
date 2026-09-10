import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { questionIds, useProgressStore, type ProgressState } from '@/entities/question';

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
    expect(within(topicNavigation).getAllByRole('link')).toHaveLength(10);
    expect(screen.getAllByRole('article')).toHaveLength(5);

    await user.click(within(topicNavigation).getByRole('link', { name: /JavaScript/ }));
    await user.type(screen.getByRole('searchbox', { name: 'Поиск по вопросам' }), 'event loop');

    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(
      screen.getByText('Как event loop выполняет синхронный код, microtasks и tasks?'),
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

    await user.click(screen.getByRole('button', { name: 'Повторить 50' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Вопрос 1 из 50')).toBeInTheDocument();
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

  it('falls back to defaults when the URL carries an unusable filter', async () => {
    await renderKnowledgeBasePage('/javascript?filter=whatever');

    const filterControl = screen.getByRole('radiogroup', { name: 'Фильтр вопросов' });
    expect(within(filterControl).getByRole('radio', { name: 'Все' })).toBeChecked();
    expect(screen.getAllByRole('article')).toHaveLength(5);
  });
});
