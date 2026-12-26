import type { Kind } from '../../../src/engine/types.ts';
import { barSvg, numberLineSvg, pieSvg } from '../figures.ts';
import { frac, ltr } from '../format.ts';

export const fractions: Kind[] = [
/* ---- fractions: השבר כחלק משלם ---- */
  { id:'f1', topic:'fractions', level:1, type:'mc', make(r){
      const n = r.pick([4, 6, 8]), k = r.int(1, n - 1); const shape = r.pick(['pie', 'bar']);
      const cands = [[k, n], [n - k, n], [n, k], [k, n - k], [k + 1, n]].filter(([a, b]) => b > 0 && a > 0);
      const seen = new Set(); const opts = [];
      for (const [a, b] of cands) { const key = a + '/' + b; if (!seen.has(key)) { seen.add(key); opts.push({ html: frac(a, b), ok: a === k && b === n }); } if (opts.length === 4) break; }
      return { text: 'איזה שבר מתאר את החלק הצבוע בציור?', svg: shape === 'pie' ? pieSvg(n, k) : barSvg(n, k), options: opts,
        hints: ['המכנה (המספר מתחת לקו השבר) אומר לכמה חלקים שווים חילקו את השלם.', 'המונה (המספר מעל קו השבר) אומר כמה חלקים צבועים.', `ספרי: יש ${n} חלקים בסך הכול, ו-${k} מהם צבועים.`],
        solution: `השלם מחולק ל-${n} חלקים שווים ו-${k} מהם צבועים, ולכן החלק הצבוע הוא ${k}/${n}.` };
  }},
{ id:'f11', topic:'fractions', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const k = r.pick([2, 3, 4, 5]); const pair = r.pick([[7, 9], [5, 8], [6, 10], [7, 12]]).filter(d => d > k); const d1 = pair[0], d2 = pair[1] || pair[0] + 2;
      return { text: `איזה שבר גדול יותר?`, options: [{ html: frac(k, d1), ok: true }, { html: frac(k, d2), ok: false }, { html: 'הם שווים', ok: false }],
        hints: ['לשני השברים אותו מונה: לוקחים אותו מספר חלקים. השאלה היא איזה חלקים גדולים יותר.', `אם מחלקים שלם ל-${d1} חלקים ושלם זהה ל-${d2} חלקים, באיזה חלוקה כל חלק גדול יותר?`, 'ככל שמחלקים את השלם ליותר חלקים, כל חלק קטן יותר. אז מכנה גדול יותר פירושו שבר קטן יותר.'],
        solution: `${k}/${d1} גדול יותר. כשהמונים שווים, השבר עם המכנה הקטן יותר גדול יותר, כי כל חלק בו גדול יותר.` };
  }},
{ id:'f3', topic:'fractions', level:1, type:'frac', make(r){
      const n = r.pick([3, 5, 7, 9, 12]), k = r.int(1, n - 1);
      return { text: `השלימי ל-1:<br>${ltr(frac(k, n) + ' + ___ = 1')}`, answer: [n - k, n],
        hints: ['שלם אחד הוא שבר שהמונה והמכנה שלו שווים. למשל: 5/5 = 1.', `כמה ${n}-יות חסרות כדי להגיע ל-${n}/${n}?`, `חשבי: ${n} − ${k} = ? זה המונה של התשובה, והמכנה נשאר ${n}.`],
        solution: `1 = ${n}/${n}, ולכן חסרים ${n - k}/${n}. בדיקה: ${k}/${n} + ${n - k}/${n} = ${n}/${n} = 1.` };
  }},
