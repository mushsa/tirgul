/** Quick practice for grade 5: the basics under the test's topics, all to be solved in the head. Never used in exams. */
import type { Kind, Skill } from '../../../src/engine/types.ts';
import { barSvg, rectSvg, surveySvg } from '../figures.ts';
import { eq, fmt, frac, gcd, ltr } from '../format.ts';
import { ORDER_RULES, ROUND_TO, SURVEYS } from './common.ts';

const NAMES: Record<number, string> = { 2: 'חצי', 3: 'שליש', 4: 'רבע', 5: 'חמישית', 10: 'עשירית' };

const ZEROS: Record<number, string> = { 1: 'אפס אחד', 2: 'שני אפסים', 3: 'שלושה אפסים' };
/** The kind xf8 already asks about halves, thirds and quarters. */
const NEAR = [[1, 5], [4, 5], [1, 6], [5, 6], [1, 8], [3, 8], [1, 10], [3, 10]] as const;

export const basicsG5: Kind[] = [
/* ---- לוח הכפל ---- */
  { id: 'q5mul', topic: 'numbers', level: 1, type: 'num', make(r) {
      const a = r.int(2, 9), b = r.int(3, 9), near = b > 5 ? 5 : 2;
      return { text: `כמה זה?<br>${ltr(`${a} × ${b} =`)}`, answer: a * b,
        hints: [`אפשר להחליף את הסדר: ${eq(`${b} × ${a}`)}. אולי כך קל יותר.`, `התחילי מתרגיל שאת מכירה: ${eq(`${a} × ${near} = ${a * near}`)}.`, `עכשיו הוסיפי עוד ${b - near === 1 ? `פעם אחת ${a}` : b - near === 2 ? `פעמיים ${a}` : `${b - near} פעמים ${a}`}.`],
        solution: `${eq(`${a} × ${b} = ${a * b}`)}. ${eq(`${a} × ${near} = ${a * near}`)}, ועוד ${eq(`${a} × ${b - near} = ${a * (b - near)}`)}.` };
  }},
  { id: 'q5fac', topic: 'numbers', level: 2, type: 'num', make(r) {
      const a = r.int(3, 9), b = r.int(3, 9), left = r.pick([true, false]);
      return { text: `איזה מספר חסר?<br>${ltr(left ? `___ × ${a} = ${a * b}` : `${a} × ___ = ${a * b}`)}`, answer: b,
        hints: [`כמה פעמים ${a} נכנס ב-${a * b}?`, `אפשר לחלק: ${eq(`${a * b} : ${a}`)}.`, `${eq(`${a} × ${b - 1} = ${a * (b - 1)}`)}. חסר עוד ${a}.`],
        solution: `המספר החסר הוא ${b}, כי ${eq(`${a} × ${b} = ${a * b}`)}.` };
  }},
/* ---- חילוק מהלוח ---- */
  { id: 'q5div', topic: 'numbers', level: 1, type: 'num', make(r) {
      const a = r.int(2, 9), b = r.int(2, 9);
      return { text: `כמה זה?<br>${ltr(`${a * b} : ${a} =`)}`, answer: b,
        hints: ['חילוק הוא ההפך מכפל.', `שאלי את עצמך: ${a} כפול כמה שווה ${a * b}?`, `${eq(`${a} × ${b - 1} = ${a * (b - 1)}`)}. חסר עוד ${a}.`],
        solution: `${eq(`${a * b} : ${a} = ${b}`)}, כי ${eq(`${a} × ${b} = ${a * b}`)}.` };
  }},
  { id: 'q5dvr', topic: 'numbers', level: 2, type: 'num', make(r) {
      const a = r.int(3, 9), b = r.int(2, 9), first = r.pick([true, false]);
      return first
        ? { text: `איזה מספר חסר?<br>${ltr(`___ : ${a} = ${b}`)}`, answer: a * b,
            hints: ['מחפשים את המספר שחילקו.', 'כדי לחזור אחורה מחילוק, כופלים.', `חשבי: ${eq(`${b} × ${a}`)}.`],
            solution: `המספר החסר הוא ${a * b}, כי ${eq(`${b} × ${a} = ${a * b}`)}.` }
        : { text: `איזה מספר חסר?<br>${ltr(`${a * b} : ___ = ${b}`)}`, answer: a,
            hints: [`לכמה חלקים שווים חילקו את ${a * b}, אם בכל חלק יש ${b}?`, `שאלי את עצמך: ${b} כפול כמה שווה ${a * b}?`, `אפשר לחשב: ${eq(`${a * b} : ${b}`)}.`],
            solution: `המספר החסר הוא ${a}, כי ${eq(`${a} × ${b} = ${a * b}`)}.` };
  }},
/* ---- כפל וחילוק ב-10, 100, 1,000 ---- */
  { id: 'q5x10', topic: 'numbers', level: 1, type: 'num', make(r) {
      const m = r.pick([10, 100, 1000]), a = r.int(3, m === 1000 ? 99 : 250), zeros = String(m).length - 1;
      return { text: `כמה זה?<br>${ltr(`${a} × ${fmt(m)} =`)}`, answer: a * m,
        hints: [`כשכופלים ב-${fmt(m)}, כל ספרה זזה שמאלה.`, `כמה אפסים יש ב-${fmt(m)}?`, `כתבי ${a}, ואחריו ${ZEROS[zeros]}.`],
        solution: `${eq(`${a} × ${fmt(m)} = ${fmt(a * m)}`)}.` };
  }},
  { id: 'q5d10', topic: 'numbers', level: 1, type: 'num', make(r) {
      const m = r.pick([10, 100, 1000]), a = r.int(3, m === 1000 ? 99 : 250), zeros = String(m).length - 1;
      return { text: `כמה זה?<br>${ltr(`${fmt(a * m)} : ${fmt(m)} =`)}`, answer: a,
        hints: [`כשמחלקים ב-${fmt(m)}, כל ספרה זזה ימינה.`, `כמה אפסים יש ב-${fmt(m)}?`, `מחקי ${ZEROS[zeros]} מהסוף של ${fmt(a * m)}.`],
        solution: `${eq(`${fmt(a * m)} : ${fmt(m)} = ${a}`)}, כי ${eq(`${a} × ${fmt(m)} = ${fmt(a * m)}`)}.` };
  }},
  { id: 'q5zer', topic: 'numbers', level: 2, type: 'num', make(r) {
      const a = r.int(2, 9), b = r.int(2, 9), [m, n] = r.pick([[10, 10], [100, 1], [10, 1], [100, 10]] as const), zeros = String(m * n).length - 1;
      return { text: `כמה זה?<br>${ltr(`${a * m} × ${b * n} =`)}`, answer: a * m * b * n,
        hints: ['קודם כופלים בלי האפסים.', `${eq(`${a} × ${b} = ${a * b}`)}.`, `עכשיו מחזירים ${ZEROS[zeros]} לסוף.`],
        solution: `${eq(`${a} × ${b} = ${a * b}`)}, ומחזירים ${ZEROS[zeros]}: ${fmt(a * m * b * n)}.` };
  }},
/* ---- כפולות וחצאים ---- */
  { id: 'q5dbl', topic: 'numbers', level: 1, type: 'num', make(r) {
      const t = r.int(1, 9), u = r.int(1, 9), n = t * 10 + u;
      return { text: `מהו <b>פי 2</b> מ-${n}?`, answer: 2 * n,
        hints: ['פי 2 זה אותו מספר פעמיים.', `פרקי את ${n} לעשרות וליחידות: ${t * 10} ו-${u}.`, `פי 2 מכל חלק: ${2 * t * 10} ו-${2 * u}. חברי אותם.`],
        solution: `${eq(`${2 * t * 10} + ${2 * u} = ${2 * n}`)}.` };
  }},
  { id: 'q5hlf', topic: 'numbers', level: 1, type: 'num', make(r) {
      const n = r.int(11, 99), tens = Math.floor(n / 10) * 10, u = n - tens;
      return { text: `מהו <b>חצי</b> מ-${2 * n}?`, answer: n,
        hints: ['חצי זה לחלק לשני חלקים שווים.', `פרקי את ${2 * n} למספרים שקל לחצות${u ? `: ${2 * tens} ו-${2 * u}` : ''}.`, `חצי מ-${2 * tens} הוא ${tens}.${u ? ` כמה זה חצי מ-${2 * u}?` : ''}`],
        solution: `חצי מ-${2 * n} הוא ${n}, כי ${eq(`${n} + ${n} = ${2 * n}`)}.` };
  }},
  { id: 'q5qud', topic: 'numbers', level: 2, type: 'num', make(r) {
      let n; do { n = r.int(11, 45); } while (n % 10 === 0);
      const up = r.pick([true, false]);
      return up
        ? { text: `כמה זה?<br>${ltr(`${n} × 4 =`)}`, answer: 4 * n,
            hints: ['כפול 4 זה פי 2, ואז שוב פי 2.', `פי 2 מ-${n} הוא ${2 * n}.`, `עכשיו פי 2 מ-${2 * n}.`],
            solution: `${eq(`${n} × 2 = ${2 * n}`)}, ואז ${eq(`${2 * n} × 2 = ${4 * n}`)}.` }
        : { text: `כמה זה?<br>${ltr(`${4 * n} : 4 =`)}`, answer: n,
            hints: ['לחלק ב-4 זה חצי, ואז שוב חצי.', `חצי מ-${4 * n} הוא ${2 * n}.`, `עכשיו חצי מ-${2 * n}.`],
            solution: `חצי מ-${4 * n} הוא ${2 * n}, וחצי מ-${2 * n} הוא ${n}.` };
  }},
/* ---- סדר פעולות ---- */
  { id: 'q5ord', topic: 'numbers', level: 1, type: 'num', make(r) {
      const a = r.int(2, 10), b = r.int(2, 5), c = r.int(2, 9), swap = r.pick([true, false]);
      return { text: `כמה זה? שימי לב לסדר.<br>${ltr(swap ? `${b} × ${c} + ${a} =` : `${a} + ${b} × ${c} =`)}`, answer: a + b * c,
        hints: ['איזו פעולה קודמת: כפל או חיבור?', 'כפל תמיד לפני חיבור.', `התחילי מ-${eq(`${b} × ${c}`)}.`],
        solution: `קודם ${eq(`${b} × ${c} = ${b * c}`)}, ואז ${eq(`${b * c} + ${a} = ${a + b * c}`)}.` };
  }},
  { id: 'q5par', topic: 'numbers', level: 2, type: 'num', make(r) {
      const c = r.int(2, 6), inside = r.int(3, 9), small = r.int(1, 5), plus = small < inside && r.pick([true, false]);
      const expr = plus ? `${inside - small} + ${small}` : `${inside + small} − ${small}`;
      return { text: `כמה זה? שימי לב לסוגריים.<br>${ltr(`${c} × (${expr}) =`)}`, answer: c * inside,
        hints: [ORDER_RULES, `התחילי ממה שבסוגריים: ${eq(expr)}.`, `בסוגריים יוצא ${inside}. עכשיו כפלי ב-${c}.`],
        solution: `קודם הסוגריים: ${eq(`${expr} = ${inside}`)}. אחר כך ${eq(`${c} × ${inside} = ${c * inside}`)}.` };
  }},
/* ---- עיגול ---- */
  { id: 'q5rnd', topic: 'numbers', level: 1, type: 'num', make(r) {
      const to = r.pick([10, 100]); let n; do { n = r.int(to === 10 ? 21 : 210, to === 10 ? 989 : 9890); } while (n % to === 0);
      const [where, digit] = ROUND_TO[to]!, d = Math.floor(n / (to / 10)) % 10, low = Math.floor(n / to) * to, up = d >= 5;
      return { text: `עגלי את ${ltr(fmt(n))} ${where}.`, answer: up ? low + to : low,
        hints: [`${ltr(fmt(n))} נמצא בין ${fmt(low)} לבין ${fmt(low + to)}. לאיזה מהם הוא קרוב יותר?`, `הסתכלי על ספרת ${digit}. כאן היא ${d}.`, 'מ-5 ומעלה מעגלים למעלה. פחות מ-5 מעגלים למטה.'],
        solution: `ספרת ${digit} היא ${d}, ולכן מעגלים ${up ? 'למעלה' : 'למטה'}: ${fmt(up ? low + to : low)}.` };
  }},
/* ---- שברים ---- */
  { id: 'q5exp', topic: 'fractions', level: 1, type: 'num', make(r) {
      const [a, b] = r.pick(NEAR), m = r.int(2, 5), top = r.pick([true, false]);
      return { text: `איזה מספר חסר, כדי שהשברים יהיו שווים?<br>${ltr(`${frac(a, b)} = ${top ? frac('?', b * m) : frac(a * m, '?')}`)}`, answer: top ? a * m : b * m,
        hints: ['כשמרחיבים שבר, כופלים את המונה ואת המכנה באותו מספר.', top ? `במה כפלו את ${b} כדי לקבל ${b * m}?` : `במה כפלו את ${a} כדי לקבל ${a * m}?`, `כפלו ב-${m}. עשי אותו דבר גם ב${top ? 'מונה' : 'מכנה'}.`],
        solution: `כופלים את המונה ואת המכנה ב-${m}: ${eq(`${a}/${b} = ${a * m}/${b * m}`)}.` };
  }},
  { id: 'q5red', topic: 'fractions', level: 1, type: 'num', make(r) {
      const [a, b] = r.pick(NEAR), m = r.int(2, 6), top = r.pick([true, false]);
      return { text: `צמצמי: איזה מספר חסר?<br>${ltr(`${frac(a * m, b * m)} = ${top ? frac('?', b) : frac(a, '?')}`)}`, answer: top ? a : b,
        hints: ['כשמצמצמים שבר, מחלקים את המונה ואת המכנה באותו מספר.', top ? `במה חילקו את ${b * m} כדי לקבל ${b}?` : `במה חילקו את ${a * m} כדי לקבל ${a}?`, `חילקו ב-${m}. עשי אותו דבר גם ב${top ? 'מונה' : 'מכנה'}.`],
        solution: `מחלקים את המונה ואת המכנה ב-${m}: ${eq(`${a * m}/${b * m} = ${a}/${b}`)}.` };
  }},
  { id: 'q5hal', topic: 'fractions', level: 2, type: 'mc', make(r) {
      const d = r.int(5, 12), n = r.pick([-2, -1, 0, 1, 2].map((x) => Math.floor(d / 2) + x).filter((x) => x > 0 && x < d)), sign = Math.sign(2 * n - d);
      return { text: `האם ${frac(n, d)} קטן מחצי, שווה לחצי או גדול מחצי?`, options: ([['קטן מחצי', -1], ['שווה לחצי', 0], ['גדול מחצי', 1]] as const).map(([html, s]) => ({ html, ok: s === sign })),
        hints: [`השלם מחולק ל-${d} חלקים. כמה חלקים הם חצי?`, `חצי מ-${d} הוא ${d % 2 ? `${Math.floor(d / 2)} וחצי` : d / 2}.`, `השווי את המונה, ${n}, לחצי מהמכנה.`],
        solution: `חצי מ-${d} הוא ${d % 2 ? `${Math.floor(d / 2)} וחצי` : d / 2}. המונה הוא ${n}, ולכן השבר ${sign < 0 ? 'קטן מחצי' : sign > 0 ? 'גדול מחצי' : 'שווה לחצי'}.` };
  }},
  { id: 'q5one', topic: 'fractions', level: 1, type: 'num', make(r) {
      const d = r.pick([2, 3, 4, 5, 10]), q = r.int(2, d === 10 ? 9 : 10);
      return { text: `כמה הם ${frac(1, d)} מ-${d * q}?`, answer: q,
        hints: [`${NAMES[d]} זה חלק אחד מתוך ${d} חלקים שווים.`, `מחלקים את ${d * q} ל-${d} חלקים שווים.`, `חשבי: ${eq(`${d * q} : ${d}`)}.`],
        solution: `${eq(`${d * q} : ${d} = ${q}`)}.` };
  }},
  { id: 'q5prt', topic: 'fractions', level: 2, type: 'num', make(r) {
      const [k, d] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 10]] as const), q = r.int(2, d === 10 ? 9 : 10);
      return { text: `כמה הם ${frac(k, d)} מ-${d * q}?`, answer: q * k,
        hints: [`קודם מצאי חלק אחד: ${frac(1, d)} מ-${d * q}.`, `${eq(`${d * q} : ${d} = ${q}`)}. זה חלק אחד.`, `צריך ${k} חלקים כאלה: ${eq(`${q} × ${k}`)}.`],
        solution: `חלק אחד הוא ${eq(`${d * q} : ${d} = ${q}`)}. ${k} חלקים הם ${eq(`${q} × ${k} = ${q * k}`)}.` };
  }},
  { id: 'q5sub', topic: 'fractions', level: 1, type: 'frac', make(r) {
      const d = r.pick([5, 6, 7, 8, 9, 10, 12]); let a, b; do { b = r.int(1, d - 2); a = r.int(b + 1, d - 1); } while (gcd(a - b, d) > 1);
      return { text: `חשבי:<br>${ltr(`${frac(a, d)} − ${frac(b, d)} =`)}`, answer: [a - b, d],
        hints: ['המכנים שווים, אז כל החלקים באותו גודל.', 'מחסרים רק את המונים. המכנה נשאר כמו שהוא.', `המונה הוא ${eq(`${a} − ${b}`)}, והמכנה הוא ${d}.`],
        solution: `${eq(`${a}/${d} − ${b}/${d} = ${a - b}/${d}`)}.` };
  }},
  { id: 'q5bar', topic: 'fractions', level: 1, type: 'frac', make(r) {
      const d = r.int(3, 10), n = r.int(1, d - 1);
      return { text: 'איזה חלק מהמלבן צבוע? כתבי שבר.', svg: barSvg(d, n), answer: [n, d],
        hints: ['ספרי לכמה חלקים שווים מחולק כל המלבן. זה המכנה.', 'ספרי כמה חלקים צבועים. זה המונה.', `יש ${d} חלקים בסך הכול.`],
        solution: `${n === 1 ? 'חלק אחד צבוע' : `${n} חלקים צבועים`} מתוך ${d}: ${eq(`${n}/${d}`)}.` };
  }},
