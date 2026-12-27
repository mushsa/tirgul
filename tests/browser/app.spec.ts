/** The real screens, on the built site: both grades, from the first visit to the end. */
import { readFileSync } from 'node:fs';
import { expect, type Browser, type Page } from '@playwright/test';
import { allTests } from '../../content/index.ts';
import { bankOf } from '../../src/engine/attempt.ts';
import { currentTest } from '../../src/engine/current.ts';
import { dayOf } from '../../src/engine/rewards.ts';
import { perfectAnswer } from '../../src/engine/grade.ts';
import { build, signature } from '../../src/engine/question.ts';
import type { Item, Pupil, Question } from '../../src/engine/types.ts';
import type { Stored } from '../../src/storage/save.ts';
import { test } from './touch.ts';

const SITE = 'http://127.0.0.1:4311/tirgul/', APP = `${SITE}next/`;
const NAME = 'Zzyzx';
// Drawing at three times the size makes WebKit several times slower here and changes nothing that is checked.
test.use({ deviceScaleFactor: 1 });
const stored = (page: Page, pupil: Pupil): Promise<Stored> => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), `tirgul:${pupil}`);
const question = (pupil: Pupil, item: Item) => build(bankOf(allTests, pupil, 'math').find((k) => k.id === item.id)!, item.seed);
/** The test the site shows today, so the checks go on working when a new one is added. */
const current = (pupil: Pupil) => currentTest(allTests, pupil, 'math', dayOf(Date.now()))!;
const size = (pupil: Pupil) => Object.values(current(pupil).quota).reduce((a, b) => a + b, 0);
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });

async function enter(page: Page, pupil: Pupil, name = '') {
  await page.goto(APP);
  await page.locator(`[data-act=grade][data-v=${pupil}]`).click();
  await page.locator('[data-act=face][data-v=cat]').click();
  if (name) await page.locator('[data-input=name]').fill(name);
  await button(page, 'מתחילות').click();
  await expect(page.locator('.next-test')).toBeVisible();
}
/** Answers the question on the screen by tapping, right or clearly wrong. */
async function reply(page: Page, q: Question, right = true) {
  const key = (v: string) => page.locator(`[data-act=key][data-v="${v}"]`).click();
  const type = async (s: string) => { for (const c of s) await key(c); };
  const a = perfectAnswer(q);
  if (q.type === 'text') await page.locator('[data-input=answer]').fill('כי ככה חשבתי');
  else if (q.type === 'mc') await key(q.options.find((o) => o.ok === right)!.key);
  else if (q.type === 'multi') for (const o of q.options.filter((x) => (right ? x.ok : !x.ok))) await key(o.key);
  else if (q.type === 'frac') {
    const { n, d } = a as { n: string; d: string };
    await type(right ? n : '99'); await page.locator('[data-part], [data-act=part][data-v=d]').click(); await type(right ? d : '98');
  } else await type(right ? String(a) : '9999999');
}

