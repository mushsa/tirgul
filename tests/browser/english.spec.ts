/** English on the built site: tiles, sound, exams and quick practice, for both grades. */
import { expect, type Page } from '@playwright/test';
import { allTests } from '../../content/index.ts';
import { bankOf } from '../../src/engine/attempt.ts';
import { currentTest } from '../../src/engine/current.ts';
import { dayOf } from '../../src/engine/rewards.ts';
import { perfectAnswer } from '../../src/engine/grade.ts';
import { build } from '../../src/engine/question.ts';
import type { Item, Pupil, Question } from '../../src/engine/types.ts';
import type { Stored } from '../../src/storage/save.ts';
import { clipName } from '../../src/speech/clips.ts';
import { test } from './touch.ts';

const APP = 'http://127.0.0.1:4311/tirgul/next/';
test.use({ deviceScaleFactor: 1, serviceWorkers: 'block' });
const stored = (page: Page, pupil: Pupil): Promise<Stored> => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), `tirgul:${pupil}`);
const question = (pupil: Pupil, item: Item) => build(bankOf(allTests, pupil, 'english').find((k) => k.id === item.id)!, item.seed);
/** The test the site shows today, so the checks go on working when a new one is added. */
const current = (pupil: Pupil) => currentTest(allTests, pupil, 'english', dayOf(Date.now()))!;
const size = (pupil: Pupil) => Object.values(current(pupil).quota).reduce((a, b) => a + b, 0);
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });

/** A short tone. The free Chromium cannot play AAC, so the checks here use this in place of the recordings. */
function tone(seconds = 0.25): Buffer {
  const n = Math.round(8000 * seconds), b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(8000, 24); b.writeUInt32LE(16000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(3000 * Math.sin(i / 3)), 44 + i * 2);
  return b;
}
type Log = { played: number; said: { text: string; rate: number }[] };
const log = (page: Page) => page.evaluate(() => (window as unknown as { log: Log }).log);

async function enter(page: Page, pupil: Pupil, recordings = true): Promise<string[]> {
  const asked: string[] = [];
  await page.route('**/voice/**', (r) => { asked.push(r.request().url().split('/').pop()!); return recordings && r.request().url().endsWith('.m4a') ? r.fulfill({ body: tone(), contentType: 'audio/mp4' }) : r.fulfill({ status: 404 }); });
  await page.addInitScript(() => {
    const w = window as unknown as { log: Log }; w.log = { played: 0, said: [] };
    addEventListener('playing', (e) => { if ((e.target as HTMLAudioElement).src.startsWith('blob:')) w.log.played++; }, true);
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { this.addEventListener('playing', () => { if (this.src.startsWith('blob:')) w.log.played++; }, { once: true }); return play.call(this); };
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [], cancel: () => undefined, speak: (u: SpeechSynthesisUtterance) => { w.log.said.push({ text: u.text, rate: u.rate }); setTimeout(() => u.onend?.(new Event('end') as SpeechSynthesisEvent), 5); } } });
  });
  await page.goto(APP);
  await page.locator(`[data-act=grade][data-v=${pupil}]`).click();
  await button(page, 'מתחילות').click();
  await button(page, 'אנגלית').click();
  await expect(page.locator('.next-test')).toBeVisible();
  return asked;
}
async function reply(page: Page, q: Question, right = true) {
  const a = perfectAnswer(q), key = (v: string) => page.locator(`button[data-act=key][data-v="${v}"]`).click();
  if (q.type === 'mc') await key(q.options.find((o) => o.ok === right)!.key);
  else if (q.type === 'multi') for (const o of q.options.filter((x) => x.ok === right)) await key(o.key);
  else if (q.type === 'order') for (const k of right ? a as string[] : (a as string[]).slice().reverse()) await key(k);
  else await page.locator('[data-input=answer]').fill(right ? String(a) : 'zzz');
}

