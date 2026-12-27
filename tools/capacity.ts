/** npm run capacity: how many full exams each test holds before its questions run out. */
import { makeRng } from '../src/engine/rng.ts';
import { build, signature } from '../src/engine/question.ts';
import { startRound, practiceKinds } from '../src/engine/round.ts';
import { newHistory } from '../src/engine/exam.ts';
import { allTests } from '../content/index.ts';
import { capacity, PLANS, simulate } from '../tests/support/simulate.ts';

const EXAMS = 60;
/** A pupil who worked hard for every test before this one: exams of each, with the same questions in the same history. */
const USED = 20;
const show = (n: number | null) => (n === null ? `${EXAMS}+` : String(n));
for (const test of allTests) {
  const earlier = allTests.slice(0, allTests.indexOf(test)).filter((t) => t.pupil === test.pupil && t.subject === test.subject && t.kinds.length);
  console.log(`\n${test.id}  ${test.kinds.length} kinds  ${test.stage}${earlier.length ? `  after ${USED} exams of: ${earlier.map((t) => t.id).join(', ')}` : ''}`);
  if (!test.kinds.length) { console.log('  no questions yet'); continue; }
  for (const plan of PLANS) {
    const all = ['', 'b', 'c'].map((salt) => capacity(test, simulate(test, plan, EXAMS, salt, earlier, USED)));
    const worst = (pick: (c: (typeof all)[number]) => number | null | undefined) =>
      show(all.map(pick).reduce<number | null>((a, b) => (b == null ? a : a === null ? b : Math.min(a, b)), null));
    const topics = Object.keys(test.quota).map((t) => `${t} ${worst((c) => c.topics[t])}`).join(', ');
    console.log(`  ${plan.padEnd(12)} full ${worst((c) => c.full).padEnd(4)} shorter after ${worst((c) => c.shorter).padEnd(4)} repeat after ${worst((c) => c.repeat).padEnd(4)} | ${topics}`);
  }
}

// Quick practice: how many rounds of one skill until an old question has to come back.
for (const test of allTests.filter((t) => t.skills)) {
  const kinds = practiceKinds(test);
  console.log(`\n${test.id}  rounds of one skill with nothing repeated`);
  for (const s of test.skills!) {
    const h = newHistory(), random = makeRng(s.id).next, seen = new Set<string>();
    let rounds = 0;
    for (; rounds < 100; rounds++) {
      const sigs = startRound(h, {}, test, { mode: 'skill', id: s.id }, 'r', rounds + 1, random).items.map((i) => signature(build(kinds.find((k) => k.id === i.id)!, i.seed)));
      if (sigs.some((x) => seen.has(x))) break;
      for (const x of sigs) seen.add(x);
    }
    console.log(`  ${s.id.padEnd(12)} ${rounds === 100 ? '100 or more' : rounds}`);
  }
}
