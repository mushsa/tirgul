/** Quick practice for grade 3: the basics under the test's topics, all to be solved in the head. Never used in exams. */
import type { Rng } from '../../../src/engine/rng.ts';
import type { Kind, Skill } from '../../../src/engine/types.ts';
import { eq, fmt, ltr } from '../format.ts';
import { PLACE3 } from './common.ts';

/** Two two-digit numbers with the units digits chosen by the caller. */
const pair = (r: Rng, u: number, v: number): [number, number] => { const a = r.int(2, 5), b = r.int(1, 8 - a); return [a * 10 + u, b * 10 + v]; };
/** Four exercises of which only the first is of the wanted sort. */
const four = (one: () => string, other: () => string): string[] => { const out = [one()]; while (out.length < 4) { const e = other(); if (!out.includes(e)) out.push(e); } return out; };

export const basicsG3: Kind[] = [
/* ---- מספרים עד רבבה ---- */
  { id: 'q3val', topic: 'tens', level: 1, type: 'num', make(r) {
      const ds = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), n = Number(ds.join('')), i = r.int(0, 3), p = 10 ** (3 - i);
      return { text: `כמה <b>שווה</b> הספרה ${ds[i]} במספר ${ltr(fmt(n))}?`, answer: ds[i]! * p,
        hints: [`באיזה מקום נמצאת הספרה ${ds[i]}: יחידות, עשרות, מאות או אלפים?`, `היא במקום ה${PLACE3[p]}.`, `יש ${ds[i]} ${PLACE3[p]}. כתבי את זה כמספר.`],
        solution: `הספרה ${ds[i]} במקום ה${PLACE3[p]}, ולכן היא שווה ${fmt(ds[i]! * p)}.` };
  }},
  { id: 'q3exp', topic: 'tens', level: 2, type: 'num', make(r) {
      const parts = [r.int(1, 9) * 1000, r.int(1, 9) * 100, r.int(1, 9) * 10, r.int(1, 9)], n = parts.reduce((a, b) => a + b), i = r.int(0, 2), p = 10 ** (3 - i);
      return { text: `איזה מספר חסר?<br>${ltr(`${fmt(n)} = ${parts.map((x, j) => (j === i ? '___' : fmt(x))).join(' + ')}`)}`, answer: parts[i]!,
        hints: ['כל חלק בתרגיל הוא ספרה אחת מהמספר.', `חסר החלק של ה${PLACE3[p]}.`, `ספרת ה${PLACE3[p]} היא ${parts[i]! / p}. כמה היא שווה?`],
        solution: `ספרת ה${PLACE3[p]} היא ${parts[i]! / p}, ולכן חסר ${fmt(parts[i]!)}.` };
  }},
  { id: 'q3nxt', topic: 'tens', level: 1, type: 'num', make(r) {
      const after = r.pick([true, false]), n = r.int(11, 98) * 100 + r.pick([0, 9, 10, 19, 29, 40, 50, 59, 70, 79, 90, 99]);
      return { text: `מהו המספר שבא מיד <b>${after ? 'אחרי' : 'לפני'}</b> ${ltr(fmt(n))}?`, answer: after ? n + 1 : n - 1,
        hints: [after ? 'המספר שבא אחרי גדול ב-1.' : 'המספר שבא לפני קטן ב-1.', after ? `חשבי: ${eq(`${fmt(n)} + 1`)}.` : `חשבי: ${eq(`${fmt(n)} − 1`)}.`, 'נסי לומר את המספר בקול, ולספור עוד צעד אחד.'],
        solution: after ? `${eq(`${fmt(n)} + 1 = ${fmt(n + 1)}`)}.` : `${eq(`${fmt(n)} − 1 = ${fmt(n - 1)}`)}.` };
  }},
  { id: 'q3jmp', topic: 'tens', level: 2, type: 'num', make(r) {
      const p = r.pick([10, 100, 1000]), up = r.pick([true, false]), d = r.int(2, 7);
      const n = [1000, 100, 10, 1].reduce((sum, x) => sum + x * (x === p ? d : r.int(1, 9)), 0), res = up ? n + p : n - p;
      return { text: `איזה מספר ${up ? 'גדול' : 'קטן'} ב-${ltr(fmt(p))} מ-${ltr(fmt(n))}?`, answer: res,
        hints: ['רק ספרה אחת משתנה.', `משתנה ספרת ה${PLACE3[p]}.`, `ספרת ה${PLACE3[p]} היא ${d}. עכשיו היא ${up ? 'גדלה' : 'קטנה'} ב-1.`],
        solution: `ספרת ה${PLACE3[p]} משתנה מ-${d} ל-${up ? d + 1 : d - 1}: ${fmt(res)}.` };
  }},
