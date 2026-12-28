import { describe, expect, it } from 'vitest';

import { questionIds, type ProgressState } from '@/entities/question';

import { catalog } from './knowledge-base';
import { catalogSections, getNextTopic, getPlan, studyPlans } from './study-plans';

describe('study plans', () => {
  it('places each catalog topic in exactly one section', () => {
    const ids = catalogSections.flatMap((section) => section.topics.map((topic) => topic.id));
    expect(ids.toSorted()).toEqual(catalog.map(({ id }) => id).toSorted());
  });

  it('offers distinct named plans with valid, non-empty steps and no duplicate questions', () => {
    expect(new Set(studyPlans.map(({ id }) => id)).size).toBe(studyPlans.length);
    for (const plan of studyPlans) {
      expect(getPlan(plan.id)).toBe(plan);
      expect(plan.topics.length).toBeGreaterThan(1);
      const ids = plan.topics.flatMap((step) => {
        expect(step.questions.length).toBeGreaterThan(0);
        return step.questions.map(({ id }) => id);
      });
      expect(ids.every((id) => questionIds.has(id))).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
    }
    expect(getPlan('not-a-plan')).toBeUndefined();
  });

  it('offers live coding solutions only in the languages of each developer role', () => {
    const languages = {
      frontend: ['javascript', 'typescript'],
      node: ['javascript', 'typescript'],
      go: ['go'],
      rust: ['rust'],
      dotnet: ['csharp'],
      python: ['python'],
      java: ['java'],
      data: ['python'],
      ml: ['python'],
    };
    for (const [planId, expected] of Object.entries(languages)) {
      const step = getPlan(planId)?.topics.find(({ id }) => id === 'live-coding');
      const actual = step?.questions.flatMap(({ answer }) =>
        answer.flatMap((part) => (part.kind === 'code' ? [part.language] : [])),
      );
      expect(new Set(actual)).toEqual(new Set(expected));
      expect(actual).toHaveLength(expected.length * 3);
    }
  });

  it('resumes at the first incomplete topic using shared question statuses', () => {
    const steps = getPlan('rust')?.topics ?? [];
    const statuses: ProgressState['statuses'] = {};
    expect(getNextTopic(steps, statuses)?.id).toBe('rust');
    for (const { id } of steps[0]?.questions ?? []) statuses[id] = 'mastered';
    expect(getNextTopic(steps, statuses)).toBe(steps[1]);
    for (const step of steps) {
      for (const { id } of step.questions) statuses[id] = 'mastered';
    }
    expect(getNextTopic(steps, statuses)).toBeUndefined();
  });
});