/* ---- fractions: ישר המספרים ---- */
  { id:'f4', topic:'fractions', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const n = r.pick([4, 5, 6, 8]), k = r.int(1, n - 1);
      const cands = [[k, n], [n - k, n], [k, n + 1], [k + 1, n], [k, n - 1]].filter(([a, b]) => a > 0 && b > 0 && a < b);
      const seen = new Set(); const opts = [];
      for (const [a, b] of cands) { const key = a + '/' + b; if (!seen.has(key)) { seen.add(key); opts.push({ html: frac(a, b), ok: a === k && b === n }); } if (opts.length === 4) break; }
      return { text: 'איזה שבר מסומן בנקודה הכחולה על ישר המספרים?', svg: numberLineSvg(n, k), options: opts,
        hints: ['הקטע מ-0 עד 1 הוא השלם (קטע היחידה). ספרי לכמה חלקים שווים הוא מחולק. זה המכנה.', 'עכשיו ספרי כמה קפיצות יש מ-0 עד הנקודה. זה המונה. סופרים קטעים, לא קווים.', `יש ${n} חלקים בין 0 ל-1, והנקודה נמצאת אחרי ${k} קפיצות.`],
        solution: `הישר מחולק ל-${n} חלקים שווים, והנקודה נמצאת במרחק ${k} חלקים מ-0, כלומר ${k}/${n}.` };
  }},
{ id:'f12', topic:'fractions', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [d1, d2] = r.pick([[6, 3], [8, 4], [10, 5], [6, 4], [9, 3], [12, 4]]);
      return { text: `איזה שבר קרוב יותר ל-1?`, options: [{ html: frac(d1 - 1, d1), ok: true }, { html: frac(d2 - 1, d2), ok: false }, { html: 'שניהם באותו מרחק מ-1', ok: false }],
        hints: ['בדקי לכל שבר כמה חסר לו כדי להשלים ל-1.', `ל-${d1 - 1}/${d1} חסר ${1}/${d1}. ל-${d2 - 1}/${d2} חסר ${1}/${d2}. איזה חלק קטן יותר?`, `${1}/${d1} קטן מ-${1}/${d2}, כי השלם מחולק ליותר חלקים. השבר שחסר לו פחות קרוב יותר ל-1.`],
        solution: `ל-${d1 - 1}/${d1} חסר רק 1/${d1} להשלמה ל-1, ול-${d2 - 1}/${d2} חסר 1/${d2}, שהוא גדול יותר. לכן ${d1 - 1}/${d1} קרוב יותר ל-1.` };
  }},
