import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { useProgressStore } from '@/entities/question';

import { ReviewDialog } from './ReviewDialog';

describe('ReviewDialog', () => {
  beforeEach(() => {
    useProgressStore.getState().clearProgress();
    localStorage.clear();
  });

  it('walks through a stable queue without showing an answer upfront', async () => {
    const user = userEvent.setup();
    render(
      <ReviewDialog
        onOpenChange={() => undefined}
        open
        queue={['javascript-event-loop', 'javascript-closures']}
      />,
    );

    expect(screen.getByText('Вопрос 1 из 2')).toBeInTheDocument();
    expect(screen.getByText(/queueMicrotask\(\(\) =>/)).toBeVisible();
    expect(screen.queryByText(/Результат: A, E, C, D, B/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Показать ответ' }));
    expect(screen.getByText(/Результат: A, E, C, D, B/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Отметить изученным' }));

    expect(useProgressStore.getState().statuses['javascript-event-loop']).toBe('mastered');
    expect(screen.getByText('Вопрос 2 из 2')).toBeInTheDocument();
    expect(
      screen.queryByText('Как event loop в браузере упорядочивает задачи и микрозадачи?'),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Подвести итог сейчас' }));
    expect(screen.getByText(/Без оценки: 1/)).toBeVisible();
    expect(useProgressStore.getState().statuses).toEqual({ 'javascript-event-loop': 'mastered' });
  });

  it('saves only the questions explicitly left in learning when finishing early', async () => {
    const user = userEvent.setup();
    render(
      <ReviewDialog
        open
        onOpenChange={() => undefined}
        queue={['javascript-event-loop', 'javascript-closures']}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Показать ответ' }));
    await user.click(screen.getByRole('button', { name: 'Оставить в изучении' }));
    await user.click(screen.getByRole('button', { name: 'Подвести итог сейчас' }));
    expect(useProgressStore.getState().bookmarks).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Добавить в закладки' }));
    expect(useProgressStore.getState().bookmarks).toEqual(['javascript-event-loop']);
  });
});