/* ---- השוואה ---- */
  { id: 'q3cmp', topic: 'compare', level: 2, type: 'mc', make(r) {
      const a = r.int(1, 9), b = r.int(1, 9), p = r.pick([100, 10, 1]), q = r.pick([100, 10, 1]), left = a * 1000 + b * p, right = a * 1000 + b * q, sign = left < right ? '<' : left > right ? '>' : '=';
      return { text: `איזה סימן מתאים?<br>${ltr(`${fmt(a * 1000)} + ${b * p} ___ ${fmt(right)}`)}`, options: (['<', '>', '='] as const).map((s) => ({ html: ltr(s === '<' ? '&lt;' : s === '>' ? '&gt;' : s), ok: s === sign })),
        hints: ['קודם מצאי איזה מספר יוצא מהחיבור.', `${eq(`${fmt(a * 1000)} + ${b * p} = ${fmt(left)}`)}.`, `עכשיו השווי בין ${ltr(fmt(left))} לבין ${ltr(fmt(right))}. הפה הפתוח של הסימן פונה למספר הגדול.`],
        solution: `${eq(`${fmt(a * 1000)} + ${b * p} = ${fmt(left)}`)}. ${left === right ? 'שני הצדדים שווים.' : `${fmt(left)} ${left < right ? 'קטן' : 'גדול'} מ-${fmt(right)}.`}` };
  }},
/* ---- חשבון בראש ---- */
  { id: 'q3bnd', topic: 'calc', level: 1, type: 'num', make(r) {
      const to = r.pick([10, 20, 100, 1000]), unit = to === 100 ? 10 : to === 1000 ? 100 : 1, a = r.int(1, to / unit - 1) * unit, left = r.pick([true, false]);
      return { text: `כמה חסר?<br>${ltr(left ? `___ + ${a} = ${fmt(to)}` : `${a} + ___ = ${fmt(to)}`)}`, answer: to - a,
        hints: [`כמה צריך להוסיף ל-${a} כדי להגיע ל-${fmt(to)}?`, unit === 1 ? 'אפשר לספור קדימה, או להיעזר באצבעות.' : `חשבי על זה ב${unit === 10 ? 'עשרות' : 'מאות'}: ${eq(`${a / unit} + ___ = 10`)}.`, `אפשר גם לחסר: ${eq(`${fmt(to)} − ${a}`)}.`],
        solution: `${eq(`${a} + ${to - a} = ${fmt(to)}`)}.` };
  }},
  { id: 'q3hun', topic: 'calc', level: 2, type: 'num', make(r) {
      let a; do { a = r.int(11, 95); } while (a % 10 === 0);
      const ten = Math.ceil(a / 10) * 10;
      return { text: `כמה חסר עד 100?<br>${ltr(`${a} + ___ = 100`)}`, answer: 100 - a,
        hints: ['אפשר להגיע ל-100 בשתי קפיצות.', `קודם קפצי מ-${a} ל-${ten}: זה ${ten - a}.`, `${ten === 100 ? 'הגעת כבר ל-100.' : `אחר כך קפצי מ-${ten} ל-100: זה ${100 - ten}.`}`],
        solution: `${ten === 100 ? '' : `${eq(`${ten - a} + ${100 - ten} = ${100 - a}`)}. `}${eq(`${a} + ${100 - a} = 100`)}.` };
  }},
  { id: 'q3dbl', topic: 'calc', level: 1, type: 'num', make(r) {
      const n = r.pick([r.int(3, 20), r.int(1, 4) * 10 + r.int(1, 4), r.int(2, 9) * 10]), tens = Math.floor(n / 10) * 10, u = n - tens;
      return { text: `כמה זה <b>פעמיים</b> ${n}?`, answer: 2 * n,
        hints: ['פעמיים זה אותו מספר ועוד אותו מספר.', `התרגיל הוא ${eq(`${n} + ${n}`)}.`, tens && u ? `קודם העשרות: ${eq(`${tens} + ${tens} = ${2 * tens}`)}. אחר כך היחידות.` : 'אפשר לספור קדימה, או לצייר בראש שתי קבוצות שוות.'],
        solution: `${eq(`${n} + ${n} = ${2 * n}`)}.` };
  }},
  { id: 'q3hlf', topic: 'calc', level: 2, type: 'num', make(r) {
      const n = r.pick([r.int(3, 20), r.int(1, 4) * 10 + r.int(1, 4), r.int(2, 9) * 10]);
      return { text: `כמה זה <b>חצי</b> מ-${2 * n}?`, answer: n,
        hints: ['חצי זה לחלק לשני חלקים שווים.', `איזה מספר ועוד אותו מספר הם ${2 * n}?`, n > 20 ? 'קחי חצי מהעשרות, ואז חצי מהיחידות.' : `נסי: ${eq(`${n - 1} + ${n - 1} = ${2 * n - 2}`)}. זה קרוב.`],
        solution: `חצי מ-${2 * n} הוא ${n}, כי ${eq(`${n} + ${n} = ${2 * n}`)}.` };
  }},
