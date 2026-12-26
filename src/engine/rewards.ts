/** Practice days, topics she owns and their stickers. What was earned is never taken away. */
import { score, type Attempt } from './attempt.ts';
import { buildAll } from './question.ts';
import type { Kind, TestDef } from './types.ts';

const DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' });
/** The calendar day in Israel, YYYY-MM-DD. */
export const dayOf = (time: number): string => DAY.format(time);
const number = (day: string) => Date.parse(`${day}T00:00:00Z`) / 86_400_000;
export const daysBetween = (from: string, to: string): number => number(to) - number(from);

export const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

export function addDay(days: string[], day: string): void {
  if (!days.includes(day)) { days.push(day); days.sort(); }
}

/** Days in a row up to today. A day that is not over yet does not break the row. */
export function streak(days: string[], today: string): number {
  const have = new Set(days.map(number)), now = number(today);
  let day = have.has(now) ? now : now - 1, n = 0;
  while (have.has(day)) { n++; day--; }
  return n;
}

const SHARE = 0.75, AT_LEAST = 2;
export const strong = (t: { right: number; count: number }): boolean => t.right / t.count >= SHARE;
export const topicKey = (test: TestDef, topic: string) => `${test.id}:${topic}`;

/**
 * Topics earned by the exams done so far: three quarters right in one exam, out of two questions or more.
 * A topic with a single question per exam looks at the last two exams that had it.
 * Returns only the new ones, and writes them down with the time.
 */
export function award(earned: Record<string, number>, attempts: Attempt[], test: TestDef, kinds: Kind[], now: number): string[] {
  const open = Object.keys(test.topics).filter((t) => !(topicKey(test, t) in earned));
  if (!open.length) return [];
  const mine = new Set(test.kinds.map((k) => k.id));
  const results = attempts
    .filter((a) => a.status === 'done' && a.mode === 'exam' && a.subject === test.subject && a.items.some((i) => mine.has(i.id)))
    .sort((a, b) => a.updatedAt - b.updatedAt)
    .map((a) => score(buildAll(kinds, a.items), a.answers).topics);
  const got = open.filter((topic) => {
    const seen = results.flatMap((r) => r[topic] ?? []);
    if (seen.some((t) => t.count >= AT_LEAST && strong(t))) return true;
    const single = test.quota[topic] === 1 ? seen.slice(-AT_LEAST) : [];
    return single.length === AT_LEAST && strong({ right: single.reduce((n, t) => n + t.right, 0), count: single.reduce((n, t) => n + t.count, 0) });
  });
  for (const t of got) earned[topicKey(test, t)] = now;
  return got;
}
