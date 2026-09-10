import { z } from 'zod';

import { questionFilters } from './knowledge-base';

/**
 * The topic route path. The route itself is declared in the app layer, but the
 * page reads its params through the same literal, so it lives next to the schema.
 */
export const topicRoutePath = '/$topicId';

/**
 * The URL comes from outside, so it is validated like any other untrusted input.
 * `catch` instead of a throwing parse: a broken param degrades to its default
 * rather than dropping the route into an error boundary. `undefined` means both
 * "the default value" and "remove the param from the URL".
 */
export const knowledgeBaseSearchSchema = z.object({
  question: z.string().optional().catch(undefined),
  q: z.string().optional().catch(undefined),
  filter: z.enum(questionFilters).optional().catch(undefined),
});

export type KnowledgeBaseSearch = z.infer<typeof knowledgeBaseSearchSchema>;
