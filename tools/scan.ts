/**
 * Gate 5: nothing personal in the built site, in the files git tracks, or in commits about to be pushed.
 *   tsx tools/scan.ts                 built site + tracked files
 *   tsx tools/scan.ts --push <sha>…   also every commit that the remote does not have yet
 * The names live in private/forbidden.txt, only on the owner's Mac. A missing list fails, except on CI,
 * where just the general patterns run (the names are never sent there).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { listFiles } from './files.ts';

export interface Rule { label: string; test: RegExp }

export const GENERAL: Rule[] = [
  { label: 'e-mail address', test: /[\w.+-]+@(?!users\.noreply\.github\.com|anthropic\.com)[\w-]+\.(?:com|net|org|il|io|me|edu|gov)\b/i },
  { label: 'path on a personal computer', test: /\/(?:Users|home)\/(?!runner\b)[a-z][\w.-]+/i },
  { label: 'Israeli phone number', test: /(?<![\d.])05\d-?\d{7}(?![\d.])/ },
];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** One entry per line. "re:" starts a regular expression, "#" a comment. Plain words match whole words, in any case. */
export function parseRules(text: string): Rule[] {
  return text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l, i) => ({
    label: `private list, entry ${i + 1}`, // the entry itself is not printed, so logs stay clean
    test: l.startsWith('re:') ? new RegExp(l.slice(3), 'iu') : new RegExp(`(?<![\\p{L}\\p{N}])[ולבהמשכ]{0,2}${escape(l)}(?!\\p{L})`, 'iu'),
  }));
}

export function scanText(where: string, text: string, rules: Rule[]): string[] {
  return rules.flatMap((r) => {
    const m = r.test.exec(text);
    return m ? [`${where}:${text.slice(0, m.index).split('\n').length}: ${r.label}`] : [];
  });
}

export const isBinary = (b: Buffer) => b.subarray(0, 8000).includes(0);

function main(): void {
  const LIST = 'private/forbidden.txt';
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 29 });
  let rules = GENERAL;
  if (existsSync(LIST)) {
    const own = parseRules(readFileSync(LIST, 'utf8'));
    if (!own.length) throw new Error(`${LIST} is empty`);
    rules = [...GENERAL, ...own];
  } else if (!process.env.CI) throw new Error(`${LIST} is missing, so names cannot be checked`);
  if (!existsSync('dist')) throw new Error('dist/ is missing: run the build first');

  const files = [...listFiles('dist').map((f) => join('dist', f)),
    ...git('ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0').filter((f) => f && existsSync(f) && statSync(f).isFile())];
  const bad = files.flatMap((f) => {
    const data = readFileSync(f);
    return [...scanText(`name of ${f}`, f, rules), ...(isBinary(data) ? [] : scanText(f, data.toString('utf8'), rules))];
  });

  const at = process.argv.indexOf('--push');
  for (const sha of at < 0 ? [] : process.argv.slice(at + 1)) {
    for (const c of git('rev-list', sha, '--not', '--remotes=origin').split('\n').filter(Boolean)) {
      bad.push(...scanText(`commit ${c.slice(0, 8)}`, git('show', '--format=%an <%ae>%n%cn <%ce>%n%B', c), rules));
    }
  }
  if (bad.length) { console.error(`Personal details found:\n  ${bad.join('\n  ')}`); process.exit(1); }
  console.log(`privacy scan: ${files.length} files clean, ${rules.length} rules`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
