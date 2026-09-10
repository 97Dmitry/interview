import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
  type AnyRouter,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useProgressStore } from '@/entities/question';

import { routeTree } from './routes';

const renderAt = async (initialUrl: string): Promise<AnyRouter> => {
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [initialUrl] }),
    routeTree,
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
});
