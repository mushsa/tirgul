/** Quick practice: a few questions to solve in the head, with an answer right away. */
import { findVersion, remember, type History } from './exam.ts';
import { grade } from './grade.ts';
import { build } from './question.ts';
import { plainText } from './text.ts';
import { dayOf } from './rewards.ts';
import { isDue, practised, recall, type Outcome, type SkillState } from './skills.ts';
import type { Answer, Item, Kind, Skill, Subject, TestDef } from './types.ts';

export const ROUND = 5;
export const WARMUP = 8;
/** In a mixed round: at most this many of one topic, and this many places kept for skills she has not met yet. */
const PER_TOPIC = 2, FOR_NEW = 2;

/** mixed: whatever is due, and something new. weak: only what is due. warmup: short ones that do not count on the map. */
export type Plan = { mode: 'mixed' | 'weak' | 'warmup' } | { mode: 'topic' | 'skill'; id: string };

export interface Round {
  id: string;
  testId: string;
  subject: Subject;
  plan: Plan;
  items: Item[];
  /** The skill each question practises. */
  skills: string[];
  /** Places where an idea she missed came back. */
  back: number[];
  answers: Answer[];
  at: number;
  /** The current question was answered and its solution is showing. */
  checked: boolean;
  /** How many were right at the first and only try. */
  right: number;
  /** Skills that got a star in this round. */
  grew: string[];
}
export type States = Record<string, SkillState>;

/** Every kind quick practice may use. */
export const practiceKinds = (test: TestDef): Kind[] => [...test.kinds, ...(test.basics ?? [])];
export const dueSkills = (test: TestDef, states: States, today: string): Skill[] => (test.skills ?? []).filter((s) => isDue(states[s.id], today));

/** Skills in the order they should be asked, for this plan. */
function order(test: TestDef, states: States, plan: Plan, today: string, random: () => number): Skill[] {
  const all = (test.skills ?? [])
    .filter((s) => (plan.mode === 'topic' ? s.topic === plan.id : plan.mode === 'skill' ? s.id === plan.id : plan.mode === 'warmup' ? s.quick?.length : true))
    .map((skill) => ({ skill, state: states[skill.id], x: random() })).sort((a, b) => a.x - b.x);
  if (plan.mode === 'warmup') return all.map((a) => a.skill);
  const due = all.filter((a) => isDue(a.state, today)).sort((a, b) => Number(b.state!.shaky) - Number(a.state!.shaky) || (a.state!.due < b.state!.due ? -1 : a.state!.due > b.state!.due ? 1 : 0));
  if (plan.mode === 'weak' && due.length) return due.map((a) => a.skill);
  const fresh = all.filter((a) => !a.state), later = all.filter((a) => a.state && !isDue(a.state, today)).sort((a, b) => (a.state!.due < b.state!.due ? -1 : a.state!.due > b.state!.due ? 1 : 0));
  const places = ROUND - Math.min(FOR_NEW, fresh.length);
  return [...due.slice(0, places), ...fresh, ...due.slice(places), ...later].map((a) => a.skill);
}

/** One question of a skill: never seen if there is any, not too hard for her yet, and of the kind she met longest ago. */
function ask(h: History, kinds: Map<string, Kind>, skill: Skill, ids: string[], stars: number, random: () => number): Item {
  const all = ids.map((id) => ({ kind: kinds.get(id)!, x: random() })).map(({ kind, x }) => ({ kind, x, ...findVersion(kind, h.seen, random, skill.only?.[kind.id]) }));
  const early = (k: Kind) => Number(k.level > stars + 1);
  all.sort((a, b) => a.age - b.age || early(a.kind) - early(b.kind) || (h.kindAt.get(a.kind.id) ?? -1) - (h.kindAt.get(b.kind.id) ?? -1) || a.x - b.x);
  return { id: all[0]!.kind.id, seed: all[0]!.seed };
}

