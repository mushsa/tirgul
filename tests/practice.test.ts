/** Quick practice, practice days and what is earned. */
import { describe, expect, it } from 'vitest';
import { allTests } from '../content/index.ts';
import { bankOf, startExam, submit } from '../src/engine/attempt.ts';
import { newHistory } from '../src/engine/exam.ts';
import { perfectAnswer } from '../src/engine/grade.ts';
import { build, buildAll, signature } from '../src/engine/question.ts';
import { award, dayOf, daysBetween, streak } from '../src/engine/rewards.ts';
import { makeRng } from '../src/engine/rng.ts';
import { check, forPractice, isReturn, ROUND, startRound } from '../src/engine/round.ts';
import { fromStored, merge, newSave, toStored, type Save } from '../src/storage/save.ts';
import { mergeLegacy } from '../src/storage/legacy.ts';
import { ME_KEY, readMe, writeMe } from '../src/storage/me.ts';
import { exportText } from '../src/storage/transfer.ts';
import { STICKERS } from '../src/ui/art.ts';

const ready = allTests.filter((t) => t.stage === 'ready');
const g3 = ready.find((t) => t.id === 'g3-math')!, g5 = ready.find((t) => t.pupil === 'g5')!;
const sig = (t: typeof g3, i: { id: string; seed: string }) => signature(build(t.kinds.find((k) => k.id === i.id)!, i.seed));

describe.each(ready)('$id: practice', (test) => {
  it('exams and rounds in turn never ask the same thing twice, and rounds need no notebook', () => {
    const save = newSave(test.pupil), random = makeRng(`mix:${test.id}`).next, seen = new Set<string>();
    const add = (items: { id: string; seed: string }[]) => { for (const i of items) { const s = sig(test, i); expect(seen.has(s), s).toBe(false); seen.add(s); } };
    let now = 1;
    for (let e = 0; e < 12; e++) {
      for (let n = 0; n < 5; n++) {
        const r = startRound(save.history.math, test, 'r', now++, random);
        expect(r.items).toHaveLength(ROUND);
        const allowed = new Set(forPractice(test).map((k) => k.id));
        expect(r.items.every((i) => allowed.has(i.id))).toBe(true);
        add(r.items);
        const before = r.items.slice();
        check(r, 'nonsense', save.history.math, test.kinds, now++, random);
        add(r.items.filter((i) => !before.includes(i)));
      }
      add(startExam(save, test, e % 2 ? 'hard' : 'same', `e${e}`, now++, random).items);
    }
  });
  it('every topic has a sticker of its own', () => {
    const names = Object.keys(test.topics).map((t) => test.stickers?.[t]);
    expect(new Set(names).size).toBe(Object.keys(test.topics).length);
    for (const n of names) expect(STICKERS).toContain(n);
  });
});

describe('a round', () => {
  const start = (salt = 'a') => { const h = newHistory(), random = makeRng(salt).next; return { h, random, r: startRound(h, g5, 'r', 1, random) }; };
  it('mixes topics', () => {
    for (let i = 0; i < 20; i++) {
      const topics = start(`t${i}`).r.items.map((x) => g5.kinds.find((k) => k.id === x.id)!.topic);
      expect(Math.max(...topics.map((t) => topics.filter((x) => x === t).length))).toBeLessThanOrEqual(2);
    }
  });
  it('a mistake brings the idea back once, later and with new numbers', () => {
    const { r, h, random } = start();
    const first = r.items[0]!;
    expect(check(r, 'nonsense', h, g5.kinds, 2, random)).toBe(false);
    expect(r.items).toHaveLength(ROUND);
    expect(r.items[4]!.id).toBe(first.id);
    expect(sig(g5, r.items[4]!)).not.toBe(sig(g5, first));
    expect(isReturn(r, 4)).toBe(true);
    r.at = 1; check(r, 'nonsense', h, g5.kinds, 3, random);
    expect([r.items[4]!.id, r.items[3]!.id]).toEqual([first.id, r.items[1]!.id]);
    const rest = JSON.stringify(r.items);
    r.at = 4; check(r, 'nonsense', h, g5.kinds, 4, random);
    expect(JSON.stringify(r.items)).toBe(rest);
  });
  it('a right answer changes nothing in the round', () => {
    const { r, h, random } = start(), before = JSON.stringify(r.items), q = build(g5.kinds.find((k) => k.id === r.items[0]!.id)!, r.items[0]!.seed);
    expect(check(r, perfectAnswer(q), h, g5.kinds, 2, random)).toBe(true);
    expect([JSON.stringify(r.items), r.right]).toEqual([before, 1]);
  });
});

