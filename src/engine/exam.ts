import { build, signature } from './question.ts';
import { plainText } from './text.ts';
import type { ExamLevel, Item, Kind, Level, TestDef } from './types.ts';

/** Everything this pupil already got in this subject, on this device. Times only need to increase. */
export interface History {
  /** signature -> when it was last used */
  seen: Map<string, number>;
  /** kind id -> when it was last used */
  kindAt: Map<string, number>;
}
export const newHistory = (): History => ({ seen: new Map(), kindAt: new Map() });

export function remember(h: History, kinds: Kind[], items: Item[], at: number): void {
  const byId = new Map(kinds.map((k) => [k.id, k]));
  for (const it of items) {
    const kind = byId.get(it.id);
    if (!kind) continue;
    h.seen.set(signature(build(kind, it.seed)), at);
    h.kindAt.set(it.id, at);
  }
}

export interface Exam {
  items: Item[];
  /** How many questions had to be old ones. Above zero only when nothing new was left. */
  reused: number;
}

/** A shorter exam is better than a repeated question, down to this many. */
export const MIN_EXAM = 8;
/** Share of easy and of hard questions per topic; the rest are medium. */
const MIX: Record<ExamLevel, { 1: number; 3: number }> = { same: { 1: 0.2, 3: 0.25 }, hard: { 1: 0, 3: 0.6 } };
/** Random versions tried before a kind counts as used up. */
const TRIES = 60;

export interface Version { seed: string; /** -1 when never seen */ age: number }

export function findVersion(kind: Kind, seen: History['seen'], random: () => number, only?: RegExp): Version {
  let oldest: Version | null = null;
  for (let t = 0; t < TRIES || !oldest; t++) {
    const seed = Math.floor(random() * 2 ** 48).toString(36), q = build(kind, seed);
    if (only && !only.test(plainText(q.text))) { if (t > 100 * TRIES) throw new Error(`${kind.id}: nothing matches ${only}`); continue; }
    const age = seen.get(signature(q));
    if (age === undefined) return { seed, age: -1 };
    if (!oldest || age < oldest.age) oldest = { seed, age };
  }
  return oldest!;
}

export function pickExam(test: TestDef, level: ExamLevel, h: History, random: () => number = Math.random): Exam {
  const pool = test.kinds.filter((k) => test.quota[k.topic]);
  const version = new Map(pool.map((k) => [k, findVersion(k, h.seen, random)]));
  const isNew = (k: Kind) => version.get(k)!.age < 0;
  /** Random order, then the kinds not used for the longest time first. */
  const fresh = (list: Kind[]) => list
    .map((k) => ({ k, at: h.kindAt.get(k.id) ?? -1, x: random() }))
    .sort((a, b) => a.at - b.at || a.x - b.x).map((e) => e.k);

  const chosen = new Set<Kind>();
  let missing = 0;
  const take = (list: Kind[], n: number): number => {
    let got = 0;
    for (const k of fresh(list.filter((c) => !chosen.has(c)))) {
      if (got >= n) break;
      chosen.add(k);
      got++;
    }
    return got;
  };

  for (const [topic, n] of Object.entries(test.quota)) {
    const defs = pool.filter((k) => k.topic === topic && isNew(k));
    const at = (lv: Level) => defs.filter((k) => k.level === lv);
    const easy = Math.round(n * MIX[level][1]), hard = Math.round(n * MIX[level][3]);
    const want: Record<Level, number> = { 1: easy, 2: Math.max(0, n - easy - hard), 3: hard };
    let left = n;
    for (const lv of [3, 2, 1] as const) left -= take(at(lv), Math.min(want[lv], left));
    // A hard exam takes easy kinds only when the harder ones cannot fill the topic.
    for (const lv of level === 'hard' ? ([3, 2, 1] as const) : ([2, 3, 1] as const)) left -= take(at(lv), left);
    missing += left;
  }

  // A topic ran out: other topics of the same test give more.
  if (level === 'hard') missing -= take(pool.filter((k) => isNew(k) && k.level > 1), missing);
  take(pool.filter(isNew), missing);

  // Nothing new is left anywhere: only now, and only up to the minimum, do the oldest questions come back.
  let reused = 0;
  if (chosen.size < MIN_EXAM) {
    const old = pool.filter((k) => !chosen.has(k)).sort((a, b) => version.get(a)!.age - version.get(b)!.age);
    for (const k of old.slice(0, MIN_EXAM - chosen.size)) { chosen.add(k); reused++; }
  }

  const topics = Object.keys(test.quota);
  const items = [...chosen]
    .sort((a, b) => topics.indexOf(a.topic) - topics.indexOf(b.topic) || a.level - b.level)
    .map((k) => ({ id: k.id, seed: version.get(k)!.seed }));
  return { items, reused };
}
