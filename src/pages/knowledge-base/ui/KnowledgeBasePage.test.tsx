import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { questionIds, useProgressStore, type ProgressState } from '@/entities/question';

import { KnowledgeBasePage } from './KnowledgeBasePage';

describe('KnowledgeBasePage', () => {
  beforeEach(() => {
    useProgressStore.getState().clearProgress();
    localStorage.clear();
  });

  it('browses, searches and filters the catalog while updating progress', async () => {
    const user = userEvent.setup();
    render(<KnowledgeBasePage />);

    const topicNavigation = screen.getByRole('navigation', { name: 'Темы' });
    expect(within(topicNavigation).getAllByRole('button')).toHaveLength(10);
    expect(screen.getAllByRole('article')).toHaveLength(5);

    await user.click(within(topicNavigation).getByRole('button', { name: /JavaScript/ }));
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
    render(<KnowledgeBasePage />);

    await user.click(screen.getByRole('button', { name: 'Повторить 50' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Вопрос 1 из 50')).toBeInTheDocument();
  });

  it('does not open an empty review when every question is mastered', () => {
    const statuses: ProgressState['statuses'] = {};

    for (const questionId of questionIds) {
      statuses[questionId] = 'mastered';
    }

    useProgressStore.setState({ statuses });
    render(<KnowledgeBasePage />);

    expect(screen.getByText('Все вопросы изучены')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
