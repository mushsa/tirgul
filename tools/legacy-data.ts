/** npm run legacy-data: writes content/legacy/data.json, which lets the new site read progress left by the old one. */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { hashSeed } from '../src/engine/rng.ts';
import { PHONE_SEED, type LegacyData } from '../src/storage/legacy.ts';
import { loadLegacyBank, type OldKind } from '../tests/support/legacy-bank.ts';

/** Kinds with more versions than this are left out: a chance repeat there is rare, and the list would be long. */
const MOST = 100;
const SEEDS = 3000;

export function legacyData(): LegacyData {
  const old = loadLegacyBank();
  const exams = Object.fromEntries(Object.entries(old.EXAMS).filter(([id]) => !id.endsWith('-new'))
    .map(([id]) => [id, (old.buildQuestions(id, 'x', null, null) as unknown as { id: string }[]).map((q) => q.id)]));
  const phone: LegacyData['phone'] = {};
  for (const subject of ['g5-math-new', 'g3-english-new']) {
    for (const o of old.SUBJECTS[subject]!.questions.filter((k) => k.type !== 'text')) {
      const found = new Map<number, number>();
      for (let i = 0; i < SEEDS && found.size <= MOST; i++) {
        const h = parseInt(oldHash(o, PHONE_SEED + i, old.makeRng), 36);
        if (!found.has(h)) found.set(h, i);
      }
      if (found.size <= MOST) phone[o.id] = [...found].flat();
    }
  }
  return { exams, phone };
}

/** The same text and hash as sigOf() in the old phone pages. */
export function oldHash(o: OldKind, seed: string, makeRng: (s: string) => unknown): string {
  const q = o.make(makeRng(`${seed}:${o.id}`));
  const right = q.options ? q.options.filter((x) => x.ok).map((x) => x.html).sort().join('~') : JSON.stringify(q.accept || q.answer || '');
  return hashSeed(`${o.id}|${q.text}|${q.listen || ''}|${q.svg || ''}|${right}`).toString(36);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const data = legacyData();
  writeFileSync('content/legacy/data.json', `${JSON.stringify(data)}\n`);
  console.log(`${Object.keys(data.exams).length} old exams, ${Object.values(data.phone).flat().length / 2} old phone questions`);
}
