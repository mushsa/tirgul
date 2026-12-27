import type { Answer, Question } from './types.ts';

export interface Grade { answered: boolean; correct: boolean; needsReview?: boolean }
const NONE: Grade = { answered: false, correct: false };

export function parseNum(s: unknown): number | null {
  const t = String(s ?? '').replace(/[,\s]/g, '').replace(/[−–]/g, '-');
  return /^-?\d+$/.test(t) ? Number(t) : null;
}

/** Normalise typed English: case, apostrophes, punctuation and (unless strict) contractions. */
export function normEn(s: unknown, strict = false): string {
  const t = String(s ?? '').toLowerCase()
    .replace(/[\u2018\u2019\u02BC`\u00B4\u2032]/g, "'")
    .replace(/[.!?,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (strict) return t;
  return t.replace(/\bi'm\b/g, 'i am')
    .replace(/\b(he|she|it)'s\b/g, '$1 is')
    .replace(/\b(you|we|they)'re\b/g, '$1 are')
    .replace(/\b(is|are|do|does)n't\b/g, '$1 not');
}

export function grade(q: Question, a: Answer): Grade {
  if (a == null || a === '') return NONE;
  switch (q.type) {
    case 'mc': {
      const o = q.options.find((x) => x.key === a);
      return o ? { answered: true, correct: o.ok } : NONE;
    }
    case 'multi': {
      if (!Array.isArray(a) || !a.length) return NONE;
      const want = q.options.filter((o) => o.ok).map((o) => o.key).sort().join();
      return { answered: true, correct: [...new Set(a)].sort().join() === want };
    }
    case 'num': {
      const v = parseNum(a);
      return v == null ? NONE : { answered: true, correct: v === q.answer };
    }
    case 'frac': {
      if (typeof a !== 'object' || Array.isArray(a)) return NONE;
      const n = parseNum(a.n), d = parseNum(a.d);
      if (n == null || d == null) return NONE;
      return { answered: true, correct: d !== 0 && n * q.answer[1] === q.answer[0] * d };
    }
    case 'str': {
      const t = normEn(a, q.strict);
      return t ? { answered: true, correct: q.accept.some((x) => normEn(x, q.strict) === t) } : NONE;
    }
    case 'order': {
      if (!Array.isArray(a) || !a.length) return NONE;
      const placed = a.map((k) => q.bank.find((t) => t.key === k)?.html);
      return { answered: true, correct: placed.length === q.tiles.length && placed.every((h, i) => h === q.tiles[i]) };
    }
    case 'text':
      return String(a).trim().length < 2 ? NONE : { answered: true, correct: false, needsReview: true };
  }
}

/** The answer a perfect pupil would give; used by the checks. */
export function perfectAnswer(q: Question): Answer {
  switch (q.type) {
    case 'mc': return q.options.find((o) => o.ok)?.key;
    case 'multi': return q.options.filter((o) => o.ok).map((o) => o.key);
    case 'num': return String(q.answer);
    case 'frac': return { n: String(q.answer[0]), d: String(q.answer[1]) };
    case 'str': return q.accept[0];
    case 'order': {
      const left = [...q.bank];
      return q.tiles.map((h) => left.splice(left.findIndex((t) => t.html === h), 1)[0]!.key);
    }
    case 'text': return q.model;
  }
}
