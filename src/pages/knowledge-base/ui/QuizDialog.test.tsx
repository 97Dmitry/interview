import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { useProgressStore } from '@/entities/question';

import { catalog, filterTopics } from '../model/knowledge-base';
import { QuizDialog } from './QuizDialog';

const selection = filterTopics(catalog, {
  query: 'Golang base[:2]',
  filter: 'all',
  statuses: {},
});
const button = (name: string) => screen.getByRole('button', { name });

describe('quiz', () => {
  beforeEach(() => {
    useProgressStore.getState().clearProgress();
  });

  it('explains the chosen error, hides the lesson until grading and retries without changing progress', async () => {
    const user = userEvent.setup();
    useProgressStore.getState().setStatus('go-slice-capacity', 'mastered');
    render(<QuizDialog plan={undefined} selection={selection} />);
    await user.click(button('Тест с проверкой'));
    expect(
      await screen.findByText(/В сессии: 1 вопрос без повторов/, {}, { timeout: 3000 }),
    ).toBeVisible();
    expect(screen.queryByRole('combobox', { name: 'Время на вопрос' })).not.toBeInTheDocument();
    await user.click(button('Начать тест'));
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(button('Проверить ответ')).toBeDisabled();
    expect(screen.queryByText(/Верный ответ/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Открыть разбор/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: '9 и 9' }));
    await user.click(button('Проверить ответ'));
    expect(screen.getByText('Неверно')).toBeVisible();
    expect(screen.getByText(/без ограничения ёмкости/)).toBeVisible();
    expect(screen.getByText('Верный ответ: 2 и 9')).toBeVisible();
    expect(screen.getByText(/Третий индекс ограничил/)).toBeVisible();
    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Открыть разбор/ }));
    expect(screen.getByText(/part := base\[:2\]/)).toBeVisible();
    await user.click(button('Результат теста'));
    expect(screen.getByText(/Верно: 0 из 1/)).toBeVisible();
    expect(useProgressStore.getState().bookmarks).toEqual([]);
    await user.click(button('Добавить в закладки'));
    expect(useProgressStore.getState().bookmarks).toEqual(['go-slice-capacity']);
    expect(button('В закладках')).toBeDisabled();
    expect(useProgressStore.getState().statuses).toEqual({ 'go-slice-capacity': 'mastered' });
    await user.click(button('Повторить ошибки · 1'));
    expect(button('Проверить ответ')).toBeDisabled();
    expect(screen.queryByText(/part := base\[:2\]/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: '2 и 9' }));
    await user.click(button('Проверить ответ'));
    expect(screen.getByText('Верно')).toBeVisible();
    await user.click(button('Результат теста'));
    expect(screen.getByText(/Верно: 1 из 1/)).toBeVisible();
    expect(screen.queryByRole('button', { name: /Повторить ошибки/ })).not.toBeInTheDocument();
    await user.click(button('Другой тест'));
    await user.click(button('Отмена'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('offers another source without silently widening an empty selection', async () => {
    const user = userEvent.setup();
    render(<QuizDialog plan={undefined} selection={[]} />);
    await user.click(button('Тест с проверкой'));
    expect(await screen.findByText(/Нет заданий с проверкой/, {}, { timeout: 3000 })).toBeVisible();
    expect(button('Начать тест')).toBeDisabled();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Набор вопросов' }), 'catalog');
    expect(button('Начать тест')).toBeEnabled();
    await user.click(button('Начать тест'));
    expect(screen.getByText('Вопрос 1 из 5')).toBeVisible();
  });
});
