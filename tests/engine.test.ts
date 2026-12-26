import { describe, expect, it } from 'vitest';
import { ltr } from '../content/shared/format.ts';
import { grade, normEn } from '../src/engine/grade.ts';
import type { Question } from '../src/engine/types.ts';

const base = { id: 'x', seed: 's', topic: 't', level: 1, points: 3, notebook: false, text: 't', hints: ['a', 'b', 'c'], solution: 's' } as const;
const opts = [{ key: 'o0', html: 'a', ok: true }, { key: 'o1', html: 'b', ok: true }, { key: 'o2', html: 'c', ok: false }];
const q = (x: object) => ({ ...base, ...x }) as unknown as Question;

describe('grading', () => {
  it('numbers: commas and spaces are fine, words are not an answer', () => {
    const n = q({ type: 'num', answer: 1200 });
    expect(grade(n, '1,200').correct).toBe(true);
    expect(grade(n, '1 200').correct).toBe(true);
    expect(grade(n, '120')).toEqual({ answered: true, correct: false });
    expect(grade(n, 'abc').answered).toBe(false);
  });
  it('fractions: equivalent ones are right, zero denominator is not', () => {
    const f = q({ type: 'frac', answer: [1, 2] });
    expect(grade(f, { n: '3', d: '6' }).correct).toBe(true);
    expect(grade(f, { n: '0', d: '0' }).correct).toBe(false);
    expect(grade(f, { n: '1', d: '' }).answered).toBe(false);
  });
  it('multi-select needs exactly the right set', () => {
    const m = q({ type: 'multi', options: opts });
    expect(grade(m, ['o1', 'o0']).correct).toBe(true);
    expect(grade(m, ['o0']).correct).toBe(false);
    expect(grade(m, ['o0', 'o1', 'o2']).correct).toBe(false);
    expect(grade(m, []).answered).toBe(false);
  });
  it('typed English: contractions match unless strict', () => {
    const s = { type: 'str', accept: ["He isn't here."] };
    expect(grade(q(s), 'he is not here').correct).toBe(true);
    expect(grade(q({ ...s, strict: true }), 'he is not here').correct).toBe(false);
    expect(normEn('She’s  HAPPY!')).toBe('she is happy');
  });
  it('free writing is never scored', () => {
    expect(grade(q({ type: 'text', model: '' }), 'I have a cat')).toEqual({ answered: true, correct: false, needsReview: true });
  });
});

it('refuses Hebrew inside a math run', () => {
  expect(() => ltr('3 תפוחים')).toThrow();
});
