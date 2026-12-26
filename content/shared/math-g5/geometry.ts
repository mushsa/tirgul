import type { Quad } from '../figures.ts';
import type { Kind } from '../../../src/engine/types.ts';
import { angleSvg, quadSvg } from '../figures.ts';
import { ADJ, OPP, SIDES, SIDE_IDX } from './common.ts';

export const geometry: Kind[] = [
/* ---- geometry: זוויות ---- */
  { id:'g1', topic:'geometry', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const degs = r.shuffle([90, r.pick([35, 45, 60]), r.pick([120, 135, 150]), 180]);
      return { text: 'איזו מהזוויות היא זווית ישרה?', options: degs.map(d => ({ html: `<span class="optfig">${angleSvg(d, '', 120)}</span>`, ok: d === 90 })),
        hints: ['זווית ישרה נראית כמו פינה של דף או של ספר.', 'בזווית ישרה מסמנים ריבוע קטן בקודקוד.', 'חפשי את הזווית ששוקיה "עומדות" זו על זו כמו פינה של מלבן.'],
        solution: 'זווית ישרה היא הזווית שנראית כמו פינה של מלבן. מסמנים אותה בריבוע קטן בקודקוד.' };
  }},
{ id:'g2', topic:'geometry', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const deg = r.pick([180, 40, 130, 90, 160, 25]); const name = deg === 180 ? 'זווית שטוחה' : deg === 90 ? 'זווית ישרה' : deg < 90 ? 'זווית חדה' : 'זווית קהה';
      return { text: 'איזה סוג זווית מצויר כאן?', svg: angleSvg(deg, '', 150), options: ['זווית חדה', 'זווית ישרה', 'זווית קהה', 'זווית שטוחה'].map(t => ({ html: t, ok: t === name })),
        hints: ['כדי לקבוע את סוג הזווית משווים אותה לזווית ישרה, כמו פינה של דף.', 'זווית חדה קטנה מזווית ישרה. זווית קהה גדולה מזווית ישרה אבל קטנה מזווית שטוחה.', 'זווית שטוחה היא זווית ששתי השוקיים שלה מונחות על אותו קו ישר.'],
        solution: `זו ${name}. ${deg === 180 ? 'שתי השוקיים שלה על קו ישר אחד.' : deg === 90 ? 'השוקיים יוצרות פינה כמו של מלבן.' : deg < 90 ? 'היא קטנה מזווית ישרה.' : 'היא גדולה מזווית ישרה וקטנה מזווית שטוחה.'}` };
  }},
{ id:'g5', topic:'geometry', level:2, type:'multi', make(r){
      const which = r.pick(['acute', 'obtuse']); const names = ['א', 'ב', 'ג', 'ד', 'ה'];
      const degs = r.shuffle([r.pick([30, 40]), r.pick([55, 70]), 90, r.pick([110, 125]), r.pick([145, 160])]);
      const isHit = (d: number) => which === 'acute' ? d < 90 : d > 90 && d < 180;
      return { text: `סמני את <b>כל</b> הזוויות ${which === 'acute' ? 'החדות' : 'הקהות'}.`, options: degs.map((d, i) => ({ html: `<span class="optfig">${angleSvg(d, names[i], 120)}</span>`, ok: isHit(d) })),
        hints: ['השווי כל זווית לזווית ישרה, כמו פינה של דף. אורך השוקיים לא משנה, רק הפתיחה ביניהן.', which === 'acute' ? 'זווית חדה היא זווית שקטנה מזווית ישרה, כלומר "סגורה" יותר מפינה.' : 'זווית קהה היא זווית שגדולה מזווית ישרה, כלומר "פתוחה" יותר מפינה, אבל עוד לא קו ישר.', 'יש כאן שתי זוויות כאלה. בדקי כל אחת בנפרד.'],
        solution: `הזוויות ${which === 'acute' ? 'החדות' : 'הקהות'} הן ${degs.map((d, i) => isHit(d) ? names[i] : null).filter(Boolean).join(' ו-')}. זווית אחת היא ישרה, והשאר מהסוג השני.` };
  }},
