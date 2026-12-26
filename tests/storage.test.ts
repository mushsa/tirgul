import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allTests } from '../content/index.ts';
import { bankOf, openAttempt, score, startExam, startRedo, submit } from '../src/engine/attempt.ts';
import { perfectAnswer } from '../src/engine/grade.ts';
import { build, buildAll, signature } from '../src/engine/question.ts';
import { makeRng } from '../src/engine/rng.ts';
import { readLegacy, type LegacyData } from '../src/storage/legacy.ts';
import { fromStored, merge, migrate, newSave, NewerVersion, toStored, type Save } from '../src/storage/save.ts';
import { keyOf, Store, type Backend } from '../src/storage/store.ts';
import { exportText, importText } from '../src/storage/transfer.ts';
import { legacyData, oldHash } from '../tools/legacy-data.ts';
import { loadLegacyBank } from './support/legacy-bank.ts';

const math = allTests.find((t) => t.id === 'g3-math')!;
const kinds = bankOf(allTests, 'g3', 'math');
const data: LegacyData = JSON.parse(readFileSync('content/legacy/data.json', 'utf8'));

class Memory implements Backend {
  map = new Map<string, string>();
  constructor(public room = Infinity) {}
  getItem(k: string) { return this.map.get(k) ?? null; }
  setItem(k: string, v: string) { if (v.length > this.room) throw new Error('QuotaExceededError'); this.map.set(k, v); }
}
/** Takes a few exams, all answered right except the first question of each. */
function played(save: Save, count: number, from = 0): Save {
  for (let i = from; i < from + count; i++) {
    const a = startExam(save, math, i % 2 ? 'hard' : 'same', `a${i}`, 1000 + i, makeRng(`play${i}`).next);
    a.answers = buildAll(kinds, a.items).map((q, n) => (n ? perfectAnswer(q) : null));
    submit(a, kinds, 1000 + i);
  }
  return save;
}
const plain = (s: Save) => JSON.parse(JSON.stringify(toStored(s)));

describe('an exam from start to end', () => {
  it('scores by points, by topic, and leaves free writing out', () => {
    const items = ['eb1', 'eb1', 'em6'].map((id, i) => ({ id, seed: `x${i}` }));
    const qs = buildAll(bankOf(allTests, 'g5', 'english'), items);
    const s = score(qs, [perfectAnswer(qs[0]!), null, 'I am happy.']);
    expect(s).toEqual({ percent: 50, right: 1, graded: 2, topics: { enbe: { right: 1, count: 2 } }, marks: ['right', 'blank', 'review'] });
    expect(score(qs.slice(2), ['I am happy.']).percent).toBeNull();
  });
  it('only my mistakes brings back the same questions, and nothing when all was right', () => {
    const save = played(newSave('g3'), 1), [a] = save.attempts;
    const redo = startRedo(save, a!, kinds, 'r', 2000)!;
    expect(redo.items).toEqual([a!.items[0]]);
    redo.answers = buildAll(kinds, redo.items).map(perfectAnswer);
    expect(submit(redo, kinds, 2001).percent).toBe(100);
    expect(startRedo(save, redo, kinds, 'r2', 2002)).toBeNull();
  });
  it('a new exam closes the open one, whose questions still count as seen', () => {
    const save = newSave('g3');
    const first = startExam(save, math, 'same', 'one', 1, makeRng('1').next);
    expect(openAttempt(save, 'math')).toBe(first);
    const second = startExam(save, math, 'same', 'two', 2, makeRng('2').next);
    expect([first.status, openAttempt(save, 'math')!.id]).toEqual(['abandoned', 'two']);
    const seen = new Set(buildAll(kinds, first.items).map(signature));
    expect(buildAll(kinds, second.items).map(signature).filter((s) => seen.has(s))).toEqual([]);
  });
});

