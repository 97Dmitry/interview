import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { useProgressStore } from '@/entities/question';

import { App } from './App';
import { useThemeStore } from './model/theme';

describe('App', () => {
  beforeEach(() => {
    useProgressStore.getState().clearProgress();
    localStorage.clear();
  });

  it('renders the knowledge base page', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'База знаний' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Темы' })).toBeInTheDocument();
  });

  it('shows the overall progress in the application shell', () => {
    render(<App />);

    act(() => {
      useProgressStore.getState().setStatus('javascript-event-loop', 'mastered');
    });

    expect(screen.getByText('1 из 50 изучено')).toBeInTheDocument();
  });
});

describe('theme control', () => {
  beforeEach(() => {
    useThemeStore.setState({ theme: 'system' });
    delete document.documentElement.dataset.theme;
  });

  it('cycles the appearance preference and applies it to the document', async () => {
    const user = userEvent.setup();
    render(<App />);

    const control = () => screen.getByRole('button', { name: /^Тема:/ });

    expect(control()).toHaveAccessibleName(/Тема: системная/);

    await user.click(control());
    expect(control()).toHaveAccessibleName(/Тема: светлая/);
    expect(document.documentElement.dataset.theme).toBe('light');

    await user.click(control());
    expect(control()).toHaveAccessibleName(/Тема: тёмная/);
    expect(document.documentElement.dataset.theme).toBe('dark');

    await user.click(control());
    expect(control()).toHaveAccessibleName(/Тема: системная/);
  });
});
