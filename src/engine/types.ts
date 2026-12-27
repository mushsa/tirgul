import type { Rng } from './rng.ts';

export type Level = 1 | 2 | 3;
export type ExamLevel = 'same' | 'hard';
export type Fraction = readonly [numerator: number, denominator: number];

export interface OptionDef { html: string; ok: boolean }
export interface Option extends OptionDef { key: string }

/** General, then specific, then almost there. */
export type Hints = readonly [string, string, string];

interface MadeBase {
  /** Question text, HTML. Every math run must go through ltr() / frac(). */
  text: string;
  svg?: string;
  /** English text to be played aloud. */
  listen?: string;
  /** English read aloud after answering. */
  say?: string;
  /** Shown instead of the sound when the device cannot play it. */
  fallback?: string;
  hints: Hints;
  solution: string;
  /** What the question is about, for skills that share a kind. Never shown. */
  tag?: string;
}

/** What each question type must supply. */
export interface Bodies {
  mc: { options: OptionDef[] };
  multi: { options: OptionDef[] };
  num: { answer: number };
  frac: { answer: Fraction };
  /** Typed English. */
  str: { accept: readonly string[] };
  /**
   * Tiles to put in order: words of a sentence, letters of a word, pictures. `extra` are tiles that do not belong.
   * `end` is the mark that closes the sentence; `glue` is what stands between the tiles.
   */
  order: { tiles: readonly string[]; extra?: readonly string[]; end?: '.' | '?'; glue?: '' | ' ' };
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
    /** Typed English: a contraction is not accepted for the full form, or the other way round. */
    strict?: boolean;
    /** Reason this kind is allowed fewer than 30 versions. */
    small?: string;
    make(r: Rng): MadeBase & Bodies[T];
  };
}[QuestionType];

interface QuestionMeta { id: string; seed: string; topic: string; level: Level; points: number; notebook: boolean; strict: boolean }
export interface Tile { key: string; html: string }
type Built<B> = B extends { options: OptionDef[] } ? { options: Option[] } : B extends { tiles: readonly string[] } ? B & { bank: Tile[] } : B;
export type Question = {
  [T in QuestionType]: QuestionMeta & MadeBase & { type: T } & Built<Bodies[T]>;
}[QuestionType];

export type Answer = string | string[] | { n: string; d: string } | null | undefined;

/** One question of an exam: the kind and the seed that rebuilds it. */
export interface Item { id: string; seed: string }

export type Pupil = 'g5' | 'g3';
export type Subject = 'math' | 'english';

/** One thing to know by heart, practised in the head. Shown on the map of skills. */
export interface Skill {
  /** Kept in the saved progress: never change it once published. */
  id: string;
  topic: string;
  title: string;
  /** Question kinds that practise it, none of them needing a notebook. Taken from the exam kinds and from the basics. */
  kinds: string[];
  /** Kinds shared by two skills: only the questions whose plain text, or #tag, matches belong to this one. */
  only?: Record<string, RegExp>;
  /** Those of them that take a few seconds, for the warm-up. */
  quick?: string[];
}

/** A school test: which kinds it draws on and how many questions per topic. */
export interface TestDef {
  id: string;
  pupil: Pupil;
  subject: Subject;
  title: string;
  /** Day of the school test, YYYY-MM-DD, once known. */
  date?: string;
  /** About how long a full exam takes. */
  minutes: number;
  /**
   * ready: may be shown to the girls. review: holds enough questions, the owner has not approved the new ones yet.
   * short: not enough questions. The checks demand 15 full exams per level with nothing repeated, except when short.
   */
  stage: 'ready' | 'review' | 'short';
  /** Exams done on the old site count for the stickers of this test. Only for the first tests of this site. */
  oldSite?: true;
  topics: Record<string, string>;
  quota: Record<string, number>;
  /** The sticker each topic earns, by its name in src/ui/art.ts. */
  stickers?: Record<string, string>;
  kinds: Kind[];
  /** Kinds for quick practice only: they never appear in an exam. */
  basics?: Kind[];
  /** Same meaning as stage, for the basics. */
  basicsStage?: 'ready' | 'review';
  skills?: Skill[];
}