describe('storing', () => {
  it('comes back exactly as it was, and stays small', () => {
    const disk = new Memory(), store = new Store('g3', disk);
    store.update((s) => { played(s, 20); });
    const again = new Store('g3', disk).read();
    expect(plain(again)).toEqual(plain(played(newSave('g3'), 20)));
    expect(again.history.math.seen.size).toBe(20 * 18);
    expect(disk.map.get(keyOf('g3'))!.length / 20).toBeLessThan(2500); // characters per exam: thousands of exams fit
  });
  it('keeps the two pupils apart', () => {
    const disk = new Memory();
    new Store('g3', disk).update((s) => { played(s, 1); });
    expect(new Store('g5', disk).read().attempts).toEqual([]);
  });
  it('two open tabs do not wipe each other', () => {
    const disk = new Memory(), one = new Store('g3', disk), two = new Store('g3', disk);
    two.read();
    one.update((s) => { played(s, 1, 0); });
    two.update((s) => { played(s, 1, 1); });
    expect(one.read().attempts.map((a) => a.id)).toEqual(['a0', 'a1']);
  });
  it('when full, old exams go and the history stays', () => {
    const disk = new Memory(20_000), store = new Store('g3', disk);
    for (let i = 0; i < 25; i++) store.update((s) => { played(s, 1, i); });
    const save = store.read();
    expect(store.problem).toBeNull();
    expect(save.attempts.length).toBeLessThan(25);
    expect(save.attempts.at(-1)!.id).toBe('a24');
    expect(save.history.math.seen.size).toBe(25 * 18);
  });
  it('a device that refuses to store still works until the page closes', () => {
    const store = new Store('g3', new Memory(0));
    store.update((s) => { played(s, 1); });
    expect(store.problem).toBe('unsaved');
    expect(store.read().attempts).toHaveLength(1);
  });
  it.each([['cut', '{"v":1,"pup'], ['wrong shape', '{"v":1,"pupil":"g3","history":{},"attempts":[]}'], ['no version', '{}'], ['a list', '[]']])('broken text (%s) is set aside, not lost', (_n, text) => {
    const disk = new Memory();
    disk.setItem(keyOf('g3'), text);
    const store = new Store('g3', disk);
    store.update((s) => { played(s, 1); });
    expect(store.problem).toBe('broken');
    expect(disk.getItem(`${keyOf('g3')}:broken`)).toBe(text);
    expect(new Store('g3', disk).read().attempts).toHaveLength(1);
  });
  it('never writes over the data of a newer version', () => {
    const disk = new Memory(), text = '{"v":99,"future":true}';
    disk.setItem(keyOf('g3'), text);
    const store = new Store('g3', disk);
    store.update((s) => { played(s, 1); });
    expect([store.problem, disk.getItem(keyOf('g3'))]).toEqual(['newer', text]);
  });
  it('upgrades step by step', () => {
    const steps = { 1: (d: object) => ({ ...d, b: 1 }), 2: (d: object) => ({ ...d, c: 1 }) };
    expect(migrate({ v: 1, a: 1 }, steps, 3)).toEqual({ v: 3, a: 1, b: 1, c: 1 });
    expect(() => migrate({ v: 4 }, steps, 3)).toThrow(NewerVersion);
    expect(() => migrate({ v: 1 }, {}, 2)).toThrow();
  });
});

describe('moving to another device', () => {
  it('export and import give the same progress', () => {
    const save = played(newSave('g3'), 3);
    save.attempts[0]!.answers[0] = 'שלום 🙂';
    const text = exportText(save);
    expect(plain(importText(text))).toEqual(plain(save));
    expect(plain(importText(text.replace(/(.{70})/g, '$1\r\n')))).toEqual(plain(save));
  });
  it('refuses a cut or changed text', () => {
    const text = exportText(played(newSave('g3'), 1));
    for (const bad of [text.slice(0, -5), text.replace(/.$/, (c) => (c === 'A' ? 'B' : 'A')), 'hello', '']) expect(() => importText(bad)).toThrow();
  });
  it('merging adds, never removes, and twice is the same as once', () => {
    const here = played(newSave('g3'), 2, 0), there = played(newSave('g3'), 2, 1);
    there.attempts[0]!.updatedAt = 1; // the copy of a1 here is newer
    here.attempts[1]!.percent = 7;
    merge(here, there);
    expect(here.attempts.map((a) => a.id)).toEqual(['a0', 'a1', 'a2']);
    expect(here.attempts[1]!.percent).toBe(7);
    const once = plain(here);
    merge(here, there);
    expect(plain(here)).toEqual(once);
    expect(() => merge(here, newSave('g5'))).toThrow();
  });
  it('refuses attempts that make no sense', () => {
    const s = plain(played(newSave('g3'), 1));
    s.attempts[0].answers.pop();
    expect(() => fromStored(s)).toThrow();
  });
});

