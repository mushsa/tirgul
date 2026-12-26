import type { Kind } from '../../../src/engine/types.ts';
import { fmt, ltr } from '../format.ts';
import { PLACE3 } from './common.ts';

export const numbers: Kind[] = [
/* ---- מספרים עד רבבה: מבנה עשרוני ---- */
  { id:'m1', topic:'tens', level:1, type:'mc', make(r){
      let n; let guard = 0; do { n = String(r.int(1023, 9876)); } while (new Set(n).size < 4 && guard++ < 20);
      const i = r.int(0, 3); const d = +n[i]; const place = 10 ** (3 - i); const val = d * place;
      return { text: `במספר ${ltr(fmt(n))} יש את הספרה <b>${d}</b>.<br>באיזה מקום היא נמצאת?`,
        options: ['יחידות', 'עשרות', 'מאות', 'אלפים'].map(p => ({ html: p, ok: p === PLACE3[place] })),
        hints: ['במספר בן ארבע ספרות יש ארבעה מקומות: אלפים, מאות, עשרות ויחידות.', 'הספרה הימנית ביותר היא היחידות. שמאלה ממנה העשרות, אחר כך המאות, ובסוף האלפים.', `ספרי מימין: הספרה ${d} היא ה${i === 3 ? 'ראשונה' : i === 2 ? 'שנייה' : i === 1 ? 'שלישית' : 'רביעית'} מימין.`],
        solution: `הספרה ${d} נמצאת במקום ה${PLACE3[place]}, והערך שלה הוא ${fmt(val)}.` };
  }},
{ id:'m2', topic:'tens', level:1, type:'num', make(r){
      const th = r.int(1, 9), h = r.int(1, 9), t = r.int(1, 9), u = r.int(1, 9); const n = th * 1000 + h * 100 + t * 10 + u;
      return { text: `איזה מספר מתקבל?<br>${ltr(`${fmt(th * 1000)} + ${h * 100} + ${t * 10} + ${u}`)}`, answer: n,
        hints: ['כל מחובר אומר כמה יש בכל מקום: אלפים, מאות, עשרות ויחידות.', `יש ${th} אלפים, ${h} מאות, ${t} עשרות ו-${u} יחידות.`, 'כתבי את הספרות אחת אחרי השנייה: אלפים, מאות, עשרות, יחידות.'],
        solution: `${fmt(th * 1000)} + ${h * 100} + ${t * 10} + ${u} = ${fmt(n)}.` };
  }},
{ id:'m3', topic:'tens', level:2, type:'num', make(r){
      const th = r.int(1, 9), h = r.pick([0, 0, r.int(1, 9)]), t = h === 0 ? r.int(1, 9) : r.pick([0, r.int(1, 9)]), u = r.int(0, 9); const n = th * 1000 + h * 100 + t * 10 + u;
      return { text: `במספר יש <b>${th}</b> אלפים, <b>${h}</b> מאות, <b>${t}</b> עשרות ו-<b>${u}</b> יחידות.<br>כתבי את המספר בספרות.`, answer: n,
        hints: ['למספר יש ארבעה מקומות. כל מקום מקבל ספרה אחת.', 'אם במקום מסוים יש 0, כותבים שם 0. האפס שומר על המקום.', `כתבי: ${th}, אחר כך ${h}, אחר כך ${t}, ובסוף ${u}.`],
        solution: `המספר הוא ${fmt(n)}. ${h === 0 || t === 0 ? 'שימי לב לאפס: הוא שומר על המקום של ה' + (h === 0 ? 'מאות' : 'עשרות') + '.' : ''}` };
  }},
{ id:'m4', topic:'tens', level:1, type:'num', small: 'ported as is: a short fixed list', make(r){
      const item = r.pick<[string, number]>([['שלושת אלפים ארבע מאות ושתים עשרה', 3412], ['חמשת אלפים ושבעים', 5070], ['שמונת אלפים שש מאות', 8600], ['אלפיים וחמש', 2005], ['ארבעת אלפים מאתיים ושלושים', 4230], ['ששת אלפים ותשע מאות ושמונה', 6908]]);
      return { text: `כתבי בספרות את המספר:<br><b>${item[0]}</b>`, answer: item[1],
        hints: ['קודם כמה אלפים? זו הספרה הראשונה.', 'אחרי האלפים צריכות לבוא בדיוק שלוש ספרות: מאות, עשרות, יחידות.', 'אם לא שומעים מאות או עשרות, כותבים במקום שלהן 0.'],
        solution: `המספר הוא ${fmt(item[1])}.` };
  }},
{ id:'m5', topic:'tens', level:2, type:'num', small: 'ported as is: a short fixed list', make(r){
      const n = r.pick([1999, 2999, 3099, 4999, 5999, 6099, 7999, 8999, 9999 - 1000 * r.int(0, 3)]); const nxt = r.pick([true, true, false]);
      return { text: nxt ? `מהו המספר שבא <b>אחרי</b> ${ltr(fmt(n))}?` : `מהו המספר שבא <b>לפני</b> ${ltr(fmt(n + 1))}?`, answer: nxt ? n + 1 : n,
        hints: ['המספר שבא אחרי הוא גדול ב-1. המספר שבא לפני הוא קטן ב-1.', 'כשיחידות הן 9 ומוסיפים 1, היחידות הופכות ל-0 והעשרות גדלות ב-1. לפעמים זה ממשיך הלאה.', `נסי לספור בקול: ${fmt(nxt ? n - 1 : n - 1)}, ${fmt(nxt ? n : n)}, ...`],
        solution: nxt ? `אחרי ${fmt(n)} בא ${fmt(n + 1)}.` : `לפני ${fmt(n + 1)} בא ${fmt(n)}.` };
  }},
{ id:'m6', topic:'tens', level:2, type:'num', make(r){
      const step = r.pick([10, 100, 100, 1000]); const start = step === 1000 ? r.int(1, 5) * 1000 + r.int(0, 9) * 10 : step === 100 ? r.int(10, 60) * 100 + r.int(0, 9) : r.int(100, 800) * 10;
      const seq = [0, 1, 2].map(i => start + i * step);
      return { text: `השלימי את המספר הבא בסדרה:<br>${ltr(seq.map(fmt).join(' , ') + ' , ___')}`, answer: start + 3 * step,
        hints: ['בכל פעם מוסיפים את אותו מספר. בדקי בכמה גדל המספר הראשון לשני.', `הקפיצה היא ${fmt(step)}.`, `הוסיפי ${fmt(step)} למספר האחרון: ${fmt(seq[2])}.`],
        solution: `הקפיצה היא ${fmt(step)}, ולכן המספר הבא הוא ${fmt(start + 3 * step)}.` };
  }},
/* ---- השוואה בין מספרים ---- */
  { id:'c1', topic:'compare', level:1, type:'mc', make(r){
      const a = r.int(1000, 9999); let b = a; while (b === a) b = r.pick([a + r.int(1, 90), a - r.int(1, 90), a + 1000, a - 1000, Number(r.shuffle([...String(a)]).join(''))]); if (b < 1000 || b > 9999) b = a + 45;
      return { text: 'איזה מספר גדול יותר?', options: [{ html: ltr(fmt(a)), ok: a > b }, { html: ltr(fmt(b)), ok: b > a }],
        hints: ['כששני המספרים הם בני ארבע ספרות, מתחילים להשוות מספרת האלפים.', 'אם האלפים שווים, משווים את המאות. אם גם הן שוות, את העשרות.', 'מצאי את המקום הראשון משמאל שבו הספרות שונות. שם מחליטים.'],
        solution: `${fmt(Math.max(a, b))} גדול מ-${fmt(Math.min(a, b))}.` };
  }},
{ id:'c2', topic:'compare', level:1, type:'mc', make(r){
      const a = r.int(1000, 9999); const kind = r.pick(['lt', 'gt', 'eq', 'lt', 'gt']); const b = kind === 'eq' ? a : kind === 'lt' ? a + r.pick([1, 10, 100, 1000, 45]) : a - r.pick([1, 10, 100, 1000, 45]);
      const sign = kind === 'lt' ? '<' : kind === 'gt' ? '>' : '=';
      return { text: `איזה סימן מתאים?<br>${ltr(fmt(a) + ' ___ ' + fmt(b))}`, options: ['<', '>', '='].map(s => ({ html: ltr(s === '<' ? '&lt;' : s === '>' ? '&gt;' : s), ok: s === sign })),
        hints: ['הסימן < אומר "קטן מ", הסימן > אומר "גדול מ". הפה הפתוח של הסימן פונה תמיד למספר הגדול.', `קודם החליטי: ${fmt(a)} גדול, קטן או שווה ל-${fmt(b)}?`, 'השווי מספרת האלפים, ואם שוות, המשיכי למאות, לעשרות וליחידות.'],
        solution: `${fmt(a)} ${sign} ${fmt(b)}. ${kind === 'eq' ? 'המספרים שווים.' : kind === 'lt' ? fmt(a) + ' קטן מ-' + fmt(b) + '.' : fmt(a) + ' גדול מ-' + fmt(b) + '.'}` };
  }},
{ id:'c3', topic:'compare', level:2, type:'mc', make(r){
      const base = r.int(2000, 8000); const nums = r.shuffle([base, base + r.int(1, 9), base + r.int(10, 90), base - r.int(100, 900)]); const sorted = nums.slice().sort((x, y) => x - y);
      const show = (arr: number[]) => ltr(arr.map(fmt).join(' , '));
      const wrong1 = sorted.slice().reverse(); const wrong2 = [sorted[1], sorted[0], sorted[2], sorted[3]]; const wrong3 = [sorted[0], sorted[2], sorted[1], sorted[3]];
      return { text: `סדרי את המספרים <b>מהקטן לגדול</b>:<br>${show(nums)}<br>איזה סידור נכון?`, options: [sorted, wrong1, wrong2, wrong3].map((arr, i) => ({ html: show(arr), ok: i === 0 })),
        hints: ['מהקטן לגדול פירושו שהמספר הקטן ביותר ראשון, והגדול ביותר אחרון.', 'מצאי קודם את הקטן ביותר. השווי את האלפים, ואז את המאות.', 'אחרי שמצאת את הקטן, מצאי את הקטן מבין הנותרים, וכך הלאה.'],
        solution: `הסידור הנכון: ${sorted.map(fmt).join(' , ')}.` };
  }},
{ id:'c4', topic:'compare', level:2, type:'num', notebook:true, make(r){
      let digits; do { digits = [r.int(1, 9), r.int(0, 9), r.int(0, 9), r.int(0, 9)]; } while (new Set(digits).size < 4);
      const big = Number(digits.slice().sort((x, y) => y - x).join(''));
      return { text: `יש לך את הספרות <b>${digits.join('</b>, <b>')}</b>.<br>בני מהן את המספר <b>הגדול ביותר</b> בן ארבע ספרות. כל ספרה פעם אחת.`, answer: big,
        hints: ['המספר הכי גדול מתחיל בספרה הכי גדולה, כי האלפים הם המקום החשוב ביותר.', 'אחרי האלפים שימי את הספרה הבאה בגודלה, וכך הלאה.', 'כתבי את הספרות מהגדולה לקטנה.'],
        solution: `מסדרים את הספרות מהגדולה לקטנה: ${fmt(big)}.` };
  }},
];
