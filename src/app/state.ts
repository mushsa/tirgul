/** What the screens share: who she is, her progress, and the tests of her grade. */
import { allTests } from '../../content/index.ts';
import data from '../../content/legacy/data.json';
import { bankOf, openAttempt, score, startExam, startRedo, submit, type Attempt, type Score } from '../engine/attempt.ts';
import { belongs, currentTest } from '../engine/current.ts';
import { buildAll } from '../engine/question.ts';
import { addDay, award, dayOf } from '../engine/rewards.ts';
import type { Answer, ExamLevel, Kind, Pupil, Question, Subject, TestDef } from '../engine/types.ts';
import { canPlay, isOver, practiceKinds, recallMistakes, startRound, type Plan, type Round } from '../engine/round.ts';
import { mergeLegacy, readLegacy, type LegacyData } from '../storage/legacy.ts';
import { readMe, writeMe, type Look, type Me } from '../storage/me.ts';
import type { Save } from '../storage/save.ts';
import { Store, type Backend } from '../storage/store.ts';

/** Reading localStorage itself can throw when the browser blocks it. */
const disk: Backend = {
  getItem: (k) => localStorage.getItem(k),
  setItem: (k, v) => { localStorage.setItem(k, v); },
};

export const COLORS = { coral: 'אלמוג', mint: 'מנטה', amber: 'ענבר', berry: 'סגול' } as const;
export const GRADES: Record<Pupil, string> = { g5: "כיתה ה'", g3: "כיתה ג'" };
export const SUBJECT_NAMES: Record<Subject, string> = { math: 'מתמטיקה', english: 'אנגלית' };
export const other = (p: Pupil): Pupil => (p === 'g5' ? 'g3' : 'g5');
export const newId = (now: number) => `${now.toString(36)}${Math.floor(Math.random() * 36 ** 4).toString(36)}`;

let me: Me | null = readMe(disk);
let store: Store | null = null;
export let subject: Subject = 'math';
export const setSubject = (s: Subject) => { subject = s; };
export const getMe = () => me;
export const pupil = (): Pupil => me!.pupil;
export const look = (): Look => me!.looks[me!.pupil]!;

const paint = () => { document.documentElement.style.setProperty('--mine', `var(--${me && look().color in COLORS ? look().color : 'coral'}-soft)`); };

/** Opens the progress of the chosen pupil and brings over what the old site holds. */
export function open(): void {
  paint();
  if (!me) return;
  store = new Store(me.pupil, disk);
  let old: Save | null = null;
  try { old = readLegacy(me.pupil, allTests, data as LegacyData, (k) => { try { return disk.getItem(k); } catch { return null; } }); } catch (e) { console.error('old progress could not be read', e); }
  if (old) update((s) => { mergeLegacy(s, old); for (const t of testsOf(me!.pupil)) award(s.earned, s.attempts, t, bank(t.subject), Date.now()); });
}
export function setMe(p: Pupil, l: Look): void {
  const moved = me?.pupil !== p;
  me = { pupil: p, looks: { ...me?.looks, [p]: l } };
  writeMe(disk, me);
  if (moved) { subject = 'math'; open(); } else paint();
}
/** To the other grade, when she was here before. False: she has to choose a look first. */
export function switchTo(p: Pupil): boolean {
  const l = me?.looks[p];
  if (l) setMe(p, l);
  return !!l;
}

export const save = (): Save => store!.read();
export const update = <T>(change: (s: Save) => T): T => store!.update(change);
export const problem = () => store?.problem ?? null;

/** A test that waits for approval is shown too: tools/assemble.ts keeps it from being published. */
const testsOf = (p: Pupil) => allTests.filter((t) => t.pupil === p && t.stage !== 'short');
/** The test she is getting ready for. Undefined while the subject is not ready here. */
export const testOf = (s: Subject = subject): TestDef | undefined => currentTest(allTests, pupil(), s, dayOf(Date.now()));
/** The test an exam was drawn from, which may not be the current one any more. */
export const testFor = (a: Attempt): TestDef | undefined => testsOf(pupil()).find((t) => belongs(a, t));
/** The English tests of today, of both grades: a device may serve both girls. */
export const voicesInUse = (): string[] => (['g5', 'g3'] as const).flatMap((p) => currentTest(allTests, p, 'english', dayOf(Date.now()))?.id ?? []);
export const bank = (s: Subject): Kind[] => bankOf(allTests, pupil(), s);
/** The name of a topic in the test the exam belongs to, or else in the current one. */
export const topicName = (topic: string, a?: Attempt): string =>
  [a && testFor(a), testOf(), ...testsOf(pupil())].find((t) => t && topic in t.topics)?.topics[topic] ?? '';
export const stickerOf = (key: string): string | undefined => {
  const [testId = '', topic = ''] = key.split(':');
  return allTests.find((t) => t.id === testId)?.stickers?.[topic];
};

export interface Result { attempt: Attempt; questions: Question[]; score: Score; /** Places of the questions worth looking at again. */ mistakes: number[]; toFix: number }
export function resultOf(a: Attempt): Result {
  const questions = buildAll(bank(a.subject), a.items), s = score(questions, a.answers);
  const mistakes = s.marks.flatMap((m, i) => (m === 'right' ? [] : [i]));
  return { attempt: a, questions, score: s, mistakes, toFix: mistakes.filter((i) => questions[i]!.type !== 'text').length };
}
export const closed = (sv: Save, s: Subject): Attempt[] => sv.attempts.filter((a) => a.subject === s && a.status === 'done').sort((a, b) => b.updatedAt - a.updatedAt);
export const current = (s: Subject = subject): Attempt | undefined => openAttempt(save(), s);

export const beginExam = (test: TestDef, level: ExamLevel): Attempt => { const now = Date.now(); return update((s) => startExam(s, test, level, newId(now), now)); };
export const beginRedo = (from: Attempt): Attempt | null => { const now = Date.now(); return update((s) => startRedo(s, from, bank(from.subject), newId(now), now)); };
export function answer(id: string, place: number, value: Answer): void {
  update((s) => { const a = s.attempts.find((x) => x.id === id); if (a?.status === 'open') { a.answers[place] = value; a.updatedAt = Date.now(); } });
}
export function handIn(id: string): void {
  const now = Date.now();
  update((s) => {
    const a = s.attempts.find((x) => x.id === id);
    if (a?.status !== 'open') return;
    const { marks } = submit(a, bank(a.subject), now);
    addDay(s.days, dayOf(now));
    const test = testFor(a);
    if (test && a.mode === 'exam') recallMistakes(s.skills[a.subject], test, a.items.filter((_, i) => marks[i] === 'wrong'), now);
    if (test) award(s.earned, s.attempts, test, bank(a.subject), now);
  });
}

/** The round on this device, also when it has just ended. */
export function currentRound(): Round | null {
  const test = testOf(), r = save().rounds[subject];
  return test && r?.testId === test.id && canPlay(r, practiceKinds(test)) ? r : null;
}
/** Goes on with an unfinished round of the same plan, or starts one. */
export function beginRound(plan: Plan): Round {
  const old = currentRound(), now = Date.now();
  if (old && !isOver(old) && JSON.stringify(old.plan) === JSON.stringify(plan)) return old;
  return update((s) => (s.rounds[subject] = startRound(s.history[subject], s.skills[subject], testOf()!, plan, newId(now), now)));
}
