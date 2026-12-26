import type { Kind } from '../../../src/engine/types.ts';
import { angleSvg, quadSvg } from '../figures.ts';

export const angles: Kind[] = [
/* ---- זוויות ---- */
  { id:'a1', topic:'angles', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const degs = r.shuffle([90, r.pick([35, 45, 55]), r.pick([120, 140]), r.pick([25, 65])]);
      return { text: 'איזו מהזוויות היא <b>זווית ישרה</b>?', options: degs.map(d => ({ html: `<span class="optfig">${angleSvg(d, '', 120)}</span>`, ok: d === 90 })),
        hints: ['זווית ישרה נראית בדיוק כמו פינה של דף.', 'בזווית ישרה מציירים ריבוע קטן בפינה.', 'קחי דף ושימי את הפינה שלו על כל זווית. איפה זה מתאים בדיוק?'],
        solution: 'זווית ישרה היא הזווית שנראית כמו פינה של דף, עם ריבוע קטן בפינה.' };
  }},
{ id:'a2', topic:'angles', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const degs = r.shuffle([r.pick([30, 40, 50]), 90, r.pick([115, 130]), r.pick([150, 165])]);
      return { text: 'איזו מהזוויות היא <b>זווית חדה</b>?', options: degs.map(d => ({ html: `<span class="optfig">${angleSvg(d, '', 120)}</span>`, ok: d < 90 })),
        hints: ['זווית חדה היא זווית שקטנה מזווית ישרה.', 'היא נראית צרה, כמו חוד של עיפרון.', 'שימי פינה של דף על הזווית. אם הזווית נכנסת בתוך הפינה ונשאר מקום, היא חדה.'],
        solution: 'זווית חדה היא זווית שקטנה מזווית ישרה. היא הזווית הצרה ביותר בציור.' };
  }},
{ id:'a3', topic:'angles', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const deg = r.pick([40, 90, 130, 60, 90, 20]); const name = deg === 90 ? 'זווית ישרה' : deg < 90 ? 'זווית חדה' : 'זווית שגדולה מישרה';
      return { text: 'איזה סוג זווית מצויר כאן?', svg: angleSvg(deg, '', 150), options: ['זווית חדה', 'זווית ישרה', 'זווית שגדולה מישרה'].map(t => ({ html: t, ok: t === name })),
        hints: ['השווי את הזווית לפינה של דף.', 'אם היא בדיוק כמו פינה, היא ישרה. אם היא קטנה יותר, היא חדה.', 'אם היא פתוחה יותר מפינה, היא גדולה מזווית ישרה.'],
        solution: `זו ${name}.` };
  }},
{ id:'a4', topic:'angles', level:2, type:'multi', make(r){
      const names = ['א', 'ב', 'ג', 'ד']; const degs = r.shuffle([r.pick([30, 45]), r.pick([60, 75]), 90, r.pick([120, 140])]);
      return { text: 'סמני את <b>כל</b> הזוויות החדות.', options: degs.map((d, i) => ({ html: `<span class="optfig">${angleSvg(d, names[i], 120)}</span>`, ok: d < 90 })),
        hints: ['זווית חדה קטנה מזווית ישרה. חפשי את הזוויות הצרות.', 'יש כאן זווית ישרה אחת עם ריבוע קטן. היא לא חדה.', 'יש שתי זוויות חדות. בדקי כל אחת.'],
        solution: `הזוויות החדות הן ${degs.map((d, i) => d < 90 ? names[i] : null).filter(Boolean).join(' ו-')}.` };
  }},
{ id:'a5', topic:'angles', level:3, type:'num', small: 'ported as is: a short fixed list', make(r){
      const kind = r.pick(['rectangle', 'square', 'trapezoid'] as const); const ans = kind === 'trapezoid' ? 0 : 4;
      return { text: `כמה <b>זוויות ישרות</b> יש במרובע אבגד שבציור?`, svg: quadSvg(kind), answer: ans,
        hints: ['בדקי כל פינה של המרובע בנפרד. יש ארבע פינות.', 'זווית ישרה מסומנת בריבוע קטן, או נראית בדיוק כמו פינה של דף.', kind === 'trapezoid' ? 'הפינות כאן נוטות: חלק צרות וחלק פתוחות. אף אחת לא בדיוק כמו פינה של דף.' : 'כל ארבע הפינות נראות כמו פינה של דף.'],
        solution: kind === 'trapezoid' ? 'במרובע הזה אין אף זווית ישרה. התשובה 0.' : `ב${kind === 'square' ? 'ריבוע' : 'מלבן'} כל ארבע הזוויות ישרות. התשובה 4.` };
  }},
];
