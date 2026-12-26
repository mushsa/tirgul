/** Gate 2: forty exams in a row, per test and level, and the no-repeat rule. */
import { describe, expect, it } from 'vitest';
import { allTests } from '../content/index.ts';
import { MIN_EXAM, newHistory, pickExam, remember } from '../src/engine/exam.ts';
import { buildAll, signature } from '../src/engine/question.ts';
import { makeRng } from '../src/engine/rng.ts';
import type { ExamLevel, TestDef } from '../src/engine/types.ts';

const EXAMS = 40;

function simulate(test: TestDef, level: ExamLevel, count: number) {
  const history = newHistory(), random = makeRng(`${test.id}:${level}`).next;
  return Array.from({ length: count }, (_, i) => {
    const before = new Set(history.seen.keys());
    const exam = pickExam(test, level, history, random);
    const questions = buildAll(test.kinds, exam.items), sigs = questions.map(signature);
    remember(history, test.kinds, exam.items, i + 1);
    return { exam, questions, repeats: sigs.filter((s) => before.has(s)).length + sigs.length - new Set(sigs).size };
  });
}

for (const test of allTests) {
  const size = Object.values(test.quota).reduce((a, b) => a + b, 0);
  const topics = Object.keys(test.quota);
  describe.each(['same', 'hard'] as const)(`${test.id}, level %s`, (level) => {
    const runs = simulate(test, level, EXAMS);
    it('never repeats a question while new ones are left', () => {
      expect(runs.map((r) => r.repeats)).toEqual(runs.map((r) => r.exam.reused));
      const full = runs.findIndex((r) => r.repeats > 0 || r.questions.length < size);
      const capacity = full < 0 ? `${EXAMS}+` : full;
      console.log(`${test.id}/${level}: ${capacity} full exams with zero repeats`);
      expect(full < 0 ? EXAMS : full, 'full exams with zero repeats').toBeGreaterThanOrEqual(15);
    });
    it('meets the quota per topic', () => {
      for (const { questions } of runs.slice(0, 15)) {
        const got = Object.fromEntries(topics.map((t) => [t, questions.filter((q) => q.topic === t).length]));
        expect(got).toEqual(test.quota);
      }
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
  const test: TestDef = { id: 'tiny', pupil: 'g5', subject: 'math', title: 'tiny', minutes: 1, ready: false, topics: { t: 't' }, quota: { t: 10 }, kinds };
  const [first, second, third] = simulate(test, 'same', 3);
  expect([first!.questions.length, first!.repeats]).toEqual([10, 0]);
  expect([second!.questions.length, second!.repeats]).toEqual([MIN_EXAM, 0]);
  expect(third!.questions.length).toBe(MIN_EXAM);
  expect(third!.repeats).toBe(MIN_EXAM);
  // The oldest come back first: both single-version kinds were last seen in exam 1.
  expect(third!.exam.items.map((i) => i.id)).toEqual(expect.arrayContaining(['k0', 'k1']));
});
