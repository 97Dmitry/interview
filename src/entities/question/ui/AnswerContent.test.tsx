import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { AnswerContent } from './AnswerContent';

describe('AnswerContent', () => {
  it('renders every textual answer block semantically', () => {
    render(
      <AnswerContent
        blocks={[
          { kind: 'paragraph', text: 'Описание' },
          { kind: 'list', items: ['Первый пункт', 'Второй пункт'] },
          { kind: 'code', language: 'javascript', code: 'const ready = true;' },
          { kind: 'note', tone: 'warning', text: 'Проверяйте границы.' },
        ]}
      />,
    );

    expect(screen.getByText('Описание')).toBeInTheDocument();
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByText('const ready = true;')).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent('Проверяйте границы.');
  });

  it('loads the event loop visualization into an explicitly named slot', async () => {
    const { container } = render(
      <AnswerContent blocks={[{ kind: 'visualization', visualization: 'event-loop' }]} />,
    );

    expect(container.querySelector('[data-visualization="event-loop"]')).toBeInTheDocument();
    expect(await screen.findByText('Шаг 1 из 9')).toBeInTheDocument();
    const user = userEvent.setup();
    const next = screen.getByRole('button', { name: 'Следующий шаг' });
    for (let index = 1; index < 6; index++) await user.click(next);
    const diagram = screen.getByLabelText('Состояние event loop');
    expect(diagram).toHaveTextContent('Promise reaction → C queueMicrotask → D');
    expect(diagram).toHaveTextContent('timer callback → B');
    expect(diagram).toHaveTextContent('A, E');
    for (let index = 6; index < 9; index++) await user.click(next);
    expect(diagram).toHaveTextContent('A, E, C, D, B');
    expect(next).toBeDisabled();
  });

  it('steps through a worked example without running the displayed operations', async () => {
    const user = userEvent.setup();
    render(
      <AnswerContent
        blocks={[
          {
            kind: 'trace',
            title: 'Два вызова',
            steps: [
              ['a()', 'a: 1', 'Первый вызов'],
              ['b()', 'b: 1', 'Другое окружение'],
              ['a()', 'a: 2', 'Повторный вызов'],
            ],
          },
        ]}
      />,
    );
    const back = screen.getByRole('button', { name: 'Назад' });
    const next = screen.getByRole('button', { name: 'Следующий шаг' });
    expect(back).toBeDisabled();
    expect(screen.getByText('a: 1')).toBeVisible();
    await user.click(next);
    expect(screen.getByText('Другое окружение')).toBeVisible();
    await user.click(next);
    expect(screen.getByText('a: 2')).toBeVisible();
    expect(next).toBeDisabled();
    await user.click(back);
    expect(screen.getByText('b: 1')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Сначала' }));
    expect(back).toBeDisabled();
    expect(screen.getByText('Шаг 1 из 3')).toBeVisible();
  });
});
