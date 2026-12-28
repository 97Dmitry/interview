import { describe, expect, it } from 'vitest';

import { questionIds } from '@/entities/question';

import { createScenario, getScenarioSchedule } from './interview-scenario';
import { studyPlans } from './study-plans';

describe('role interview', () => {
  it.each(studyPlans)(
    'offers six distinct stages and uses only relevant technical questions for $id',
    (plan) => {
      const schedule = getScenarioSchedule(plan);
      const stages = createScenario(schedule, true);
      expect(stages.map(({ seconds }) => seconds)).toEqual([60, 240, 240, 900, 240, 120]);
      expect(stages[0]?.id).toBe('interview-intro');
      expect(stages[4]?.id).toMatch(/^behavioral-/u);
      expect(stages[5]?.id).toBe('interview-manager');
      const pool = schedule.flatMap(({ candidates }) => candidates);
      expect(new Set(pool).size).toBe(pool.length);
      expect(pool.every((id) => questionIds.has(id))).toBe(true);
      const planIds = new Set(
        plan.topics.flatMap(({ questions }) => questions.map(({ id }) => id)),
      );
      expect(
        schedule.slice(1, 4).every(({ candidates }) => candidates.every((id) => planIds.has(id))),
      ).toBe(true);
      expect(
        stages.every(
          ({ id, criteria }, index) =>
            schedule[index]?.candidates.includes(id) && criteria.length > 60,
        ),
      ).toBe(true);
      expect(createScenario(schedule, false).every(({ seconds }) => seconds === 0)).toBe(true);
    },
  );
});
