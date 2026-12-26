/** Real progress, made by clicking through the published old pages, has to survive the move. */
import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { allTests } from '../../content/index.ts';
import { startExam } from '../../src/engine/attempt.ts';
import { buildAll, signature } from '../../src/engine/question.ts';
import { readLegacy, type LegacyData } from '../../src/storage/legacy.ts';
import type { Pupil, Subject } from '../../src/engine/types.ts';
import { test } from './touch.ts';

const SITE = 'http://127.0.0.1:4311/tirgul/';
const data: LegacyData = JSON.parse(readFileSync('content/legacy/data.json', 'utf8'));
const stored = (page: Page) => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
const words = (s: string) => s.replace(/[\u2066-\u2069\s]/g, '');

// The old pages ask Google for fonts. The checks do not need them and should not wait for the network.
test.beforeEach(({ page }) => page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort()));

/** After the import, ten new exams may not contain anything the old site already asked. */
function import10(all: Record<string, string>, pupil: Pupil, subject: Subject) {
  const save = readLegacy(pupil, allTests, data, (k) => all[k] ?? null)!;
  const def = allTests.find((t) => t.pupil === pupil && t.subject === subject)!;
  const before = new Set(save.history[subject].seen.keys()), old = structuredClone(save.attempts); // starting an exam closes the open one
  const fresh = Array.from({ length: 10 }, (_, i) => startExam(save, def, i % 2 ? 'hard' : 'same', `n${i}`, Date.now() + i));
  const sigs = fresh.flatMap((a) => buildAll(def.kinds, a.items).map(signature));
  return { def, before, old, repeated: sigs.filter((s) => before.has(s)) };
}

test('exams of the old exam room', async ({ page }) => {
  await page.goto(`${SITE}exams.html`);
  await page.locator('[data-act=student][data-id=g3]').first().click();
  const shown: string[] = [];
  for (let i = 0; i < 3; i++) {
    await page.locator('[data-act=new-exam][data-exam=g3-math-new][data-level=same]').first().click();
    shown.push(words(await page.locator('.qtext').first().innerText()));
    await page.goto(`${SITE}exams.html`);
    await page.locator('[data-act=student][data-id=g3]').first().click();
  }
  const { def, before, old, repeated } = import10(await stored(page), 'g3', 'math');
  expect(old.map((a) => a.status)).toEqual(['abandoned', 'abandoned', 'open']);
  expect(before.size).toBe(3 * 18);
  // The rebuilt question is the one she really saw on the old page.
  const first = old.map((a) => buildAll(def.kinds, a.items)[0]!.text);
  await page.setContent(first.map((t) => `<p>${t}</p>`).join(''));
  const rebuilt = (await page.locator('p').allInnerTexts()).map(words);
  rebuilt.forEach((t, i) => expect(shown[i]).toContain(t));
  expect(repeated).toEqual([]);
});

test('the exam of the old phone practice', async ({ page }) => {
  await page.goto(`${SITE}math.html`);
  await page.locator('[data-act=examNew][data-level=same]').first().click();
  const { before, old, repeated } = import10(await stored(page), 'g5', 'math');
  expect(old).toHaveLength(1);
  expect(before.size).toBe(old[0]!.items.length);
  expect(repeated).toEqual([]);
});
