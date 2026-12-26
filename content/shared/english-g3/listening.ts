import type { Kind } from '../../../src/engine/types.ts';
import { G_OBJ, G_SUBJ, LISTEN_HINT, NO_SOUND, gHe, gPic, pic, picFig } from './common.ts';
import { en, eo } from '../format.ts';

export const listening: Kind[] = [
/* ---- האזנה ---- */
  { id:'gl1', topic:'glisten', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const set = r.pick([['grandma', 'grandpa', 'gorilla', 'go'], ['brother', 'baby', 'box', 'bike'], ['sing', 'swim', 'sit', 'sleep'], ['tap', 'pan', 'bat', 'dad'], ['dance', 'drink', 'dad', 'dog'], ['noodles', 'milk', 'mom', 'orange']]); const w = r.pick(set);
      return { text: 'הקשיבי, ובחרי את המילה ששמעת.', listen: w, fallback: `${NO_SOUND}בחרי את המילה שהפירוש שלה הוא: <b>${gHe(w)}</b>`, options: set.map(x => ({ html: eo(x), ok: x === w })),
        hints: [LISTEN_HINT, 'מה הצליל הראשון ששמעת? חפשי מילה שמתחילה באות שלו.', 'אם כמה מילים מתחילות באותה אות, הקשיבי לסוף המילה.'],
        solution: `המילה שנשמעה היא ${w} (${gHe(w)}).` };
  }},
{ id:'gl2', topic:'glisten', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [w, ...rest] = r.shuffle(['dog', 'fish', 'gorilla', 'box', 'baby', 'orange', 'milk', 'noodles', 'grandma', 'grandpa', 'bike']);
      return { text: 'הקשיבי, ובחרי את התמונה שמתאימה למילה ששמעת.', listen: w, fallback: `${NO_SOUND}המילה היא:${en(w)}`, options: [w, ...rest.slice(0, 3)].map(x => ({ html: pic(gPic(x)), ok: x === w })),
        hints: [LISTEN_HINT, 'אמרי את המילה בקול אחרי ההקלטה.', 'עברי על התמונות אחת אחת, ואמרי באנגלית מה רואים בכל תמונה.'],
        solution: `המילה שנשמעה היא ${w} (${gHe(w)}).` };
  }},
{ id:'gl3', topic:'glisten', level:2, type:'mc', make(r){
      const same = r.pick([true, false]); let shown: string, said: string;
      if (r.pick([true, false])) { const [s, o] = [r.pick(G_SUBJ), r.pick(G_OBJ)]; const o2 = same ? o : r.pick(G_OBJ.filter(x => x !== o)); shown = s[1] + ' ' + o[1]; said = `${s[0]} has ${o2[0]}.`; }
      else { const acts = ['run', 'swim', 'sing', 'dance', 'sleep', 'walk']; const a = r.pick(acts); const a2 = same ? a : r.pick(acts.filter(x => x !== a)); shown = gPic(a); said = `I can ${a2}.`; }
      return { text: `הקשיבי למשפט והסתכלי בתמונה. האם המשפט נכון לפי התמונה?${picFig(shown)}`, listen: said, fallback: `${NO_SOUND}המשפט הוא:${en(said)}`, options: [{ html: 'נכון', ok: same }, { html: 'לא נכון', ok: !same }],
        hints: [LISTEN_HINT, 'can פירושו "יכול" או "יכולה". has פירושו "יש לו" או "יש לה".', 'הקשיבי למילה האחרונה במשפט, ובדקי אם היא מופיעה בתמונה.'],
        solution: `המשפט שנשמע: ${said} לפי התמונה הוא ${same ? 'נכון' : 'לא נכון'}.` };
  }},
{ id:'gl4', topic:'glisten', level:2, type:'mc', make(r){
      const who = r.pick(['Mom', 'Dad', 'Grandma', 'Grandpa', 'My brother', 'My sister']); const [a, ...rest] = r.shuffle(['run', 'swim', 'sing', 'dance', 'sleep', 'walk', 'eat', 'drink']); const said = `${who} can ${a}.`;
      return { text: 'הקשיבי למשפט, ובחרי את התמונה שמתאימה לו.', listen: said, fallback: `${NO_SOUND}המשפט הוא:${en(said)}`, options: [a, ...rest.slice(0, 3)].map(x => ({ html: pic(gPic(x)), ok: x === a })),
        hints: [LISTEN_HINT, 'can פירושו "יכול" או "יכולה". אחרי can באה הפעולה.', 'הקשיבי למילה האחרונה במשפט. זאת הפעולה שצריך למצוא בתמונות.'],
        solution: `המשפט שנשמע: ${said} הפעולה היא ${a} (${gHe(a)}).` };
  }},
{ id:'gl5', topic:'glisten', level:3, type:'mc', make(r){
      const [a, b, c] = r.shuffle(['run', 'swim', 'sing', 'dance', 'sleep', 'walk', 'eat', 'drink', 'stop']); const show = (arr: string[]) => `<span class="ltr seq" dir="ltr">${arr.map((w, i) => `<b>${i + 1}</b>${pic(gPic(w))}`).join(' ')}</span>`;
      return { text: 'הקשיבי לשלוש הפעולות. באיזה סדר שמעת אותן?', listen: `${a}. ${b}. ${c}.`, fallback: `${NO_SOUND}הפעולות לפי הסדר:${en(`${a}, ${b}, ${c}`)}`, options: [[a, b, c], [b, a, c], [a, c, b], [c, b, a]].map((arr, i) => ({ html: show(arr), ok: i === 0 })),
        hints: [LISTEN_HINT, 'הקשיבי קודם רק לפעולה הראשונה, ומצאי את התשובות שמתחילות בה.', 'עכשיו הקשיבי שוב, והפעם שימי לב לפעולה האחרונה.'],
        solution: `הסדר שנשמע: ${a} (${gHe(a)}), ${b} (${gHe(b)}), ${c} (${gHe(c)}).` };
  }},
];