/* ---- הכנה לחיבור במאונך ---- */
  { id: 'q3sum', topic: 'add', level: 1, type: 'num', make(r) {
      const a = r.int(2, 9), b = r.int(Math.max(2, 11 - a), 9), to = 10 - a;
      return { text: `כמה זה?<br>${ltr(`${a} + ${b} =`)}`, answer: a + b,
        hints: ['אפשר לעבור דרך 10.', `כמה חסר ל-${a} כדי להגיע ל-10?`, `קחי ${to} מתוך ${b}, ותגיעי ל-10. נשאר להוסיף ${b - to}.`],
        solution: `${eq(`${a} + ${to} = 10`)}, ואז ${eq(`10 + ${b - to} = ${a + b}`)}.` };
  }},
  { id: 'q3car', topic: 'add', level: 2, type: 'num', make(r) {
      const u = r.int(3, 9), v = r.int(11 - u, 9), [a, b] = pair(r, u, v), digit = r.pick([true, false]), sum = u + v;
      return { text: `פותרים במאונך את ${ltr(`${a} + ${b}`)}.<br>${digit ? 'איזו ספרה כותבים בטור <b>היחידות</b> של התשובה?' : 'כמה עשרות יש בתשובה, <b>אחרי ההעברה</b>?'}`,
        answer: digit ? sum - 10 : Math.floor((a + b) / 10),
        hints: ['מתחילים מהיחידות.', `היחידות: ${eq(`${u} + ${v} = ${sum}`)}.`, digit ? `ב-${sum} יש עשרת אחת, שעוברת לטור העשרות. כמה יחידות נשארו?` : `מעבירים 1 לטור העשרות: ${eq(`${Math.floor(a / 10)} + ${Math.floor(b / 10)} + 1`)}.`],
        solution: `${eq(`${u} + ${v} = ${sum}`)}: כותבים ${sum - 10} ביחידות ומעבירים 1 לעשרות. ${eq(`${a} + ${b} = ${a + b}`)}.` };
  }},
  { id: 'q3wca', topic: 'add', level: 1, type: 'mc', make(r) {
      const carry = () => { const u = r.int(3, 9), [a, b] = pair(r, u, r.int(11 - u, 9)); return `${a} + ${b}`; };
      const plain = () => { const u = r.int(1, 7), [a, b] = pair(r, u, r.int(1, 8 - u)); return `${a} + ${b}`; };
      const all = four(carry, plain), [a, b] = all[0]!.split(' + ').map(Number) as [number, number];
      return { text: 'באיזה תרגיל צריך <b>להעביר</b> עשרת?', options: all.map((e, i) => ({ html: ltr(e), ok: i === 0 })),
        hints: ['הסתכלי רק על ספרות היחידות.', 'מעבירים כשהיחידות ביחד הן 10 או יותר.', 'חברי את היחידות בכל תרגיל, ומצאי איפה יוצא 10 או יותר.'],
        solution: `${eq(`${a} + ${b}`)}: היחידות הן ${eq(`${a % 10} + ${b % 10} = ${a % 10 + b % 10}`)}, וזה יותר מ-9.` };
  }},
  { id: 'q3dif', topic: 'add', level: 1, type: 'num', make(r) {
      const b = r.int(2, 9), a = r.int(11, 9 + b), u = a - 10;
      return { text: `כמה זה?<br>${ltr(`${a} − ${b} =`)}`, answer: a - b,
        hints: ['אפשר לרדת קודם עד 10.', `מ-${a} עד 10 יורדים ${u}.`, `צריך לרדת עוד ${b - u} מ-10.`],
        solution: `${eq(`${a} − ${u} = 10`)}, ואז ${eq(`10 − ${b - u} = ${a - b}`)}.` };
  }},
  { id: 'q3brk', topic: 'add', level: 2, type: 'num', make(r) {
      const t = r.int(2, 9), u = r.int(0, 8), n = t * 10 + u, tens = r.pick([true, false]);
      return { text: `פורטים עשרת אחת מ-${n}.<br>${tens ? 'כמה <b>עשרות</b> נשארו?' : 'כמה <b>יחידות</b> יש עכשיו?'}`, answer: tens ? t - 1 : u + 10,
        hints: [`ב-${n} יש ${t} עשרות ו-${u} יחידות.`, 'עשרת אחת עוברת ליחידות, והופכת ל-10 יחידות.', tens ? `חשבי: ${eq(`${t} − 1`)}.` : `חשבי: ${eq(`${u} + 10`)}.`],
        solution: `${n} הם ${t === 2 ? 'עשרת אחת' : `${t - 1} עשרות`} ו-${u + 10} יחידות: ${eq(`${(t - 1) * 10} + ${u + 10} = ${n}`)}.` };
  }},
  { id: 'q3wbo', topic: 'add', level: 1, type: 'mc', make(r) {
      const make = (borrow: boolean) => { const u = borrow ? r.int(0, 7) : r.int(2, 9), v = borrow ? r.int(u + 1, 9) : r.int(1, u), a = r.int(4, 9), b = r.int(1, a - 2); return `${a * 10 + u} − ${b * 10 + v}`; };
      const all = four(() => make(true), () => make(false)), [a, b] = all[0]!.split(' − ').map(Number) as [number, number];
      return { text: 'באיזה תרגיל צריך <b>לפרוט</b> עשרת?', options: all.map((e, i) => ({ html: ltr(e), ok: i === 0 })),
        hints: ['הסתכלי רק על ספרות היחידות.', 'פורטים כשאין מספיק יחידות במספר הראשון.', 'חפשי תרגיל שבו ספרת היחידות הראשונה קטנה מהשנייה.'],
        solution: `${eq(`${a} − ${b}`)}: אי אפשר להוריד ${b % 10} מ-${a % 10}, ולכן פורטים עשרת.` };
  }},
