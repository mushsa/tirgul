/** Quick practice, practice days and what is earned. */
import { describe, expect, it } from 'vitest';
import { allTests } from '../content/index.ts';
import { bankOf, startExam, submit } from '../src/engine/attempt.ts';
import { newHistory } from '../src/engine/exam.ts';
import { perfectAnswer } from '../src/engine/grade.ts';
import { build, buildAll, signature, subjectOf } from '../src/engine/question.ts';
import { award, dayOf, daysBetween, streak } from '../src/engine/rewards.ts';
import { makeRng } from '../src/engine/rng.ts';
import { check, dueSkills, isReturn, practiceKinds, recallMistakes, ROUND, startRound, WARMUP, type Plan, type States } from '../src/engine/round.ts';
import { isDue, practised } from '../src/engine/skills.ts';
import type { Item, TestDef } from '../src/engine/types.ts';
import { fromStored, merge, newSave, toStored, type Save } from '../src/storage/save.ts';
import { mergeLegacy } from '../src/storage/legacy.ts';
import { ME_KEY, readMe, writeMe } from '../src/storage/me.ts';
import { exportText } from '../src/storage/transfer.ts';
import { STICKERS } from '../src/ui/art.ts';

const ready = allTests.filter((t) => t.stage !== 'short');
const g3 = ready.find((t) => t.id === 'g3-math')!, g5 = ready.find((t) => t.pupil === 'g5' && t.subject === 'math')!;
const sig = (t: TestDef, i: Item) => signature(build(practiceKinds(t).find((k) => k.id === i.id)!, i.seed));

describe.each(ready)('$id: practice', (test) => {
  it('exams and rounds in turn never ask the same thing twice, and rounds need no notebook', () => {
    const save = newSave(test.pupil), random = makeRng(`mix:${test.id}`).next, seen = new Set<string>();
    const add = (items: { id: string; seed: string }[]) => { for (const i of items) { const s = sig(test, i); expect(seen.has(s), s).toBe(false); seen.add(s); } };
    let now = 1;
    for (let e = 0; e < 12; e++) {
      for (let n = 0; n < 5; n++) {
        const r = startRound(save.history[test.subject], save.skills[test.subject], test, { mode: 'mixed' }, 'r', now++, random);
        expect(r.items).toHaveLength(ROUND);
        expect(r.items.filter((i) => practiceKinds(test).find((k) => k.id === i.id)!.notebook)).toEqual([]);
        add(r.items);
        const before = r.items.slice();
        check(r, 'nonsense', 0, save.history[test.subject], save.skills[test.subject], test, now++, random);
        add(r.items.filter((i) => !before.includes(i)));
      }
      add(startExam(save, test, e % 2 ? 'hard' : 'same', `e${e}`, now++, random).items);
    }
  });
  it('no sticker is given in two subjects', () => {
    const mine = ready.filter((t) => t.pupil === test.pupil).flatMap((t) => Object.values(t.stickers ?? {}));
    expect(new Set(mine).size).toBe(mine.length);
  });
  it('every topic has a sticker of its own', () => {
    const names = Object.keys(test.topics).map((t) => test.stickers?.[t]);
    expect(new Set(names).size).toBe(Object.keys(test.topics).length);
    for (const n of names) expect(STICKERS).toContain(n);
  });
});

