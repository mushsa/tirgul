import type { Category } from './common.ts';
import type { Kind } from '../../../src/engine/types.ts';
import { CATEGORIES, G_CATS, G_CAT_HE, G_WORDS, LISTEN_HINT, groupOf, gHe, gOthers, gPic, pic, picFig, tapWords } from './common.ts';
import { en, eo } from '../format.ts';

export const words: Kind[] = [
/* ---- אוצר מילים ---- */
  { id:'gv1', topic:'gwords', level:1, type:'mc', make(r){
      const pool = ['dog', 'fish', 'gorilla', 'box', 'baby', 'orange', 'milk', 'noodles', 'grandma', 'grandpa']; const shown = r.pick(pool); const same = r.pick([true, false]); const said = same ? shown : r.pick(pool.filter(w => w !== shown));
      return { text: `הקשיבי למילה והסתכלי בתמונה. האם המילה מתאימה לתמונה?${picFig(gPic(shown))}${en(said)}`, listen: said, options: [{ html: 'כן, מתאימה', ok: same }, { html: 'לא מתאימה', ok: !same }],
        hints: [LISTEN_HINT, 'קודם אמרי לעצמך בעברית מה רואים בתמונה.', `המילה ששמעת היא ${said}. מה הפירוש שלה בעברית?`],
        solution: `בתמונה רואים ${gHe(shown)}, באנגלית ${shown}. המילה שנשמעה היא ${said} (${gHe(said)}), ולכן היא ${same ? 'מתאימה' : 'לא מתאימה'}.` };
  }},
{ id:'gv2', topic:'gwords', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const fam = ['mom', 'dad', 'grandma', 'grandpa', 'brother', 'sister', 'aunt', 'uncle', 'baby']; const [w, ...rest] = r.shuffle(fam);
      return { tag: 'family', text: `הקשיבי למילה. מה הפירוש שלה?${en(w)}`, listen: w, options: [w, ...rest.slice(0, 3)].map(x => ({ html: gHe(x), ok: x === w })),
        hints: [LISTEN_HINT, 'כל המילים כאן הן של בני משפחה.', 'היזכרי בעמוד המשפחה בחוברת: מי מופיע שם ליד המילה הזאת?'],
        solution: `${w} = ${gHe(w)}.` };
  }},
{ id:'gv3', topic:'gwords', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const verbs = ['wait', 'listen', 'jump', 'stop', 'fly', 'ride', 'eat', 'drink', 'sleep', 'wake up', 'stand up', 'sit down', 'sing', 'dance', 'swim', 'run']; const [w, ...rest] = r.shuffle(verbs);
      const opts = [w]; for (const x of rest) { if (opts.length < 4 && !opts.some(o => gHe(o) === gHe(x))) opts.push(x); }
      return { tag: 'actions', text: `הקשיבי למילה. מה הפירוש שלה?${en(w)}`, listen: w, options: opts.map(x => ({ html: gHe(x), ok: x === w })),
        hints: [LISTEN_HINT, 'כל המילים כאן הן פעולות, דברים שעושים.', 'נסי לעשות את הפעולה בתנועה, כמו בשיעור. איזו תנועה מתאימה למילה?'],
        solution: `${w} = ${gHe(w)}.` };
  }},
{ id:'gv4', topic:'gwords', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const w = r.pick(['tap', 'pan', 'bat']);
      return { text: `קראי את המילה. איזו תמונה מתאימה לה?${en(w)}`, options: ['tap', 'pan', 'bat', 'box'].map(x => ({ html: pic(gPic(x)), ok: x === w })),
        hints: ['קראי את המילה אות אחרי אות, משמאל לימין.', `האות הראשונה היא ${w[0]} והאות האחרונה היא ${w[2]}.`, 'tap, pan, bat: שלוש המילים שצריך לדעת לקרוא ולכתוב. אחת היא ברז, אחת מחבת ואחת עטלף.'],
        solution: `${w} = ${gHe(w)}.` };
  }},
