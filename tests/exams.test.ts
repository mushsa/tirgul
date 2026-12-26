/** Gate 2: forty exams in a row, per test and level, and the no-repeat rule. */
import { describe, expect, it } from 'vitest';
import { allTests } from '../content/index.ts';
import { MIN_EXAM } from '../src/engine/exam.ts';
import type { ExamLevel, TestDef } from '../src/engine/types.ts';
import { capacity, PLANS, simulate } from './support/simulate.ts';

const EXAMS = 40;
/** Ported as it was, with too few questions. It may repeat, but only once nothing new is left. */
const REPEATS_WITHIN_40 = ['g5-english'];

for (const test of allTests) {
  const topics = Object.keys(test.quota);
  describe.each(PLANS)(`${test.id}, level %s`, (plan) => {
    const runs = simulate(test, plan, EXAMS), holds = capacity(test, runs);
    it('never repeats a question while new ones are left', () => {
      expect(runs.map((r) => r.repeats)).toEqual(runs.map((r) => r.reused));
      if (!REPEATS_WITHIN_40.includes(test.id)) expect(holds.repeat).toBeNull();
    });
    it.skipIf(test.stage === 'short')('gives 15 full exams, every topic at its quota', () => {
      expect(holds.full ?? EXAMS, JSON.stringify(holds.topics)).toBeGreaterThanOrEqual(15);
    });
    it('goes topic by topic, easy to hard', () => {
      for (const { questions } of runs) {
        const rank = questions.map((q) => topics.indexOf(q.topic) * 10 + q.level);
        expect(rank).toEqual(rank.slice().sort((a, b) => a - b));
      }
    });
  });
}

it('a hard exam avoids easy questions', () => {
  const [t] = allTests;
  const easy = (level: ExamLevel) => simulate(t!, level, 15).flatMap((r) => r.questions).filter((q) => q.level === 1).length;
  expect(easy('hard')).toBeLessThan(easy('same'));
});

it('when content runs out: shortens first, then reuses the oldest question', () => {
  const kinds = Array.from({ length: 10 }, (_, i) => ({
    id: `k${i}`, topic: 't', level: 1 as const, type: 'num' as const,
    // Kinds 0 and 1 have a single version; the rest have two.
    make: (r: { int(a: number, b: number): number }) => ({ text: `${i < 2 ? 0 : r.int(0, 1)}`, answer: 1, hints: ['a', 'b', 'c'] as const, solution: 'd' }),
  }));
  const test: TestDef = { id: 'tiny', pupil: 'g5', subject: 'math', title: 'tiny', minutes: 1, stage: 'ready', topics: { t: 't' }, quota: { t: 10 }, kinds };
  const [first, second, third] = simulate(test, 'same', 3);
  expect([first!.questions.length, first!.repeats]).toEqual([10, 0]);
  expect([second!.questions.length, second!.repeats]).toEqual([MIN_EXAM, 0]);
  expect(third!.questions.length).toBe(MIN_EXAM);
  expect(third!.repeats).toBe(MIN_EXAM);
  // The oldest come back first: both single-version kinds were last seen in exam 1.
  expect(third!.questions.map((i) => i.id)).toEqual(expect.arrayContaining(['k0', 'k1']));
});