for (const pupil of ['g3', 'g5'] as const) {
  test(`${pupil}: a whole English exam`, async ({ page }) => {
    await enter(page, pupil);
    await button(page, /מבחן חדש/).click();
    await expect(page.locator('.qtext')).toBeVisible();
    const items = (await stored(page, pupil)).attempts[0]!.items, qs = items.map((i) => question(pupil, i));
    expect(qs).toHaveLength(size(pupil));
    const free = qs.findIndex((q) => q.type === 'text'), miss = free === 0 ? 1 : 0;
    for (const [i, q] of qs.entries()) { await expect(page).toHaveURL(new RegExp(`#/exam/${i}$`)); await reply(page, q, i !== miss); await button(page, /הלאה|לסיום/).click(); }
    await button(page, 'למסור ולראות ציון').click();
    const graded = qs.filter((q) => q.type !== 'text'), all = graded.reduce((n, q) => n + q.points, 0);
    await expect(page.locator('.score')).toHaveText(String(Math.round((100 * (all - qs[miss]!.points)) / all)));
    await button(page, /לראות את/).click();
    await expect(page.locator('.feedback')).toBeVisible();
    // Math is untouched by an English exam.
    expect((await stored(page, pupil)).attempts.map((a) => a.subject)).toEqual(['english']);
  });

  test(`${pupil}: rounds in English, right and wrong, up to the map`, async ({ page }) => {
    await enter(page, pupil);
    await button(page, /תרגול מהיר/).click();
    for (let i = 0; i < 5; i++) {
      const r = (await stored(page, pupil)).rounds.english!;
      await reply(page, question(pupil, r.items[i]!), i !== 0);
      await button(page, 'בדיקה').click();
      await expect(page.locator('.feedback strong')).toHaveText(i === 0 ? 'כמעט!' : 'נכון!');
      await button(page, /הלאה/).click();
    }
    await expect(page.locator('h1')).toHaveText('סיבוב שלם!');
    await button(page, 'למפה שלי').click();
    await expect(page.locator('.skill')).toHaveCount(current(pupil).skills!.length);
    await page.goto(APP); await button(page, /חימום/).click();
    await expect(page.locator('.qtext')).toBeVisible();
  });
}

/** Opens quick practice on a question of this kind. */
async function show(page: Page, pupil: Pupil, id: string, skill: string) {
  const english = async () => { await page.goto('about:blank'); await page.goto(APP); await button(page, 'אנגלית').click(); };
  await english();
  await button(page, /תרגול מהיר/).click(); // creates the saved progress
  await expect(page.locator('.qtext')).toBeVisible();
  await page.evaluate(([p, kind, s]) => {
    const key = `tirgul:${p}`, all = JSON.parse(localStorage.getItem(key)!) as Stored;
    const item = { id: kind!, seed: 'x1' };
    all.rounds.english = { id: 'r1', testId: `${p}-english`, subject: 'english', plan: { mode: 'mixed' }, items: [item], skills: [s!], back: [], answers: [null], at: 0, checked: false, right: 0, grew: [] };
    localStorage.setItem(key, JSON.stringify(all));
  }, [pupil, id, skill]);
  await english();
  await page.evaluate(() => { location.hash = '#/practice'; });
  await expect(page.locator('.qtext')).toBeVisible();
  return question(pupil, { id, seed: 'x1' });
}

test('sound: only after a tap, normal and slow, again and again', async ({ page }) => {
  const asked = await enter(page, 'g3');
  await show(page, 'g3', 'hl1', 'sequence');
  await expect.poll(() => asked.filter((n) => n.endsWith('.m4a')).length).toBeGreaterThan(5); // three words, two speeds, fetched ahead
  expect((await log(page)).played).toBe(0);
  await button(page, 'להשמיע').click();
  await expect(page.locator('.say.playing')).toHaveCount(1);
  await expect(page.locator('.say.playing')).toHaveCount(0);
  const once = (await log(page)).played;
  expect(once).toBeGreaterThanOrEqual(3);
  await button(page, 'לאט').click();
  await expect.poll(async () => (await log(page)).played).toBeGreaterThanOrEqual(once + 3);
  await expect(page.locator('.say.playing')).toHaveCount(0);
  await button(page, 'להשמיע').click();
  await expect.poll(async () => (await log(page)).played).toBeGreaterThanOrEqual(once + 6);
  expect((await log(page)).said).toEqual([]);
});

