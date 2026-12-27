/** Which school test a pupil is getting ready for, and which test an exam she took belongs to. */
import type { Attempt } from './attempt.ts';
import type { Pupil, Subject, TestDef } from './types.ts';

/**
 * The nearest test that is still ahead, its own day included. When none has a date ahead: the newest one, which is the
 * last in the list. So a test stays after its day, until there is another.
 */
export function currentTest(tests: TestDef[], pupil: Pupil, subject: Subject, today: string): TestDef | undefined {
  const mine = tests.filter((t) => t.pupil === pupil && t.subject === subject && t.stage !== 'short');
  const [next] = mine.filter((t) => t.date && t.date >= today).sort((a, b) => (a.date! < b.date! ? -1 : a.date! > b.date! ? 1 : 0));
  return next ?? mine.at(-1);
}

/** Exams of the old site carry its own names: g5-math-1, phone-math. */
const OLD_SITE = /^(?:phone-\w+|g[35]-(?:math|english)-\d)$/;
export const belongs = (a: Pick<Attempt, 'testId' | 'subject'>, test: TestDef): boolean =>
  a.subject === test.subject && (a.testId === test.id || (!!test.oldSite && OLD_SITE.test(a.testId)));
