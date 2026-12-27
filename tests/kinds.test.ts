/** Gate 1: every kind, across thousands of seeds. */
import { describe, expect, it } from 'vitest';
import { allTests } from '../content/index.ts';
import { grade, perfectAnswer } from '../src/engine/grade.ts';
import { build, signature } from '../src/engine/question.ts';
import { plainText } from '../src/engine/text.ts';
import type { Kind, Question } from '../src/engine/types.ts';

const SEEDS = 3000;
const MIN_VERSIONS = 30;
const strings = (q: Question) => [q.text, q.svg ?? '', q.listen ?? '', q.solution, ...q.hints, ...('options' in q ? q.options.map((o) => o.html) : [])];

/** Problems with one concrete question. Plain checks: an assertion library call per seed would be slow. */
export function problems(q: Question): string[] {
  const bad: string[] = [];
  const all = strings(q);
  if (all.some((s) => /undefined|NaN|null|Infinity|\[object/.test(s))) bad.push('broken value in text');
  if (all.some((s) => /[\u0591-\u05C7]/.test(s))) bad.push('nikud');
  if (all.some((s) => s.includes('÷'))) bad.push('division must be written with ":"');
  if (all.some((s) => /class="pic"><\/span>/.test(s)) || ('tiles' in q && q.tiles.some((t) => /class="pic"><\/span>/.test(t)))) bad.push('empty picture');
  if (q.type === 'order') {
    if (q.tiles.length < 2) bad.push('too few tiles');
    if (new Set(q.bank.map((t) => t.html)).size !== q.bank.length) bad.push('two tiles look the same');
    if (q.bank.slice(0, q.tiles.length).every((t, i) => t.html === q.tiles[i])) bad.push('the tiles are already in order');
  }
  if (!q.text.trim()) bad.push('no text');
  if (q.hints.length !== 3 || q.hints.some((h) => !h.trim())) bad.push('needs 3 hints');
  if (new Set(q.hints).size !== q.hints.length) bad.push('repeated hint');
  if (!q.solution.trim()) bad.push('no solution');
  if ('options' in q) {
    const right = q.options.filter((o) => o.ok).length;
    if (q.type === 'mc' && right !== 1) bad.push(`${right} right options`);
    if (q.type === 'mc' && q.options.length < 2) bad.push('too few options');
    if (q.type === 'multi' && (right < 1 || right === q.options.length)) bad.push(`${right} of ${q.options.length} options are right`);
    if (new Set(q.options.map((o) => o.html)).size !== q.options.length) bad.push('duplicate options');
    if (q.options.some((o) => !o.html.trim())) bad.push('empty option');
  }
  if (q.type === 'num' && !Number.isSafeInteger(q.answer)) bad.push(`answer ${q.answer} is not a whole number`);
  if (q.type === 'frac' && !(q.answer.every(Number.isSafeInteger) && q.answer[1] > 0)) bad.push(`bad fraction ${q.answer}`);
  const g = grade(q, perfectAnswer(q));
  if (!g.answered || (q.type === 'text' ? !g.needsReview : !g.correct)) bad.push('the right answer is not graded as right');
  return bad;
}

/** The exercise itself, so that the same one worded differently by two kinds is still found. */
function exercise(q: Question): string {
  const text = plainText(q.text), run = text.match(/[\d_(][\d_,./() ]*(?:[+−×:<=][\d_,./() ?]+)+/)?.[0];
  return run ? run.replace(/[\s,]/g, '').replace(/=$/, '') : `${text}|${plainText(q.svg ?? '')}`;
}

for (const test of allTests.filter((t) => t.skills)) {
  const basics = test.basics ?? [], kinds = [...test.kinds, ...basics];
  describe(`basics of ${test.id}`, () => {
    it('every skill has kinds without a notebook, and every basic kind belongs to a skill', () => {
      const byId = new Map(kinds.map((k) => [k.id, k])), skills = test.skills!;
      expect(new Set(skills.map((s) => s.id)).size).toBe(skills.length);
      expect(new Set(skills.map((s) => s.topic))).toEqual(new Set(Object.keys(test.topics)));
      for (const s of skills) {
        expect(s.kinds.length, s.id).toBeGreaterThan(1);
        for (const id of s.kinds) {
          const k = byId.get(id);
          expect(k, `${s.id}: ${id}`).toBeDefined();
          expect([k!.topic, !!k!.notebook, k!.type === 'text'], `${s.id}: ${id}`).toEqual([s.topic, false, false]);
        }
        expect(s.quick?.filter((id) => !s.kinds.includes(id)) ?? []).toEqual([]);
        expect(Object.keys(s.only ?? {}).filter((id) => !s.kinds.includes(id))).toEqual([]);
      }
      expect(basics.filter((k) => !skills.some((s) => s.kinds.includes(k.id))).map((k) => k.id)).toEqual([]);
    });
    it('a basic kind never gives an exercise that another kind gives too', () => {
      const from = new Map<string, string>(), twice = new Map<string, string>();
      for (const k of [...test.kinds.filter((x) => !x.notebook), ...basics]) {
        for (let i = 0; i < 1500; i++) {
          const e = exercise(build(k, `s${i}`)), first = from.get(e);
          if (first === undefined) from.set(e, k.id);
          else if (first !== k.id && basics.includes(k)) twice.set(`${first} and ${k.id}`, e);
        }
      }
      expect(Object.fromEntries(twice)).toEqual({});
    });
    it('basics stay small enough for the head', () => {
      // Most digits a number may have, zeros at its end not counted. Place value and rounding are about long numbers.
      const LONG: Record<string, number> = { q5rnd: 4, q5x10: 3, q5d10: 3, q5hlf: 3, q5qud: 3 };
      const limit = (k: Kind) => LONG[k.id] ?? (k.topic === 'tens' || k.topic === 'compare' ? 4 : 2);
      for (const k of basics) for (let i = 0; i < 500; i++) {
        const q = build(k, `s${i}`), nums = plainText(q.text).replace(/,(?=\d{3})/g, '').match(/\d+/g) ?? [];
        const hard = nums.filter((n) => n.replace(/0+$/, '').length > limit(k));
        expect(hard, `${k.id}: ${q.text}`).toEqual([]);
      }
    });
  });
}

/** Ported as they were: a word that is heard and has no written version. */
const SILENT_BEFORE = ['ga2', 'ga3', 'gv1', 'gv2', 'gv3', 'gx2', 'gx4', 'gx6'];
/** Ported as they were: these pairs share a sentence. */
const SHARED_BEFORE = ['eb2+eh5', 'eb7+eh6', 'eh1+eh4', 'eh2+eh4'];
for (const test of allTests.filter((t) => t.subject === 'english')) {
  it(`${test.id}: there is something to read when the sound is missing`, () => {
    expect(test.kinds.filter((k) => { const q = build(k, 's1'); return q.listen && !q.fallback && !/data-act="say"/.test(q.text); }).map((k) => k.id).filter((id) => !SILENT_BEFORE.includes(id))).toEqual([]);
  });
  it(`${test.id}: two kinds never ask the same thing`, () => {
    const from = new Map<string, string>(), twice = new Set<string>();
    for (const k of test.kinds) for (let i = 0; i < 1500; i++) {
      const q = build(k, `s${i}`), key = `${plainText(q.text)}|${q.listen ?? ''}|${plainText(q.svg ?? '')}`, first = from.get(key);
      if (first === undefined) from.set(key, k.id); else if (first !== k.id) twice.add(`${first}+${k.id}`);
    }
    expect([...twice].filter((t) => !SHARED_BEFORE.includes(t))).toEqual([]);
  });
}

for (const test of allTests) {
  const all = [...test.kinds, ...(test.basics ?? [])];
  describe(`kinds of ${test.id}`, () => {
    it('have unique ids and known topics', () => {
      expect(new Set(all.map((k) => k.id)).size).toBe(all.length);
      expect(all.filter((k) => !test.topics[k.topic]).map((k) => k.id)).toEqual([]);
    });
    it.each(all.map((k) => [k.id, k] as const))('%s', (_id, kind) => {
      const versions = new Set<string>(), found = new Map<string, string>();
      for (let i = 0; i < SEEDS; i++) {
        const q = build(kind, `s${i}`);
        versions.add(signature(q));
        for (const p of problems(q)) if (!found.has(p)) found.set(p, `seed s${i}: ${q.text}`);
      }
      expect(Object.fromEntries(found)).toEqual({});
      expect(signature(build(kind, 's1'))).toBe(signature(build(kind, 's1')));
      if (!kind.small) expect(versions.size, `${kind.id} has only ${versions.size} versions`).toBeGreaterThanOrEqual(MIN_VERSIONS);
    });
  });
}
