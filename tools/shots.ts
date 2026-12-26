/** Pictures of every design screen, in WebKit: tsx tools/shots.ts <folder>, with `npm run dev` running. */
import { webkit } from '@playwright/test';

const out = process.argv[2]!, base = process.argv[3] ?? 'http://localhost:5173';
const browser = await webkit.launch();
const SCREENS = ['home', 'question', 'fraction', 'right', 'wrong', 'end', 'practice'];
const SETS = [['phone', 390, 664], ['ipad', 820, 1100]] as const;
await Promise.all(SETS.flatMap(([device, width, height]) => ['light', 'dark'].map(async (theme) => {
  const page = await browser.newPage({ viewport: { width, height } });
  for (const s of SCREENS) {
    await page.goto('about:blank');
    await page.goto(`${base}/tirgul/next/design/index.html?theme=${theme}#${s}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200); // entrance animations
    await page.screenshot({ path: `${out}/${device}-${theme}-${s}.png` });
  }
})));
await browser.close();
