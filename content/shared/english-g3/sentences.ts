import type { Kind } from '../../../src/engine/types.ts';
import { CAN_HAS_HINT, G_DO, G_PPL, G_THINGS, LISTEN_HINT, NO_SOUND, gCan, gHas, gHe, pic, tapWords } from './common.ts';
import { GAP, en, eo } from '../format.ts';

export const sentences: Kind[] = [
/* ---- משפטים ---- */
  { id:'gs1', topic:'gsent', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [v, ...rest] = r.shuffle(G_DO); const said = `I can ${v}.`;
      return { text: `הקשיבי למשפט. מה הפירוש שלו? אפשר ללחוץ גם על כל מילה בנפרד.${tapWords(said)}`, listen: said, options: [v, ...rest.slice(0, 3)].map(x => ({ html: `אני יכולה ${gHe(x)}.`, ok: x === v })),
        hints: [LISTEN_HINT, 'I can פירושו "אני יכולה" או "אני יכול". אחרי can באה הפעולה.', 'הקשיבי למילה האחרונה במשפט. מה הפירוש שלה?'],
        solution: `${said} בעברית: אני יכולה ${gHe(v)}.` };
  }},
{ id:'gs2', topic:'gsent', level:2, type:'mc', make(r){
      const [p, p2] = r.shuffle(G_PPL); const [t, t2] = r.shuffle(G_THINGS); const s = gHas(p, t);
      return { text: 'הקשיבי למשפט. מה הפירוש שלו?', listen: s.en, fallback: `${NO_SOUND}המשפט הוא:${en(s.en)}`, options: ([[p, t], [p2, t], [p, t2], [p2, t2]] as const).map(([a, b], i) => ({ html: gHas(a, b).he, ok: i === 0 })),
        hints: [LISTEN_HINT, 'has פירושו "יש לו" או "יש לה". המשפט אומר למי יש, ומה יש לו.', 'הקשיבי קודם למילה הראשונה: על מי מדברים? אחר כך הקשיבי לסוף המשפט: מה יש לו?'],
        solution: `המשפט שנשמע: ${s.en} בעברית: ${s.he}` };
  }},
{ id:'gs3', topic:'gsent', level:2, type:'mc', make(r){
      const p = r.pick(G_PPL); const isCan = r.pick([true, false]); const v = r.pick(G_DO.filter(x => !x.includes(' '))); const t = r.pick(G_THINGS); const good = isCan ? v : t[0];
      const wrong = isCan ? r.shuffle(G_THINGS.filter(x => x !== t)).slice(0, 2).map(x => x[0]) : r.shuffle(G_DO.filter(x => !x.includes(' '))).slice(0, 2); const full = isCan ? gCan(p, v) : gHas(p, t);
      return { tag: isCan ? 'can' : 'has', text: `מה מתאים במקום הקו? אפשר ללחוץ על כל מילה כדי לשמוע אותה.${tapWords(`${p[0]} ${isCan ? 'can' : 'has'} ${GAP}.`)}`, options: r.shuffle([good, ...wrong]).map(x => ({ html: eo(x), ok: x === good })), say: full.en,
        hints: [CAN_HAS_HINT, isCan ? 'אחרי can באה פעולה, משהו שעושים.' : 'אחרי has בא דבר, משהו שיש למישהו.', 'קראי את המשפט עם כל אחת מהתשובות, ובדקי איזה משפט הגיוני.'],
        solution: `${full.en} בעברית: ${full.he}` };
  }},
{ id:'gs4', topic:'gsent', level:2, type:'mc', make(r){
      const p = r.pick(G_PPL); const isCan = r.pick([true, false]); const v = r.pick(G_DO); const t = r.pick(G_THINGS); const full = isCan ? gCan(p, v) : gHas(p, t);
      const S = p[0], V = isCan ? 'can' : 'has', O = isCan ? v : t[0]; const cap = (x: string) => x[0].toUpperCase() + x.slice(1); const low = (x: string) => /^(My|The) /.test(x) ? x[0].toLowerCase() + x.slice(1) : x;
      const opts = [`${S} ${V} ${O}.`, `${S} ${O} ${V}.`, `${cap(O)} ${V} ${low(S)}.`, `${cap(O)} ${low(S)} ${V}.`];
      return { tag: isCan ? 'can' : 'has', text: 'הקשיבי למשפט. איזה משפט שמעת?', listen: full.en, fallback: `${NO_SOUND}בחרי את המשפט שהפירוש שלו: <b>${full.he}</b>`, options: opts.map((x, i) => ({ html: eo(x), ok: i === 0 })),
        hints: [LISTEN_HINT, 'הקשיבי למילה הראשונה במשפט, ומצאי את המשפטים שמתחילים בה.', `עכשיו הקשיבי למילה שבאה מיד אחריה. האם שומעים שם ${V}?`],
        solution: `המשפט שנשמע: ${full.en} בעברית: ${full.he}` };
  }},
{ id:'gs5', topic:'gsent', level:2, type:'mc', make(r){
      const [p, ...ps] = r.shuffle(G_PPL.filter(x => x[0] !== 'The baby')); const kind = r.int(0, 2); const [v, ...vs] = r.shuffle(G_DO); const [t, ...ts] = r.shuffle(G_THINGS); const full = kind === 1 ? gHas(p, t) : gCan(p, v);
      const q = kind === 0 ? 'על מי מדבר המשפט?' : kind === 1 ? `מה יש ${p[2]}?` : `מה ${p[1]} ${p[3] ? 'יכולה' : 'יכול'} לעשות?`;
      const options = kind === 0 ? [p, ...ps.slice(0, 3)].map((x, i) => ({ html: x[1], ok: i === 0 })) : kind === 1 ? [t, ...ts.slice(0, 3)].map((x, i) => ({ html: pic(x[2]), ok: i === 0 })) : [v, ...vs.slice(0, 3)].map((x, i) => ({ html: gHe(x), ok: i === 0 }));
      return { text: `הקשיבי למשפט, ועני על השאלה: <b>${q}</b>`, listen: full.en, fallback: `${NO_SOUND}המשפט הוא:${en(full.en)}`, options,
        hints: [LISTEN_HINT, CAN_HAS_HINT, kind === 0 ? 'המילה הראשונה במשפט אומרת על מי מדברים.' : 'התשובה נמצאת בסוף המשפט. הקשיבי למילה האחרונה.'],
        solution: `המשפט שנשמע: ${full.en} בעברית: ${full.he}` };
  }},
{ id:'gs6', topic:'gsent', level:3, type:'mc', make(r){
      const [p, p2] = r.shuffle(G_PPL); const isCan = r.pick([true, false]); const [v, v2] = r.shuffle(G_DO); const [t, t2] = r.shuffle(G_THINGS);
      const good = isCan ? gCan(p, v) : gHas(p, t); const opts = isCan ? [good, gCan(p2, v), gCan(p, v2), gHas(p, t)] : [good, gHas(p2, t), gHas(p, t2), gCan(p, v)];
      return { tag: isCan ? 'can' : 'has', text: `איזה משפט באנגלית אומר: <b>${good.he}</b>`, options: opts.map((x, i) => ({ html: eo(x.en), ok: i === 0 })), say: good.en,
        hints: [CAN_HAS_HINT, 'קודם בדקי את המילה הראשונה בכל משפט: על מי הוא מדבר?', 'עכשיו בדקי את סוף המשפט: האם כתוב שם הדבר או הפעולה שמחפשים?'],
        solution: `${good.he} באנגלית: ${good.en}` };
  }},
{ id:'gs7', topic:'gsent', level:3, type:'mc', make(r){
      const [p, p2] = r.shuffle(G_PPL); const isCan = r.pick([true, false]); const [v, v2, ...vs] = r.shuffle(G_DO); const [t, t2, ...ts] = r.shuffle(G_THINGS);
      const a = isCan ? gCan(p, v) : gHas(p, t), b = isCan ? gCan(p2, v2) : gHas(p2, t2); const askSecond = r.pick([true, false]); const who = askSecond ? p2 : p;
      const q = isCan ? `מה ${who[1]} ${who[3] ? 'יכולה' : 'יכול'} לעשות?` : `מה יש ${who[2]}?`;
      const options = isCan ? [v, v2, ...vs.slice(0, 2)].map((x, i) => ({ html: gHe(x), ok: i === (askSecond ? 1 : 0) })) : [t, t2, ...ts.slice(0, 2)].map((x, i) => ({ html: pic(x[2]), ok: i === (askSecond ? 1 : 0) }));
      return { text: `הקשיבי לשני המשפטים, ועני על השאלה: <b>${q}</b>`, listen: `${a.en} ${b.en}`, fallback: `${NO_SOUND}המשפטים הם:${en(`${a.en} ${b.en}`)}`, options,
        hints: [LISTEN_HINT, 'יש כאן שני משפטים, וכל אחד מדבר על מישהו אחר. הקשיבי על מי מדבר כל משפט.', `מצאי את המשפט שמתחיל במילה ${who[0]}, והקשיבי לסוף שלו.`],
        solution: `המשפטים שנשמעו: ${a.en} ${b.en} בעברית: ${a.he} ${b.he}` };
  }},
{ id:'gs8', topic:'gsent', level:3, type:'str', small: 'ported as is: a short fixed list', make(r){
      const p = r.pick(G_PPL); const w = r.pick(['tap', 'pan', 'bat']); const said = `${p[0]} has a ${w}.`;
      return { text: `הקשיבי למשפט, וכתבי את המילה החסרה.${en(`${p[0]} has a ${GAP}.`)}`, listen: said, fallback: `${NO_SOUND}המילה החסרה היא: <b>${gHe(w)}</b>`, accept: [w],
        hints: [LISTEN_HINT, 'המילה החסרה היא המילה האחרונה במשפט. יש בה שלושה צלילים.', 'המילה היא אחת מאלה: tap, pan, bat.'],
        solution: `המשפט שנשמע: ${said} בעברית: ${p[2]} יש ${gHe(w)}.` };
  }},
];