/* ---- אוצר מילים ---- */
  { id:'gx1', topic:'gwords', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const pool = ['dog', 'fish', 'gorilla', 'box', 'baby', 'orange', 'milk', 'noodles', 'grandma', 'grandpa', 'bike', 'tap', 'pan', 'bat', 'run', 'swim', 'sing', 'dance', 'sleep', 'apple juice']; const w = r.pick(pool); const rest = gOthers(r, w, pool, 3);
      return { tag: groupOf(w), text: `איזו מילה מתאימה לתמונה?${picFig(gPic(w))}`, options: [w, ...rest].map(x => ({ html: eo(x), ok: x === w })), say: w,
        hints: ['קודם אמרי לעצמך בעברית מה רואים בתמונה.', `בתמונה: ${gHe(w)}. איך אומרים את זה באנגלית?`, `המילה מתחילה באות ${w[0]}.`],
        solution: `${gHe(w)} = ${w}` };
  }},
{ id:'gx2', topic:'gwords', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const pool = ['orange', 'noodles', 'milk', 'apple juice', 'orange juice', 'dog', 'fish', 'gorilla', 'box', 'bike']; const w = r.pick(pool); const rest = gOthers(r, w, pool, 3);
      return { tag: groupOf(w), text: `הקשיבי למילה. מה הפירוש שלה?${en(w)}`, listen: w, options: [w, ...rest].map(x => ({ html: gHe(x), ok: x === w })),
        hints: [LISTEN_HINT, 'המילים כאן הן של אוכל, שתייה, בעלי חיים ודברים.', 'אמרי את המילה בקול. האם היא דומה למילה שאת מכירה בעברית?'],
        solution: `${w} = ${gHe(w)}.` };
  }},
{ id:'gx3', topic:'gwords', level:2, type:'mc', make(r){
      const w = r.pick(G_WORDS); const rest = gOthers(r, w, G_WORDS, 3);
      return { tag: groupOf(w), text: `איך אומרים באנגלית <b>${gHe(w)}</b>?`, options: [w, ...rest].map(x => ({ html: eo(x), ok: x === w })), say: w,
        hints: ['קראי כל מילה בקול, ונסי להיזכר מה הפירוש שלה.', 'מחקי קודם את המילים שאת בטוחה שהן לא מתאימות.', `המילה הנכונה מתחילה באות ${w[0]}.`],
        solution: `${gHe(w)} = ${w}` };
  }},
{ id:'gx4', topic:'gwords', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const cat = r.pick(CATEGORIES); const w = r.pick(G_CATS[cat]);
      return { tag: groupOf(w), text: `הקשיבי למילה. לאיזו קבוצה היא שייכת?${en(w)}`, listen: w, options: CATEGORIES.map(c => ({ html: G_CAT_HE[c], ok: c === cat })),
        hints: [LISTEN_HINT, 'קודם חשבי מה הפירוש של המילה בעברית.', 'עכשיו חשבי: זה מישהו מהמשפחה, משהו שעושים, משהו שאוכלים או שותים, או בעל חיים?'],
        solution: `${w} = ${gHe(w)}. המילה שייכת לקבוצה: ${G_CAT_HE[cat]}.` };
  }},
{ id:'gx5', topic:'gwords', level:2, type:'mc', make(r){
      const one = (c: Category) => G_CATS[c].filter(w => !w.includes(' ') && w !== 'eat' && w !== 'drink'); /* eat and drink sit too close to the food words */ const [a, b] = r.shuffle(CATEGORIES.filter(c => c !== 'animals')); const three = r.shuffle(one(a)).slice(0, 3); const odd = r.pick(one(b)); const all = r.shuffle([...three, odd]);
      return { text: `איזו מילה <b>לא שייכת</b> לקבוצה? אפשר ללחוץ על כל מילה כדי לשמוע אותה.${tapWords(all.join(' '))}`, options: all.map(w => ({ html: eo(w), ok: w === odd })), say: all.join('. '),
        hints: ['קראי את ארבע המילים, ואמרי לעצמך בעברית מה הפירוש של כל אחת.', 'שלוש מהמילים שייכות לאותה קבוצה: משפחה, פעולות, או אוכל ושתייה.', `שלוש מהמילים הן מהקבוצה: ${G_CAT_HE[a]}.`],
        solution: `${three.join(', ')} שייכות לקבוצה: ${G_CAT_HE[a]}. המילה ${odd} (${gHe(odd)}) שייכת לקבוצה אחרת: ${G_CAT_HE[b]}.` };
  }},
{ id:'gx6', topic:'gwords', level:3, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const pair = r.pick([['stop', 'go'], ['sit down', 'stand up'], ['sleep', 'wake up']]); const [w, opp] = r.pick([true, false]) ? pair : [pair[1], pair[0]];
      const rest = r.shuffle(['run', 'eat', 'wait', 'listen', 'jump', 'sing', 'drink', 'stop', 'go', 'sit down', 'stand up', 'sleep', 'wake up'].filter(x => !pair.includes(x))).slice(0, 3);
      return { tag: 'actions', text: `הקשיבי למילה. איזו מילה היא <b>ההפך</b> שלה?${en(w)}`, listen: w, options: [opp, ...rest].map(x => ({ html: eo(x), ok: x === opp })),
        hints: [LISTEN_HINT, `קודם חשבי מה הפירוש של ${w} בעברית.`, `${w} = ${gHe(w)}. מה ההפך של זה בעברית? עכשיו חפשי את המילה הזאת באנגלית.`],
        solution: `${w} = ${gHe(w)}. ההפך הוא ${opp} (${gHe(opp)}).` };
  }},
];
