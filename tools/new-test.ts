/**
 * npm run new-test -- <g5|g3> <math|english> <name in English> --title "<Hebrew title>" [--date 2027-02-10] [--month 2027-02]
 * Makes an empty school test: its folder in content/ and its place in the list. It starts as "short", so the site does not show it
 * until it has questions. The title is public: no names, no school.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

export interface Wanted { pupil: string; subject: string; name: string; month: string; date?: string; title: string }
export function scaffold({ pupil, subject, name, month, date, title }: Wanted, index: string) {
  const dir = `${pupil}/${subject}/${month}-${name}`, id = `${pupil}-${subject}-${month}-${name}`;
  const constant = id.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
  const source = `import type { TestDef } from '../../../../src/engine/types.ts';

export const ${constant}: TestDef = {
  id: '${id}', pupil: '${pupil}', subject: '${subject}', title: '${title.replace(/[\\']/g, '\\$&')}',${date ? ` date: '${date}',` : ''} minutes: 30,
  // short: hidden. review: whole, waiting for the owner. ready: the owner approved it.
  stage: 'short',
  topics: {},
  quota: {},
  stickers: {},
  kinds: [],
  basics: [],
  skills: [],
};
`;
  const list = /(export const allTests: TestDef\[\] = \[[^\]]*)\]/, last = [...index.matchAll(/^import .*$/gm)].at(-1);
  if (!list.test(index) || !last) throw new Error('content/index.ts does not look as expected');
  const end = last.index + last[0].length;
  const next = `${index.slice(0, end)}\nimport { ${constant} } from './${dir}/test.ts';${index.slice(end)}`.replace(list, `$1, ${constant}]`);
  return { id, file: `content/${dir}/test.ts`, source, index: next };
}

function main(): void {
  const args = process.argv.slice(2), flag = (n: string) => { const i = args.indexOf(`--${n}`); return i < 0 ? undefined : args[i + 1]; };
  const [pupil = '', subject = '', name = ''] = args, title = flag('title'), date = flag('date'), month = flag('month') ?? date?.slice(0, 7) ?? new Date().toISOString().slice(0, 7);
  if (!/^g[35]$/.test(pupil) || !/^(?:math|english)$/.test(subject) || !/^[a-z][a-z0-9-]*$/.test(name) || !title || !/^\d{4}-\d\d$/.test(month) || (date && !/^\d{4}-\d\d-\d\d$/.test(date))) {
    throw new Error('usage: npm run new-test -- <g5|g3> <math|english> <name-in-english> --title "<Hebrew title>" [--date YYYY-MM-DD] [--month YYYY-MM]');
  }
  const made = scaffold({ pupil, subject, name, month, title, ...(date ? { date } : {}) }, readFileSync('content/index.ts', 'utf8'));
  if (existsSync(made.file)) throw new Error(`${made.file} is already there`);
  mkdirSync(dirname(made.file), { recursive: true });
  writeFileSync(made.file, made.source);
  writeFileSync('content/index.ts', made.index);
  console.log(`${made.id}\n${made.file}`);
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