/* ---- fractions: השבר כחלק מכמות ---- */
  { id:'f6', topic:'fractions', level:2, type:'num', notebook:true, make(r){
      const d = r.pick([2, 3, 4, 5, 6]); const m = d * r.int(4, 9);
      return { text: `בכיתה ${m} תלמידים. ${frac(1, d)} מהם לובשים חולצה כחולה.<br>כמה תלמידים לובשים חולצה כחולה?`, answer: m / d,
        hints: [`${frac(1, d)} מכמות פירושו לחלק את הכמות ל-${d} קבוצות שוות ולקחת קבוצה אחת.`, `חשבי: ${m} : ${d} = ?`, 'בדיקה: כפלי את התשובה ב-' + d + '. אמור לצאת ' + m + '.'],
        solution: `${m} : ${d} = ${m / d}. לכן ${m / d} תלמידים לובשים חולצה כחולה.` };
  }},
{ id:'f7', topic:'fractions', level:2, type:'num', notebook:true, make(r){
      const d = r.pick([3, 4, 5, 6]); const k = r.int(2, d - 1); const m = d * r.int(4, 9);
      return { text: `לנועה יש ${m} שקלים. היא קנתה ספר ב-${frac(k, d)} מהכסף שלה.<br>כמה שקלים עלה הספר?`, answer: m / d * k,
        hints: [`קודם מצאי כמה זה ${frac(1, d)} מ-${m}: חלקי ${m} ב-${d}.`, `${frac(1, d)} מ-${m} הוא ${m / d}. עכשיו צריך ${k} חלקים כאלה.`, `חשבי: ${m / d} × ${k} = ?`],
        solution: `${m} : ${d} = ${m / d}, ואז ${m / d} × ${k} = ${m / d * k}. הספר עלה ${m / d * k} שקלים.` };
  }},
{ id:'f8', topic:'fractions', level:3, type:'num', small: 'ported as is: a short fixed list', notebook:true, make(r){
      const m = r.pick([12, 24, 36, 48]); const q = m / 4, t = m / 3;
      return { text: `לדנה היו ${m} מדבקות. היא נתנה ${frac(1, 4)} מהמדבקות לאחותה ו-${frac(1, 3)} מהמדבקות לחברה שלה.<br>כמה מדבקות נשארו לדנה?`, answer: m - q - t,
        hints: ['יש כאן שני שלבים: קודם לחשב כמה מדבקות נתנה דנה לכל אחת, ואז כמה נשארו.', `${frac(1, 4)} מ-${m} זה ${m} : 4 = ${q}. כמה זה ${frac(1, 3)} מ-${m}?`, `נתנה ביחד ${q} + ${t} = ${q + t}. הורידי מ-${m}.`],
        solution: `רבע מ-${m} הוא ${q}, שליש מ-${m} הוא ${t}. ביחד ${q + t}, ולכן נשארו ${m} − ${q + t} = ${m - q - t} מדבקות.` };
  }},
{ id:'f13', topic:'fractions', level:3, type:'num', notebook:true, make(r){
      const d = r.pick([3, 4, 5, 6]); const part = r.int(5, 12); const whole = part * d;
      return { text: `בחנות תיקים נמכרו ביום אחד ${frac(1, d)} מהתיקים שהיו במחסן. נמכרו ${part} תיקים.<br>כמה תיקים היו במחסן לפני המכירה?`, answer: whole,
        hints: ['שימי לב: הפעם נתון החלק, ומחפשים את השלם.', `${part} תיקים הם ${frac(1, d)} מהכמות. כלומר הכמות השלמה מורכבת מ-${d} חלקים כאלה.`, `חשבי: ${part} × ${d} = ?`],
        solution: `${part} תיקים הם חלק אחד מתוך ${d} חלקים שווים, ולכן בכל המחסן היו ${part} × ${d} = ${whole} תיקים.` };
  }},
{ id:'f9', topic:'fractions', level:3, type:'frac', make(r){
      const m = r.pick([10, 12, 15, 20]); const k = r.int(3, m - 3);
      return { text: `בקופסה יש ${m} עפרונות. ${k} מהעפרונות אדומים והשאר ירוקים.<br>איזה חלק מהעפרונות ירוק?`, answer: [m - k, m],
        hints: ['כל העפרונות ביחד הם השלם, ולכן המכנה הוא מספר כל העפרונות.', `העפרונות האדומים הם ${k} מתוך ${m}. כמה ירוקים יש?`, `${m} − ${k} = ${m - k}. זה המונה. המכנה הוא ${m}.`],
        solution: `יש ${m - k} עפרונות ירוקים מתוך ${m}, ולכן החלק הירוק הוא ${m - k}/${m}. (גם שבר שווה לו נחשב נכון.)` };
  }},
{ id:'f10', topic:'fractions', level:3, type:'text', small: 'ported as is: a short fixed list', make(r){
      const pair = r.pick([[3, 2], [4, 3], [5, 4], [7, 6]]);
      return { text: `רון אומר: "${frac(1, pair[0])} גדול מ-${frac(1, pair[1])}, כי ${pair[0]} גדול מ-${pair[1]}."<br>האם רון צודק? הסבירי למה.`,
        model: 'רון לא צודק. כשהמכנה גדול יותר, כל חלק קטן יותר.',
        hints: ['דמייני פיצה אחת שמחלקים ל-' + pair[1] + ' חברים, ופיצה זהה שמחלקים ל-' + pair[0] + ' חברים. מי מקבל חתיכה גדולה יותר?', 'ככל שמחלקים את השלם ליותר חלקים, כל חלק נהיה קטן יותר.', 'אז מה גדול יותר: ' + `1/${pair[1]}` + ' או ' + `1/${pair[0]}` + '? ולמה רון טעה?'],
        solution: `רון לא צודק. כשהמכנה גדול יותר, השלם מחולק ליותר חלקים, וכל חלק קטן יותר. לכן 1/${pair[0]} קטן מ-1/${pair[1]}.` };
  }},
];
