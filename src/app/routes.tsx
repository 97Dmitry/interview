import {
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  redirect,
} from '@tanstack/react-router';

import { isTopicId, topics } from '@/entities/question';
import {
  knowledgeBaseSearchSchema,
  KnowledgeBasePage,
  topicRoutePath,
} from '@/pages/knowledge-base';

import { App } from './App';
import { TopicNotFound } from './TopicNotFound';

const rootRoute = createRootRoute({
  component: App,
  notFoundComponent: TopicNotFound,
});

/**
 * A canonical URL always names a topic, so the root redirects to the first one.
 * `replace` keeps `/` out of the history, otherwise the back button would land
 * the reader in the redirect again.
 */
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({
      params: { topicId: topics[0].id },
      replace: true,
      to: topicRoutePath,
    });
  },
});

const topicRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: topicRoutePath,
  validateSearch: knowledgeBaseSearchSchema,
  beforeLoad: ({ params }) => {
    if (!isTopicId(params.topicId)) {
      throw notFound();
    }
  },
  component: KnowledgeBasePage,
});

export const routeTree = rootRoute.addChildren([indexRoute, topicRoute]);

export const getRouterOptions = (basepath: string) =>
  ({
    basepath,
    routeTree,
    // Project sites serve each topic from its own directory. Link directly to
    // that URL so a refresh never needs the host to redirect the query string.
    trailingSlash: basepath === '/' ? 'never' : 'always',
  }) as const;

export const router = createRouter(getRouterOptions(import.meta.env.BASE_URL));

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
