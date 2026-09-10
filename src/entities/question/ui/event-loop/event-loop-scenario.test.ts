import { describe, expect, it } from 'vitest';

import { eventLoopSteps } from './event-loop-scenario';

describe('event loop scenario', () => {
  it('finishes with synchronous output, microtasks and then the timer', () => {
    expect(eventLoopSteps[0]?.output).toEqual([]);
    expect(eventLoopSteps.at(-1)?.output).toEqual(['A', 'E', 'C', 'D', 'B']);
    expect(eventLoopSteps.map(({ id }) => id)).toEqual([
      'script-start',
      'log-a',
      'schedule-timer',
      'schedule-promise',
      'schedule-microtask',
      'log-e',
      'run-promise',
      'run-microtask',
      'run-timer',
    ]);
  });
});