/* ---- היקף ושטח ---- */
  { id: 'q5per', topic: 'geometry', level: 1, type: 'num', make(r) {
      const h = r.int(2, 5), w = r.int(h + 1, 12);
      return { text: 'מהו <b>ההיקף</b> של המלבן? כתבי את התשובה בס"מ.', svg: rectSvg(w, h, 'ס"מ'), answer: 2 * (w + h),
        hints: ['היקף הוא האורך של כל הקו שמסביב.', `במלבן יש שתי צלעות של ${w} ושתי צלעות של ${h}.`, `חברי ${eq(`${w} + ${h}`)}, וכפלי ב-2.`],
        solution: `${eq(`${w} + ${h} = ${w + h}`)}, ואז ${eq(`${w + h} × 2 = ${2 * (w + h)}`)}. ההיקף הוא ${2 * (w + h)} ס"מ.` };
  }},
  { id: 'q5are', topic: 'geometry', level: 1, type: 'num', make(r) {
      const h = r.int(2, 5), w = r.int(h + 1, 12);
      return { text: 'מהו <b>השטח</b> של המלבן? כתבי את התשובה בסמ"ר.', svg: rectSvg(w, h, 'ס"מ'), answer: w * h,
        hints: ['שטח הוא כל מה שבתוך המלבן.', 'שטח של מלבן: אורך כפול רוחב.', `חשבי: ${eq(`${w} × ${h}`)}.`],
        solution: `${eq(`${w} × ${h} = ${w * h}`)}. השטח הוא ${w * h} סמ"ר.` };
  }},
  { id: 'q5sqr', topic: 'geometry', level: 2, type: 'num', make(r) {
      const ask = r.pick(['per', 'side', 'area'] as const), s = r.int(2, ask === 'area' ? 10 : 12);
      if (ask === 'side') return { text: `ההיקף של ריבוע הוא ${4 * s} ס"מ. מהו האורך של כל צלע, בס"מ?`, answer: s,
        hints: ['בריבוע יש 4 צלעות שוות.', 'ההיקף הוא כל 4 הצלעות ביחד.', `חלקי את ההיקף ב-4: ${eq(`${4 * s} : 4`)}.`], solution: `${eq(`${4 * s} : 4 = ${s}`)}. כל צלע היא ${s} ס"מ.` };
      if (ask === 'per') return { text: `הצלע של ריבוע היא ${s} ס"מ. מהו ההיקף של הריבוע, בס"מ?`, answer: 4 * s,
        hints: ['בריבוע יש 4 צלעות שוות.', 'היקף הוא כל הצלעות ביחד.', `חשבי: ${eq(`${s} × 4`)}.`], solution: `${eq(`${s} × 4 = ${4 * s}`)}. ההיקף הוא ${4 * s} ס"מ.` };
      return { text: `הצלע של ריבוע היא ${s} ס"מ. מהו השטח של הריבוע, בסמ"ר?`, answer: s * s,
        hints: ['שטח הוא כל מה שבתוך הריבוע.', 'שטח של ריבוע: צלע כפול צלע.', `חשבי: ${eq(`${s} × ${s}`)}.`], solution: `${eq(`${s} × ${s} = ${s * s}`)}. השטח הוא ${s * s} סמ"ר.` };
  }},
