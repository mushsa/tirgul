import type { Rng } from '../../../src/engine/rng.ts';
import type { Hints } from '../../../src/engine/types.ts';
import { GAP, en, eo } from '../format.ts';

export const enMc = (_r: Rng, lead: string, sentence: string, correct: string, choices: readonly string[], hints: Hints, solution: string) => ({ text: `${lead}${en(sentence)}`, options: choices.map(c => ({ html: eo(c), ok: c === correct })), hints, solution, say: sentence.replace(GAP, correct) });
export const BE_HINTS = (subj: string): Hints => ['עם I משתמשים רק ב-am.', 'עם he, she, it (או אדם אחד, חיה אחת, דבר אחד) משתמשים ב-is. עם you, we, they (או שניים ויותר) משתמשים ב-are.', `הנושא במשפט הוא "${subj}". זה אחד או יותר מאחד?`];
export const HAVE_HINTS = (subj: string): Hints => ['has הולך רק עם he, she, it, או עם אדם אחד או חיה אחת.', 'עם I, you, we, they ועם שניים או יותר משתמשים ב-have.', `הנושא במשפט הוא "${subj}". האם אפשר להחליף אותו ב-he, she או it?`];