describe('a round', () => {
  const start = (salt = 'a', plan: Plan = { mode: 'mixed' }) => { const h = newHistory(), st: States = {}, random = makeRng(salt).next; return { h, st, random, r: startRound(h, st, g5, plan, 'r', 1, random) }; };
  it('mixes topics', () => {
    for (let i = 0; i < 20; i++) {
      const topics = start(`t${i}`).r.items.map((x) => practiceKinds(g5).find((k) => k.id === x.id)!.topic);
      expect(Math.max(...topics.map((t) => topics.filter((x) => x === t).length))).toBeLessThanOrEqual(2);
    }
  });
  it('a mistake brings the idea back once, later and with new numbers', () => {
    const { r, h, st, random } = start();
    const first = r.items[0]!;
    expect(check(r, 'nonsense', 0, h, st, g5, 2, random)).toBe(false);
    expect(r.items).toHaveLength(ROUND);
    expect(r.items[4]!.id).toBe(first.id);
    expect(sig(g5, r.items[4]!)).not.toBe(sig(g5, first));
    expect(isReturn(r, 4)).toBe(true);
    r.at = 1; check(r, 'nonsense', 0, h, st, g5, 3, random);
    expect([r.items[4]!.id, r.items[3]!.id]).toEqual([first.id, r.items[1]!.id]);
    const rest = JSON.stringify(r.items);
    r.at = 4; check(r, 'nonsense', 0, h, st, g5, 4, random);
    expect(JSON.stringify(r.items)).toBe(rest);
  });
  it('a right answer changes nothing in the round', () => {
    const { r, h, st, random } = start(), before = JSON.stringify(r.items), q = build(practiceKinds(g5).find((k) => k.id === r.items[0]!.id)!, r.items[0]!.seed);
    expect(check(r, perfectAnswer(q), 0, h, st, g5, 2, random)).toBe(true);
    expect([JSON.stringify(r.items), r.right]).toEqual([before, 1]);
  });
});