for (const pupil of ['g3', 'g5'] as const) {
  test(`${pupil}: a whole exam, leaving in the middle, the mistakes and solving them again`, async ({ page, context }) => {
    const sent: string[] = [];
    context.on('request', (r) => sent.push(r.url() + (r.postData() ?? '')));
    await page.addInitScript(() => { Object.defineProperty(navigator, 'share', { value: (d: ShareData) => { (window as unknown as { shared: unknown }).shared = d; return Promise.resolve(); }, configurable: true }); });
    await enter(page, pupil, NAME);
    await expect(page.locator('h1')).toContainText(NAME);
    await button(page, /מבחן חדש/).click(); // one tap from home to a question
    await expect(page.locator('.qtext')).toBeVisible();

    const items = (await stored(page, pupil)).attempts[0]!.items, qs = items.map((i) => question(pupil, i));
    expect(qs).toHaveLength(size(pupil));
    const wrong = qs.map((q, i) => ({ q, i })).filter(({ q }) => q.type !== 'text').slice(0, 2).map(({ i }) => i), blank = qs.length - 1;
    for (const [i, q] of qs.entries()) {
      await expect(page).toHaveURL(new RegExp(`#/exam/${i}$`));
      expect(await page.locator('.hint, .hints, .feedback').count()).toBe(0);
      if (i !== blank) await reply(page, q, !wrong.includes(i));
      if (i === 5) { // closes the page and comes back
        await page.goto(APP);
        await button(page, /להמשיך את המבחן/).click();
        await expect(page).toHaveURL(/#\/exam\/6$/);
        continue;
      }
      await button(page, i === blank ? /לסיום/ : /הלאה/).click();
    }
    await expect(page.locator('.check')).toContainText('שאלה אחת ריקה');
    await button(page, 'למסור ולראות ציון').click();
    await expect(page.locator('h1')).toHaveText('סיימת את המבחן!');
    const save = await stored(page, pupil), done = save.attempts[0]!, missed = [...wrong, blank];
    const points = (list: Question[]) => list.filter((q) => q.type !== 'text').reduce((n, q) => n + q.points, 0);
    expect(done.percent).toBe(Math.round((100 * points(qs.filter((_, i) => !missed.includes(i)))) / points(qs)));
    await expect(page.locator('.score')).toHaveText(String(done.percent));
    expect(save.days).toHaveLength(1);

    await button(page, /לשלוח לאבא/).click();
    const shared = await page.evaluate(() => JSON.stringify((window as unknown as { shared: unknown }).shared));
    expect(shared).toContain(`ציון: ${done.percent}`);
    expect(shared + JSON.stringify(save)).not.toContain(NAME);

    await page.goBack(); // the exam is closed: back leads home, not into it
    await expect(page.locator('.next-test')).toBeVisible();
    await expect(page.locator('.streak')).toHaveText(/יום אחד/);
    await button(page, /לתקן 3 טעויות מהיום/).click();
    const list = qs.flatMap((q, i) => (missed.includes(i) || q.type === 'text' ? [q] : []));
    for (const [i] of list.entries()) {
      await expect(page).toHaveURL(new RegExp(`/${i}$`));
      await expect(page.locator('.feedback')).toBeVisible();
      if (i < list.length - 1) await button(page, /הלאה/).click();
    }
    await button(page, 'לפתור שוב רק את הטעויות').click();
    for (const i of missed) { await expect(page.locator('.qtext')).toBeVisible(); await reply(page, qs[i]!); await button(page, /הלאה|לסיום/).click(); }
    await button(page, 'למסור ולראות ציון').click();
    await expect(page.locator('h1')).toHaveText('תיקנת את כל הטעויות!');
    await button(page, 'חזרה הביתה').click();
    await expect(button(page, /לתקן/)).toHaveCount(0);
    await button(page, 'מבחנים שעשיתי').click();
    await expect(page.locator('.past li')).toHaveCount(2);
    expect(sent.filter((u) => u.includes(NAME) || !u.startsWith(SITE))).toEqual([]);
  });

  test(`${pupil}: practice, with hints, a mistake that comes back, and nothing repeated`, async ({ page }) => {
    await enter(page, pupil);
    const asked = new Set<string>();
    for (let round = 0; round < 3; round++) {
      await button(page, round ? 'עוד סיבוב' : /תרגול מהיר/).click();
      for (let i = 0; i < 5; i++) {
        const r = (await stored(page, pupil)).rounds.math!, q = question(pupil, r.items[i]!), s = signature(q);
        expect(asked.has(s)).toBe(false);
        asked.add(s);
        expect(q.notebook).toBe(false);
        if (i === 1) { for (let h = 0; h < 3; h++) await button(page, /רמז/).click(); await expect(page.locator('.hint')).toHaveCount(3); }
        if (i === 0) { await reply(page, q, false); await button(page, 'בדיקה').click(); await expect(page.locator('.feedback')).toContainText('כמעט!'); }
        else if (i === 1) { await button(page, 'תראו לי').click(); await expect(page.locator('.feedback')).toContainText('נלמד את זה יחד'); }
        else {
          if (i === 4) await expect(page.locator('.note')).toContainText('עוד ניסיון');
          await reply(page, q); await button(page, 'בדיקה').click(); await expect(page.locator('.feedback')).toContainText('נכון!');
        }
        await button(page, /הלאה/).click();
      }
      await expect(page.locator('h1')).toHaveText('סיבוב שלם!');
    }
    await page.goBack();
    await button(page, /תרגול מהיר/).click();
    await expect(page.locator('.qtext')).toBeVisible();
  });
}

for (const pupil of ['g3', 'g5'] as const) {
  test(`${pupil}: the map of skills fills in, and each way to practise works`, async ({ page }) => {
    const round = async () => (await stored(page, pupil)).rounds.math!;
    const play = async (wrong: number[] = []) => {
      const n = (await round()).items.length;
      for (let i = 0; i < n; i++) {
        await reply(page, question(pupil, (await round()).items[i]!), !wrong.includes(i));
        await button(page, 'בדיקה').click();
        await button(page, /הלאה/).click();
      }
    };
    await page.clock.install({ time: new Date('2026-12-28T10:00:00+02:00') });
    await enter(page, pupil);
    await button(page, 'המפה שלי').click();
    const line = page.locator('[data-act=skill]').first();
    await expect(line.locator('.skill-stars .on')).toHaveCount(0);
    await expect(page.locator('.btn.primary')).toHaveCount(0); // nothing to strengthen yet
    await line.click(); // the second tap from home: a question
    await expect(page.locator('.qtext')).toBeVisible();
    const id = (await round()).skills[0]!;
    await play();
    expect(new Set((await round()).skills)).toEqual(new Set([id]));
    await expect(page.locator('.grew li')).toHaveCount(1);
    await button(page, 'למפה שלי').click();
    await expect(line.locator('.skill-stars .on')).toHaveCount(1);

    await page.locator('[data-act=topic]').first().click();
    await play([0]);
    await button(page, 'למפה שלי').click();
    await expect(page.locator('.skill small').first()).toHaveText('כדאי לרענן');
    await page.clock.setFixedTime(new Date('2026-12-29T10:00:00+02:00'));
    await page.reload();
    await button(page, /לחזק/).click();
    await expect(page.locator('.qtext')).toBeVisible();
    expect((await round()).plan).toEqual({ mode: 'weak' });

    await page.goto(APP);
    const before = JSON.stringify((await stored(page, pupil)).skills);
    await button(page, /חימום/).click();
    expect((await round()).items).toHaveLength(8);
    await play([1]);
    await expect(page.locator('h1')).toHaveText('התחממת!');
    const after = await stored(page, pupil);
    expect([JSON.stringify(after.skills), after.days]).toEqual([before, ['2026-12-28', '2026-12-29']]);
  });
}

test('a new exam asks before closing an open one', async ({ page }) => {
  await enter(page, 'g3');
  await button(page, /מבחן חדש/).click();
  await page.goto(APP);
  await button(page, /קשה יותר/).click();
  await page.locator('dialog').getByRole('button', { name: 'להמשיך את המבחן' }).click();
  await expect(page).toHaveURL(/#\/exam\/0$/);
  expect((await stored(page, 'g3')).attempts).toHaveLength(1);
  await page.goto(APP);
  await button(page, /קשה יותר/).click();
  await page.locator('dialog').getByRole('button', { name: 'להתחיל מבחן חדש' }).click();
  await expect(page).toHaveURL(/#\/exam\/0$/);
  await expect.poll(async () => (await stored(page, 'g3')).attempts.map((a) => [a.level, a.status])).toEqual([['same', 'abandoned'], ['hard', 'open']]);
});

test('two grades on one device stay apart, also in English', async ({ page }) => {
  await enter(page, 'g3', NAME);
  await button(page, 'אנגלית').click();
  await expect(page.locator('.next-test')).toContainText('5 נושאים');
  await button(page, 'הדמות שלי').click();
  await button(page, /לעבור לכיתה ה/).click();
  await expect(page.locator('[data-input=name]')).toHaveValue('');
  await button(page, 'מתחילות').click();
  await expect(page.locator('.next-test')).toContainText(`${Object.keys(current('g5').quota).length} נושאים`);
  await button(page, 'אנגלית').click();
  await expect(page.locator('.next-test')).toContainText('5 נושאים');
  await page.goto(APP);
  await button(page, 'הדמות שלי').click();
  await button(page, /לעבור לכיתה ג/).click();
  await expect(page.locator('h1')).toContainText(NAME);
});

test('an exam started on the old site goes on here, and its questions do not come back', async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto(`${SITE}exams.html`);
  await page.locator('[data-act=student][data-id=g3]').first().click();
  await page.locator('[data-act=new-exam][data-exam=g3-math-new][data-level=same]').first().click();
  const text = (await page.locator('.qtext').first().innerText()).replace(/[\u2066-\u2069\s]/g, '');
  const raw = await page.evaluate(() => localStorage.getItem('exam-room:attempts'));
  await enter(page, 'g3');
  await button(page, /להמשיך את המבחן/).click();
  expect(text).toContain((await page.locator('.qtext').innerText()).replace(/\s/g, ''));
  await page.goto(APP);
  await button(page, /מבחן חדש/).click();
  await page.locator('dialog').getByRole('button', { name: 'להתחיל מבחן חדש' }).click();
  await expect.poll(async () => (await stored(page, 'g3')).attempts.length).toBe(2);
  const [a, b] = (await stored(page, 'g3')).attempts.map((x) => x.items.map((i) => signature(question('g3', i))));
  expect(b!.filter((s) => a!.includes(s))).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('exam-room:attempts'))).toBe(raw);
});

