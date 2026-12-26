import type { Kind } from '../../../src/engine/types.ts';
import { fmt, ltr } from '../format.ts';
import { PLACE } from './common.ts';

export const numbers: Kind[] = [
/* ---- numbers: ייצוגים של מספרים טבעיים ---- */
  { id:'n1', topic:'numbers', level:1, type:'mc', make(r){
      const len = r.int(5, 6); let n = ''; for (let i = 0; i < len; i++) n += r.int(i === 0 ? 1 : 0, 9);
      let idxs = [...n].map((d, i) => i).filter(i => n[i] !== '0' && n.indexOf(n[i]) === n.lastIndexOf(n[i]));
      if (!idxs.length) { n = String(r.pick([1, 3, 5, 7, 9])) + '02468'.slice(0, len - 1); idxs = [0]; } const i = r.pick(idxs); const d = +n[i]; const p = len - 1 - i; const place = 10 ** p; const val = d * place;
      const lo = Math.max(0, Math.min(p - r.int(0, 3), 2)); const opts = [0,1,2,3].map(k => d * 10 ** (lo + k));
      return { text: `מהו הערך של הספרה <b>${d}</b> במספר ${ltr(fmt(n))}?`,
        options: opts.map(v => ({ html: ltr(fmt(v)), ok: v === val })),
        hints: ['בטבלת המבנה העשרוני לכל ספרה יש מקום: יחידות, עשרות, מאות, אלפים, עשרות אלפים, מאות אלפים. סופרים מימין.',
                `ספרי את המקומות מימין לשמאל: באיזה מקום נמצאת הספרה ${d}?`,
                `הספרה ${d} נמצאת במקום ה${PLACE[place]}. ערך הספרה הוא הספרה כפול ערך המקום שלה.`],
        solution: `הספרה ${d} נמצאת במקום ה${PLACE[place]}, ולכן הערך שלה הוא ${d} × ${fmt(place)} = ${fmt(val)}.` };
  }},
{ id:'n3', topic:'numbers', level:1, type:'num', small: 'ported as is: a short fixed list', make(r){
      const item = r.pick<[string, number]>([
        ['מאה אלף שבעים ושלוש', 100073], ['שמונה מאות אלף חמש מאות עשרים ושמונה', 800528], ['ארבע מאות אלף ושלושים', 400030],
        ['שלושים אלף ושש', 30006], ['שבעים אלף שלוש מאות וחמש', 70305], ['מאתיים וחמישים אלף ושמונה מאות', 250800], ['שש מאות אלף ותשעים ושבע', 600097]]);
      return { text: `כתבי בספרות את המספר:<br><b>${item[0]}</b>`, answer: item[1],
        hints: ['חלקי את המילים לחלקים: כמה אלפים? כמה מאות? כמה עשרות ויחידות?', 'כתבי קודם את מספר האלפים, ואחריו בדיוק שלוש ספרות: מאות, עשרות ויחידות.', 'אם חלק חסר (למשל אין מאות), הספרה במקום הזה היא 0. האפס שומר על המקום.'],
        solution: `המספר הוא ${fmt(item[1])}. חלק האלפים הוא ${fmt(Math.floor(item[1] / 1000))}, ואחריו שלוש הספרות ${String(item[1] % 1000).padStart(3, '0')}.` };
  }},
{ id:'n2', topic:'numbers', level:1, type:'num', make(r){
      const len = r.int(5, 6); let n = 0; const parts = [];
      for (let p = len - 1; p >= 0; p--) { const d = p === len - 1 ? r.int(1, 9) : r.int(0, 9); if (d) { n += d * 10 ** p; parts.push(fmt(d * 10 ** p)); } }
      return { text: `איזה מספר מתקבל מהסכום הבא?<br>${ltr(parts.join(' + '))}`, answer: n,
        hints: ['זהו פירוק לפי המבנה העשרוני: כל מחובר אומר איזו ספרה נמצאת באיזה מקום.', 'התחילי מהמחובר הגדול ביותר וכתבי את הספרות לפי המקומות. במקום שאין לו מחובר הספרה היא 0.', `יש ${len} מקומות במספר. בדקי שלא דילגת על מקום שבו הספרה היא 0.`],
        solution: `מחברים לפי המקומות: ${parts.join(' + ')} = ${fmt(n)}.` };
  }},
{ id:'n11', topic:'numbers', level:1, type:'num', make(r){
      const step = r.pick([100, 150, 250, 500, 1000, 2500]); const start = r.int(1, 90) * 100 + r.int(0, 9) * (step >= 1000 ? 100 : 1);
      const seq = [0, 1, 2].map(i => start + i * step);
      return { text: `לפניך סדרה של מספרים בקפיצות שוות:<br>${ltr(seq.map(fmt).join(' , ') + ' , ___')}<br>מהו המספר הבא בסדרה?`, answer: start + 3 * step,
        hints: ['בסדרה בקפיצות שוות מוסיפים כל פעם את אותו מספר.', `חשבי בכמה גדל המספר מ-${fmt(seq[0])} ל-${fmt(seq[1])}. זאת הקפיצה.`, `הקפיצה היא ${fmt(step)}. הוסיפי אותה למספר האחרון.`],
        solution: `הקפיצה היא ${fmt(step)}, ולכן המספר הבא הוא ${fmt(seq[2])} + ${fmt(step)} = ${fmt(start + 3 * step)}.` };
  }},
{ id:'n4', topic:'numbers', level:2, type:'mc', make(r){
      const base = String(r.int(102345, 998765)); const set = new Set([base]);
      let guard = 0; while (set.size < 4 && guard++ < 40) { const s = r.shuffle([...base]).join(''); if (s[0] !== '0') set.add(s); }
      while (set.size < 4) set.add(String(r.int(100000, 999999)));
      const nums = [...set].map(Number); const max = Math.max(...nums);
      return { text: 'איזה מהמספרים הבאים הוא הגדול ביותר?', options: nums.map(v => ({ html: ltr(fmt(v)), ok: v === max })),
        hints: ['כשמשווים מספרים עם אותו מספר ספרות, מתחילים להשוות מהספרה השמאלית ביותר.', 'אם הספרות הראשונות שוות, ממשיכים לספרה הבאה משמאל.', 'השווי את ספרת מאות האלפים, אחר כך את עשרות האלפים, וכך הלאה עד שמוצאים הבדל.'],
        solution: `משווים מהספרה השמאלית: המספר הגדול ביותר הוא ${fmt(max)}.` };
  }},
{ id:'n5', topic:'numbers', level:2, type:'num', make(r){
      let n = r.int(120000, 989999); if (n % 1000 === 500) n += 37; const ans = Math.round(n / 1000) * 1000;
      return { text: `עגלי את המספר ${ltr(fmt(n))} לאלפים הקרובים.`, answer: ans,
        hints: ['כשמעגלים לאלפים, מסתכלים על ספרת המאות.', 'אם ספרת המאות היא 5 ומעלה, מעגלים למעלה. אם היא 4 ומטה, מעגלים למטה.', `ספרת המאות במספר היא ${Math.floor((n % 1000) / 100)}. אז לאן מעגלים?`],
        solution: `ספרת המאות היא ${Math.floor((n % 1000) / 100)}, ולכן מעגלים ${Math.floor((n % 1000) / 100) >= 5 ? 'למעלה' : 'למטה'}: ${fmt(ans)}.` };
  }},
/* ---- numbers: חיבור וחיסור ---- */
  { id:'n6', topic:'numbers', level:1, type:'num', notebook:true, make(r){
      const a = r.int(12000, 48999), b = r.int(1000, 8999);
      return { text: `חשבי: ${ltr(fmt(a) + ' + ' + fmt(b))}`, answer: a + b,
        hints: ['כתבי את התרגיל במאונך במחברת: יחידות מתחת ליחידות, עשרות מתחת לעשרות.', 'התחילי מהיחידות. אם הסכום גדול מ-9, יש המרה: מעבירים 1 למקום הבא.', 'בדקי את ההמרות: בכל טור שבו עברת את 9, הוספת 1 לטור משמאל?'],
        solution: `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}. במאונך: מחברים יחידות, עשרות, מאות ואלפים, עם ההמרות.` };
  }},
{ id:'n7', topic:'numbers', level:2, type:'num', notebook:true, make(r){
      const a = r.pick([5000, 7003, 8002, 6000, 9001, 4005, 12080, 10000]), b = r.int(1248, 3987);
      return { text: `חשבי: ${ltr(fmt(a) + ' − ' + fmt(b))}`, answer: a - b,
        hints: ['כתבי במאונך. כשצריך לחסר מספר גדול מספרה קטנה, עושים המרה (פריטה) מהמקום שמשמאל.', 'כשיש אפסים, ממירים "בשרשרת": האלפים נותנים למאות, המאות לעשרות, וכך הלאה.', 'דרך בדיקה: חברי את ההפרש שקיבלת עם ' + fmt(b) + '. אמור לצאת ' + fmt(a) + '.'],
        solution: `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}. בדיקה בעזרת חיבור: ${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}.` };
  }},
{ id:'n12', topic:'numbers', level:2, type:'num', notebook:true, make(r){
      const which = r.pick(['minuend', 'subtrahend']); const b = r.int(1100, 4999), c = r.int(1200, 6999);
      if (which === 'minuend') return { text: `השלימי את המספר החסר:<br>${ltr('___ − ' + fmt(b) + ' = ' + fmt(c))}`, answer: b + c,
        hints: ['חסר כאן המחוסר, המספר שממנו מחסרים.', 'אם מהמספר החסר הורידו ' + fmt(b) + ' ונשאר ' + fmt(c) + ', מה היה שם קודם?', `המחוסר = המחסר + ההפרש. חשבי ${fmt(b)} + ${fmt(c)}.`],
        solution: `המחוסר שווה למחסר ועוד ההפרש: ${fmt(b)} + ${fmt(c)} = ${fmt(b + c)}. בדיקה: ${fmt(b + c)} − ${fmt(b)} = ${fmt(c)}.` };
      const a = b + c; return { text: `השלימי את המספר החסר:<br>${ltr(fmt(a) + ' − ___ = ' + fmt(c))}`, answer: b,
        hints: ['חסר כאן המחסר, המספר שמורידים.', `מ-${fmt(a)} הורידו משהו ונשאר ${fmt(c)}. כמה הורידו?`, `המחסר = המחוסר − ההפרש. חשבי ${fmt(a)} − ${fmt(c)}.`],
        solution: `המחסר שווה למחוסר פחות ההפרש: ${fmt(a)} − ${fmt(c)} = ${fmt(b)}. בדיקה: ${fmt(a)} − ${fmt(b)} = ${fmt(c)}.` };
  }},
{ id:'n8', topic:'numbers', level:3, type:'num', notebook:true, make(r){
      const a = r.int(10000, 15000), b = r.int(1100, 2900), c = r.int(1100, 2900);
      return { text: `בספריית בית הספר היו ${ltr(fmt(a))} ספרים. בחודש ספטמבר נוספו ${ltr(fmt(b))} ספרים חדשים, ובחודש אוקטובר נתרמו עוד ${ltr(fmt(c))} ספרים.<br>כמה ספרים יש בספרייה עכשיו?`, answer: a + b + c,
        hints: ['מה השאלה? מה הנתונים? מה קורה למספר הספרים כשמוסיפים ותורמים: הוא גדל או קטן?', 'צריך לחבר את שלושת המספרים. אפשר לחבר קודם שניים, ואז להוסיף את השלישי.', `חשבי: ${fmt(a)} + ${fmt(b)} = ? ואז הוסיפי ${fmt(c)}.`],
        solution: `${fmt(a)} + ${fmt(b)} + ${fmt(c)} = ${fmt(a + b + c)} ספרים.` };
  }},
{ id:'n9', topic:'numbers', level:3, type:'num', notebook:true, make(r){
      const total = r.int(1200, 1600), b1 = r.int(300, 450), b2 = r.int(300, 450);
      return { text: `לטיול השנתי יצאו ${ltr(fmt(total))} תלמידים. ${ltr(fmt(b1))} תלמידים נסעו באוטובוס הראשון ו-${ltr(fmt(b2))} באוטובוס השני. שאר התלמידים נסעו בשאר האוטובוסים.<br>כמה תלמידים נסעו בשאר האוטובוסים?`, answer: total - b1 - b2,
        hints: ['מתוך כל התלמידים, חלק כבר נסעו. מה צריך לעשות כדי למצוא כמה נשארו?', `חשבי קודם כמה תלמידים נסעו בשני האוטובוסים הראשונים ביחד: ${fmt(b1)} + ${fmt(b2)}.`, 'עכשיו הורידי את הסכום הזה מכל התלמידים.'],
        solution: `${fmt(b1)} + ${fmt(b2)} = ${fmt(b1 + b2)}. ואז ${fmt(total)} − ${fmt(b1 + b2)} = ${fmt(total - b1 - b2)} תלמידים.` };
  }},
{ id:'n13', topic:'numbers', level:3, type:'mc', make(r){
      const a = r.int(2100, 7900), b = r.int(1100, 6900), delta = r.pick([100, 200, 300, 500]); const a2 = a - delta; const ans = b + delta;
      return { text: `השלימי <b>בלי לחשב</b> את הסכום:<br>${ltr(fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(a2) + ' + ___')}`, options: [ans, b - delta, b, b + delta * 10].map(v => ({ html: ltr(fmt(v)), ok: v === ans })),
        hints: ['השווי את המחובר הראשון בשני הצדדים: מה קרה לו?', `המחובר הראשון קטן ב-${fmt(delta)}. כדי שהסכום יישאר אותו דבר, מה צריך לקרות למחובר השני?`, `אם מחובר אחד קטן ב-${fmt(delta)}, המחובר השני צריך לגדול ב-${fmt(delta)}.`],
        solution: `המחובר הראשון קטן ב-${fmt(delta)} (${fmt(a)} ← ${fmt(a2)}), ולכן המחובר השני צריך לגדול ב-${fmt(delta)}: ${fmt(b)} + ${fmt(delta)} = ${fmt(ans)}.` };
  }},
];
