/** What a device keeps for one pupil, and its stored form. No name or nickname is ever part of it. */
import type { Attempt, Progress } from '../engine/attempt.ts';
import { newHistory, type History } from '../engine/exam.ts';
import type { Round } from '../engine/round.ts';
import { mergeSkill, type SkillState } from '../engine/skills.ts';
import type { Answer, Pupil, Subject } from '../engine/types.ts';

export const VERSION = 1;
export const SUBJECTS: Subject[] = ['math', 'english'];

/** Results of the old phone practice, by kind. A copy of what the old page holds, replaced on every import. */
export interface OldPractice { stars: number; kinds: Record<string, { right: number; wrong: number; missed: boolean }> }
export interface Save extends Progress {
  pupil: Pupil;
  oldPractice: Partial<Record<Subject, OldPractice>>;
  /** How well she knows each skill, by skill id. */
  skills: Record<Subject, Record<string, SkillState>>;
  /** The round she is in the middle of. Belongs to this device: not merged. */
  rounds: Partial<Record<Subject, Round>>;
  /** Days with a finished exam or round, YYYY-MM-DD, sorted. */
  days: string[];
  /** "test:topic" -> when it was earned. */
  earned: Record<string, number>;
}

export const newSave = (pupil: Pupil): Save => ({
  pupil, history: { math: newHistory(), english: newHistory() }, attempts: [], oldPractice: {},
  skills: { math: {}, english: {} }, rounds: {}, days: [], earned: {},
});

interface StoredHistory { seen: string; kindAt: Record<string, number> }
export type Stored = Omit<Save, 'history'> & { v: number; history: Record<Subject, StoredHistory> };

/** The questions of one exam share a time, so they are kept as "time:signature,signature;…". */
export function packSeen(seen: History['seen']): string {
  const byTime = new Map<number, string[]>();
  for (const [sig, at] of seen) byTime.set(at, [...(byTime.get(at) ?? []), sig]);
  return [...byTime].sort((a, b) => a[0] - b[0]).map(([at, sigs]) => `${at.toString(36)}:${sigs.join(',')}`).join(';');
}
export function unpackSeen(text: string): History['seen'] {
  const seen: History['seen'] = new Map();
  for (const group of text.split(';').filter(Boolean)) {
    const [time = '', sigs = ''] = group.split(':');
    const at = parseInt(time, 36);
    if (!Number.isFinite(at) || !sigs) throw new Error('bad history');
    for (const sig of sigs.split(',')) seen.set(sig, at);
  }
  return seen;
}

export function toStored(s: Save): Stored {
  const pack = (h: History): StoredHistory => ({ seen: packSeen(h.seen), kindAt: Object.fromEntries(h.kindAt) });
  return { v: VERSION, ...s, history: { math: pack(s.history.math), english: pack(s.history.english) } };
}

type Loose = Record<string, unknown>;
export type Migration = (old: Loose) => Loose;
/** MIGRATIONS[n] turns version n into version n + 1. Never edit one that was published: add the next. */
export const MIGRATIONS: Record<number, Migration> = {};

export class NewerVersion extends Error {}

export function migrate(data: Loose, steps = MIGRATIONS, target = VERSION): Loose {
  const from = data.v;
  if (typeof from !== 'number' || !Number.isInteger(from)) throw new Error('no version');
  if (from > target) throw new NewerVersion(`saved by version ${from}`);
  for (let v = from; v < target; v++) {
    const step = steps[v];
    if (!step) throw new Error(`no way to upgrade from version ${v}`);
    data = { ...step(data), v: v + 1 };
  }
  return data;
}

const isObject = (x: unknown): x is Loose => typeof x === 'object' && x !== null && !Array.isArray(x);
const isTime = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const isAnswer = (x: unknown): x is Answer =>
  x == null || typeof x === 'string' || (Array.isArray(x) && x.every((y) => typeof y === 'string'))
  || (isObject(x) && typeof x.n === 'string' && typeof x.d === 'string');

const isItem = (i: unknown) => isObject(i) && typeof i.id === 'string' && typeof i.seed === 'string';

function isRound(x: unknown): x is Round {
  return isObject(x) && typeof x.id === 'string' && typeof x.testId === 'string' && SUBJECTS.includes(x.subject as Subject)
    && Array.isArray(x.items) && x.items.every(isItem) && Array.isArray(x.answers) && x.answers.length === x.items.length && x.answers.every(isAnswer)
    && isObject(x.plan) && Array.isArray(x.skills) && x.skills.length === x.items.length && Array.isArray(x.back) && Array.isArray(x.grew)
    && isTime(x.at) && isTime(x.right) && typeof x.checked === 'boolean';
}

