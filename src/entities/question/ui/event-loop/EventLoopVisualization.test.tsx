import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { EventLoopVisualization } from './EventLoopVisualization';

describe('EventLoopVisualization', () => {
  it('moves through the scenario and can restart it', async () => {
    const user = userEvent.setup();
    render(<EventLoopVisualization />);

    expect(screen.getByText('Шаг 1 из 9')).toBeInTheDocument();
    expect(screen.getByText('Запуск скрипта')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Следующий шаг' }));
    expect(screen.getByText('Шаг 2 из 9')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Сначала' }));
    expect(screen.getByText('Шаг 1 из 9')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Назад' })).toBeDisabled();
  });
});
