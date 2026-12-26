import type { Kind } from '../../../src/engine/types.ts';
import { dotsSvg } from '../figures.ts';
import { eq, ltr } from '../format.ts';
import { DIV_ITEMS, MUL_ITEMS } from './common.ts';

export const muldiv: Kind[] = [
/* ---- כפל וחילוק ---- */
  { id:'k1', topic:'muldiv', level:1, type:'num', make(r){
      const a = r.pick([2, 3, 4, 5, 10]), b = r.int(2, 9); const [x, y] = r.pick([[a, b], [b, a]]);
      return { text: `כמה זה?<br>${ltr(`${x} × ${y} =`)}`, answer: a * b,
        hints: [`כפל הוא חיבור שחוזר על עצמו. כאן יש ${b} פעמים ${a}.`, `אפשר לספור בקפיצות של ${a}: ${Array.from({ length: Math.min(b, 4) }, (_, i) => a * (i + 1)).join(', ')}...`, `ספרי ${b} קפיצות של ${a}.`],
        solution: `${eq(`${x} × ${y} = ${a * b}`)}. סופרים ${b} קפיצות של ${a}: ${Array.from({ length: b }, (_, i) => a * (i + 1)).join(', ')}.` };
  }},
{ id:'k2', topic:'muldiv', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const rows = r.int(2, 4), cols = r.int(rows + 1, 6);
      const opts = [`${rows} × ${cols}`, `${rows} + ${cols}`, `${rows} × ${cols + 1}`, `${rows + 1} × ${cols + 1}`];
      return { text: 'איזה תרגיל מתאים לציור?', svg: dotsSvg(rows, cols), options: opts.map((o, i) => ({ html: ltr(o), ok: i === 0 })),
        hints: ['ספרי כמה שורות יש בציור.', 'עכשיו ספרי כמה עיגולים יש בכל שורה.', `יש ${rows} שורות, ובכל שורה ${cols} עיגולים. כשאותה כמות חוזרת כמה פעמים, זה תרגיל כפל.`],
        solution: `יש ${rows} שורות, ובכל שורה ${cols} עיגולים. התרגיל הוא ${eq(`${rows} × ${cols} = ${rows * cols}`)}.` };
  }},
{ id:'k3', topic:'muldiv', level:2, type:'num', make(r){
      const n = r.int(3, 6), per = r.pick([2, 3, 4, 5, 10]); const [c, each, thing] = r.pick(MUL_ITEMS);
      return { text: `יש ${n} ${c}. ${each} יש ${per} ${thing}.<br>כמה ${thing} יש בסך הכול?`, answer: n * per,
        hints: [`אותה כמות חוזרת ${n} פעמים. זה תרגיל כפל.`, `התרגיל הוא ${eq(`${n} × ${per}`)}.`, `אפשר לספור ${n} קפיצות של ${per}.`],
        solution: `${eq(`${n} × ${per} = ${n * per}`)}. בסך הכול ${n * per} ${thing}.` };
  }},
{ id:'k4', topic:'muldiv', level:1, type:'num', make(r){
      const d = r.pick([2, 3, 4, 5, 10]), q = r.int(2, 9);
      return { text: `כמה זה?<br>${ltr(`${d * q} : ${d} =`)}`, answer: q,
        hints: ['חילוק הוא ההפך מכפל.', `שאלי את עצמך: ${d} כפול כמה שווה ${d * q}?`, `ספרי בקפיצות של ${d} עד שתגיעי ל-${d * q}. כמה קפיצות עשית?`],
        solution: `${eq(`${d * q} : ${d} = ${q}`)}, כי ${eq(`${q} × ${d} = ${d * q}`)}.` };
  }},
{ id:'k5', topic:'muldiv', level:2, type:'num', make(r){
      const a = r.pick([2, 3, 4, 5, 10]), b = r.int(3, 9); const left = r.pick([true, false]);
      return { text: `איזה מספר חסר?<br>${ltr(left ? `___ × ${a} = ${a * b}` : `${a} × ___ = ${a * b}`)}`, answer: b,
        hints: [`מחפשים מספר שכאשר כופלים אותו ב-${a} מקבלים ${a * b}.`, `ספרי בקפיצות של ${a} עד ${a * b}: כמה קפיצות?`, `אפשר גם לחלק: ${eq(`${a * b} : ${a}`)}.`],
        solution: `המספר החסר הוא ${b}, כי ${eq(`${b} × ${a} = ${a * b}`)}.` };
  }},
{ id:'k6', topic:'muldiv', level:2, type:'num', make(r){
      const d = r.pick([2, 3, 4, 5]), q = r.int(3, 8); const [thing, them, groups, each] = r.pick(DIV_ITEMS);
      return { text: `לנועה יש ${d * q} ${thing}. היא מחלקת ${them} שווה בשווה בין ${d} ${groups}.<br>כמה ${thing} מקבלת ${each}?`, answer: q,
        hints: ['כשמחלקים שווה בשווה, זה תרגיל חילוק.', `התרגיל הוא ${eq(`${d * q} : ${d}`)}.`, `שאלי את עצמך: ${d} כפול כמה שווה ${d * q}?`],
        solution: `${eq(`${d * q} : ${d} = ${q}`)}. ${each} מקבלת ${q} ${thing}.` };
  }},
];
