import { newHistory, pickExam, remember } from '../../src/engine/exam.ts';
import { buildAll, signature } from '../../src/engine/question.ts';
import { makeRng } from '../../src/engine/rng.ts';
import type { ExamLevel, Question, TestDef } from '../../src/engine/types.ts';

export type Plan = ExamLevel | 'alternating';
export const PLANS = ['same', 'hard', 'alternating'] as const;
export interface Run { questions: Question[]; reused: number; repeats: number }

/** One pupil taking many exams in a row on one device, after `used` exams of each test in `before`. */
export function simulate(test: TestDef, plan: Plan, count: number, salt = '', before: TestDef[] = [], used = 0): Run[] {
  const history = newHistory(), random = makeRng(`${test.id}:${plan}${salt}`).next;
  for (const t of before) for (let i = 0; i < used; i++) remember(history, t.kinds, pickExam(t, i % 2 ? 'hard' : 'same', history, random).items, 0);
  return Array.from({ length: count }, (_, i) => {
    const level = plan === 'alternating' ? (i % 2 ? 'hard' : 'same') : plan;
    const old = new Set(history.seen.keys());
    const exam = pickExam(test, level, history, random);
    const questions = buildAll(test.kinds, exam.items), sigs = questions.map(signature);
    remember(history, test.kinds, exam.items, i + 1);
    return { questions, reused: exam.reused, repeats: sigs.filter((s) => old.has(s)).length + sigs.length - new Set(sigs).size };
  });
}

const count = (qs: Question[], topic: string) => qs.filter((q) => q.topic === topic).length;
export const examSize = (test: TestDef) => Object.values(test.quota).reduce((a, b) => a + b, 0);

/** How many exams come before each thing first goes wrong. Null: never within the runs. */
export function capacity(test: TestDef, runs: Run[]) {
  const until = (bad: (r: Run) => boolean) => { const i = runs.findIndex(bad); return i < 0 ? null : i; };
  return {
    /** Full length, every topic at its quota, nothing repeated. */
    full: until((r) => r.repeats > 0 || Object.entries(test.quota).some(([t, n]) => count(r.questions, t) !== n)),
    shorter: until((r) => r.questions.length < examSize(test)),
    repeat: until((r) => r.repeats > 0),
    topics: Object.fromEntries(Object.entries(test.quota).map(([t, n]) => [t, until((r) => count(r.questions, t) < n)])),
  };
}
