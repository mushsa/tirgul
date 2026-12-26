/** Gate 1: every kind, across thousands of seeds. */
import { describe, expect, it } from 'vitest';
import { allTests } from '../content/index.ts';
import { grade, perfectAnswer } from '../src/engine/grade.ts';
import { build, signature } from '../src/engine/question.ts';
import type { Question } from '../src/engine/types.ts';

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

for (const test of allTests) {
  describe(`kinds of ${test.id}`, () => {
    it('have unique ids and known topics', () => {
      expect(new Set(test.kinds.map((k) => k.id)).size).toBe(test.kinds.length);
      expect(test.kinds.filter((k) => !test.topics[k.topic]).map((k) => k.id)).toEqual([]);
    });
    it.each(test.kinds.map((k) => [k.id, k] as const))('%s', (_id, kind) => {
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
