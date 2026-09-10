import { render, screen } from '@testing-library/react';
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

  it('reserves an explicitly named slot for the event loop visualization', () => {
    const { container } = render(
      <AnswerContent blocks={[{ kind: 'visualization', visualization: 'event-loop' }]} />,
    );

    expect(container.querySelector('[data-visualization="event-loop"]')).toHaveTextContent(
      'Интерактивная схема загружается…',
    );
  });
});