describe('progress of the old site', () => {
  const old = loadLegacyBank();
  const sigs = (id: string, items: [string, string][]) => items.map(([k, seed]) => signature(build(allTests.find((t) => t.id === id)!.kinds.find((x) => x.id === k)!, seed)));
  const read = (pupil: 'g5' | 'g3', stored: Record<string, unknown>) =>
    readLegacy(pupil, allTests, data, (k) => (k in stored ? JSON.stringify(stored[k]) : null));

  it('the conversion list is up to date (npm run legacy-data)', () => { expect(legacyData()).toEqual(data); });

  it('nothing there, or garbage there: nothing to import', () => {
    expect(read('g5', {})).toBeNull();
    expect(readLegacy('g5', allTests, data, () => '{oops')).toBeNull();
    expect(read('g5', { 'exam-room:attempts': { x: { id: 'x', student: 'g5', examId: 'gone' }, y: null }, 'mathPractice.v1': [] })).toBeNull();
  });

  it('new and fixed exams, redo and answers', () => {
    const n1 = old.EXAMS['g5-math-1']!.questions.find((k) => k.id === 'n4')!;
    const right = n1.make(old.makeRng('seed1:n4'));
    const save = read('g5', { 'exam-room:attempts': {
      a: { id: 'a', student: 'g5', examId: 'g5-math-1', seed: 'seed1', mode: 'full', createdAt: 5, submittedAt: 9, status: 'submitted', answers: { n4: right.options ? 'o0' : String(right.answer) } },
      b: { id: 'b', student: 'g5', examId: 'g5-math-new', level: 'hard', items: [['n1', 's1'], ['bf11', 's2']], createdAt: 20, status: 'in_progress', answers: { bf11: 'o1' } },
      c: { id: 'c', student: 'g5', examId: 'g5-math-new', mode: 'redo', items: [['n1', 's1'], ['bf11', 's2']], onlyIds: ['n1'], createdAt: 10, status: 'abandoned', answers: {} },
      d: { id: 'd', student: 'g3', examId: 'g3-math-new', items: [['m1', 's']], createdAt: 1, status: 'submitted', answers: {} },
    } })!;
    expect(save.attempts.map((a) => [a.id, a.status, a.mode, a.level, a.items.length])).toEqual([
      ['a', 'done', 'exam', 'same', old.EXAMS['g5-math-1']!.questions.length], ['c', 'abandoned', 'redo', 'same', 1], ['b', 'open', 'exam', 'hard', 2]]);
    expect(save.attempts[2]!.answers).toEqual([null, 'o1']);
    expect(save.attempts[0]!.percent).toBeTypeOf('number');
    const seen = save.history.math.seen;
    for (const s of sigs('g5-math-2027-01-midyear', [['n1', 's1'], ['bf11', 's2'], ['n4', 'seed1'], ['g1', 'seed1']])) expect(seen.has(s)).toBe(true);
  });

  it('phone practice: small kinds are recognised from the hash alone', () => {
    const kind = old.SUBJECTS['g3-english-new']!.questions.find((k) => k.id === 'gw1')!;
    const save = read('g3', { 'englishPractice.v1': {
      stars: 12, seen: [oldHash(kind, 'z1', old.makeRng), 'unknown'], kindAt: { gw1: 3 }, kinds: { gw1: { r: 2, w: 1, miss: true } },
      exam: { startedAt: 77, level: 'same', items: [{ id: 'gv1', seed: 'q1', ans: 'o2' }, { id: 'gv1', seed: 'q2', ans: null }], result: null },
    } })!;
    expect([...save.history.english.seen.keys()].sort()).toEqual(sigs('g3-english', [['gw1', 'z1'], ['gv1', 'q1'], ['gv1', 'q2']]).sort());
    expect(save.attempts[0]).toMatchObject({ status: 'open', answers: ['o2', null], subject: 'english' });
    expect(save.oldPractice.english).toEqual({ stars: 12, kinds: { gw1: { right: 2, wrong: 1, missed: true } } });
  });
});
