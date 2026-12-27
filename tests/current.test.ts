/** Moving from one school test to the next: which one is shown, and what goes on from the one before. */
import { describe, expect, it } from 'vitest';
import { allTests } from '../content/index.ts';
import { bankOf, openAttempt, startExam, submit } from '../src/engine/attempt.ts';
import { belongs, currentTest } from '../src/engine/current.ts';
import { perfectAnswer } from '../src/engine/grade.ts';
import { buildAll, signature } from '../src/engine/question.ts';
import { award } from '../src/engine/rewards.ts';
import { makeRng } from '../src/engine/rng.ts';
import type { TestDef } from '../src/engine/types.ts';
import { fromStored, newSave, toStored } from '../src/storage/save.ts';

const first = allTests.find((t) => t.id === 'g5-math-2026-12-midyear')!;
/** The next test of the same subject, sharing every question with the first. */
const { oldSite: _, ...rest } = first;
const next: TestDef = { ...rest, id: 'g5-math-2027-02-fractions', title: 'מבחן בשברים', date: '2027-02-10' };
const shown = (tests: TestDef[], today: string) => currentTest(tests, 'g5', 'math', today)?.id;

describe('the test on the home screen', () => {
  it('is the nearest one ahead, its own day included', () => {
    expect(shown([first, next], '2026-12-20')).toBe(first.id);
    expect(shown([first, next], '2026-12-27')).toBe(first.id);
    expect(shown([first, next], '2026-12-28')).toBe(next.id);
    expect(shown([first, next], '2027-02-10')).toBe(next.id);
  });
  it('stays after its day until there is another', () => {
    expect(shown([first], '2027-01-15')).toBe(first.id);
    expect(shown([first, next], '2027-06-01')).toBe(next.id);
  });
  it('without a date: the newest, once nothing dated is ahead', () => {
    const { date: _d, ...undated } = next;
    expect(shown([first, undated], '2026-12-27')).toBe(first.id);
    expect(shown([first, undated], '2026-12-28')).toBe(next.id);
    const { date: _e, ...before } = first;
    expect(shown([before, next], '2027-02-10')).toBe(next.id);
    expect(shown([before, next], '2027-02-11')).toBe(next.id);
  });
  it('never one that is short of questions, nor of another subject or grade', () => {
    expect(shown([first, { ...next, stage: 'short' }], '2027-01-01')).toBe(first.id);
    expect(shown([first, { ...next, subject: 'english' }], '2027-01-01')).toBe(first.id);
    expect(shown([first, { ...next, pupil: 'g3' }], '2027-01-01')).toBe(first.id);
  });
});

describe('from one test to the next', () => {
  const tests = [...allTests, next], kinds = bankOf(tests, 'g5', 'math');
  it('nothing comes back, and an exam of the test before can still be finished and counts for that test', () => {
    const save = newSave('g5'), random = makeRng('move').next, seen = new Set<string>();
    const take = (t: TestDef, id: string, now: number) => {
      const a = startExam(save, t, 'same', id, now, random), qs = buildAll(kinds, a.items);
      for (const s of qs.map(signature)) { expect(seen.has(s)).toBe(false); seen.add(s); }
      a.answers = qs.map(perfectAnswer);
      return a;
    };
    for (let i = 0; i < 5; i++) submit(take(first, `a${i}`, i + 1), kinds, i + 1);
    award(save.earned, save.attempts, first, kinds, 5);
    const mine = Object.keys(save.earned);
    expect(mine).toHaveLength(Object.keys(first.topics).length);
    // The questions are shared, yet the stickers of the new test are still to be earned.
    expect(award(save.earned, save.attempts, next, kinds, 6)).toEqual([]);

    const open = take(first, 'open', 7);
    expect(openAttempt(save, 'math')).toBe(open);
    submit(open, kinds, 8);
    expect(award(save.earned, save.attempts, next, kinds, 8)).toEqual([]);

    submit(take(next, 'b', 9), kinds, 9);
    expect(award(save.earned, save.attempts, next, kinds, 9)).toContain('fractions');
    expect(Object.keys(save.earned)).toEqual(expect.arrayContaining(mine));
    expect(fromStored(JSON.parse(JSON.stringify(toStored(save))))).toEqual(save);
  });
  it('exams of the old site count only for the first tests', () => {
    for (const testId of ['g5-math-1', 'g5-math-4', 'phone-math']) {
      expect(belongs({ testId, subject: 'math' }, first)).toBe(true);
      expect(belongs({ testId, subject: 'math' }, next)).toBe(false);
    }
    expect(belongs({ testId: next.id, subject: 'math' }, first)).toBe(false);
    expect(belongs({ testId: 'phone-english', subject: 'english' }, first)).toBe(false);
  });
});

it('tests of one grade and subject share kinds and skills only as they are', () => {
  for (const a of allTests) for (const b of allTests) {
    if (a === b || a.pupil !== b.pupil || a.subject !== b.subject) continue;
    const kinds = new Map([...a.kinds, ...(a.basics ?? [])].map((k) => [k.id, k])), skills = new Map(a.skills?.map((s) => [s.id, s.title]));
    for (const k of [...b.kinds, ...(b.basics ?? [])]) if (kinds.has(k.id)) expect(kinds.get(k.id), k.id).toBe(k);
    for (const s of b.skills ?? []) if (skills.has(s.id)) expect(skills.get(s.id), s.id).toBe(s.title);
  }
  expect(new Set(allTests.map((t) => t.id)).size).toBe(allTests.length);
});