test('sound: a missing recording is read by the browser, more slowly on request', async ({ page }) => {
  await enter(page, 'g5', false);
  const q = await show(page, 'g5', 'nb5', 'be');
  await button(page, 'להשמיע').click();
  await expect.poll(async () => (await log(page)).said.map((s) => s.text)).toEqual([q.listen]);
  await button(page, 'לאט').click();
  await expect.poll(async () => (await log(page)).said.length).toBe(2);
  const [a, b] = (await log(page)).said;
  expect(b!.rate).toBeLessThan(a!.rate);
});

test('tapping a word says it, and leaves the answer alone', async ({ page }) => {
  await enter(page, 'g3', false);
  await show(page, 'g3', 'hw2', 'complete');
  await page.locator('.words .w').first().click();
  await expect.poll(async () => (await log(page)).said.length).toBeGreaterThan(0);
  await expect(button(page, 'בדיקה')).toBeDisabled();
});

test('a typed answer can be checked in quick practice', async ({ page }) => {
  await enter(page, 'g3');
  const q = await show(page, 'g3', 'gw2', 'write');
  await expect(button(page, 'בדיקה')).toBeDisabled();
  await reply(page, q);
  await button(page, 'בדיקה').click();
  await expect(page.locator('.feedback strong')).toHaveText('נכון!');
});

test('tiles: go in by tapping, come back by tapping, and wait after leaving an exam', async ({ page }) => {
  await enter(page, 'g5');
  const q = await show(page, 'g5', 'nn8', 'nothave') as Extract<Question, { type: 'order' }>, line = page.locator('.order .line .chip'), bank = page.locator('.order .bank button');
  await expect(bank).toHaveCount(q.bank.length);
  await bank.nth(1).click(); await bank.nth(0).click();
  await expect(line).toHaveText([q.bank[1]!.html, q.bank[0]!.html]);
  const [first, second] = await Promise.all([line.nth(0).boundingBox(), line.nth(1).boundingBox()]);
  expect([first!.y, first!.x < second!.x]).toEqual([second!.y, true]); // one line, read from left to right
  await line.first().click();
  await expect(line).toHaveText([q.bank[0]!.html]);
  await line.first().click();
  await expect(button(page, 'בדיקה')).toBeDisabled();
  await reply(page, q);
  await button(page, 'בדיקה').click();
  await expect(page.locator('.feedback strong')).toHaveText('נכון!');
  await expect(page.locator('.order .line.right')).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) for (const [width, height] of [[375, 740], [820, 1180]] as const) {
  test(`English fits ${width} px, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width, height });
    await enter(page, 'g3');
    const bad: string[] = [];
    const look = async (name: string) => { bad.push(...(await page.evaluate(() => {
      const out: string[] = [], w = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > w) out.push(`${document.documentElement.scrollWidth} px wide`);
      if (document.querySelectorAll('.btn.primary').length > 1) out.push('more than one main button');
      for (const b of document.querySelectorAll<HTMLElement>('button, a')) {
        const r = b.getBoundingClientRect();
        if (r.width && (r.width < 47.5 || r.height < 47.5)) out.push(`small button: ${b.textContent} ${r.width}x${r.height}`);
        if (b.scrollWidth > b.clientWidth + 1) out.push(`cut text: ${b.textContent}`);
      }
      return out;
    })).map((p) => `${name}: ${p}`)); };
    await look('home');
    for (const p of ['g3', 'g5'] as const) {
      if (p === 'g5') { await page.goto(`${APP}#/me`); await button(page, /לעבור לכיתה ה/).click(); await button(page, 'מתחילות').click(); await button(page, 'אנגלית').click(); }
      await button(page, /מבחן חדש/).click();
      for (let i = 0; i < size(p); i++) { await look(`${p} exam ${i}`); await button(page, /הלאה|לסיום/).click(); }
      for (const [id, skill] of p === 'g3' ? [['hl5', 'sequence'], ['hv3', 'family'], ['hv7', 'food'], ['hw3', 'complete']] : [['nn8', 'nothave'], ['nm6', 'fix'], ['nm5', 'build']]) {
        await show(page, p, id!, skill!); await look(`${p} ${id}`);
        for (let h = 0; h < 3; h++) await button(page, /רמז/).click();
        await button(page, 'תראו לי').click(); await look(`${p} ${id} solved`);
      }
      await page.goto(`${APP}#/map`); await look(`${p} map`);
      await page.goto('about:blank');
    }
    expect(bad).toEqual([]);
  });
}

