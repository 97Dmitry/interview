import { z } from 'zod';

import { questionStatuses } from './question';

export const progressStorageVersion = 1;

export const persistedProgressSchema = z.object({
  state: z.object({
    statuses: z.record(z.string(), z.enum(questionStatuses)),
  }),
  version: z.literal(progressStorageVersion),
});
