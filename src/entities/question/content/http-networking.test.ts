import { describe, expect, it } from 'vitest';

import { httpNetworkingTopic } from './http-networking';

describe('httpNetworkingTopic', () => {
  it('contains five complete and uniquely identified questions', () => {
    expect(httpNetworkingTopic.questions).toHaveLength(5);
    expect(new Set(httpNetworkingTopic.questions.map(({ id }) => id)).size).toBe(5);
    expect(
      httpNetworkingTopic.questions.every(
        ({ summary, answer }) => summary.length >= 40 && answer.length >= 2,
      ),
    ).toBe(true);
  });
});
