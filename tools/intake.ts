/**
 * npm run intake -- <folder in inbox/> [--turn p008=180 …]
 * Turns the scans and photos of one school test into upright pictures in <folder>/pages/, and writes pages.md: which picture is
 * which printed page, in what order to read them, and which pages are missing. Nothing leaves this Mac, and inbox/ is never committed.
 * --turn fixes a page the program turned wrong or could not tell.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export interface Page { file: string; source: string; page: number; turned: number; edge: { n: number; x: number; y: number }[] }
export interface Numbered { file: string; source: string; turned: number; printed: number | null; guessed: boolean }

/**
 * The printed page number of each picture. Numbers near the edge may also belong to an exercise or be misread, so one source is
 * looked at as a whole: the run of pages, forwards or backwards, that agrees with the most pictures decides.
 */
export function numberPages(scans: Page[]): Numbered[] {
  // Photos are one page each: together they are one pile.
  const pages = scans.map((p) => (/\.pdf$/i.test(p.source) ? p : { ...p, source: 'photos' }));
  return [...new Set(pages.map((p) => p.source))].flatMap((source) => {
    const mine = pages.filter((p) => p.source === source), at = (i: number) => mine[i]!.edge.map((e) => e.n);
    const said: (number | null)[] = mine.map(() => null);
    // Stretches of pages that follow each other, so a missing page only starts a new stretch.
    for (const step of [1, -1]) for (let i = 0; i < mine.length; i++) for (const n of at(i)) {
      let hits = 1, last = i;
      for (let j = i + 1; j < mine.length && j - last <= 3; j++) if (at(j).includes(n + step * (j - i))) { hits++; last = j; }
      if (hits < 2) continue;
      for (let j = i; j <= last; j++) if (said[j] === null) said[j] = n + step * (j - i);
    }
    return mine.map((p, i) => {
      // A number of its own, when it is the only one there and fits between its neighbours.
      const before = said.slice(0, i).filter((x) => x !== null).at(-1), after = said.slice(i + 1).find((x) => x !== null), [only, ...more] = at(i);
      const alone = said[i] === null && only !== undefined && !more.length && before != null && after != null && only > Math.min(before, after) && only < Math.max(before, after) ? only : null;
      const printed = said[i] ?? alone;
      return { file: p.file, source, turned: p.turned, printed, guessed: printed !== null && !at(i).includes(printed) };
    });
  });
}
export const missing = (list: Numbered[]): number[] => {
  const have = new Set(list.flatMap((p) => p.printed ?? [])), all = [...have];
  return all.length < 2 ? [] : Array.from({ length: Math.max(...all) - Math.min(...all) + 1 }, (_, i) => Math.min(...all) + i).filter((n) => !have.has(n));
};
/** Pages with a number are put in order among themselves; a picture without one stays in its place in the pile. */
export function readingOrder(list: Numbered[]): Numbered[] {
  const nums = list.flatMap((p) => p.printed ?? []), back = nums.length > 1 && nums.filter((n, i) => i && n < nums[i - 1]!).length > nums.length / 2;
  const base = back ? [...list].reverse() : list, sorted = base.filter((p) => p.printed !== null).sort((x, y) => x.printed! - y.printed!);
  return base.map((p) => (p.printed === null ? p : sorted.shift()!));
}

function main(): void {
  const args = process.argv.slice(2), folder = resolve(args[0] ?? ''), turns = args.filter((a) => /^p\d{3}=(?:90|180|270)$/.test(a));
  if (!args[0] || relative(resolve('inbox'), folder).startsWith('..') || !existsSync(folder)) throw new Error('usage: npm run intake -- inbox/<grade>/<subject>/<date> [--turn p008=180 …]');
  const out = join(folder, 'pages'), index = join(out, 'pages.json');
  let pages: Page[];
  if (turns.length) {
    pages = JSON.parse(readFileSync(index, 'utf8')) as Page[];
    for (const t of turns) {
      const [name = '', by] = t.split('='), p = pages.find((x) => x.file === `${name}.jpg`);
      if (!p) throw new Error(`no page ${name}`);
      execFileSync('sips', ['-r', by!, join(out, p.file)], { stdio: 'ignore' });
      p.turned = (p.turned + Number(by)) % 360;
    }
  } else {
    const files = readdirSync(folder).filter((f) => /\.(?:pdf|jpe?g|png|heic|heif|tiff?|webp)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'he', { numeric: true }));
    if (!files.length) throw new Error(`no scans or photos in ${args[0]}`);
    if (existsSync(out) && !existsSync(index)) throw new Error(`${out} was not made by this tool; move it away first`);
    const bin = join(tmpdir(), 'tirgul-intake'), work = `${out}.new`, source = join(import.meta.dirname, 'intake.swift');
    if (!existsSync(bin) || statSync(bin).mtimeMs < statSync(source).mtimeMs) execFileSync('swiftc', ['-O', source, '-o', bin], { stdio: ['ignore', 'ignore', 'inherit'] });
    rmSync(work, { recursive: true, force: true });
    mkdirSync(work);
    const said = execFileSync(bin, [work, ...files.map((f) => join(folder, f))], { encoding: 'utf8', maxBuffer: 1 << 26 });
    pages = said.trim().split('\n').map((l) => JSON.parse(l) as Page);
    rmSync(out, { recursive: true, force: true });
    renameSync(work, out);
  }
  writeFileSync(index, JSON.stringify(pages, null, 1));

  const list = numberPages(pages), lines = [`# ${args[0]}`, ''];
  for (const source of new Set(list.map((p) => p.source))) {
    const mine = list.filter((p) => p.source === source), named = source === 'photos', order = readingOrder(mine), gone = missing(mine);
    lines.push(`## ${source}`, '', ...order.map((p) => `- ${p.file}${named ? ` (${pages.find((x) => x.file === p.file)!.source})` : ''}: ${p.printed ? `page ${p.printed}${p.guessed ? ' (from the pages around it)' : ''}` : 'no page number found'}${p.turned ? `, turned by ${p.turned}` : ''}`),
      '', gone.length ? `Missing between the first and the last page: ${gone.join(', ')}` : mine.some((p) => p.printed) ? 'No gaps in the page numbers that were found.' : 'No page numbers found: look at the pictures.', '');
  }
  writeFileSync(join(out, 'pages.md'), lines.join('\n'));
  console.log(lines.join('\n'));
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
