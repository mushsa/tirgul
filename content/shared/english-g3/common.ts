import type { Rng } from '../../../src/engine/rng.ts';
export const GE: Record<string, [picture: string, hebrew: string]> = { /* word: [picture, Hebrew] */
  baby: ['👶', 'תינוק'], mom: ['', 'אמא'], dad: ['', 'אבא'], grandma: ['👵', 'סבתא'], grandpa: ['👴', 'סבא'], brother: ['', 'אח'], sister: ['', 'אחות'], aunt: ['', 'דודה'], uncle: ['', 'דוד'],
  run: ['🏃', 'לרוץ'], swim: ['🏊', 'לשחות'], drink: ['🥤', 'לשתות'], eat: ['🍽️', 'לאכול'], fly: ['', 'לעוף'], ride: ['', 'לרכוב'], sing: ['🎤', 'לשיר'], dance: ['💃', 'לרקוד'], sleep: ['😴', 'לישון'], walk: ['🚶', 'ללכת ברגל'],
  stop: ['🛑', 'לעצור'], wait: ['', 'לחכות'], listen: ['', 'להקשיב'], jump: ['', 'לקפוץ'], go: ['', 'ללכת'], bike: ['🚲', 'אופניים'], play: ['', 'לשחק'], sit: ['', 'לשבת'], 'wake up': ['', 'להתעורר'], 'stand up': ['', 'לעמוד'], 'sit down': ['', 'לשבת'],
  orange: ['🍊', 'תפוז'], noodles: ['🍜', 'אטריות'], milk: ['🥛', 'חלב'], apple: ['🍎', 'תפוח'], dog: ['🐶', 'כלב'], fish: ['🐟', 'דג'], gorilla: ['🦍', 'גורילה'], box: ['📦', 'קופסה'],
  tap: ['🚰', 'ברז'], pan: ['🍳', 'מחבת'], bat: ['🦇', 'עטלף'],
  'apple juice': ['🧃', 'מיץ תפוחים'], 'orange juice': ['🍹', 'מיץ תפוזים'], 'take pictures': ['📸', 'לצלם'], 'ride a bike': ['🚴', 'לרכוב על אופניים'] };
export const gPic = (w: string): string => GE[w]![0], gHe = (w: string): string => GE[w]![1];
export const pic = (e: string) => `<span class="pic">${e}</span>`;
export const picFig = (e: string) => `<div class="figure">${pic(e)}</div>`;
export const tapWords = (s: string) => `<div class="words">${s.split(' ').map(w => /[A-Za-z]/.test(w) ? `<button class="w" data-act="say" data-text="${w.replace(/[.,?!]/g, '')}">${w}</button>` : `<span>${w}</span>`).join('')}</div>`;
export const LISTEN_HINT = 'אפשר להקשיב כמה פעמים שרוצים. הכפתור "לאט" משמיע לאט יותר.';
export const NO_SOUND = 'ההשמעה לא זמינה במכשיר הזה. ';
export const G_SUBJ: [string, string][] = [['The baby', '👶'], ['Grandma', '👵'], ['Grandpa', '👴'], ['The dog', '🐶'], ['The gorilla', '🦍']];
export const G_OBJ: [string, string][] = [['milk', '🥛'], ['a box', '📦'], ['an orange', '🍊'], ['noodles', '🍜'], ['a fish', '🐟']];
export const G_LETTERS = ['b', 'a', 'n', 't', 'g', 'p'];
export type Category = 'family' | 'actions' | 'food' | 'animals';
export const G_CATS: Record<Category, string[]> = { family: ['mom', 'dad', 'grandma', 'grandpa', 'brother', 'sister', 'aunt', 'uncle', 'baby'], actions: ['run', 'swim', 'drink', 'eat', 'fly', 'sing', 'dance', 'stop', 'wait', 'listen', 'jump', 'sleep'], food: ['orange', 'noodles', 'milk', 'apple juice', 'orange juice'], animals: ['dog', 'gorilla'] };
export const G_CAT_HE: Record<Category, string> = { family: 'משפחה', actions: 'פעולות', food: 'אוכל ושתייה', animals: 'בעלי חיים' };
export const CATEGORIES = Object.keys(G_CATS) as Category[];
export const G_WORDS = [...G_CATS.family, ...G_CATS.actions, ...G_CATS.food, ...G_CATS.animals, 'fish', 'box', 'bike', 'tap', 'pan', 'bat'];
/** English, Hebrew, Hebrew with "to", and 1 when the verb is feminine. */
export type Person = [en: string, he: string, to: string, feminine: 0 | 1];
export type Thing = [en: string, he: string, picture: string];
export const G_PPL: Person[] = [['Mom', 'אמא', 'לאמא', 1], ['Dad', 'אבא', 'לאבא', 0], ['Grandma', 'סבתא', 'לסבתא', 1], ['Grandpa', 'סבא', 'לסבא', 0], ['My brother', 'אח שלי', 'לאח שלי', 0], ['My sister', 'אחות שלי', 'לאחות שלי', 1], ['My aunt', 'דודה שלי', 'לדודה שלי', 1], ['My uncle', 'דוד שלי', 'לדוד שלי', 0], ['The baby', 'התינוק', 'לתינוק', 0]];
export const G_DO = ['run', 'swim', 'sing', 'dance', 'sleep', 'walk', 'jump', 'eat', 'drink', 'ride a bike', 'take pictures'];
export const G_THINGS: Thing[] = [['a dog', 'כלב', '🐶'], ['a fish', 'דג', '🐟'], ['a box', 'קופסה', '📦'], ['a bike', 'אופניים', '🚲'], ['milk', 'חלב', '🥛'], ['noodles', 'אטריות', '🍜'], ['an orange', 'תפוז', '🍊'], ['apple juice', 'מיץ תפוחים', '🧃'], ['a pan', 'מחבת', '🍳'], ['a bat', 'עטלף', '🦇']];
export const gCan = (p: Person, v: string) => ({ en: `${p[0]} can ${v}.`, he: `${p[1]} ${p[3] ? 'יכולה' : 'יכול'} ${gHe(v)}.` });
export const gHas = (p: Person, t: Thing) => ({ en: `${p[0]} has ${t[0]}.`, he: `${p[2]} יש ${t[1]}.` });
export const gOthers = (r: Rng, w: string, pool: readonly string[], n: number): string[] => { const out: string[] = []; for (const x of r.shuffle(pool)) { if (out.length === n) break; if (x !== w && gHe(x) !== gHe(w) && !out.some(o => gHe(o) === gHe(x))) out.push(x); } return out; };
export const CAN_HAS_HINT = 'can פירושו "יכול" או "יכולה". has פירושו "יש לו" או "יש לה".';
/** Word groups of the unit. A new unit adds its words here and in GE. */
export const GROUPS = {
  family: ['mom', 'dad', 'grandma', 'grandpa', 'brother', 'sister', 'aunt', 'uncle', 'baby'],
  actions: ['run', 'swim', 'drink', 'eat', 'fly', 'sing', 'dance', 'sleep', 'walk', 'stop', 'wait', 'listen', 'jump', 'wake up', 'stand up', 'sit down', 'ride a bike', 'take pictures'],
  food: ['orange', 'noodles', 'milk', 'apple', 'apple juice', 'orange juice'],
  things: ['dog', 'fish', 'gorilla', 'box', 'tap', 'pan', 'bat', 'bike'],
};
export type Group = keyof typeof GROUPS;
export const groupOf = (w: string): string => (Object.keys(GROUPS) as Group[]).find((g) => GROUPS[g].includes(w)) ?? '';
