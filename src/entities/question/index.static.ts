// Build-time entry point: the browser API also imports React, CSS and storage.
import { topics } from './content/topics';

export const topicIds = topics.map(({ id }) => id);