/** Same history as the exams, so nothing practised here comes back there. Seen from this moment, like an exam. */
export function startRound(h: History, states: States, test: TestDef, plan: Plan, id: string, now: number, random: () => number = Math.random): Round {
  const list = practiceKinds(test), kinds = new Map(list.map((k) => [k.id, k])), skills = order(test, states, plan, dayOf(now), random);
  if (!skills.length) throw new Error(`nothing to practise in ${test.id}: ${JSON.stringify(plan)}`);
  const size = plan.mode === 'warmup' ? WARMUP : ROUND, picked: Skill[] = [], perTopic = new Map<string, number>();
  if (plan.mode === 'mixed') {
    for (const s of skills) {
      const n = perTopic.get(s.topic) ?? 0;
      if (picked.length < size && n < PER_TOPIC) { picked.push(s); perTopic.set(s.topic, n + 1); }
    }
  }
  for (const s of skills) if (picked.length < size && !picked.includes(s)) picked.push(s);
  for (let i = 0; picked.length < size; i++) picked.push(picked[i]!);
  const asked = picked.map((skill) => {
    const item = ask(h, kinds, skill, plan.mode === 'warmup' ? skill.quick! : skill.kinds, states[skill.id]?.stars ?? 0, random);
    remember(h, list, [item], now);
    return { skill: skill.id, item, level: kinds.get(item.id)!.level };
  }).sort((a, b) => a.level - b.level);
  return {
    id, testId: test.id, subject: test.subject, plan, items: asked.map((a) => a.item), skills: asked.map((a) => a.skill), back: [],
    answers: asked.map(() => null), at: 0, checked: false, right: 0, grew: [],
  };
}

/**
 * Grades the current question and moves its skill on the map. After a mistake the same idea comes back once, later in
 * the round and with new numbers, in place of the last question that is not such a return itself.
 */
export function check(r: Round, answer: Answer, hints: number, h: History, states: States, test: TestDef, now: number, random: () => number = Math.random): boolean {
  const kinds = practiceKinds(test), item = r.items[r.at]!, skill = r.skills[r.at]!, kind = kinds.find((k) => k.id === item.id)!;
  const { correct } = grade(build(kind, item.seed), answer);
  r.answers[r.at] = answer;
  r.checked = true;
  if (correct) r.right++;
  if (r.plan.mode === 'warmup') return correct;
  const outcome: Outcome = !correct ? 'missed' : hints ? 'helped' : 'right', before = states[skill];
  states[skill] = practised(before, outcome, dayOf(now), now);
  if (states[skill].stars > (before?.stars ?? 0)) r.grew.push(skill);
  if (correct || r.back.includes(r.at)) return correct;
  let place = r.items.length - 1;
  while (r.back.includes(place)) place--;
  const again = findVersion(kind, h.seen, random, test.skills?.find((s) => s.id === skill)?.only?.[kind.id]);
  if (place > r.at && again.age < 0) {
    r.items[place] = { id: item.id, seed: again.seed };
    r.skills[place] = skill;
    r.back.push(place);
    remember(h, kinds, [r.items[place]!], now);
  }
  return false;
}

export const isReturn = (r: Round, at: number): boolean => r.back.includes(at);
export const isOver = (r: Round): boolean => r.at >= r.items.length;

/** False when a kind of this round no longer exists: the round is dropped. */
export const canPlay = (r: Round, kinds: Kind[]): boolean => r.items.every((i) => kinds.some((k) => k.id === i.id));

/** Skills behind the questions she got wrong in an exam come back sooner. */
export function recallMistakes(states: States, test: TestDef, wrong: Item[], now: number): void {
  const kinds = practiceKinds(test);
  for (const s of test.skills ?? []) {
    const hit = wrong.some((i) => s.kinds.includes(i.id) && (!s.only?.[i.id] || s.only[i.id]!.test(plainText(build(kinds.find((k) => k.id === i.id)!, i.seed).text))));
    if (hit) states[s.id] = recall(states[s.id], dayOf(now), now);
  }
}
