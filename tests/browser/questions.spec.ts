/** Gates 3 and 4: math direction and layout at 375 px, for every kind. */
import { expect, test, type Page } from '@playwright/test';

const HARNESS = 'http://127.0.0.1:4320/tirgul/next/tools/harness/index.html';

async function open(page: Page, versions: number) {
  await page.goto(`${HARNESS}?versions=${versions}`);
  await page.waitForSelector('body[data-ready=yes]');
}

/** Runs in the page. Measures where each glyph really is, instead of trusting the markup. */
function directionProblems(rootSelector: string): string[] {
  const root = document.querySelector(rootSelector)!;
  const bad: string[] = [];
  const where = (n: Node) => {
    const a = (n instanceof Element ? n : n.parentElement!).closest<HTMLElement>('[data-kind]');
    return a ? `${a.dataset.kind}/${a.dataset.seed}` : '-';
  };
  // A division has a space on both sides of its colon, or on none. "ב-4: 12" is punctuation, and right to left is its right order.
  const MATH = /\d\s*[+\-−×=<>]\s*[\d?]|\d\s+:\s*[\d?]|\d:[\d?]/, PUNCTUATION = /\d:\s+[\d(?]/;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent!, run = n.parentElement!.closest('.ltr, .en, .frac');
    if (!run && !MATH.test(text)) continue;
    if (!run) bad.push(`${where(n)}: math outside a left-to-right run: ${text.trim()}`);
    if (run && !run.matches('.en') && PUNCTUATION.test(text)) bad.push(`${where(n)}: a colon of the sentence inside an exercise: ${text.trim()}`);
    let last: DOMRect | null = null;
    for (let i = 0; i < text.length; i++) {
      if (/\s/.test(text[i]!)) continue;
      const range = document.createRange();
      range.setStart(n, i);
      range.setEnd(n, i + 1);
      const box = range.getBoundingClientRect();
      if (last && Math.abs(box.top - last.top) < 4 && box.left < last.left - 0.5) {
        bad.push(`${where(n)}: "${text.trim()}" is drawn out of order`);
        break;
      }
      last = box;
    }
  }
  // Two separate runs joined only by a sign would be laid out right to left, which flips < and >.
  for (const el of root.querySelectorAll('.ltr, .frac')) {
    if (el.parentElement!.closest('.ltr')) continue;
    let between = '', next = el.nextSibling;
    while (next && next.nodeType === Node.TEXT_NODE) { between += next.textContent; next = next.nextSibling; }
    if (next instanceof Element && next.matches('.ltr, .frac') && !/^:\s/.test(between) && /^[\s+\-−×:=<>?]*$/.test(between)) {
      bad.push(`${where(el)}: one exercise split into two runs: ${el.textContent}${between}${next.textContent}`);
    }
  }
  return bad;
}

test('gate 3: math reads left to right in every kind', async ({ page }) => {
  await open(page, 12);
  expect(await page.locator('.ltr').count()).toBeGreaterThan(100);
  expect(await page.evaluate(directionProblems, '#root')).toEqual([]);
});

test('gate 3 really measures: broken samples are caught', async ({ page }) => {
  await open(page, 1);
  const check = async (html: string) => {
    await page.evaluate((h) => { document.querySelector('#root')!.innerHTML = h; }, html);
    return (await page.evaluate(directionProblems, '#root')).join('\n');
  };
  expect(await check('<p>פתרי: 5 + 3 = 8</p>')).toContain('drawn out of order');
  expect(await check('<p>מה גדול? <span class="ltr" dir="ltr">3</span> &lt; <span class="ltr" dir="ltr">5</span></p>')).toContain('split into two runs');
  expect(await check('<p>פתרי: 12 : 4</p>')).toContain('drawn out of order');
  expect(await check('<p>פתרי: 12:4</p>')).toContain('outside a left-to-right run');
  expect(await check('<p><span class="ltr" dir="ltr">12</span> : <span class="ltr" dir="ltr">4</span></p>')).toContain('split into two runs');
  expect(await check('<p>מצמצמים ב<span class="ltr" dir="ltr">-4: 12 : 4 = 3</span></p>')).toContain('a colon of the sentence');
  expect(await check('<p>מצמצמים ב-4: <span class="ltr" dir="ltr">12 : 4 = 3</span></p>')).toBe('');
  expect(await check('<p>פתרי: <span class="ltr" dir="ltr">5 + 3 = 8</span></p>')).toBe('');
});

test('gate 4: nothing overflows at 375 px', async ({ page }) => {
  await open(page, 6);
  const bad = await page.evaluate(() => {
    const out: string[] = [], width = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > width) out.push(`page is ${document.documentElement.scrollWidth} px wide`);
    for (const a of document.querySelectorAll<HTMLElement>('[data-kind]')) {
      const id = `${a.dataset.kind}/${a.dataset.seed}`;
      for (const el of a.querySelectorAll<HTMLElement>('*')) {
        const b = el.getBoundingClientRect();
        if (b.left < -0.5 || b.right > width + 0.5) { out.push(`${id}: ${el.className || el.tagName} sticks out`); break; }
      }
      for (const b of a.querySelectorAll('button')) {
        if (b.getBoundingClientRect().height < 48) out.push(`${id}: button lower than 48 px`);
        if (b.scrollWidth > b.clientWidth) out.push(`${id}: text cut in a button`);
      }
    }
    return out;
  });
  expect(bad).toEqual([]);
});

test('gate 4: no drawing is cut off at its edges', async ({ page }) => {
  await open(page, 6);
  const bad = await page.evaluate(() => [...document.querySelectorAll<SVGSVGElement>('[data-kind] svg')].flatMap((svg) => {
    const view = svg.viewBox.baseVal, id = svg.closest<HTMLElement>('[data-kind]')!.dataset;
    const b = svg.getBBox(); // shapes without the width of their lines
    const out = b.x < view.x - 0.5 || b.y < view.y - 0.5 || b.x + b.width > view.x + view.width + 0.5 || b.y + b.height > view.y + view.height + 4; // a text box reaches 4 below the letters
    return out ? [`${id.kind}/${id.seed}: ${svg.getAttribute('aria-label')}`] : [];
  }));
  expect(bad).toEqual([]);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`text contrast is AA, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await open(page, 1);
    const ratios = await page.evaluate(() => {
      const css = getComputedStyle(document.documentElement);
      const lum = (name: string) => {
        const hex = css.getPropertyValue(name).trim();
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      const pairs = [['--text', '--bg'], ['--text', '--card'], ['--muted', '--bg'], ['--muted', '--card'], ['--on-coral', '--coral'], ['--coral', '--bg'], ['--coral', '--card'],
        ['--mint', '--card'], ['--berry', '--card'], ['--on-coral-soft', '--coral-soft'], ['--on-mint-soft', '--mint-soft'], ['--on-amber-soft', '--amber-soft'], ['--on-berry-soft', '--berry-soft']];
      return pairs.map(([a, b]) => {
        const [x, y] = [lum(a!), lum(b!)];
        return { pair: `${a} on ${b}`, ratio: (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) };
      });
    });
    expect(ratios.filter((r) => !(r.ratio >= 4.5))).toEqual([]);
  });
}
