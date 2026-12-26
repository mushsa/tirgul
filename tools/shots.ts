/** Pictures of the real screens in WebKit, with example progress: tsx tools/shots.ts <folder>, after `npm run build` with `npm run preview` running. */
import { webkit } from '@playwright/test';
import { allTests } from '../content/index.ts';
import { bankOf, startExam, submit } from '../src/engine/attempt.ts';
import { perfectAnswer } from '../src/engine/grade.ts';
import { buildAll } from '../src/engine/question.ts';
import { award, dayOf } from '../src/engine/rewards.ts';
import type { Pupil } from '../src/engine/types.ts';
import { newSave, toStored } from '../src/storage/save.ts';

const out = process.argv[2]!, base = process.argv[3] ?? 'http://localhost:4310', app = `${base}/tirgul/next/`;

/** Two exams with a few mistakes on earlier days, and one she is in the middle of. */
function example(pupil: Pupil, running: boolean) {
  const save = newSave(pupil), test = allTests.find((t) => t.pupil === pupil && t.subject === 'math')!, kinds = bankOf(allTests, pupil, 'math'), day = 86_400_000;
  for (const [i, ago] of [2, 1].entries()) {
    const now = Date.now() - ago * day, a = startExam(save, test, i ? 'hard' : 'same', `x${i}`, now);
    a.answers = buildAll(kinds, a.items).map((q, n) => (n % 7 === 3 ? (n % 2 ? null : q.type === 'num' ? '12' : null) : perfectAnswer(q)));
    submit(a, kinds, now);
    save.days.push(dayOf(now));
    award(save.earned, save.attempts, test, kinds, now);
  }
  for (const [i, s] of (test.skills ?? []).entries()) if (i % 5 !== 4) save.skills.math[s.id] = { step: i % 4, stars: i % 4, day: dayOf(Date.now() - day), due: dayOf(Date.now() + (i % 3 ? day : 0)), shaky: i % 7 === 3, at: 1 };
  if (running) { const a = startExam(save, test, 'same', 'run', Date.now()); a.answers = buildAll(kinds, a.items).map((q, n) => (n < 9 ? perfectAnswer(q) : null)); }
  return JSON.stringify(toStored(save));
}
const SCREENS = ['', 'me', 'exam/4', 'handin', 'end/x1', 'mistakes/x1/0', 'mistakes/x1/2', 'practice', 'map', 'past', 'move'];
const browser = await webkit.launch();
await Promise.all(([['phone', 390, 664], ['ipad', 820, 1100]] as const).flatMap(([device, width, height]) => (['light', 'dark'] as const).map(async (colorScheme) => {
  const pupil: Pupil = device === 'phone' ? 'g5' : 'g3', context = await browser.newContext({ viewport: { width, height }, colorScheme, hasTouch: true }), page = await context.newPage();
  const shot = async (name: string) => { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(1200); await page.screenshot({ path: `${out}/${device}-${colorScheme}-${name}.png`, fullPage: true }); };
  await page.goto(app);
  await shot('welcome');
  for (const s of SCREENS) {
    await page.goto('about:blank');
    await page.goto(app);
    await page.evaluate(([k, v, me]) => { localStorage.clear(); localStorage.setItem(k!, v!); localStorage.setItem('tirgul:me', me!); }, [`tirgul:${pupil}`, example(pupil, s !== '' || device === 'ipad'), JSON.stringify({ pupil, looks: { [pupil]: { name: '', face: 'fox', color: 'coral' } } })]);
    await page.goto(`${app}?${s.replace(/\W/g, '')}#/${s}`);
    await shot(s.replace(/\W/g, '-') || 'home');
    if (s === 'practice') { await page.locator('.side').tap(); await page.locator('.side').tap(); await page.locator('.side').tap(); await page.locator('.side').tap(); await shot('practice-answer'); }
  }
})));
await browser.close();