/* ---- geometry: צלעות במרובעים ---- */
  { id:'g3', topic:'geometry', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const kind = r.pick<Quad>(['rectangle', 'square', 'parallelogram']); const side = r.pick(SIDES);
      const opts = r.shuffle([OPP[side], ...ADJ[side], 'אג']).map(s => ({ html: s === 'אג' ? 'אג (האלכסון)' : 'הצלע ' + s, ok: s === OPP[side] }));
      return { text: `לפניך ${kind === 'rectangle' ? 'מלבן' : kind === 'square' ? 'ריבוע' : 'מקבילית'} אבגד. הצלע <b>${side}</b> מודגשת.<br>איזו צלע <b>מקבילה</b> לצלע ${side}?`, svg: quadSvg(kind, { highlight: SIDE_IDX[side] }), options: opts,
        hints: ['צלעות מקבילות הן צלעות שלעולם לא ייפגשו, גם אם נאריך אותן. הן כמו פסי רכבת.', `צלע מקבילה לצלע ${side} היא הצלע שנמצאת ממול, ולא נוגעת בה.`, `הצלעות שנוגעות בצלע ${side} הן צלעות סמוכות. הצלע שממול היא הצלע הנגדית.`],
        solution: `הצלע ${OPP[side]} נגדית לצלע ${side} ומקבילה לה. הצלעות ${ADJ[side].join(' ו-')} סמוכות לה.` };
  }},
{ id:'g4', topic:'geometry', level:2, type:'multi', small: 'ported as is: a short fixed list', make(r){
      const kind = r.pick<Quad>(['rectangle', 'square', 'trapezoid']); const side = r.pick(SIDES);
      const opts = r.shuffle(SIDES.filter(s => s !== side)).map(s => ({ html: 'הצלע ' + s, ok: ADJ[side].includes(s) }));
      return { text: `במרובע אבגד הצלע <b>${side}</b> מודגשת.<br>סמני את <b>כל</b> הצלעות <b>הסמוכות</b> לצלע ${side}.`, svg: quadSvg(kind, { highlight: SIDE_IDX[side] }), options: opts,
        hints: ['צלעות סמוכות הן צלעות שיש להן קודקוד משותף, כלומר הן נוגעות זו בזו.', `לצלע ${side} יש שני קצוות (קודקודים). בכל קודקוד פוגשים צלע אחרת.`, `אילו צלעות נוגעות בקודקוד ${side[0]}? ואילו בקודקוד ${side[1]}?`],
        solution: `הצלעות הסמוכות לצלע ${side} הן ${ADJ[side][0]} ו-${ADJ[side][1]}. הצלע ${OPP[side]} היא הצלע הנגדית: אין לה קודקוד משותף עם ${side}.` };
  }},
{ id:'g6', topic:'geometry', level:3, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const kind = r.pick<Quad>(['parallelogram', 'trapezoid', 'rectangle', 'kite']); const ans = kind === 'trapezoid' ? 1 : kind === 'kite' ? 0 : 2;
      return { text: 'כמה זוגות של צלעות <b>מקבילות</b> יש במרובע אבגד שבציור?', svg: quadSvg(kind), options: [0, 1, 2, 4].map(v => ({ html: String(v), ok: v === ans })),
        hints: ['בדקי כל זוג צלעות נגדיות בנפרד: האם הן נשארות באותו מרחק זו מזו לכל האורך?', 'יש שני זוגות של צלעות נגדיות: אב מול גד, ו-בג מול דא. צלעות נגדיות לא תמיד מקבילות.', 'אם שני הזוגות מקבילים, התשובה 2. אם רק זוג אחד, התשובה 1. אם אף אחד, 0.'],
        solution: `במרובע הזה יש ${ans} ${ans === 1 ? 'זוג' : 'זוגות'} של צלעות מקבילות. ${kind === 'trapezoid' ? 'זהו טרפז: רק אב ו-גד מקבילות.' : kind === 'kite' ? 'זהו דלתון: אין בו צלעות מקבילות.' : 'במלבן ובמקבילית כל זוג צלעות נגדיות מקביל.'}` };
  }},
{ id:'g7', topic:'geometry', level:3, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const side = r.pick(SIDES); const adj = r.pick(ADJ[side]);
      return { text: `במלבן אבגד, הצלעות <b>${side}</b> ו-<b>${adj}</b> הן צלעות סמוכות.<br>מה נכון לגבי שתי הצלעות האלה?`, svg: quadSvg('rectangle'),
        options: [{ html: 'הן מאונכות זו לזו', ok: true }, { html: 'הן מקבילות זו לזו', ok: false }, { html: 'הן לעולם לא נפגשות', ok: false }, { html: 'הן צלעות נגדיות', ok: false }],
        hints: ['צלעות סמוכות נפגשות בקודקוד. אז הן בוודאי לא "לא נפגשות".', 'מקבילות הן צלעות שלא נפגשות לעולם. סמוכות כן נפגשות, אז הן לא מקבילות.', 'איזו זווית נוצרת בין צלעות סמוכות במלבן? זווית ישרה. צלעות שיוצרות זווית ישרה נקראות...'],
        solution: 'במלבן כל הזוויות ישרות, ולכן כל שתי צלעות סמוכות מאונכות זו לזו. מסמנים זאת בריבוע קטן בקודקוד.' };
  }},
{ id:'g8', topic:'geometry', level:3, type:'text', small: 'ported as is: a short fixed list', notebook:true, make(r){
      return { text: 'ציירי במחברת מרובע שיש לו <b>בדיוק זוג אחד</b> של צלעות מקבילות.<br>איך קוראים למרובע כזה? כתבי את השם שלו.', model: 'טרפז',
        hints: ['חשבי על המרובעים שלמדנו: מלבן, ריבוע, מקבילית, טרפז, דלתון.', 'במלבן ובמקבילית יש שני זוגות של צלעות מקבילות. בדלתון אין בכלל.', 'מרובע שרק הצלע העליונה והתחתונה שלו מקבילות, והצדדים "נוטים"...'],
        solution: 'המרובע הזה נקרא טרפז. בטרפז יש בדיוק זוג אחד של צלעות מקבילות.' };
  }},
];
