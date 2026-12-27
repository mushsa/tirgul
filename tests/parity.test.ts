/** The port must not change a question: every old kind is compared with the bank of the published old site. */
import { describe, expect, it } from 'vitest';
import { allTests } from '../content/index.ts';
import { build } from '../src/engine/question.ts';
import { plainText } from '../src/engine/text.ts';
import type { Kind } from '../src/engine/types.ts';
import { loadLegacyBank, OLD_SUBJECT, type OldKind } from './support/legacy-bank.ts';

const SEEDS = 300;
const old = loadLegacyBank();

/** Wording that was changed on purpose. The answer and the options still have to match. */
const REWORDED: Record<string, string> = {};

// Spacing is layout. The old brand colours were renamed; plainText already ignores colours.
// Single angles are compared by their size: the old drawing cut off the side of every angle above 90 degrees.
const angles = (html: string) => html.replace(/<svg[^>]*aria-label="(זווית של \d+ מעלות)"[\s\S]*?<\/svg>/g, (svg, name) => `[${name} ${/<text[^>]*>([^<]*)/.exec(svg)?.[1] ?? ''}]`);
// Quadrilaterals got a taller frame: the lowest and highest letters touched the edge or were cut.
const frame = (html: string) => html.replace('viewBox="-10 -10 240 170"', 'viewBox="-10 -18 240 190"');
const same = (html?: string) => plainText(frame(angles(html ?? ''))).replace(/\s/g, '');
const json = (v: unknown) => JSON.stringify(v ?? null);

export function difference(kind: Kind, was: OldKind, seed: string): string | null {
  const q = build(kind, seed), o = was.make(old.makeRng(`${seed}:${was.id}`));
  const checks: [string, string, string][] = [
    ['listen', q.listen ?? '', o.listen ?? ''], ['say', q.say ?? '', o.say ?? ''],
    ['figure', same(q.svg), same(o.svg)], ['fallback', same(q.fallback), same(o.fallback)],
  ];
  if (!REWORDED[kind.id]) {
    checks.push(['text', same(q.text), same(o.text)], ['solution', same(q.solution), same(o.solution)]);
    q.hints.forEach((h, i) => checks.push([`hint ${i + 1}`, same(h), same(o.hints[i])]));
  }
  if ('answer' in q) checks.push(['answer', json(q.answer), json(o.answer)]);
  if ('accept' in q) checks.push(['accept', json(q.accept), json(o.accept)]);
  if ('options' in q) {
    const keyed = o.options!.map((x, i) => ({ ...x, key: `o${i}` }));
    const shuffled = (old.makeRng(`${seed}:shuffle:${was.id}`) as { shuffle<T>(a: T[]): T[] }).shuffle(keyed);
    const list = (a: { html: string; ok: boolean; key: string }[]) => a.map((x) => `${x.key} ${x.ok} ${same(x.html)}`).join(' | ');
    checks.push(['options', list(q.options), list(shuffled)]);
  }
  const bad = checks.find(([, a, b]) => a !== b);
  return bad ? `seed ${seed}, ${bad[0]}:\n  now ${bad[1]}\n  was ${bad[2]}` : null;
}

/** Tests made for this site have nothing to be compared with. The four that came from the old one are all here. */
const ported = allTests.filter((t) => t.oldSite);
it('covers every subject of the old site', () => { expect(ported.map((t) => t.id).sort()).toEqual(Object.keys(OLD_SUBJECT).sort()); });

for (const test of ported) {
  describe(`${test.id} equals the old bank`, () => {
    const was = old.SUBJECTS[OLD_SUBJECT[test.id]!]!;
    it('has every old kind, with the same quota', () => {
      expect(test.quota).toEqual({ ...was.quota });
      expect(was.questions.filter((o) => !test.kinds.some((k) => k.id === o.id)).map((o) => o.id)).toEqual([]);
    });
    it.each(was.questions.map((o) => [o.id, o] as const))('%s', (id, o) => {
      const kind = test.kinds.find((k) => k.id === id)!;
      expect([kind.topic, kind.level, kind.type, !!kind.notebook, !!kind.strict]).toEqual([o.topic, o.level, o.type, !!o.notebook, !!o.strict]);
      for (let i = 0; i < SEEDS; i++) expect(difference(kind, o, `p${i}`)).toBeNull();
    });
  });
}

it('really compares: one changed answer is caught', () => {
  const kind = allTests[0]!.kinds.find((k) => k.type === 'num')!;
  const was = old.SUBJECTS['g5-math-new']!.questions.find((o) => o.id === kind.id)!;
  const broken = { ...kind, make: (r) => { const q = kind.make(r) as { answer: number }; return { ...q, answer: q.answer + 1 }; } } as Kind;
  expect(difference(kind, was, 'x')).toBeNull();
  expect(difference(broken, was, 'x')).toContain('answer');
});
