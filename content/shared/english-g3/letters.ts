import type { Kind } from '../../../src/engine/types.ts';
import { G_LETTERS, LISTEN_HINT, gHe, gPic, picFig } from './common.ts';
import { en, eo } from '../format.ts';

export const letters: Kind[] = [
/* ---- אותיות וצלילים ---- */
  { id:'ga1', topic:'gletters', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const sets: Record<string, string[]> = { b: ['b', 'p', 'g', 'a'], a: ['a', 'g', 'n', 't'], n: ['n', 'a', 't', 'p'], t: ['t', 'b', 'n', 'p'], g: ['g', 'p', 'b', 'a'], p: ['p', 'b', 'g', 'n'] };
      const l = r.pick(G_LETTERS); const toSmall = r.pick([true, false]); const f = (x: string) => toSmall ? x : x.toUpperCase();
      return { text: `איזו אות ${toSmall ? 'קטנה' : 'גדולה'} שייכת לאות ה${toSmall ? 'גדולה' : 'קטנה'}?${en(toSmall ? l.toUpperCase() : l)}`, options: sets[l].map((x) => ({ html: eo(`<b class="bigl">${f(x)}</b>`), ok: x === l })),
        hints: ['לכל אות באנגלית יש שתי צורות: גדולה וקטנה. שתיהן נשמעות אותו דבר.', 'אמרי בקול את השם של האות, ואז חפשי את האות שנשמעת בדיוק אותו דבר.', 'שימי לב לאותיות שדומות זו לזו: b, p ו-g. בדקי לאיזה צד פונה הבטן ואיפה הקו.'],
        solution: `${l.toUpperCase()} היא האות הגדולה, ו-${l} היא האות הקטנה שלה.` };
  }},
{ id:'ga2', topic:'gletters', level:1, type:'str', small: 'ported as is: a short fixed list', make(r){
      const w = r.pick(['gorilla', 'baby', 'box', 'noodles', 'pan', 'tap', 'grandma', 'bat', 'grandpa']);
      return { text: `הקשיבי למילה. איזו אות חסרה בהתחלה? כתבי אותה.${picFig(gPic(w))}${en('_' + w.slice(1))}`, listen: w, accept: [w[0]],
        hints: [LISTEN_HINT, 'אמרי את המילה לאט. מה הצליל הראשון שיוצא מהפה?', `הצליל הראשון הוא אחד מאלה: b, a, n, t, g, p.`],
        solution: `המילה היא ${w} (${gHe(w)}). היא מתחילה באות ${w[0]}.` };
  }},
{ id:'ga3', topic:'gletters', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [w, l, pos] = r.pick([['box', 'b', 0], ['bat', 'b', 0], ['bat', 'a', 1], ['bat', 't', 2], ['pan', 'p', 0], ['pan', 'a', 1], ['pan', 'n', 2], ['tap', 't', 0], ['tap', 'a', 1], ['tap', 'p', 2], ['dad', 'a', 1], ['dog', 'g', 2], ['go', 'g', 0], ['run', 'n', 2], ['stop', 'p', 2], ['eat', 't', 2], ['gorilla', 'g', 0], ['noodles', 'n', 0]]);
      const names = ['בהתחלה', 'באמצע', 'בסוף'];
      return { text: `הקשיבי למילה. איפה שומעים את הצליל של האות <b>${eo(l)}</b>?${en(w)}`, listen: w, options: names.map((t, i) => ({ html: t, ok: i === pos })),
        hints: [LISTEN_HINT, 'באנגלית קוראים משמאל לימין. האות הראשונה היא האות השמאלית ביותר.', `חפשי את האות ${l} במילה הכתובה. היא ראשונה, אחרונה, או בין אותיות אחרות?`],
        solution: `במילה ${w} האות ${l} נמצאת ${names[pos]}.` };
  }},
{ id:'ga4', topic:'gletters', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const by: Record<string, string[]> = { b: ['baby', 'box', 'bike', 'bat', 'brother'], a: ['aunt', 'apple'], n: ['noodles'], t: ['tap'], g: ['grandma', 'gorilla', 'go', 'grandpa'], p: ['pan', 'play'] };
      const l = r.pick(G_LETTERS); const good = r.pick(by[l]); const others = r.shuffle(['dog', 'fish', 'milk', 'run', 'sing', 'dance', 'mom', 'dad', 'jump', 'walk', 'sleep', ...G_LETTERS.filter(x => x !== l).flatMap(x => by[x])]).slice(0, 3);
      return { text: `איזו מילה מתחילה באות <b>${eo(l.toUpperCase() + l)}</b>?`, options: [good, ...others].map(w => ({ html: eo(w), ok: w === good })),
        hints: ['מסתכלים רק על האות הראשונה של כל מילה, האות השמאלית ביותר.', `חפשי מילה שהאות הראשונה שלה היא ${l}.`, 'שימי לב לא להתבלבל בין b, p ו-g.'],
        solution: `המילה ${good} (${gHe(good)}) מתחילה באות ${l}.` };
  }},
];
