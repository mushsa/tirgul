import { remember, pickExam, type History } from './exam.ts';
import { grade } from './grade.ts';
import { buildAll } from './question.ts';
import type { Answer, ExamLevel, Item, Kind, Pupil, Question, Subject, TestDef } from './types.ts';

export type Status = 'open' | 'abandoned' | 'done';
export interface Attempt {
  id: string;
  /** The test it was drawn from. Old attempts keep the id they had on the old site. */
  testId: string;
  subject: Subject;
  mode: 'exam' | 'redo';
  level: ExamLevel;
  items: Item[];
  /** Same order as items; null is not answered yet. */
  answers: Answer[];
  status: Status;
  createdAt: number;
  updatedAt: number;
  /** Set once handed in. Null when nothing in it can be graded automatically. */
  percent?: number | null;
}

export type Mark = 'right' | 'wrong' | 'blank' | 'review';
export interface TopicScore { right: number; count: number }
export interface Score {
  /** 0 to 100 by points. Free writing is left out: a parent reads it. */
  percent: number | null;
  right: number;
  /** How many questions were graded automatically. */
  graded: number;
  topics: Record<string, TopicScore>;
  /** One per question, in order. */
  marks: Mark[];
}

export function score(questions: Question[], answers: Answer[]): Score {
  let earned = 0, total = 0, right = 0, graded = 0;
  const topics: Record<string, TopicScore> = {};
  const marks = questions.map((q, i): Mark => {
    const g = grade(q, answers[i]);
    if (q.type === 'text') return g.answered ? 'review' : 'blank';
    const t = (topics[q.topic] ??= { right: 0, count: 0 });
    t.count++; graded++; total += q.points;
    if (!g.correct) return g.answered ? 'wrong' : 'blank';
    t.right++; right++; earned += q.points;
    return 'right';
  });
  return { percent: total ? Math.round((100 * earned) / total) : null, right, graded, topics, marks };
}

/** What starting an exam needs from the stored progress of a pupil. */
export interface Progress { history: Record<Subject, History>; attempts: Attempt[] }

const blank = (items: Item[]): Answer[] => items.map(() => null);

/** The exam she left in the middle, if any. The screens ask before a new one replaces it. */
export const openAttempt = (p: Progress, subject: Subject): Attempt | undefined =>
  p.attempts.find((a) => a.subject === subject && a.status === 'open');

function add(p: Progress, a: Attempt): Attempt {
  for (const other of p.attempts) {
    if (other.subject === a.subject && other.status === 'open') { other.status = 'abandoned'; other.updatedAt = a.createdAt; }
  }
  p.attempts.push(a);
  return a;
}

/** A new exam. Its questions count as seen from this moment, even if she never finishes it. */
export function startExam(p: Progress, test: TestDef, level: ExamLevel, id: string, now: number, random?: () => number): Attempt {
  const { items } = pickExam(test, level, p.history[test.subject], random);
  remember(p.history[test.subject], test.kinds, items, now);
  return add(p, { id, testId: test.id, subject: test.subject, mode: 'exam', level, items, answers: blank(items), status: 'open', createdAt: now, updatedAt: now });
}

/** Grades and closes an attempt. */
export function submit(a: Attempt, kinds: Kind[], now: number): Score {
  const s = score(buildAll(kinds, a.items), a.answers);
  a.status = 'done';
  a.updatedAt = now;
  a.percent = s.percent;
  return s;
}

/** Only my mistakes: the very same questions again, those answered wrong or left empty. Null when there are none. */
export function startRedo(p: Progress, from: Attempt, kinds: Kind[], id: string, now: number): Attempt | null {
  const { marks } = score(buildAll(kinds, from.items), from.answers);
  const free = new Set(kinds.filter((k) => k.type === 'text').map((k) => k.id));
  const items = from.items.filter((it, i) => (marks[i] === 'wrong' || marks[i] === 'blank') && !free.has(it.id));
  if (!items.length) return null;
  return add(p, { id, testId: from.testId, subject: from.subject, mode: 'redo', level: from.level, items, answers: blank(items), status: 'open', createdAt: now, updatedAt: now });
}

/** Every kind a pupil may have met in a subject, over all tests. */
export function bankOf(tests: TestDef[], pupil: Pupil, subject: Subject): Kind[] {
  const all = new Map(tests.filter((t) => t.pupil === pupil && t.subject === subject).flatMap((t) => [...t.kinds, ...(t.basics ?? [])]).map((k) => [k.id, k]));
  return [...all.values()];
}