/* ---- כפל וחילוק ---- */
  { id: 'q3skp', topic: 'muldiv', level: 1, type: 'num', make(r) {
      const a = r.pick([2, 3, 4, 5, 10]), from = r.int(1, 7), seq = [0, 1, 2].map((i) => a * (from + i)), next = a * (from + 3);
      return { text: `סופרים בקפיצות של ${a}. מה המספר הבא?<br>${ltr(`${seq.join(' , ')} , ___`)}`, answer: next,
        hints: [`כל מספר גדול ב-${a} מהמספר שלפניו.`, `המספר האחרון הוא ${seq[2]}.`, `חשבי: ${eq(`${seq[2]} + ${a}`)}.`],
        solution: `${eq(`${seq[2]} + ${a} = ${next}`)}. זה גם ${eq(`${from + 3} × ${a}`)}.` };
  }},
  { id: 'q3tms', topic: 'muldiv', level: 2, type: 'num', make(r) {
      const a = r.pick([2, 3, 4, 5, 10]), b = r.int(3, 9), more = r.pick([true, false]), known = more ? b : b + 1, goal = more ? b + 1 : b;
      return { text: `${ltr(`${known} × ${a} = ${known * a}`)}<br>היעזרי בזה: כמה זה ${ltr(`${goal} × ${a}`)}?`, answer: goal * a,
        hints: [`${ltr(`${goal} × ${a}`)} הוא קפיצה אחת של ${a} ${more ? 'קדימה' : 'אחורה'}.`, more ? `צריך להוסיף עוד ${a}.` : `צריך להוריד ${a}.`, `חשבי: ${eq(`${known * a} ${more ? '+' : '−'} ${a}`)}.`],
        solution: `${eq(`${known * a} ${more ? '+' : '−'} ${a} = ${goal * a}`)}, ולכן ${eq(`${goal} × ${a} = ${goal * a}`)}.` };
  }},
  { id: 'q3dvr', topic: 'muldiv', level: 2, type: 'num', make(r) {
      const a = r.pick([2, 3, 4, 5, 10]), b = r.int(2, 9), first = r.pick([true, false]);
      return { text: `איזה מספר חסר?<br>${ltr(first ? `___ : ${a} = ${b}` : `${a * b} : ___ = ${b}`)}`, answer: first ? a * b : a,
        hints: ['חילוק הוא ההפך מכפל.', first ? `יש ${a} קבוצות, ובכל קבוצה ${b}. כמה יש ביחד?` : `שאלי את עצמך: ${b} כפול כמה שווה ${a * b}?`, first ? `חשבי: ${eq(`${b} × ${a}`)}.` : `ספרי בקפיצות של ${b} עד ${a * b}. כמה קפיצות עשית?`],
        solution: `המספר החסר הוא ${first ? a * b : a}, כי ${eq(`${b} × ${a} = ${a * b}`)}.` };
  }},
];

