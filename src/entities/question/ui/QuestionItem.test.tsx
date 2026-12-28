import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { QuestionItem } from './QuestionItem';

const question = {
  id: 'example-question',
  level: 'basic',
  title: 'Что проверяет этот вопрос?',
  summary: 'Краткий контекст вопроса.',
  answer: [{ kind: 'paragraph', text: 'Полный ответ.' }],
} as const;

describe('QuestionItem', () => {
  it('reveals the answer without nesting the status control into the trigger', async () => {
    const user = userEvent.setup();
    render(
      <QuestionItem index={1} question={question} statusControl={<button>status slot</button>} />,
    );

    const answerTrigger = screen.getByRole('button', { name: /Показать ответ/ });
    const statusControl = screen.getByRole('button', { name: 'status slot' });

    expect(answerTrigger).not.toContainElement(statusControl);
    expect(screen.queryByText('Полный ответ.')).not.toBeInTheDocument();

    await user.click(answerTrigger);

    expect(screen.getByText('Полный ответ.')).toBeVisible();
    expect(answerTrigger).toHaveAttribute('aria-expanded', 'true');
  });
});