function isAttempt(x: unknown): x is Attempt {
  return isObject(x) && typeof x.id === 'string' && typeof x.testId === 'string' && SUBJECTS.includes(x.subject as Subject)
    && (x.mode === 'exam' || x.mode === 'redo') && (x.level === 'same' || x.level === 'hard')
    && ['open', 'abandoned', 'done'].includes(x.status as string) && isTime(x.createdAt) && isTime(x.updatedAt)
    && Array.isArray(x.items) && x.items.every(isItem)
    && Array.isArray(x.answers) && x.answers.length === x.items.length && x.answers.every(isAnswer);
}

/** Reads any stored version. Throws when the data makes no sense: the caller must not overwrite it silently. */
export function fromStored(raw: unknown): Save {
  if (!isObject(raw)) throw new Error('not a saved progress');
  const d = migrate(raw);
  if ((d.pupil !== 'g5' && d.pupil !== 'g3') || !isObject(d.history) || !Array.isArray(d.attempts)) throw new Error('missing parts');
  const history = d.history;
  const read = (subject: Subject): History => {
    const h = history[subject];
    if (!isObject(h) || typeof h.seen !== 'string' || !isObject(h.kindAt)) throw new Error('bad history');
    const kindAt = Object.entries(h.kindAt).filter((e): e is [string, number] => isTime(e[1]));
    return { seen: unpackSeen(h.seen), kindAt: new Map(kindAt) };
  };
  if (!d.attempts.every(isAttempt)) throw new Error('bad attempt');
  // Small extras: a part that makes no sense is left out, not worth losing the rest for.
  const table = <T>(x: unknown, ok: (v: unknown) => v is T): Record<string, T> =>
    Object.fromEntries(Object.entries(isObject(x) ? x : {}).filter((e): e is [string, T] => ok(e[1])));
  const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
  const isSkill = (v: unknown): v is SkillState => isObject(v) && isTime(v.step) && isTime(v.stars) && (v.day === '' || isDay(v.day)) && isDay(v.due) && typeof v.shaky === 'boolean' && isTime(v.at);
  const skills = isObject(d.skills) ? d.skills : {};
  return {
    pupil: d.pupil, history: { math: read('math'), english: read('english') }, attempts: d.attempts,
    oldPractice: isObject(d.oldPractice) ? d.oldPractice as Save['oldPractice'] : {},
    skills: { math: table(skills.math, isSkill), english: table(skills.english, isSkill) },
    rounds: table(d.rounds, isRound),
    days: Array.isArray(d.days) ? d.days.filter(isDay) : [],
    earned: table(d.earned, isTime),
  };
}

const RANK = { open: 0, abandoned: 1, done: 2 } as const;
const later = (into: Map<string, number>, from: Map<string, number>) => {
  for (const [k, at] of from) into.set(k, Math.max(at, into.get(k) ?? -Infinity));
};

/** Adds everything `from` knows. Nothing already here is lost, and merging twice changes nothing. */
export function merge(into: Save, from: Save): void {
  if (into.pupil !== from.pupil) throw new Error('progress of the other pupil');
  for (const s of SUBJECTS) {
    later(into.history[s].seen, from.history[s].seen);
    later(into.history[s].kindAt, from.history[s].kindAt);
    const practice = from.oldPractice[s];
    if (practice && practice.stars >= (into.oldPractice[s]?.stars ?? 0)) into.oldPractice[s] = practice;
    for (const [id, k] of Object.entries(from.skills[s])) {
      const mine = into.skills[s][id];
      into.skills[s][id] = mine ? mergeSkill(mine, k) : { ...k };
    }
  }
  into.days = [...new Set([...into.days, ...from.days])].sort();
  for (const [key, at] of Object.entries(from.earned)) into.earned[key] = Math.min(at, into.earned[key] ?? Infinity);
  const mine = new Map(into.attempts.map((a) => [a.id, a]));
  for (const a of from.attempts) {
    const b = mine.get(a.id);
    const wins = !b || RANK[a.status] > RANK[b.status] || (a.status === b.status && a.updatedAt > b.updatedAt);
    if (wins) mine.set(a.id, structuredClone(a));
  }
  into.attempts = [...mine.values()].sort((a, b) => a.createdAt - b.createdAt);
  // One open exam per subject: the newest.
  for (const s of SUBJECTS) for (const a of into.attempts.filter((x) => x.subject === s && x.status === 'open').slice(0, -1)) a.status = 'abandoned';
}
