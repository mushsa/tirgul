import type { Kind } from '../../../src/engine/types.ts';
import { G_OBJ, G_SUBJ, LISTEN_HINT, NO_SOUND, gHe, gPic, pic, picFig, tapWords } from './common.ts';
import { GAP, en, eo } from '../format.ts';

export const writing: Kind[] = [
/* ---- כתיבה ומשפטים ---- */
  { id:'gw1', topic:'gwrite', level:1, type:'str', small: 'ported as is: a short fixed list', make(r){
      const w = r.pick(['tap', 'pan', 'bat']); const i = r.int(0, 2); const gapped = w.slice(0, i) + '_' + w.slice(i + 1);
      return { text: `איזו אות חסרה במילה? כתבי אותה.${picFig(gPic(w))}${en(gapped)}`, accept: [w[i]],
        hints: [`בתמונה רואים ${gHe(w)}. איך אומרים את זה באנגלית?`, 'אמרי את המילה לאט, צליל אחרי צליל. איזה צליל לא כתוב?', 'המילה היא אחת מאלה: tap, pan, bat.'],
        solution: `המילה היא ${w} (${gHe(w)}). האות החסרה היא ${w[i]}.` };
  }},
{ id:'gw2', topic:'gwrite', level:2, type:'str', small: 'ported as is: a short fixed list', make(r){
      const w = r.pick(['tap', 'pan', 'bat']);
      return { text: `כתבי באנגלית את המילה שמתאימה לתמונה.${picFig(gPic(w))}`, accept: [w], say: w,
        hints: [`בתמונה רואים ${gHe(w)}.`, 'במילה יש שלוש אותיות, והאות האמצעית היא a.', `המילה מתחילה באות ${w[0]}.`],
        solution: `${gHe(w)} = ${w}` };
  }},
{ id:'gw3', topic:'gwrite', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest, he] = r.pick([['The fish', 'can', 'swim.', 'הדג יכול לשחות.'], ['The baby', 'can', 'sleep.', 'התינוק יכול לישון.'], ['Grandpa', 'can', 'sing.', 'סבא יכול לשיר.'], ['The dog', 'can', 'run.', 'הכלב יכול לרוץ.'], ['Mom', 'can', 'dance.', 'אמא יכולה לרקוד.'],
        ['Grandma', 'has', 'a dog.', 'לסבתא יש כלב.'], ['The baby', 'has', 'milk.', 'לתינוק יש חלב.'], ['Dad', 'has', 'a box.', 'לאבא יש קופסה.'], ['The gorilla', 'has', 'an orange.', 'לגורילה יש תפוז.'], ['My brother', 'has', 'a fish.', 'לאח שלי יש דג.']]);
      return { text: `איזו מילה חסרה במשפט? אפשר ללחוץ על כל מילה כדי לשמוע אותה.${tapWords(`${s} ${GAP} ${rest}`)}`, options: ['can', 'has'].map(x => ({ html: eo(x), ok: x === v })), say: `${s} ${v} ${rest}`,
        hints: ['can פירושו "יכול" או "יכולה". has פירושו "יש לו" או "יש לה".', 'הסתכלי על המילה שבאה אחרי הקו. האם זאת פעולה (משהו שעושים) או דבר (משהו שיש)?', 'אחרי can באה פעולה, כמו swim או run. אחרי has בא דבר, כמו a dog או milk.'],
        solution: `${s} ${v} ${rest} בעברית: ${he}` };
  }},
{ id:'gw4', topic:'gwrite', level:3, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, s2] = r.shuffle(G_SUBJ); const [o, o2] = r.shuffle(G_OBJ.filter(x => !(x[0] === 'a fish'))); const said = `${s[0]} has ${o[0]}.`;
      return { text: `קראי את המשפט ובחרי את התמונה שמתאימה לו. אפשר ללחוץ על כל מילה כדי לשמוע אותה.${tapWords(said)}`, options: [[s, o], [s, o2], [s2, o], [s2, o2]].map(([a, b], i) => ({ html: `<span class="ltr" dir="ltr">${pic(a[1])}${pic(b[1])}</span>`, ok: i === 0 })), say: said,
        hints: ['has פירושו "יש לו" או "יש לה". במשפט כתוב למי יש, ומה יש לו.', 'קודם מצאי על מי המשפט מדבר, ובחרי רק מהתמונות שבהן הוא מופיע.', 'עכשיו בדקי את סוף המשפט: מה יש לו?'],
        solution: `${said} מחפשים תמונה שיש בה גם ${s[1]} וגם ${o[1]}.` };
  }},
{ id:'gw5', topic:'gwrite', level:3, type:'str', small: 'ported as is: a short fixed list', make(r){
      const w = r.pick(['tap', 'pan', 'bat']);
      return { text: 'הקשיבי למילה, וכתבי אותה באנגלית.', listen: w, fallback: `${NO_SOUND}כתבי באנגלית את המילה: <b>${gHe(w)}</b>`, accept: [w],
        hints: [LISTEN_HINT, 'במילה יש שלושה צלילים. כתבי אות אחת לכל צליל.', 'האות האמצעית היא a. המילה היא אחת מאלה: tap, pan, bat.'],
        solution: `המילה שנשמעה היא ${w} (${gHe(w)}).` };
  }},
];
