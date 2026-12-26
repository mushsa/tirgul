/** The question bank of the old site, run from the published page itself. It is the reference for the port. */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

export interface OldQuestion {
  text: string; svg?: string; listen?: string; say?: string; fallback?: string; hints: string[]; solution: string;
  answer?: number | [number, number]; accept?: string[]; options?: { html: string; ok: boolean; key: string }[];
}
export interface OldKind { id: string; topic: string; level: number; type: string; notebook?: boolean; strict?: boolean; make(r: unknown): OldQuestion }
interface OldBank {
  SUBJECTS: Record<string, { quota: Record<string, number>; questions: OldKind[] }>;
  EXAMS: Record<string, { questions: OldKind[] }>;
  makeRng(seed: string): unknown;
  buildQuestions(examId: string, seed: string, onlyIds: string[] | null, items: [string, string][] | null): OldQuestion[];
}

export function loadLegacyBank(page = 'legacy/exams.html'): OldBank {
  const src = readFileSync(page, 'utf8');
  const code = src.slice(src.indexOf('/* ---------- utilities'), src.indexOf('/* ---------- storage'))
    .replace(/^const \$ =.*$/m, '').replace(/^const app =.*$/m, '');
  const ctx = vm.createContext({ console, window: {}, document: {} });
  vm.runInContext(`${code}\n;globalThis.out = { SUBJECTS, EXAMS, makeRng, buildQuestions };`, ctx);
  return ctx.out as OldBank;
}

/** The old test each new one came from. */
export const OLD_SUBJECT: Record<string, string> = {
  'g5-math-2026-12-midyear': 'g5-math-new', 'g5-english': 'g5-english-new', 'g3-math': 'g3-math-new', 'g3-english': 'g3-english-new',
};
