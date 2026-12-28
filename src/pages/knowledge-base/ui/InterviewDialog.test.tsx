import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useProgressStore } from '@/entities/question';

import { catalog, filterTopics } from '../model/knowledge-base';
import { getPlan } from '../model/study-plans';
import { InterviewDialog } from './InterviewDialog';

const selection = filterTopics(catalog, {
  query: 'Golang base[:2]',
  filter: 'all',
  statuses: {},
});
const button = (name: string) => screen.getByRole('button', { name });
const field = (name: string) => screen.getByRole('combobox', { name });

describe('mock interview', () => {
  beforeEach(() => {
    useProgressStore.getState().clearProgress();
    localStorage.clear();
  });

  afterEach(() => vi.useRealTimers());

  it('runs the selected role from introduction to closing questions and reviews it stage by stage', async () => {
    const user = userEvent.setup();
    render(
      <InterviewDialog onClose={vi.fn<() => void>()} plan={getPlan('go')} selection={selection} />,
    );
    await user.selectOptions(field('Формат интервью'), 'scenario');
    expect(field('Профиль собеседования')).toHaveValue('go');
    expect(screen.getByText(/Практика · Live coding/)).toBeVisible();
    expect(screen.queryByRole('combobox', { name: 'Сложность' })).not.toBeInTheDocument();
    await user.click(button('Начать интервью'));
    expect(screen.getByText('Знакомство')).toBeVisible();
    expect(screen.getByRole('timer')).toHaveTextContent('1:00');
    await user.click(screen.getByText('Уточнение интервьюера'));
    expect(screen.getByText('Что рассказать без коммерческого опыта?')).toBeVisible();
    expect(screen.queryByText(/Возьмите курсовую/)).not.toBeInTheDocument();
    await user.type(screen.getByRole('textbox'), 'Мой проект');
    for (const [section, time] of [
      ['Техническая секция · Go', '4:00'],
      ['Техническая секция · Backend', '4:00'],
      ['Практика · Live coding', '15:00'],
      ['Опыт работы', '4:00'],
      ['Вопросы команде', '2:00'],
    ] as const) {
      await user.click(button('Следующий вопрос'));
      expect(screen.getByText(section)).toBeVisible();
      expect(screen.getByRole('timer')).toHaveTextContent(time);
    }
    await user.click(button('Перейти к разбору'));
    expect(screen.getByText('Мой проект')).toBeVisible();
    expect(screen.getByText(/Понятны ваша специализация/)).toBeVisible();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    await user.click(button('Нужно повторить'));
    expect(screen.getByText(/Дали прямой ответ/)).toBeVisible();
    expect(useProgressStore.getState().statuses).toEqual({});
  });

  it('compares a private draft, waits for an explicit rating and retries only the missed question', async () => {
    const user = userEvent.setup();
    const close = vi.fn<() => void>();
    render(<InterviewDialog onClose={close} plan={undefined} selection={selection} />);

    expect(screen.getByText(/В сессии: 1 вопрос без повторов/)).toBeVisible();
    await user.click(button('Начать интервью'));
    expect(screen.getByText('Вопрос 1 из 1')).toBeVisible();
    expect(screen.getByText(/part := base\[:2\]/)).toBeVisible();
    expect(screen.queryByText('Разбор')).not.toBeInTheDocument();
    const draft = 'Ответ для сравнения';
    await user.type(screen.getByRole('textbox'), draft);
    await user.click(button('Закрыть сессию'));
    expect(screen.getByRole('alertdialog')).toHaveTextContent('будут потеряны');
    expect(button('Продолжить интервью')).toHaveFocus();
    await user.click(button('Продолжить интервью'));
    expect(close).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toHaveValue(draft);
    await user.click(button('Перейти к разбору'));
    expect(screen.getByText(draft)).toBeVisible();
    expect(screen.getByText('Разбор')).toBeVisible();
    expect(useProgressStore.getState().statuses).toEqual({});

    await user.keyboard('{Escape}');
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Прервать разбор?');
    await user.click(button('Продолжить разбор'));
    expect(screen.getByText(draft)).toBeVisible();
    expect(close).not.toHaveBeenCalled();

    await user.click(button('Нужно повторить'));
    expect(screen.getByText(/изучено 0 из 1/)).toBeVisible();
    await user.click(button('Повторить сложные · 1'));
    expect(screen.queryByText(draft)).not.toBeInTheDocument();
    expect(screen.queryByText('Разбор')).not.toBeInTheDocument();
    await user.click(button('Показать ответ'));
    await user.click(button('Отметить изученным'));
    expect(screen.getByText(/изучено 1 из 1/)).toBeVisible();
    expect(useProgressStore.getState().statuses).toEqual({ 'go-slice-capacity': 'mastered' });
    expect(JSON.stringify(localStorage)).not.toContain(draft);
    expect(JSON.stringify(sessionStorage)).not.toContain(draft);
    await user.click(button('Закрыть'));
    expect(close).toHaveBeenCalledOnce();
  });

  it('prevents an empty session and resets the level on a change of source', async () => {
    const user = userEvent.setup();
    render(
      <InterviewDialog
        onClose={vi.fn<() => void>()}
        plan={getPlan('rust')}
        selection={selection}
      />,
    );
    expect(field('Набор вопросов')).toHaveValue('rust');
    await user.selectOptions(field('Набор вопросов'), 'selection');
    await user.selectOptions(field('Сложность'), 'basic');
    expect(button('Начать интервью')).toBeDisabled();
    expect(screen.getByText(/Подходящих вопросов нет/)).toBeVisible();
    await user.selectOptions(field('Набор вопросов'), 'catalog');
    expect(field('Сложность')).toHaveValue('');
    expect(button('Начать интервью')).toBeEnabled();
  });

  it('ends early with exactly the questions seen, keeping each response with its prompt', async () => {
    const user = userEvent.setup();
    render(<InterviewDialog onClose={vi.fn<() => void>()} plan={undefined} selection={catalog} />);
    await user.selectOptions(field('Лимит вопросов'), '3');
    await user.click(button('Начать интервью'));
    const firstTitle = screen.getByRole('heading', { level: 1 }).textContent;
    await user.type(screen.getByRole('textbox'), 'Первый ответ');
    await user.click(button('Следующий вопрос'));
    const secondTitle = screen.getByRole('heading', { level: 1 }).textContent;
    expect(secondTitle).not.toBe(firstTitle);
    expect(screen.getByRole('textbox')).toHaveValue('');
    await user.click(button('Завершить и разобрать'));
    expect(screen.getByText('Вопрос 1 из 2')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(firstTitle);
    expect(screen.getByText('Первый ответ')).toBeVisible();
    await user.click(button('Отметить изученным'));
    expect(screen.getByText('Вопрос 2 из 2')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(secondTitle);
    expect(screen.getByText('Ответ не записан')).toBeVisible();
  });

  it('warns when time expires without discarding a response or grading it', async () => {
    const user = userEvent.setup();
    render(
      <InterviewDialog onClose={vi.fn<() => void>()} plan={undefined} selection={selection} />,
    );
    await user.selectOptions(field('Время на вопрос'), '60');
    vi.useFakeTimers();
    act(() => button('Начать интервью').click());
    expect(screen.getByRole('timer')).toHaveTextContent('1:00');
    act(() => {
      vi.advanceTimersByTime(59000);
    });
    expect(screen.getByRole('timer')).toHaveTextContent('0:01');
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('Время вышло')).toBeVisible();
    expect(screen.getByRole('textbox')).toBeEnabled();
    expect(button('Перейти к разбору')).toBeEnabled();
    expect(useProgressStore.getState().statuses).toEqual({});
  });
});
