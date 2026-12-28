import { describe, expect, it } from 'vitest';

import { knowledgeBaseSearchSchema } from './search-params';

describe('catalog URL', () => {
  it('restores a scoped plan and level', () => {
    const search = {
      q: 'append',
      question: 'go-slice-capacity',
      filter: 'learning',
      track: 'go',
      scope: 'all',
      level: 'intermediate',
    };
    expect(knowledgeBaseSearchSchema.parse(search)).toEqual(search);
  });

  it('discards invalid fields independently and drops unrelated input', () => {
    const input = {
      q: 'SELECT',
      track: 'other',
      scope: 1,
      level: ['advanced'],
      filter: false,
      question: {},
      draft: 'private',
    };
    expect(knowledgeBaseSearchSchema.parse(input)).toEqual({ q: 'SELECT' });
  });
});