async function second(browser: Browser) { const c = await browser.newContext({ locale: 'he-IL', hasTouch: true }); return c.newPage(); }
test('moving progress to another device, as a file and as text', async ({ page, browser }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: undefined }); });
  await enter(page, 'g3', NAME);
  await button(page, 'המפה שלי').click();
  await page.locator('[data-act=skill]').first().click();
  await reply(page, question('g3', (await stored(page, 'g3')).rounds.math!.items[0]!));
  await button(page, 'בדיקה').click();
  await page.goto(APP);
  await button(page, /מבחן חדש/).click();
  await page.goto(`${APP}#/move`);
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('[data-act=send]').click()]);
  const path = await file.path(), text = readFileSync(path, 'utf8');
  for (const how of ['file', 'text']) {
    const there = await second(browser);
    await enter(there, 'g3');
    await there.goto(`${APP}#/move`);
    if (how === 'file') await there.locator('[data-file]').setInputFiles(path);
    else {
      await there.locator('[data-input=pasted]').fill(text.slice(0, -9));
      await button(there, 'להוסיף את ההתקדמות').click();
      await expect(there.locator('.toast')).toContainText('לא נראה כמו התקדמות שלמה');
      await there.locator('[data-input=pasted]').fill(text);
      await button(there, 'להוסיף את ההתקדמות').click();
    }
    await expect(button(there, /להמשיך את המבחן/)).toBeVisible();
    await expect(there.locator('h1')).not.toContainText(NAME);
    await button(there, 'המפה שלי').click();
    await expect(there.locator('.skill-stars .on')).toHaveCount(1);
    await there.context().close();
  }
});

