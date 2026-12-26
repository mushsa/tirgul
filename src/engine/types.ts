import type { Rng } from './rng.ts';

export type Level = 1 | 2 | 3;
export type ExamLevel = 'same' | 'hard';
export type Fraction = readonly [numerator: number, denominator: number];

export interface OptionDef { html: string; ok: boolean }
export interface Option extends OptionDef { key: string }

interface MadeBase {
  /** Question text, HTML. Every math run must go through ltr() / frac(). */
  text: string;
  svg?: string;
  /** English text to be played aloud. */
  listen?: string;
  /** General, then specific, then almost there. */
  hints: readonly [string, string, string];
  solution: string;
}

/** What each question type must supply. */
export interface Bodies {
  mc: { options: OptionDef[] };
  multi: { options: OptionDef[] };
  num: { answer: number };
  frac: { answer: Fraction };
  /** Typed English. strict: contractions are not treated as equal to the full form. */
  str: { accept: string[]; strict?: boolean };
  /** Free writing. Never graded automatically: a parent reads it. */
  text: { model: string };
}
export type QuestionType = keyof Bodies;

/** A question kind: one idea that yields many versions, one per seed. */
export type Kind = {
  [T in QuestionType]: {
    id: string;
    topic: string;
    level: Level;
    type: T;
    /** Needs paper to solve. */
    notebook?: boolean;
    /** Reason this kind is allowed fewer than 30 versions. */
    small?: string;
    make(r: Rng): MadeBase & Bodies[T];
  };
}[QuestionType];

interface QuestionMeta { id: string; seed: string; topic: string; level: Level; points: number; notebook: boolean }
type Built<B> = B extends { options: OptionDef[] } ? { options: Option[] } : B;
export type Question = {
  [T in QuestionType]: QuestionMeta & MadeBase & { type: T } & Built<Bodies[T]>;
}[QuestionType];

export type Answer = string | string[] | { n: string; d: string } | null | undefined;

/** One question of an exam: the kind and the seed that rebuilds it. */
export interface Item { id: string; seed: string }

/** A school test: which kinds it draws on and how many questions per topic. */
export interface TestDef {
  id: string;
  topics: Record<string, string>;
  quota: Record<string, number>;
  kinds: Kind[];
}