describe('the map of skills', () => {
  const day = (n: number) => Date.parse('2026-12-01T10:00:00Z') + n * 86_400_000, D = (n: number) => dayOf(day(n));
  it('one star a day, further and further apart; a hint adds nothing', () => {
    let s = practised(undefined, 'right', D(0), 1);
    expect([s.stars, s.due]).toEqual([1, D(1)]);
    s = practised(s, 'right', D(0), 2);
    expect([s.stars, s.due]).toEqual([1, D(1)]);
    s = practised(s, 'helped', D(1), 3);
    expect([s.stars, isDue(s, D(1))]).toEqual([1, true]);
    s = practised(s, 'right', D(1), 4); expect([s.stars, s.due]).toEqual([2, D(4)]);
    s = practised(s, 'right', D(4), 5); expect([s.stars, s.due]).toEqual([3, D(11)]);
    s = practised(s, 'right', D(11), 6); expect([s.stars, s.due]).toEqual([3, D(32)]);
  });
  it('a mistake brings it back at once and takes no star', () => {
    let s = practised(practised(undefined, 'right', D(0), 1), 'right', D(1), 2);
    s = practised(s, 'missed', D(4), 3);
    expect([s.stars, s.step, s.shaky, isDue(s, D(4))]).toEqual([2, 1, true, true]);
    s = practised(s, 'right', D(4), 4);
    expect([s.stars, s.step, s.shaky, s.due]).toEqual([2, 1, true, D(5)]);
    s = practised(s, 'right', D(5), 5);
    expect([s.stars, s.step, s.shaky]).toEqual([2, 2, false]);
  });
  it('a mistake in an exam makes its skill due, and stars stay', () => {
    const st: States = { doubles: practised(undefined, 'right', D(0), 1), tables34: practised(undefined, 'right', D(0), 1) };
    const kind = g3.kinds.find((k) => k.id === 'k1')!, seed = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].find((x) => /\b[34]\b/.test(build(kind, x).text))!;
    recallMistakes(st, g3, [{ id: 'k1', seed }], day(0));
    expect(dueSkills(g3, st, D(0)).map((s) => s.id)).toEqual(['tables34']);
    expect(st.tables34!.stars).toBe(1);
  });
  it('each way to practise asks what it says', () => {
    for (const test of ready) {
      const kinds = practiceKinds(test), random = makeRng('plans').next, st: States = {};
      const run = (plan: Plan) => startRound(newHistory(), st, test, plan, 'r', day(0), random);
      for (const s of test.skills!) {
        const r = run({ mode: 'skill', id: s.id });
        expect(new Set(r.skills)).toEqual(new Set([s.id]));
        expect(new Set(r.items.map((i) => sig(test, i))).size).toBe(ROUND);
        for (const i of r.items) if (s.only?.[i.id]) expect(subjectOf(build(kinds.find((k) => k.id === i.id)!, i.seed))).toMatch(s.only[i.id]!);
      }
      for (const t of Object.keys(test.topics)) expect(run({ mode: 'topic', id: t }).skills.every((id) => test.skills!.find((s) => s.id === id)!.topic === t)).toBe(true);
      const w = run({ mode: 'warmup' });
      expect(w.items).toHaveLength(WARMUP);
      expect(w.items.every((i, n) => test.skills!.find((s) => s.id === w.skills[n])!.quick!.includes(i.id))).toBe(true);
      check(w, 'nonsense', 0, newHistory(), st, test, day(0), random);
      expect(st).toEqual({});
      const weak = test.skills![2]!.id;
      st[weak] = practised(undefined, 'missed', D(0), 1);
      expect(new Set(run({ mode: 'weak' }).skills)).toEqual(new Set([weak]));
    }
  });
  it.each(ready)('$id: sixty days', (test) => {
    const h = newHistory(), st: States = {}, random = makeRng(`sixty:${test.id}`).next, kinds = practiceKinds(test), WEAK = test.skills![1]!.id;
    const asked: Record<string, number> = {}, late: Record<string, number> = {}, seen = new Set<string>(), again: string[] = [];
    for (let d = 0; d < 60; d++) for (let n = 0; n < 2; n++) {
      const r = startRound(h, st, test, { mode: 'mixed' }, 'r', day(d) + n, random);
      for (; r.at < r.items.length; r.at++) {
        const item = r.items[r.at]!, skill = r.skills[r.at]!, s = sig(test, item);
        if (seen.has(s)) again.push(`day ${d} ${skill} ${item.id}`);
        seen.add(s);
        asked[skill] = (asked[skill] ?? 0) + 1;
        if (d >= 40) late[skill] = (late[skill] ?? 0) + 1;
        const right = random() < (skill === WEAK ? 0.4 : 0.95);
        check(r, right ? perfectAnswer(build(kinds.find((k) => k.id === item.id)!, item.seed)) : 'nonsense', 0, h, st, test, day(d) + n, random);
      }
    }
    const others = test.skills!.filter((s) => s.id !== WEAK).map((s) => asked[s.id] ?? 0), mean = others.reduce((a, b) => a + b) / others.length;
    console.log(test.id, 'weak', asked[WEAK], 'others', Math.min(...others), '-', Math.max(...others), 'stars', test.skills!.map((s) => st[s.id]?.stars).join(''), 'again', again.length, again.slice(0, 6), 'late', JSON.stringify(late));
    expect(asked[WEAK]!).toBeGreaterThan(1.5 * mean);
    expect(Math.min(...others)).toBeGreaterThan(5);
    expect(test.skills!.filter((s) => s.id !== WEAK && st[s.id]!.stars < 3).length).toBeLessThanOrEqual(1);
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
    here.rounds.math = startRound(here.history.math, {}, g3, { mode: 'topic', id: 'calc' }, 'r', 5, makeRng('s').next);
    here.days = ['2026-12-25']; here.earned = { a: 5 }; here.skills.math = { place: { step: 1, stars: 2, day: '2026-12-25', due: '2026-12-26', shaky: true, at: 3 } };
    expect(fromStored(JSON.parse(JSON.stringify(toStored(here))))).toEqual(here);
    there.days = ['2026-12-24', '2026-12-25']; there.earned = { a: 3, b: 9 }; there.skills.math = { place: { step: 3, stars: 3, day: '2026-12-20', due: '2026-12-27', shaky: false, at: 2 } };
    merge(here, there);
    const once = JSON.stringify(toStored(here));
    merge(here, there);
    expect(JSON.stringify(toStored(here))).toBe(once);
    expect([here.days, here.earned, here.skills.math.place, here.rounds.math!.id]).toEqual([['2026-12-24', '2026-12-25'], { a: 3, b: 9 }, { step: 1, stars: 3, day: '2026-12-25', due: '2026-12-26', shaky: true, at: 3 }, 'r']);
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