describe('days', () => {
  it('follow the clock in Israel', () => {
    expect(dayOf(Date.parse('2026-12-26T21:59:00Z'))).toBe('2026-12-26');
    expect(dayOf(Date.parse('2026-12-26T22:01:00Z'))).toBe('2026-12-27');
    expect(daysBetween('2026-12-26', '2027-01-02')).toBe(7);
  });
  it.each([
    [[], 0], [['2026-12-26'], 1], [['2026-12-25'], 1], [['2026-12-24'], 0],
    [['2026-12-23', '2026-12-25', '2026-12-26'], 2], [['2026-12-24', '2026-12-25'], 2],
  ])('%j gives %i in a row', (days, n) => { expect(streak(days, '2026-12-26')).toBe(n); });
});

describe('topics earned', () => {
  const kinds = bankOf(allTests, 'g5', 'math');
  function exam(save: Save, id: string, now: number, right: (topic: string) => boolean) {
    const a = startExam(save, g5, 'same', id, now, makeRng(id).next);
    a.answers = buildAll(kinds, a.items).map((q) => (right(q.topic) ? perfectAnswer(q) : null));
    submit(a, kinds, now);
    return award(save.earned, save.attempts, g5, kinds, now);
  }
  it('a strong topic in one exam; a single-question topic after two; never lost', () => {
    const save = newSave('g5');
    expect(exam(save, 'a', 1, (t) => t === 'geometry' || t === 'data')).toEqual(['geometry']);
    expect(exam(save, 'b', 2, (t) => t === 'data')).toEqual(['data']);
    expect(exam(save, 'c', 3, () => false)).toEqual([]);
    expect(save.earned).toEqual({ [`${g5.id}:geometry`]: 1, [`${g5.id}:data`]: 2 });
  });
});

describe('storing it', () => {
  it('comes back as it was; merging adds up and twice is the same as once', () => {
    const here = newSave('g3'), there = newSave('g3');
    here.rounds.math = startRound(here.history.math, g3, 'r', 5, makeRng('s').next);
    here.days = ['2026-12-25']; here.earned = { a: 5 }; here.practice.math = { m1: { right: 1, wrong: 0, at: 3 } };
    expect(fromStored(JSON.parse(JSON.stringify(toStored(here))))).toEqual(here);
    there.days = ['2026-12-24', '2026-12-25']; there.earned = { a: 3, b: 9 }; there.practice.math = { m1: { right: 2, wrong: 1, at: 2 } };
    merge(here, there);
    const once = JSON.stringify(toStored(here));
    merge(here, there);
    expect(JSON.stringify(toStored(here))).toBe(once);
    expect([here.days, here.earned, here.practice.math.m1!.right, here.rounds.math!.id]).toEqual([['2026-12-24', '2026-12-25'], { a: 3, b: 9 }, 2, 'r']);
  });
  it('an exam open here is not pushed aside by one left open on the old site', () => {
    const here = newSave('g3'), old = newSave('g3');
    startExam(here, g3, 'same', 'here', 10, makeRng('1').next);
    startExam(old, g3, 'same', 'old', 20, makeRng('2').next);
    mergeLegacy(here, old);
    expect(here.attempts.map((a) => [a.id, a.status])).toEqual([['here', 'open'], ['old', 'abandoned']]);
  });
  it('the nickname is stored on its own and never exported', () => {
    const map = new Map<string, string>(), disk = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => { map.set(k, v); } };
    expect(readMe(disk)).toBeNull();
    const me = { pupil: 'g3' as const, looks: { g3: { name: 'Zzyzx', face: 'fox', color: 'mint' } } };
    writeMe(disk, me);
    expect(readMe(disk)).toEqual(me);
    expect([...map.keys()]).toEqual([ME_KEY]);
    expect(atob(exportText(newSave('g3')).split('.')[2]!)).not.toContain('Zzyzx');
    disk.setItem(ME_KEY, '{oops');
    expect(readMe(disk)).toBeNull();
  });
});