/** Exercises with 3 or 4 belong to the harder tables; all the others to 2, 5 and 10. */
const HAS34 = /\b[34]\b/, NO34 = /^(?!.*\b[34]\b)/s;
const TABLES = ['k1', 'q3tms', 'k3', 'k5'];
const by = (re: RegExp) => Object.fromEntries(TABLES.map((id) => [id, re]));

export const skillsG3: Skill[] = [
  { id: 'place', topic: 'tens', title: 'ערך הספרה', kinds: ['m1', 'q3val', 'q3exp'], quick: ['m1', 'q3val'] },
  { id: 'read', topic: 'tens', title: 'קריאה וכתיבה של מספרים', kinds: ['m2', 'm3', 'm4'], quick: ['m2'] },
  { id: 'next', topic: 'tens', title: 'לפני, אחרי וסדרות', kinds: ['q3nxt', 'm5', 'q3jmp', 'm6'], quick: ['q3nxt'] },
  { id: 'compare', topic: 'compare', title: 'גדול, קטן, שווה', kinds: ['c1', 'c2', 'c3', 'q3cmp'], quick: ['c1', 'c2'] },
  { id: 'bonds', topic: 'calc', title: 'השלמה ל-10 ול-100', kinds: ['q3bnd', 'q3hun'], quick: ['q3bnd'] },
  { id: 'plus', topic: 'calc', title: 'חיבור בראש', kinds: ['s1', 's2', 's5'], quick: ['s1'] },
  { id: 'minus', topic: 'calc', title: 'חיסור בראש', kinds: ['s3', 's4', 's6', 's7'], quick: ['s3'] },
  { id: 'doubles', topic: 'calc', title: 'פעמיים וחצי', kinds: ['q3dbl', 'q3hlf'], quick: ['q3dbl', 'q3hlf'] },
  { id: 'carry', topic: 'add', title: 'העברה', kinds: ['q3sum', 'q3wca', 'q3car'], quick: ['q3sum'] },
  { id: 'borrow', topic: 'add', title: 'פריטה', kinds: ['q3dif', 'q3wbo', 'q3brk'], quick: ['q3dif'] },
  { id: 'tables2510', topic: 'muldiv', title: 'כפולות של 2, 5 ו-10', kinds: [...TABLES, 'q3skp'], only: { ...by(NO34), q3skp: /של (2|5|10)\./ }, quick: ['k1'] },
  { id: 'tables34', topic: 'muldiv', title: 'כפולות של 3 ו-4', kinds: [...TABLES, 'q3skp'], only: { ...by(HAS34), q3skp: /של [34]\./ }, quick: ['k1'] },
  { id: 'division', topic: 'muldiv', title: 'חילוק', kinds: ['k4', 'k6', 'q3dvr'], quick: ['k4'] },
  { id: 'angles', topic: 'angles', title: 'חדה, ישרה, קהה', kinds: ['a1', 'a2', 'a3', 'a6', 'a7', 'a8'], quick: ['a1', 'a2'] },
];