/* ---- דיאגרמת עיגול ---- */
  { id: 'q5pie', topic: 'data', level: 2, type: 'num', make(r) {
      const [ask, names] = r.pick(SURVEYS), ks = r.shuffle(r.pick([[4, 2, 2], [4, 2, 1, 1], [2, 3, 3], [4, 3, 1], [2, 5, 1]])), nm = r.shuffle(names);
      const parts = ks.map((k, i) => ({ k, name: nm[i]! })), p = r.pick(parts.filter((x) => x.k === 4 || x.k === 2)), d = 8 / p.k, n = r.pick([8, 12, 16, 20, 24, 40, 80, 100]);
      return { text: `${n} ילדים ענו על השאלה: "${ask}"<br>כמה ילדים בחרו ב"${p.name}"?`, svg: surveySvg(parts), answer: n / d,
        hints: [`העיגול כולו הוא כל ${n} הילדים.`, `איזה חלק מהעיגול שייך ל"${p.name}"? חצי או רבע?`, `"${p.name}" הוא ${NAMES[d]} מהעיגול. חשבי: ${eq(`${n} : ${d}`)}.`],
        solution: `"${p.name}" הוא ${NAMES[d]} מהעיגול: ${eq(`${n} : ${d} = ${n / d}`)} ילדים.` };
  }},
];

