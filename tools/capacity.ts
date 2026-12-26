/** npm run capacity: how many full exams each test holds before its questions run out. */
import { allTests } from '../content/index.ts';
import { capacity, PLANS, simulate } from '../tests/support/simulate.ts';

const EXAMS = 60;
const show = (n: number | null) => (n === null ? `${EXAMS}+` : String(n));
for (const test of allTests) {
  console.log(`\n${test.id}  ${test.kinds.length} kinds  ${test.ready ? 'ready' : 'NOT READY'}`);
  for (const plan of PLANS) {
    const all = ['', 'b', 'c'].map((salt) => capacity(test, simulate(test, plan, EXAMS, salt)));
    const worst = (pick: (c: (typeof all)[number]) => number | null | undefined) =>
      show(all.map(pick).reduce<number | null>((a, b) => (b == null ? a : a === null ? b : Math.min(a, b)), null));
    const topics = Object.keys(test.quota).map((t) => `${t} ${worst((c) => c.topics[t])}`).join(', ');
    console.log(`  ${plan.padEnd(12)} full ${worst((c) => c.full).padEnd(4)} shorter after ${worst((c) => c.shorter).padEnd(4)} repeat after ${worst((c) => c.repeat).padEnd(4)} | ${topics}`);
  }
}
