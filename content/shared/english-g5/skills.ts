import type { Skill } from '../../../src/engine/types.ts';

const own = (tag: string, kinds: string[], shared: string[]) => ({ kinds: [...kinds, ...shared], only: Object.fromEntries(shared.map((k) => [k, new RegExp(`#${tag}\\b`)])) });

export const skillsEnglishG5: Skill[] = [
  { id: 'be', topic: 'enbe', title: 'am, is או are', kinds: ['eb1', 'eb2', 'eb3', 'eb6', 'eb7', 'nb1', 'nb2', 'nb5', 'nb6', 'nb7', 'nb8'], quick: ['nb1', 'nb2', 'nb8'] },
  { id: 'short', topic: 'enbe', title: "צורות קצרות: I'm, she's", kinds: ['eb4', 'eb5', 'nb3', 'nb4'], quick: ['nb3'] },
  { id: 'have', topic: 'enhave', title: 'have או has', kinds: ['eh1', 'eh2', 'eh3', 'nh1', 'nh2', 'nh3', 'nh4', 'nh5'], quick: ['nh1', 'nh2'] },
  { id: 'behave', topic: 'enhave', title: 'be או have?', kinds: ['eh4', 'eh5', 'eh6', 'nh6', 'nh7'], quick: ['nh6', 'nh7'] },
  { id: 'notbe', topic: 'enneg', title: "שלילה: isn't, aren't", ...own('be', ['en1', 'en3', 'en4', 'nn2', 'nn4'], ['nn1', 'nn6', 'nn7', 'nn9']), quick: ['nn2', 'nn1'] },
  { id: 'nothave', topic: 'enneg', title: "שלילה: don't have, doesn't have", ...own('have', ['en2', 'en5', 'en6', 'nn3', 'nn5', 'nn8'], ['nn1', 'nn6', 'nn7', 'nn9']), quick: ['nn3', 'nn1'] },
  { id: 'askbe', topic: 'enq', title: 'שאלות עם Is ו-Are', ...own('be', ['eq1', 'eq5', 'nq1', 'nq5'], ['nq7', 'nq9']), quick: ['nq1', 'nq9'] },
  { id: 'askhave', topic: 'enq', title: 'שאלות עם Do ו-Does', ...own('have', ['eq2', 'eq6', 'nq2', 'nq6'], ['nq7', 'nq9']), quick: ['nq2', 'nq9'] },
  { id: 'answers', topic: 'enq', title: 'תשובות קצרות', kinds: ['eq3', 'eq4', 'eq7', 'nq3', 'nq4', 'nq8'], quick: ['nq3', 'nq8'] },
  { id: 'build', topic: 'enmix', title: 'לבנות משפט', kinds: ['em4', 'em5', 'nm4', 'nm5'] },
  { id: 'fix', topic: 'enmix', title: 'למצוא ולתקן טעות', kinds: ['em1', 'em2', 'em3', 'nm1', 'nm2', 'nm3', 'nm6'], quick: ['nm3'] },
];