/** In xf8 the fraction on the left is a simple one when it is being expanded. */
const SIMPLE = '(?<!\\d)(?:2/3|3/4|1/2|2/5|3/5|1/3|1/4) *=', EXPANDS = new RegExp(SIMPLE), REDUCES = new RegExp(`^(?![^]*${SIMPLE})`);

export const skillsG5: Skill[] = [
  { id: 'tables', topic: 'numbers', title: 'לוח הכפל', kinds: ['q5mul', 'q5fac'], quick: ['q5mul'] },
  { id: 'division', topic: 'numbers', title: 'חילוק מהלוח', kinds: ['q5div', 'q5dvr'], quick: ['q5div'] },
  { id: 'tens', topic: 'numbers', title: `כפל וחילוק ב-10, 100 ו-1,000`, kinds: ['q5x10', 'q5d10', 'q5zer', 'bm6'], quick: ['q5x10', 'q5d10'] },
  { id: 'doubles', topic: 'numbers', title: 'פי 2 וחצי', kinds: ['q5dbl', 'q5hlf', 'q5qud'], quick: ['q5dbl', 'q5hlf'] },
  { id: 'order', topic: 'numbers', title: 'סדר פעולות', kinds: ['q5ord', 'q5par', 'bo1', 'nb7', 'nc5', 'xn5'], quick: ['q5ord'] },
  { id: 'rounding', topic: 'numbers', title: 'עיגול ואומדן', kinds: ['q5rnd', 'nb6', 'n5', 'nc4', 'xn8'], quick: ['q5rnd'] },
  { id: 'place', topic: 'numbers', title: 'ערך הספרה', kinds: ['n1', 'n2', 'n3', 'n4'], quick: ['n1'] },
  { id: 'picture', topic: 'fractions', title: 'שבר מציור', kinds: ['q5bar', 'f1', 'fc1', 'f4', 'bf16'], quick: ['q5bar', 'f1'] },
  { id: 'expand', topic: 'fractions', title: 'הרחבת שברים', kinds: ['q5exp', 'xf8', 'bf4', 'bf5'], only: { xf8: EXPANDS }, quick: ['q5exp'] },
  { id: 'reduce', topic: 'fractions', title: 'צמצום שברים', kinds: ['q5red', 'xf8', 'bf3', 'bf9'], only: { xf8: REDUCES }, quick: ['q5red'] },
  { id: 'compare', topic: 'fractions', title: 'השוואת שברים', kinds: ['q5hal', 'f11', 'xf4', 'f12', 'bf17', 'bf2'], quick: ['q5hal', 'f11'] },
  { id: 'part', topic: 'fractions', title: 'חלק מכמות', kinds: ['q5one', 'q5prt', 'xf5'], quick: ['q5one'] },
  { id: 'mixed', topic: 'fractions', title: 'מספר מעורב', kinds: ['xf1', 'fc5', 'fb4', 'fb5', 'fb3'] },
  { id: 'addsub', topic: 'fractions', title: 'חיבור, חיסור והשלמה לשלם', kinds: ['fb6', 'q5sub', 'f3', 'fc6', 'fc7'], quick: ['fb6', 'q5sub', 'f3'] },
  { id: 'angles', topic: 'geometry', title: 'סוגי זוויות', kinds: ['g1', 'g2', 'g5'], quick: ['g1', 'g2'] },
  { id: 'quads', topic: 'geometry', title: 'תכונות של מרובעים', kinds: ['xg4', 'xg6', 'g3', 'g4', 'gb1', 'gc2', 'xg3'], quick: ['xg4'] },
  { id: 'area', topic: 'geometry', title: 'היקף ושטח', kinds: ['q5per', 'q5are', 'q5sqr'], quick: ['q5per', 'q5are'] },
  { id: 'pie', topic: 'data', title: 'דיאגרמת עיגול', kinds: ['q5pie', 'db1', 'db2', 'dc1'], quick: ['db1'] },
];
