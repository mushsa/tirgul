/**
 * How well she knows each skill, and when it should come back.
 * A right answer without a hint is one step up, at most one step a day, so three stars mean she knew it on three different days.
 * A mistake brings the skill back soon, but stars once earned stay.
 */
import { addDays } from './rewards.ts';

export const STARS = 3;
/** Days until the skill comes back, after the first step, the second, and so on. */
const WAIT = [1, 3, 7, 21];

export interface SkillState {
  step: number;
  /** The most steps she ever had, up to three. Never goes down. */
  stars: number;
  /** The last day the step moved, up or down. */
  day: string;
  /** From this day on it is time to practise it again. */
  due: string;
  /** Missed since the last step up. */
  shaky: boolean;
  at: number;
}
/** right: with no hint. helped: right after a hint. missed: wrong, or she asked to see the answer. */
export type Outcome = 'right' | 'helped' | 'missed';

const START: Omit<SkillState, 'day' | 'due' | 'at'> = { step: 0, stars: 0, shaky: false };

export function practised(old: SkillState | undefined, outcome: Outcome, today: string, now: number): SkillState {
  const s: SkillState = { ...(old ?? { ...START, day: '', due: today }), at: now };
  if (outcome === 'missed') return { ...s, step: Math.max(0, s.step - 1), day: today, due: today, shaky: true };
  if (outcome === 'helped') return s;
  // Today's step was already taken, or lost: nothing to add, and no need for it again today.
  if (s.day === today) return { ...s, due: s.due > today ? s.due : addDays(today, 1) };
  const step = Math.min(WAIT.length, s.step + 1);
  return { step, stars: Math.max(s.stars, Math.min(STARS, step)), day: today, due: addDays(today, WAIT[step - 1]!), shaky: false, at: now };
}

/** Missed in an exam: time to practise it, with nothing taken off the map. */
export const recall = (old: SkillState | undefined, today: string, now: number): SkillState =>
  ({ ...(old ?? { ...START, day: '' }), due: today, at: now });

export const isDue = (s: SkillState | undefined, today: string): boolean => !!s && s.due <= today;

/** The same skill from two devices: the most stars, the sooner return. */
export function mergeSkill(a: SkillState, b: SkillState): SkillState {
  const last = a.at > b.at || (a.at === b.at && a.step >= b.step) ? a : b;
  return { step: last.step, stars: Math.max(a.stars, b.stars), day: a.day > b.day ? a.day : b.day, due: a.due < b.due ? a.due : b.due, shaky: a.shaky || b.shaky, at: last.at };
}
