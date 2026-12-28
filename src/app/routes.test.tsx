import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
  type AnyRouter,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useProgressStore } from '@/entities/question';

import { getRouterOptions } from './routes';

const renderAt = async (initialUrl: string, basepath = '/'): Promise<AnyRouter> => {
  const router = createRouter({
    ...getRouterOptions(basepath),
    history: createMemoryHistory({ initialEntries: [initialUrl] }),
  });

  render(<RouterProvider router={router} />);
  await screen.findByRole('heading', { name: 'База знаний' });

  return router;
};

describe('routes', () => {
  beforeEach(() => {
    useProgressStore.getState().clearProgress();
    localStorage.clear();
  });

  it('redirects the root to the first topic', async () => {
    const router = await renderAt('/');

    expect(router.state.location.pathname).toBe('/backend');
    expect(screen.getByRole('heading', { level: 2, name: 'Backend' })).toBeInTheDocument();
  });

  it('renders the topic named in the path', async () => {
    await renderAt('/react');

    expect(screen.getByRole('heading', { level: 2, name: 'React' })).toBeInTheDocument();
  });

  it('shows a not found state for an unknown topic', async () => {
    await renderAt('/unknown-topic');

    expect(screen.getByText('Тема не найдена')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Темы' })).not.toBeInTheDocument();
  });

  it('keeps the root redirect and topic links under the public project path', async () => {
    const router = await renderAt('/interview/', '/interview/');

    expect(router.history.location.pathname).toBe('/interview/backend/');
    expect(screen.getByRole('link', { name: /^JavaScript/ })).toHaveAttribute(
      'href',
      '/interview/javascript/',
    );
  });

  it('restores a question and its plan from a static topic directory', async () => {
    const router = await renderAt(
      '/interview/go/?track=go&question=go-slice-capacity',
      '/interview/',
    );

    expect(router.state.location.search).toEqual({ track: 'go', question: 'go-slice-capacity' });
    expect(
      document.querySelector('#question-go-slice-capacity [aria-expanded="true"]'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Live coding/ })).toHaveAttribute(
      'href',
      '/interview/live-coding/?track=go',
    );
  });

  it('keeps the recovery link on the public project site', async () => {
    await renderAt('/interview/unknown-topic/', '/interview/');

    expect(screen.getByRole('link', { name: 'Открыть первую тему' })).toHaveAttribute(
      'href',
      '/interview/backend/',
    );
  });
});
