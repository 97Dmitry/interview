import { z } from 'zod';

import { questionStatuses } from './question';

export const progressStorageVersion = 1;

export const persistedProgressSchema = z.object({
  state: z.object({
    statuses: z.record(z.string(), z.enum(questionStatuses)),
    // Older v1 snapshots only contain statuses. Corrupt bookmarks must not erase them.
    bookmarks: z.array(z.string()).catch([]),
  }),
  version: z.literal(progressStorageVersion),
});