test('a device that cannot store: a clear word, and everything still works', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); }; });
  await enter(page, 'g3');
  await button(page, /מבחן חדש/).click();
  await expect(page.locator('.qtext')).toBeVisible();
  await page.locator('[data-go=""]').click();
  await expect(page.locator('.trouble')).toContainText('לא מצליח לשמור');
  await expect(button(page, /להמשיך את המבחן/)).toBeVisible();
});

test('offline: an exam and a practice round', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'offline mode with a service worker is only supported in Chromium');
  await enter(page, 'g5');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.goto(APP);
  await button(page, /מבחן חדש/).click();
  for (const _ of Array(size('g5'))) await button(page, /הלאה|לסיום/).click();
  await button(page, 'למסור ולראות ציון').click();
  await expect(page.locator('.score')).toHaveText('0');
  await page.goto(`${APP}#/practice`);
  await expect(page.locator('.qtext')).toBeVisible();
});

// 664 px is what Safari leaves on a regular iPhone while its bars are showing.
for (const [device, width, height] of [['phone', 375, 664], ['ipad', 820, 1180]] as const) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${device}, ${colorScheme}: every screen fits, big enough to tap, one main button`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height });
      const bad: string[] = [];
      const look = async (name: string) => {
        await page.evaluate(() => document.fonts.ready);
        bad.push(...(await page.evaluate(() => {
          const out: string[] = [], w = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth > w) out.push(`${document.documentElement.scrollWidth} px wide`);
          const main = document.querySelectorAll('.btn.primary').length;
          if (main > 1) out.push(`${main} main buttons`);
          for (const b of document.querySelectorAll<HTMLElement>('button, a, summary')) {
            const r = b.getBoundingClientRect();
            if (r.width && (r.width < 47.5 || r.height < 47.5)) out.push(`small button: ${b.textContent || b.ariaLabel} ${r.width}x${r.height}`);
            if (b.scrollWidth > b.clientWidth + 1) out.push(`cut text: ${b.textContent}`);
          }
          return out;
        })).map((p) => `${name}: ${p}`));
        // Checks the keypad and the main button after scrolling to them.
        for (const b of await page.locator('.keypad button, .btn.primary').all()) {
          await b.scrollIntoViewIfNeeded();
          if (!await b.evaluate((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); })) bad.push(`${name}: covered ${await b.textContent()}`);
        }
      };
      await page.goto(APP);
      await look('welcome');
      await page.locator('[data-act=grade][data-v=g5]').click();
      await look('look');
      await page.locator('[data-input=name]').fill('אאאאאאאאאאאאאא');
      await button(page, 'מתחילות').click();
      await look('home');
      await button(page, /מבחן חדש/).click();
      for (let i = 0; i < size('g5'); i++) { await look(`exam ${i}`); await button(page, /הלאה|לסיום/).click(); }
      await look('hand in');
      await button(page, 'למסור ולראות ציון').click();
      await look('end');
      await button(page, /לראות את/).click();
      for (let i = 0; i < 6; i++) { await look(`mistake ${i}`); await button(page, /הלאה/).click(); }
      await page.goto(APP); await look('home after');
      await page.goto(`${APP}#/practice`); await look('practice');
      for (let h = 0; h < 3; h++) await button(page, /רמז/).click();
      await look('practice hints'); await button(page, 'תראו לי').click(); await look('practice answer');
      for (const s of ['map', 'past', 'move', 'me']) { await page.goto(`${APP}#/${s}`); await look(s); }
      await page.goto(APP); await button(page, 'אנגלית').click(); await look('english');
      expect(bad).toEqual([]);
    });
  }
}
