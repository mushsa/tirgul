/** Quick practice: five questions to solve in the head, with an answer right away. */
import { findVersion, remember, type History } from './exam.ts';
import { grade } from './grade.ts';
import { build } from './question.ts';
import type { Answer, Item, Kind, Subject, TestDef } from './types.ts';

export const ROUND = 5;
/** At most this many of one topic, as long as other topics have something to give. */
const PER_TOPIC = 2;

export interface Round {
  id: string;
  testId: string;
  subject: Subject;
  items: Item[];
  answers: Answer[];
  at: number;
  /** The current question was answered and its solution is showing. */
  checked: boolean;
  /** How many were right at the first and only try. */
  right: number;
}

export const forPractice = (test: TestDef): Kind[] => test.kinds.filter((k) => !k.notebook && k.type !== 'text' && test.quota[k.topic]);

/** Same history as the exams, so nothing practised here comes back there. Seen from this moment, like an exam. */
export function startRound(h: History, test: TestDef, id: string, now: number, random: () => number = Math.random): Round {
  const all = forPractice(test).map((kind) => ({ kind, ...findVersion(kind, h.seen, random), last: h.kindAt.get(kind.id) ?? -1, x: random() }));
  // New questions first; then the kinds not used for the longest time. Old questions only when nothing new is left, oldest first.
  all.sort((a, b) => a.age - b.age || a.last - b.last || a.x - b.x);
  const picked: typeof all = [], perTopic = new Map<string, number>();
  for (const v of all) {
    const n = perTopic.get(v.kind.topic) ?? 0;
    if (picked.length < ROUND && n < PER_TOPIC && v.age < 0) { picked.push(v); perTopic.set(v.kind.topic, n + 1); }
  }
  for (const v of all) if (picked.length < ROUND && !picked.includes(v)) picked.push(v);
  const items = picked.sort((a, b) => a.kind.level - b.kind.level).map((v) => ({ id: v.kind.id, seed: v.seed }));
  remember(h, test.kinds, items, now);
  return { id, testId: test.id, subject: test.subject, items, answers: items.map(() => null), at: 0, checked: false, right: 0 };
}

/**
 * Grades the current question. After a mistake the same idea comes back later in the round with new numbers,
 * in place of the last question that is not such a return itself.
 */
export function check(r: Round, answer: Answer, h: History, kinds: Kind[], now: number, random: () => number = Math.random): boolean {
  const item = r.items[r.at]!, kind = kinds.find((k) => k.id === item.id)!;
  const { correct } = grade(build(kind, item.seed), answer);
  r.answers[r.at] = answer;
  r.checked = true;
  if (correct) { r.right++; return true; }
  if (r.items.filter((i) => i.id === item.id).length > 1) return false;
  const times = (id: string) => r.items.filter((i) => i.id === id).length;
  let place = r.items.length - 1;
  while (place > r.at && times(r.items[place]!.id) > 1) place--;
  const again = findVersion(kind, h.seen, random);
  if (place > r.at && again.age < 0) {
    r.items[place] = { id: item.id, seed: again.seed };
    remember(h, kinds, [r.items[place]!], now);
  }
  return false;
}

export const isReturn = (r: Round, at: number): boolean => r.items.slice(0, at).some((i) => i.id === r.items[at]?.id);
export const isOver = (r: Round): boolean => r.at >= r.items.length;

/** False when a kind of this round no longer exists: the round is dropped. */
export const canPlay = (r: Round, kinds: Kind[]): boolean => r.items.every((i) => kinds.some((k) => k.id === i.id));
