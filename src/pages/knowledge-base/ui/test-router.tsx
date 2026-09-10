import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';

import { knowledgeBaseSearchSchema, topicRoutePath } from '../model/search-params';
import { KnowledgeBasePage } from './KnowledgeBasePage';

/**
 * The page's test environment: a minimal route tree with the same path and the
 * same search schema as the app layer. The route contract itself (the redirect
 * from `/`, an unknown topic) is covered by `src/app/routes.test.tsx`.
 */
const rootRoute = createRootRoute();

const topicRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: topicRoutePath,
  validateSearch: knowledgeBaseSearchSchema,
  component: KnowledgeBasePage,
});

const routeTree = rootRoute.addChildren([topicRoute]);

export const renderKnowledgeBasePage = async (initialUrl = '/backend') => {
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [initialUrl] }),
    routeTree,
  });

  render(<RouterProvider router={router} />);
  await screen.findByRole('navigation', { name: 'Темы' });

  return router;
};
