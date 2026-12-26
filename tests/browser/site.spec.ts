/** The built site, served the way GitHub Pages serves it. */
import { expect, test } from '@playwright/test';

const SITE = 'http://127.0.0.1:4311/tirgul/';

test('app loads with stamp, noindex and no overflow', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`${SITE}next/`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.stamp')).toContainText(/עודכן .*\d{1,2}\.\d{1,2}\.\d{4}, \d{2}:\d{2}/);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect(errors).toEqual([]);
});

test('old pages still open at their addresses', async ({ page }) => {
  for (const p of ['', 'math.html', 'english.html', 'exams.html']) {
    const res = await page.goto(SITE + p);
    expect(res?.status(), p).toBe(200);
    await expect(page.locator('h1').first(), p).toBeVisible();
  }
});

test('works offline, and leaves the old pages alone', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'offline mode with a service worker is only supported in Chromium');
  await page.goto(`${SITE}next/`);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.goto(`${SITE}math.html`);
  expect(await page.evaluate(() => navigator.serviceWorker.controller)).toBeNull();
  await context.setOffline(true);
  await page.goto(`${SITE}next/`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await page.evaluate(async () => (await document.fonts.load('600 20px Fredoka', 'א')).length)).toBeGreaterThan(0);
});
