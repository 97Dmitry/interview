import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { useProgressStore } from '@/entities/question';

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
    const statusControl = screen.getByRole('radiogroup', { name: 'Статус вопроса' });
    await user.click(within(statusControl).getByRole('radio', { name: 'Изучено' }));
    await user.click(within(filterControl).getByRole('radio', { name: 'Изучено' }));

    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(useProgressStore.getState().statuses['javascript-event-loop']).toBe('mastered');
  });
});
