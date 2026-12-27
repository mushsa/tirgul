/** Only what the owner approved is published, and nothing approved disappears. */
import { expect, it } from 'vitest';
import { allTests } from '../content/index.ts';
import { lostKinds, notApproved, readApproved } from '../tools/approvals.ts';

const [t] = allTests, extra = { ...t!, kinds: [...t!.kinds, { ...t!.kinds[0]!, id: 'zz1' }] };

it('every approved kind is still there: exams already taken are rebuilt from it', () => { expect(lostKinds(allTests)).toEqual([]); });
it('a new kind in an approved test waits, and so does a new test', () => {
  const approved = readApproved();
  expect(notApproved([extra], approved)).toEqual([`${t!.id}: zz1`]);
  expect(notApproved([{ ...t!, stage: 'review' }], approved)).toEqual([`${t!.id}: the test itself`]);
  expect(lostKinds([{ ...t!, kinds: t!.kinds.slice(1) }], { 'g5-math': [t!.kinds[0]!.id] })).toEqual([`g5-math: ${t!.kinds[0]!.id}`]);
});