test.describe('with the real recordings', () => {
  test.use({ serviceWorkers: 'allow' });
  /** The page's own log of what was played, without replacing any file. */
  const listen = (page: Page) => page.addInitScript(() => {
    const w = window as unknown as { log: Log }; w.log = { played: 0, said: [] };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { this.addEventListener('ended', () => { if (this.src.startsWith('blob:') && this.duration > 0.3) w.log.played++; }, { once: true }); return play.call(this); };
  });
  test('Safari plays them, normal and slow', async ({ page, browserName }) => {
    test.skip(browserName !== 'webkit', 'the free Chromium cannot play AAC');
    await listen(page);
    await page.goto(APP);
    await page.locator('[data-act=grade][data-v=g3]').click();
    await button(page, 'מתחילות').click();
    await show(page, 'g3', 'hl4', 'picture');
    await button(page, 'להשמיע').click();
    await expect.poll(async () => (await log(page)).played).toBe(1);
    await button(page, 'לאט').click();
    await expect.poll(async () => (await log(page)).played).toBe(2);
  });
  test('all recordings of the grade are kept for use offline, apart from the app', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'offline mode with a service worker is only supported in Chromium');
    await page.goto(APP);
    await page.locator('[data-act=grade][data-v=g3]').click();
    await button(page, 'מתחילות').click();
    await page.evaluate(() => navigator.serviceWorker.ready);
    const kept = () => page.evaluate(async () => (await (await caches.open('tirgul-voice')).keys()).length);
    expect(await kept()).toBe(0); // math alone downloads no sound
    // A test that is over, and the other grade on the same iPad.
    const other = await page.evaluate(async () => {
      const cache = await caches.open('tirgul-voice'), name = (await (await fetch('voice/list.json')).json() as Record<string, string[]>)['g5-english']![0]!;
      for (const n of ['0000000.m4a', name]) await cache.put(`/tirgul/next/voice/${n}`, new Response('x'));
      return name;
    });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await button(page, 'אנגלית').click();
    const all = await page.evaluate(async () => (await (await fetch('voice/list.json')).json() as Record<string, string[]>)["g3-english"]!.length);
    await expect.poll(kept, { timeout: 20000 }).toBe(all + 1);
    expect(await page.evaluate(async (n) => [!!await caches.match('/tirgul/next/voice/0000000.m4a'), !!await caches.match(`/tirgul/next/voice/${n}`)], other)).toEqual([false, true]);
    await context.setOffline(true);
    const q = await show(page, 'g3', 'hv1', 'food');
    const sizes = await page.evaluate(async (names) => Promise.all(names.map(async (n) => (await (await caches.match(`/tirgul/next/voice/${n}`))!.arrayBuffer()).byteLength)), [clipName(q.listen!, false), clipName(q.listen!, true)]);
    expect(Math.min(...sizes)).toBeGreaterThan(1500);
  });
});
