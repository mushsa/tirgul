/** Layout rules for the screen designs, on a small phone and on an iPad, in both themes. */
import { expect, test } from '@playwright/test';

const URL = 'http://127.0.0.1:4320/tirgul/next/design/index.html';
const SCREENS = ['home', 'question', 'fraction', 'right', 'wrong', 'end', 'practice'];

// 664 px is what Safari leaves on a regular iPhone while its bars are showing.
for (const [device, width, height] of [['phone', 375, 664], ['ipad', 820, 1180]] as const) {
  for (const theme of ['light', 'dark']) {
    test(`${device}, ${theme}: fits, big enough to tap, one main button`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const bad: string[] = [];
      for (const s of SCREENS) {
        await page.goto(`${URL}?theme=${theme}#${s}`);
        await page.waitForSelector('.screen');
        await page.evaluate(() => document.fonts.ready);
        bad.push(...(await page.evaluate(() => {
          const out: string[] = [], w = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth > w) out.push(`${document.documentElement.scrollWidth} px wide`);
          const main = document.querySelectorAll('.btn.primary').length;
          if (main !== 1) out.push(`${main} main buttons`);
          for (const b of document.querySelectorAll('button')) {
            const r = b.getBoundingClientRect();
            if (r.width && (r.width < 48 || r.height < 48)) out.push(`small button: ${b.textContent || b.ariaLabel} ${r.width}x${r.height}`);
            const digit = b.dataset.digit !== undefined;
            const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
            if (digit && !b.contains(hit)) out.push(`key ${b.dataset.digit} is covered or off screen`);
            if (b.scrollWidth > b.clientWidth + 1) out.push(`cut text: ${b.textContent}`);
          }
          return out;
        })).map((p) => `${s}: ${p}`));
      }
      expect(bad).toEqual([]);
    });
  }
}

test('a whole practice round can be played', async ({ page }) => {
  await page.goto(`${URL}#home`);
  await page.getByRole('button', { name: /תרגול מהיר/ }).click();
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.dots i.done')).toHaveCount(i);
    await page.getByRole('button', { name: 'רמז', exact: true }).click();
    await expect(page.locator('.hint')).toHaveCount(1);
    if (await page.locator('.option').count()) await page.locator('.option').first().click();
    else {
      await page.locator('[data-digit="4"]').click();
      if (await page.locator('[data-part=d]').count()) { await page.locator('[data-part=d]').click(); await page.locator('[data-digit="5"]').click(); }
    }
    await page.getByRole('button', { name: 'בדיקה' }).click();
    await expect(page.locator('.feedback')).toBeVisible();
    await page.getByRole('button', { name: 'הלאה' }).click();
  }
  await expect(page.getByRole('heading', { name: 'סיבוב שלם!' })).toBeVisible();
});
