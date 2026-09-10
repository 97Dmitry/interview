import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { useProgressStore } from '@/entities/question';

import { QuestionStatusControl } from './QuestionStatusControl';

describe('QuestionStatusControl', () => {
  beforeEach(() => {
    useProgressStore.getState().clearProgress();
    localStorage.clear();
  });

  it('marks a question as mastered', async () => {
    const user = userEvent.setup();
    render(<QuestionStatusControl questionId="javascript-event-loop" />);

    await user.click(screen.getByRole('radio', { name: 'Изучено' }));

    expect(useProgressStore.getState().statuses['javascript-event-loop']).toBe('mastered');
  });

  it('shows learning for a question without a persisted status', () => {
    render(<QuestionStatusControl questionId="javascript-event-loop" compact />);

    expect(screen.getByRole('radio', { name: 'Изучаю' })).toBeChecked();
  });
});
