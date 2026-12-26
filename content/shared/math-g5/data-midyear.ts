import type { Kind } from '../../../src/engine/types.ts';
import { eq, frac, gcd, partsHe } from '../format.ts';
import { survey } from './common.ts';

export const dataMidyear: Kind[] = [
/* ---- חקר נתונים ---- */
  { id:'db1', topic:'data', level:1, type:'mc', make(r){
      const sv = survey(r); const max = Math.max(...sv.parts.map(p => p.k)); const top = sv.parts.find(p => p.k === max)!;
      return { text: `${sv.intro}<br>איזו תשובה בחרו <b>הכי הרבה</b> תלמידים?`, svg: sv.svg, options: sv.parts.map(p => ({ html: p.name, ok: p === top })),
        hints: ['בדיאגרמת עיגול, כל העיגול הוא כל התלמידים שענו על הסקר.', 'ככל שהחלק בעיגול גדול יותר, יותר תלמידים בחרו בתשובה הזאת.', 'חפשי את החלק הגדול ביותר בעיגול.'],
        solution: `החלק הגדול ביותר בעיגול הוא של "${top.name}": ${top.k} חלקים מתוך 8.` };
  }},
{ id:'db2', topic:'data', level:2, type:'mc', make(r){
      const sv = survey(r); const p = r.pick(sv.parts); const g = gcd(p.k, 8), key = p.k / g + '/' + 8 / g;
      const pool = r.shuffle([[1, 8], [1, 4], [3, 8], [1, 2], [5, 8], [1, 3], [3, 4]].filter(([a, b]) => a + '/' + b !== key)).slice(0, 3);
      return { text: `${sv.intro}<br>איזה חלק מהתלמידים בחרו ב"${p.name}"?`, svg: sv.svg, options: [{ html: frac(p.k / g, 8 / g), ok: true }, ...pool.map(([a, b]) => ({ html: frac(a, b), ok: false }))],
        hints: ['כל העיגול הוא השלם. הוא מחולק ל-8 חלקים שווים.', `ספרי כמה חלקים מתוך ה-8 שייכים ל"${p.name}".`, `יש ${partsHe(p.k)} מתוך 8.${g > 1 ? ' אפשר לכתוב את השבר הזה גם בצורה פשוטה יותר.' : ''}`],
        solution: `"${p.name}" תופס ${partsHe(p.k)} מתוך 8, כלומר ${eq(`${p.k}/8`)}${g > 1 ? ` , וזה שווה ל-${eq(key)}` : ''}.` };
  }},
{ id:'db3', topic:'data', level:3, type:'num', notebook:true, make(r){
      const sv = survey(r); const p = r.pick(sv.parts); const n = r.pick([24, 32, 40, 48, 64, 80]);
      return { text: `${sv.intro}<br>בסקר השתתפו ${n} תלמידים. כמה תלמידים בחרו ב"${p.name}"?`, svg: sv.svg, answer: n / 8 * p.k,
        hints: [`קודם מצאי איזה חלק מהעיגול שייך ל"${p.name}": כמה חלקים מתוך 8?`, `חלק אחד מתוך 8 הוא ${eq(`${n} : 8 = ${n / 8}`)} תלמידים.`, `ל"${p.name}" יש ${p.k === 1 ? 'חלק אחד כזה' : p.k + ' חלקים כאלה'}.`],
        solution: `חלק אחד מתוך 8 הוא ${eq(`${n} : 8 = ${n / 8}`)} תלמידים. ל"${p.name}" יש ${partsHe(p.k)}: ${eq(`${n / 8} × ${p.k} = ${n / 8 * p.k}`)} תלמידים.` };
  }},
{ id:'db4', topic:'data', level:3, type:'num', notebook:true, make(r){
      const sv = survey(r); const sorted = sv.parts.slice().sort((x, y) => y.k - x.k); const big = sorted[0], small = sorted[sorted.length - 1]; const n = r.pick([24, 32, 40, 48, 64, 80]); const diff = big.k - small.k;
      return { text: `${sv.intro}<br>בסקר השתתפו ${n} תלמידים. כמה תלמידים <b>יותר</b> בחרו ב"${big.name}" מאשר ב"${small.name}"?`, svg: sv.svg, answer: n / 8 * diff,
        hints: [`חלק אחד מתוך 8 הוא ${eq(`${n} : 8 = ${n / 8}`)} תלמידים.`, `ל"${big.name}" יש ${big.k} חלקים, ול"${small.name}" יש ${small.k}. כמה תלמידים יש בכל קבוצה?`, 'עכשיו חסרי את הקבוצה הקטנה מהגדולה.'],
        solution: `חלק אחד הוא ${n / 8} תלמידים. "${big.name}": ${eq(`${n / 8} × ${big.k} = ${n / 8 * big.k}`)}. "${small.name}": ${eq(`${n / 8} × ${small.k} = ${n / 8 * small.k}`)}. ההפרש: ${eq(`${n / 8 * big.k} − ${n / 8 * small.k} = ${n / 8 * diff}`)} תלמידים.` };
  }},
/* ---- חקר נתונים ---- */
  { id:'dc1', topic:'data', level:2, type:'mc', make(r){
      const sv = survey(r); const p = r.pick(sv.parts); const rest = 8 - p.k, g = gcd(rest, 8), key = rest / g + '/' + 8 / g; const g2 = gcd(p.k, 8), own = p.k / g2 + '/' + 8 / g2;
      const pool = r.shuffle([[1, 8], [1, 4], [3, 8], [1, 2], [5, 8], [3, 4], [7, 8]].filter(([a, b]) => a + '/' + b !== key && a + '/' + b !== own)).slice(0, own === key ? 3 : 2);
      const wrong = own === key ? pool : [[p.k / g2, 8 / g2], ...pool];
      return { text: `${sv.intro}<br>איזה חלק מהתלמידים <b>לא</b> בחרו ב"${p.name}"?`, svg: sv.svg, options: [{ html: frac(rest / g, 8 / g), ok: true }, ...wrong.map(([a, b]) => ({ html: frac(a, b), ok: false }))],
        hints: ['כל העיגול הוא השלם. הוא מחולק ל-8 חלקים שווים.', `ספרי כמה חלקים מתוך ה-8 שייכים ל"${p.name}", וכמה חלקים שייכים לכל השאר.`, `ל"${p.name}" יש ${partsHe(p.k)}, ולכן לשאר יש ${eq(`8 − ${p.k} = ${rest}`)} חלקים.`],
        solution: `"${p.name}" תופס ${partsHe(p.k)} מתוך 8, ולכן השאר הם ${rest} חלקים מתוך 8, כלומר ${eq(`${rest}/8`)}${g > 1 ? ` , וזה שווה ל-${eq(key)}` : ''}.` };
  }},
{ id:'dc2', topic:'data', level:3, type:'num', notebook:true, make(r){
      const sv = survey(r); const p = r.pick(sv.parts); const per = r.pick([3, 4, 5, 6, 8, 10]);
      return { text: `${sv.intro}<br>ב"${p.name}" בחרו ${per * p.k} תלמידים. כמה תלמידים השתתפו בסקר <b>כולו</b>?`, svg: sv.svg, answer: per * 8,
        hints: [`ספרי כמה חלקים מתוך ה-8 שייכים ל"${p.name}".`, `${p.k === 1 ? `החלק הזה הוא חלק אחד מתוך 8, ויש בו ${per} תלמידים.` : `${per * p.k} תלמידים הם ${p.k} חלקים. כמה תלמידים יש בחלק אחד? ${eq(`${per * p.k} : ${p.k}`)}.`}`, 'בעיגול כולו יש 8 חלקים כאלה.'],
        solution: `ל"${p.name}" יש ${partsHe(p.k)} מתוך 8${p.k === 1 ? '' : `, ולכן בחלק אחד יש ${eq(`${per * p.k} : ${p.k} = ${per}`)} תלמידים`}. בסקר כולו: ${eq(`${per} × 8 = ${per * 8}`)} תלמידים.` };
  }},
];
