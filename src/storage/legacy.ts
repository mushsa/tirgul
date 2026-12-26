/** Reads the progress the old site left on this device. Read only: the old pages keep working as they are. */
import { bankOf, openAttempt, score, type Attempt } from '../engine/attempt.ts';
import { remember } from '../engine/exam.ts';
import { build, buildAll, signature } from '../engine/question.ts';
import { addDay, dayOf } from '../engine/rewards.ts';
import type { Answer, Item, Pupil, Subject, TestDef } from '../engine/types.ts';
import { merge, newSave, type Save } from './save.ts';

type Loose = Record<string, unknown>;
const isObject = (x: unknown): x is Loose => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown, or: number) => (typeof x === 'number' && Number.isFinite(x) ? x : or);

export interface LegacyData {
  /** Kinds of each old fixed exam, in order. Such an attempt stores only one seed. */
  exams: Record<string, string[]>;
  /**
   * For kinds with few versions: old hash of a question, then the number of a seed that builds it, and so on in pairs.
   * Digits only: random letters could spell a name and stop the privacy scan.
   */
  phone: Record<string, number[]>;
}
export const PHONE_SEED = 't';
/** Smaller numbers stand for an order, not a time. */
const REAL_DATE = Date.UTC(2020, 0);

const PHONE: { key: string; pupil: Pupil; subject: Subject }[] = [
  { key: 'mathPractice.v1', pupil: 'g5', subject: 'math' },
  { key: 'englishPractice.v1', pupil: 'g3', subject: 'english' },
];

function cleanAnswer(x: unknown): Answer {
  if (typeof x === 'string' || typeof x === 'number') return String(x);
  if (Array.isArray(x)) return x.map(String);
  if (isObject(x) && ('n' in x || 'd' in x)) return { n: String(x.n ?? ''), d: String(x.d ?? '') };
  return null;
}

function readItems(a: Loose, exams: LegacyData['exams']): Item[] {
  const examId = String(a.examId);
  const all = Array.isArray(a.items)
    ? a.items.filter(Array.isArray).map(([id, seed]) => ({ id: String(id), seed: String(seed) }))
    : (exams[examId] ?? []).map((id) => ({ id, seed: String(a.seed) }));
  const only = Array.isArray(a.onlyIds) ? a.onlyIds : null;
  return only ? all.filter((i) => only.includes(i.id)) : all;
}

/**
 * Adds what the old site holds now. Runs on every visit, since the old pages stay in use for a while.
 * An exam open here stays open: one left open on the old site does not push it aside.
 */
export function mergeLegacy(into: Save, old: Save): void {
  for (const a of old.attempts) {
    const here = openAttempt(into, a.subject);
    if (a.status === 'open' && here && here.id !== a.id) a.status = 'abandoned';
  }
  merge(into, old);
}

/** Null when the old site left nothing for this pupil. Merge the result into the store; doing so again is harmless. */
export function readLegacy(pupil: Pupil, tests: TestDef[], data: LegacyData, get: (key: string) => string | null): Save | null {
  const save = newSave(pupil);
  const parse = (key: string): Loose => {
    try { const v: unknown = JSON.parse(get(key) ?? 'null'); return isObject(v) ? v : {}; } catch { return {}; }
  };
  const bank = { math: bankOf(tests, pupil, 'math'), english: bankOf(tests, pupil, 'english') };

  const add = (a: Omit<Attempt, 'percent'>) => {
    // A kind that is gone cannot be rebuilt; the rest of the exam still counts.
    const known = new Set(bank[a.subject].map((k) => k.id)), keep = a.items.map((i) => known.has(i.id));
    const items = a.items.filter((_, i) => keep[i]), answers = a.answers.filter((_, i) => keep[i]);
    if (!items.length) return;
    remember(save.history[a.subject], bank[a.subject], items, a.createdAt);
    const percent = a.status === 'done' ? { percent: score(buildAll(bank[a.subject], items), answers).percent } : {};
    save.attempts.push({ ...a, items, answers, ...percent });
    if (a.status === 'done' && a.updatedAt > REAL_DATE) addDay(save.days, dayOf(a.updatedAt));
  };

  const old = Object.values(parse('exam-room:attempts')).filter(isObject)
    .filter((a) => a.student === pupil && typeof a.id === 'string').sort((a, b) => num(a.createdAt, 0) - num(b.createdAt, 0));
  for (const a of old) {
    const examId = String(a.examId), subject: Subject = examId.includes('english') ? 'english' : 'math';
    const items = readItems(a, data.exams), given = isObject(a.answers) ? a.answers : {}, createdAt = num(a.createdAt, 1);
    add({
      id: a.id as string, testId: examId, subject, mode: a.mode === 'redo' ? 'redo' : 'exam', level: a.level === 'hard' ? 'hard' : 'same',
      items, answers: items.map((i) => cleanAnswer(given[i.id])),
      status: a.status === 'submitted' ? 'done' : a.status === 'in_progress' ? 'open' : 'abandoned',
      createdAt, updatedAt: num(a.submittedAt, num(a.abandonedAt, createdAt)),
    });
  }

  for (const { key, subject } of PHONE.filter((p) => p.pupil === pupil)) {
    const raw = parse(key), h = save.history[subject];
    // The phone kept an order, not times. Small numbers sort before every real date.
    const order = new Map(Array.isArray(raw.seen) ? raw.seen.map((hash, i) => [parseInt(String(hash), 36), i + 1]) : []);
    if (order.size) for (const kind of bank[subject]) {
      const pairs = data.phone[kind.id] ?? [];
      for (let i = 0; i < pairs.length; i += 2) {
        const at = order.get(pairs[i]!), sig = at && signature(build(kind, PHONE_SEED + pairs[i + 1]));
        if (sig && !h.seen.has(sig)) h.seen.set(sig, at);
      }
    }
    if (isObject(raw.kindAt)) for (const [id, at] of Object.entries(raw.kindAt)) if (!h.kindAt.has(id)) h.kindAt.set(id, num(at, 0));
    const ex = raw.exam;
    if (isObject(ex) && Array.isArray(ex.items)) {
      const given = ex.items.filter(isObject), createdAt = num(ex.startedAt, 1);
      add({
        id: `phone-${subject}-${createdAt}`, testId: `phone-${subject}`, subject, mode: 'exam', level: ex.level === 'hard' ? 'hard' : 'same',
        items: given.map((i) => ({ id: String(i.id), seed: String(i.seed) })), answers: given.map((i) => cleanAnswer(i.ans)),
        status: ex.result ? 'done' : 'open', createdAt, updatedAt: isObject(ex.result) ? num(ex.result.at, createdAt) : createdAt,
      });
    }
    if (isObject(raw.kinds) && Object.keys(raw.kinds).length) {
      const kinds = Object.entries(raw.kinds).filter((e): e is [string, Loose] => isObject(e[1]))
        .map(([id, k]) => [id, { right: num(k.r, 0), wrong: num(k.w, 0), missed: !!k.miss }] as const);
      save.oldPractice[subject] = { stars: num(raw.stars, 0), kinds: Object.fromEntries(kinds) };
    }
  }

  const empty = !save.attempts.length && !Object.keys(save.oldPractice).length && !save.history.math.seen.size && !save.history.english.seen.size;
  return empty ? null : save;
}
