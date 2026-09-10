import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useProgressStore } from '@/entities/question';

import { App } from './App';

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
