import type { Kind } from '../../../src/engine/types.ts';
import { eq, fmt, ltr } from '../format.ts';
import { SIGN_OPTS } from './common.ts';

export const numbersMidyear: Kind[] = [
/* ---- מספרים טבעיים ---- */
  { id:'nb1', topic:'numbers', level:1, type:'num', notebook:true, make(r){
      const a = r.int(23456, 58999), b = r.int(12345, 39999);
      return { text: `חשבי: ${ltr(fmt(a) + ' + ' + fmt(b))}`, answer: a + b,
        hints: ['כתבי את התרגיל במאונך במחברת: יחידות מתחת ליחידות, עשרות מתחת לעשרות.', 'התחילי מהיחידות. אם הסכום בטור גדול מ-9, מעבירים 1 לטור הבא.', 'בדקי את ההמרות: בכל טור שבו עברת את 9, הוספת 1 לטור משמאל?'],
        solution: `${eq(`${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`)}. מחברים במאונך מהיחידות שמאלה, עם ההמרות.` };
  }},
{ id:'nb2', topic:'numbers', level:2, type:'num', notebook:true, make(r){
      const a = r.int(40, 90) * 1000 + r.int(0, 9) * 100 + r.int(0, 4) * 10 + r.int(0, 5), b = r.int(12345, 38999);
      return { text: `חשבי: ${ltr(fmt(a) + ' − ' + fmt(b))}`, answer: a - b,
        hints: ['כתבי במאונך. כשהספרה למעלה קטנה מהספרה שמתחתיה, פורטים מהמקום שמשמאל.', 'כשיש אפס במקום שממנו רוצים לפרוט, ממשיכים שמאלה ופורטים "בשרשרת".', `דרך בדיקה: חברי את התוצאה שקיבלת עם ${fmt(b)}. אמור לצאת ${fmt(a)}.`],
        solution: `${eq(`${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}`)}. בדיקה בעזרת חיבור: ${eq(`${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}`)}.` };
  }},
{ id:'nb4', topic:'numbers', level:2, type:'num', notebook:true, make(r){
      let a, b; do { a = r.int(124, 489); b = r.int(13, 48); } while (a % 10 === 0 || b % 10 === 0);
      const t = Math.floor(b / 10) * 10, u = b % 10;
      return { text: `חשבי: ${ltr(`${a} × ${b}`)}`, answer: a * b,
        hints: [`אפשר לפרק את ${b} לעשרות ויחידות: ${t} ו-${u}.`, `חשבי בנפרד: ${eq(`${a} × ${u}`)} וגם ${eq(`${a} × ${t}`)}.`, 'עכשיו חברי את שתי התוצאות. בכפל במאונך אלה שתי השורות שמחברים בסוף.'],
        solution: `${eq(`${a} × ${u} = ${fmt(a * u)}`)}, ${eq(`${a} × ${t} = ${fmt(a * t)}`)}, וביחד ${eq(`${fmt(a * u)} + ${fmt(a * t)} = ${fmt(a * b)}`)}.` };
  }},
{ id:'nb5', topic:'numbers', level:2, type:'num', notebook:true, make(r){
      const d = r.int(4, 9), q = r.pick([r.int(312, 989), r.int(1012, 1289), r.int(2, 9) * 100 + r.int(1, 9)]), n = d * q;
      return { text: `חשבי בחילוק ארוך: ${ltr(`${fmt(n)} : ${d}`)}`, answer: q,
        hints: ['בחילוק ארוך מתחילים מהספרה השמאלית של המחולק.', `אם המספר שמחלקים קטן מ-${d}, כותבים 0 במנה ומורידים את הספרה הבאה.`, `דרך בדיקה: כפלי את התוצאה שקיבלת ב-${d}. אמור לצאת ${fmt(n)}.`],
        solution: `${eq(`${fmt(n)} : ${d} = ${fmt(q)}`)}. בדיקה בעזרת כפל: ${eq(`${fmt(q)} × ${d} = ${fmt(n)}`)}.` };
  }},
{ id:'nb6', topic:'numbers', level:1, type:'num', make(r){
      const RT: Record<number, [string, string]> = { 100: ['למאות הקרובות', 'העשרות'], 1000: ['לאלפים הקרובים', 'המאות'], 10000: ['לעשרות האלפים הקרובות', 'האלפים'] };
      const place = r.pick([100, 1000, 10000]); let n; do { n = r.int(123456, 987654); } while (n % place === place / 2 || n % place === 0);
      const digit = Math.floor(n % place / (place / 10)), ans = Math.round(n / place) * place; const [to, look] = RT[place];
      return { text: `עגלי את המספר ${ltr(fmt(n))} ${to}.`, answer: ans,
        hints: [`כשמעגלים ${to}, מסתכלים על ספרת ${look}.`, `אם הספרה הזאת היא 5 ומעלה, מעגלים למעלה. אם היא 4 ומטה, מעגלים למטה.`, `ספרת ${look} במספר היא ${digit}. אז לאן מעגלים?`],
        solution: `ספרת ${look} היא ${digit}, ולכן מעגלים ${digit >= 5 ? 'למעלה' : 'למטה'}: ${fmt(ans)}.` };
  }},
{ id:'nb7', topic:'numbers', level:2, type:'num', make(r){
      const kind = r.pick(['addmul', 'submul', 'adddiv']); const b = r.int(3, 9), c = r.int(4, 9); let a, expr, first, ans, second;
      if (kind === 'addmul') { a = r.int(12, 60); expr = `${a} + ${b} × ${c}`; first = `${b} × ${c} = ${b * c}`; ans = a + b * c; second = `${a} + ${b * c} = ${ans}`; }
      else if (kind === 'submul') { a = b * c + r.int(6, 40); expr = `${a} − ${b} × ${c}`; first = `${b} × ${c} = ${b * c}`; ans = a - b * c; second = `${a} − ${b * c} = ${ans}`; }
      else { a = r.int(12, 60); expr = `${a} + ${b * c} : ${c}`; first = `${b * c} : ${c} = ${b}`; ans = a + b; second = `${a} + ${b} = ${ans}`; }
      return { text: `חשבי לפי סדר פעולות החשבון:<br>${ltr(expr + ' =')}`, answer: ans,
        hints: ['לא פותרים תמיד משמאל לימין. קודם בודקים אילו פעולות יש בתרגיל.', 'כפל וחילוק קודמים לחיבור ולחיסור.', `התחילי מ: ${eq(first.split(' =')[0])}.`],
        solution: `כפל וחילוק קודמים: ${eq(first)}. אחר כך: ${eq(second)}.` };
  }},
{ id:'nb8', topic:'numbers', level:2, type:'num', notebook:true, make(r){
      const kind = r.pick(['a', 'b', 'c', 'd']); let expr, steps, ans;
      if (kind === 'a') { const a = r.int(6, 25), b = r.int(4, 15), c = r.int(3, 8), d = r.int(5, 30); ans = (a + b) * c - d; expr = `(${a} + ${b}) × ${c} − ${d}`; steps = [`${a} + ${b} = ${a + b}`, `${a + b} × ${c} = ${(a + b) * c}`, `${(a + b) * c} − ${d} = ${ans}`]; }
      else if (kind === 'b') { const b = r.int(3, 9), c = r.int(2, 6), d = r.int(3, 6), a = (b + c) * d + r.int(8, 40); ans = a - (b + c) * d; expr = `${a} − (${b} + ${c}) × ${d}`; steps = [`${b} + ${c} = ${b + c}`, `${b + c} × ${d} = ${(b + c) * d}`, `${a} − ${(b + c) * d} = ${ans}`]; }
      else if (kind === 'c') { const d = r.int(3, 9), q = r.int(3, 9), c = r.int(5, 20), b = d * q + c, a = r.int(15, 60); ans = a + q; expr = `${a} + (${b} − ${c}) : ${d}`; steps = [`${b} − ${c} = ${b - c}`, `${b - c} : ${d} = ${q}`, `${a} + ${q} = ${ans}`]; }
      else { const a = r.int(4, 9), c = r.int(3, 9), b = c + r.int(3, 8), d = r.int(3, 6), e = r.int(3, 9); ans = a * (b - c) + d * e; expr = `${a} × (${b} − ${c}) + ${d} × ${e}`; steps = [`${b} − ${c} = ${b - c}`, `${a} × ${b - c} = ${a * (b - c)}`, `${d} × ${e} = ${d * e}`, `${a * (b - c)} + ${d * e} = ${ans}`]; }
      return { text: `חשבי לפי סדר פעולות החשבון:<br>${ltr(expr + ' =')}`, answer: ans,
        hints: ['כשיש סוגריים, פותרים קודם את מה שבתוך הסוגריים.', 'אחרי הסוגריים: כפל וחילוק קודמים לחיבור ולחיסור.', `התחילי מ: ${eq(steps[0].split(' =')[0])}.`],
        solution: `קודם הסוגריים: ${eq(steps[0])}. אחר כך: ${steps.slice(1).map(eq).join(', ואז ')}.` };
  }},
{ id:'nb9', topic:'numbers', level:3, type:'num', notebook:true, make(r){
      const n = r.int(3, 5), price = r.int(12, 24), extra = r.int(35, 75), total = n * price + extra; const [many, each, one] = r.pick([['מחברות', 'כל מחברת עלתה', 'קלמר'], ['חולצות', 'כל חולצה עלתה', 'מעיל'], ['קופסאות צבעים', 'כל קופסה עלתה', 'תיק'], ['מחזיקי מפתחות', 'כל מחזיק מפתחות עלה', 'ספר']]);
      return { text: `נועה קנתה ${n} ${many}. ${each} ${price} שקלים. היא קנתה גם ${one} ב-${extra} שקלים.<br>נועה שילמה בשטר של 200 שקלים. כמה עודף היא קיבלה?`, answer: 200 - total,
        hints: ['יש כאן שלושה שלבים. קודם צריך לדעת כמה עלתה כל הקנייה.', `חשבי כמה עלו כל ה${many}: ${eq(`${n} × ${price}`)}, והוסיפי את המחיר של ה${one}.`, 'עודף הוא מה שנשאר מ-200 שקלים אחרי שמורידים את מחיר הקנייה.'],
        solution: `${eq(`${n} × ${price} = ${n * price}`)}, ואז ${eq(`${n * price} + ${extra} = ${total}`)}. העודף: ${eq(`200 − ${total} = ${200 - total}`)} שקלים.` };
  }},
{ id:'nb10', topic:'numbers', level:3, type:'num', notebook:true, make(r){
      const d = r.int(4, 8), q = r.int(45, 120), rem = r.int(1, d - 1), total = d * q + rem; const askRem = r.pick([false, false, true]);
      return { text: `במאפייה אפו ${ltr(fmt(total))} עוגיות וארזו אותן בקופסאות. בכל קופסה יש ${d} עוגיות.<br>${askRem ? 'כמה עוגיות נשארו בלי קופסה מלאה?' : 'כמה קופסאות מלאות ארזו?'}`, answer: askRem ? rem : q,
        hints: ['מחלקים את העוגיות לקבוצות שוות. זה תרגיל חילוק.', `חשבי בחילוק ארוך: ${eq(`${fmt(total)} : ${d}`)}. שימי לב, יש שארית.`, askRem ? 'השארית היא מספר העוגיות שלא הספיקו לקופסה מלאה.' : 'המנה היא מספר הקופסאות המלאות. השארית היא העוגיות שנשארו בחוץ.'],
        solution: `${eq(`${fmt(total)} : ${d} = ${q}`)} ושארית ${rem}. ארזו ${q} קופסאות מלאות, ונשארו ${rem} עוגיות.` };
  }},
/* ---- מספרים טבעיים ---- */
  { id:'nc2', topic:'numbers', level:2, type:'num', notebook:true, make(r){
      let a, b; do { a = r.int(12, 28); b = r.int(14, 36); } while (a % 10 === 0 || b % 10 === 0);
      const [story, ask, what] = r.pick([[`באולם יש ${a} שורות. בכל שורה ${b} כיסאות.`, 'כמה כיסאות יש באולם?', 'כיסאות'], [`במטע יש ${a} שורות של עצים. בכל שורה ${b} עצים.`, 'כמה עצים יש במטע?', 'עצים'], [`בבית הדפוס ארזו ${a} ארגזים. בכל ארגז ${b} ספרים.`, 'כמה ספרים נארזו?', 'ספרים']]);
      const t = Math.floor(b / 10) * 10, u = b % 10;
      return { text: `${story}<br>${ask}`, answer: a * b,
        hints: ['אותה כמות חוזרת כמה פעמים. זה תרגיל כפל.', `התרגיל הוא ${eq(`${a} × ${b}`)}. כדאי לפתור אותו במאונך.`, `אפשר לפרק: ${eq(`${a} × ${t}`)} ועוד ${eq(`${a} × ${u}`)}.`],
        solution: `${eq(`${a} × ${t} = ${a * t}`)}, ${eq(`${a} × ${u} = ${a * u}`)}, וביחד ${eq(`${a * t} + ${a * u} = ${a * b}`)} ${what}.` };
  }},
{ id:'nc3', topic:'numbers', level:2, type:'num', notebook:true, make(r){
      const d = r.int(4, 9), q = r.int(215, 890), n = d * q; const left = r.pick([true, false]);
      return { text: `איזה מספר חסר?<br>${ltr(left ? `___ × ${d} = ${fmt(n)}` : `${d} × ___ = ${fmt(n)}`)}`, answer: q,
        hints: [`מחפשים מספר שכאשר כופלים אותו ב-${d} מקבלים ${fmt(n)}.`, 'חילוק הוא הפעולה ההפוכה לכפל.', `חשבי בחילוק ארוך: ${eq(`${fmt(n)} : ${d}`)}.`],
        solution: `${eq(`${fmt(n)} : ${d} = ${q}`)}. בדיקה: ${eq(`${q} × ${d} = ${fmt(n)}`)}.` };
  }},
{ id:'nc4', topic:'numbers', level:2, type:'mc', make(r){
      const plus = r.pick([true, false]); const off = () => r.pick([-1, 1]) * r.int(40, 240);
      const A = plus ? r.int(2, 6) : r.int(6, 9), B = plus ? r.int(2, 5) : r.int(2, A - 3); const a = A * 1000 + off(), b = B * 1000 + off();
      const ans = (plus ? A + B : A - B) * 1000;
      return { text: `<b>בלי לחשב במדויק</b>: לאיזה מספר התוצאה הכי קרובה?<br>${ltr(`${fmt(a)} ${plus ? '+' : '−'} ${fmt(b)}`)}`,
        options: [ans, ans + 1000, ans - 1000, ans + 2000].map(v => ({ html: ltr(fmt(v)), ok: v === ans })),
        hints: ['באומדן מעגלים כל מספר למספר "נוח" וקרוב, ורק אז מחשבים.', 'עגלי כל אחד משני המספרים לאלפים הקרובים.', `${fmt(a)} קרוב ל-${fmt(A * 1000)}, ו-${fmt(b)} קרוב ל-${fmt(B * 1000)}.`],
        solution: `מעגלים לאלפים: ${fmt(a)} קרוב ל-${fmt(A * 1000)}, ו-${fmt(b)} קרוב ל-${fmt(B * 1000)}. ${eq(`${fmt(A * 1000)} ${plus ? '+' : '−'} ${fmt(B * 1000)} = ${fmt(ans)}`)}.` };
  }},
{ id:'nc5', topic:'numbers', level:2, type:'num', make(r){
      const a = r.int(4, 9), b = r.int(4, 9); let expr, steps, ans;
      if (r.pick([true, false])) { let c, d; do { c = r.int(2, 6); d = r.int(2, 6); } while (c * d >= a * b - 2); ans = a * b - c * d; expr = `${a} × ${b} − ${c} × ${d}`; steps = [`${a} × ${b} = ${a * b}`, `${c} × ${d} = ${c * d}`, `${a * b} − ${c * d} = ${ans}`]; }
      else { const d = r.int(3, 9), q = r.int(3, 9); ans = a * b + q; expr = `${a} × ${b} + ${d * q} : ${d}`; steps = [`${a} × ${b} = ${a * b}`, `${d * q} : ${d} = ${q}`, `${a * b} + ${q} = ${ans}`]; }
      return { text: `חשבי לפי סדר פעולות החשבון:<br>${ltr(expr + ' =')}`, answer: ans,
        hints: ['בתרגיל יש כמה פעולות. לא פותרים פשוט משמאל לימין.', 'כפל וחילוק קודמים לחיבור ולחיסור. יש כאן שתי פעולות כאלה.', `חשבי קודם את ${eq(steps[0].split(' =')[0])} ואת ${eq(steps[1].split(' =')[0])}, ורק אז את הפעולה שביניהם.`],
        solution: `כפל וחילוק קודמים: ${eq(steps[0])}, ${eq(steps[1])}. אחר כך: ${eq(steps[2])}.` };
  }},
{ id:'nc7', topic:'numbers', level:3, type:'num', notebook:true, make(r){
      const g = r.pick([4, 6, 8]), k = r.int(3, 5), size = g * k, c = r.int(3, 6), total = c * size;
      return { text: `בשכבה ה יש ${c} כיתות. בכל כיתה ${size} תלמידים. ביום הספורט חילקו את כל תלמידי השכבה לקבוצות של ${g} תלמידים.<br>כמה קבוצות היו ביום הספורט?`, answer: total / g,
        hints: ['יש כאן שני שלבים. מה צריך לדעת לפני שמחלקים לקבוצות?', `קודם חשבי כמה תלמידים יש בכל השכבה: ${eq(`${c} × ${size}`)}.`, `עכשיו חלקי את מספר התלמידים ב-${g}.`],
        solution: `בשכבה יש ${eq(`${c} × ${size} = ${total}`)} תלמידים. מספר הקבוצות: ${eq(`${total} : ${g} = ${total / g}`)}.` };
  }},
{ id:'nc8', topic:'numbers', level:3, type:'num', notebook:true, make(r){
      const n = r.int(3, 6), price = r.int(125, 289), had = Math.ceil((n * price + 100) / 100) * 100 + r.pick([0, 50, 100, 250]);
      return { text: `מועצת התלמידים אספה ${ltr(fmt(had))} שקלים. היא קנתה ${n} משחקי קופסה, כל משחק ב-${price} שקלים.<br>כמה שקלים נשארו למועצה?`, answer: had - n * price,
        hints: ['יש כאן שני שלבים. קודם צריך לדעת כמה עלו כל המשחקים ביחד.', `חשבי: ${eq(`${n} × ${price}`)}.`, `עכשיו הורידי את המחיר של המשחקים מ-${fmt(had)}.`],
        solution: `המשחקים עלו ${eq(`${n} × ${price} = ${fmt(n * price)}`)} שקלים. נשארו ${eq(`${fmt(had)} − ${fmt(n * price)} = ${fmt(had - n * price)}`)} שקלים.` };
  }},
/* ---- מספרים טבעיים ---- */
  { id:'xn1', topic:'numbers', level:1, type:'num', notebook:true, make(r){
      const a = r.int(2100, 6800), b = r.int(356, 899);
      return { text: `פתרי:<br>${ltr(`${fmt(a)} + ${b} =`)}`, answer: a + b,
        hints: ['כתבי את התרגיל במאונך: יחידות מתחת ליחידות, עשרות מתחת לעשרות.', 'התחילי מהיחידות. אם הסכום הוא 10 או יותר, מעבירים 1 לטור הבא.', 'אל תשכחי להוסיף את ה-1 שהעברת.'],
        solution: `${eq(`${fmt(a)} + ${b} = ${fmt(a + b)}`)}.` };
  }},
{ id:'xn2', topic:'numbers', level:2, type:'mc', notebook:true, make(r){
      const d = r.pick([3, 4, 6, 7]); const hund = r.int(1, 2); const q = hund * 100 + r.pick([0, 0, 10]) + r.int(1, 3); const rem = r.int(1, d - 1); const n = q * d + rem;
      const cands = [[q, rem], [q, rem === 1 ? 2 : rem - 1], [Math.floor(q / 100) * 10 + q % 100, rem], [q + 10, rem], [q - 1, rem + d > 9 ? rem : rem + d]]; const seen = new Set(), opts = [];
      for (const [a, b] of cands) { const key = a + ':' + b; if (seen.has(key)) continue; seen.add(key); opts.push({ html: `${ltr(a)} ושארית ${ltr(b)}`, ok: opts.length === 0 }); if (opts.length === 4) break; }
      return { text: `פתרי בחילוק ארוך:<br>${ltr(`${n} : ${d} =`)}`, options: opts,
        hints: ['מחלקים ספרה אחרי ספרה, משמאל לימין: קודם המאות, אחר כך העשרות, ובסוף היחידות.', 'אם ספרה קטנה מדי כדי לחלק אותה, כותבים 0 במנה וממשיכים לספרה הבאה.', `בדיקה: כופלים את המנה ב-${d} ומוסיפים את השארית. צריך לקבל ${n}. השארית תמיד קטנה מ-${d}.`],
        solution: `${eq(`${n} : ${d} = ${q}`)} ושארית ${rem}. בדיקה: ${eq(`${q} × ${d} = ${q * d}`)}, ועוד ${rem} זה ${n}.` };
  }},
{ id:'xn3', topic:'numbers', level:1, type:'num', make(r){
      const a = r.pick([15, 25, 35, 45, 12, 24]), b = r.pick([20, 30, 40, 60, 70]);
      return { text: `פתרי:<br>${ltr(`${a} × ${b} =`)}`, answer: a * b,
        hints: [`${b} זה ${b / 10} עשרות.`, `חשבי קודם ${eq(`${a} × ${b / 10}`)}.`, 'עכשיו כפלי את התוצאה ב-10: מוסיפים אפס בסוף.'],
        solution: `${eq(`${a} × ${b / 10} = ${a * b / 10}`)}, ולכן ${eq(`${a} × ${b} = ${fmt(a * b)}`)}.` };
  }},
{ id:'xn4', topic:'numbers', level:2, type:'num', notebook:true, make(r){
      const kind = r.int(0, 2); let text, ans, hint, sol;
      if (kind === 0) { const b = r.int(2, 7) * 1000, a = b + r.int(11, 49) * 100 + r.pick([0, 32, 8, 60]); ans = a - b; text = `${fmt(a)} − ___ = ${fmt(b)}`; hint = `מחפשים כמה צריך להוריד מ-${fmt(a)} כדי להגיע ל-${fmt(b)}. זה ההפרש ביניהם.`; sol = `${fmt(a)} − ${fmt(b)} = ${fmt(ans)}`; }
      else if (kind === 1) { const b = r.int(12, 39) * 100, c = r.int(1000, 4999); ans = b + c; text = `___ − ${fmt(b)} = ${fmt(c)}`; hint = `הורידו ${fmt(b)} ונשאר ${fmt(c)}. כדי למצוא את המספר שהיה בהתחלה, מחברים בחזרה.`; sol = `${fmt(c)} + ${fmt(b)} = ${fmt(ans)}`; }
      else { const b = r.int(1100, 2900); ans = 2 * b; text = `___ − ${fmt(b)} = ${fmt(b)}`; hint = `הורידו ${fmt(b)} ונשאר שוב ${fmt(b)}. המספר שהיה בהתחלה הוא פעמיים ${fmt(b)}.`; sol = `${fmt(b)} + ${fmt(b)} = ${fmt(ans)}`; }
      return { text: `השלימי את המספר החסר:<br>${ltr(text)}`, answer: ans,
        hints: ['חיבור וחיסור הן פעולות הפוכות. אפשר להשתמש באחת כדי לבדוק את השנייה.', hint, 'אחרי שמצאת, הציבי את המספר בתרגיל ובדקי שהוא נכון.'],
        solution: `${eq(sol)}.` };
  }},
{ id:'xn5', topic:'numbers', level:2, type:'num', make(r){
      const kind = r.int(0, 4); let expr, steps, ans;
      if (kind === 0) { const a = r.int(4, 9), b = r.int(3, 6), c = r.pick([12, 15, 20, 25]); ans = a + b * c; expr = `${a} + ${b} × ${c}`; steps = [`${b} × ${c} = ${b * c}`, `${a} + ${b * c} = ${ans}`]; }
      else if (kind === 1) { const a = r.pick([10, 20, 30]), b = r.int(3, 6), c = r.int(6, 9), d = r.int(2, 8); ans = a + b * c - d; expr = `${a} + ${b} × ${c} − ${d}`; steps = [`${b} × ${c} = ${b * c}`, `${a} + ${b * c} = ${a + b * c}`, `${a + b * c} − ${d} = ${ans}`]; }
      else if (kind === 2) { const a = r.int(3, 6), b = r.int(4, 7), c = r.int(5, 8), d = r.int(2, 9); ans = (a + b) * c - d; expr = `(${a} + ${b}) × ${c} − ${d}`; steps = [`${a} + ${b} = ${a + b}`, `${a + b} × ${c} = ${(a + b) * c}`, `${(a + b) * c} − ${d} = ${ans}`]; }
      else if (kind === 3) { const a = r.int(4, 7), c = r.int(11, 16), b = c + r.int(5, 9), d = r.int(3, 9); ans = a * (b - c) - d; expr = `${a} × (${b} − ${c}) − ${d}`; steps = [`${b} − ${c} = ${b - c}`, `${a} × ${b - c} = ${a * (b - c)}`, `${a * (b - c)} − ${d} = ${ans}`]; }
      else { const d1 = r.int(6, 9), q1 = r.int(4, 9), d2 = r.int(2, 4), q2 = r.int(3, 8); ans = q1 + q2; expr = `${d1 * q1} : ${d1} + ${d2 * q2} : ${d2}`; steps = [`${d1 * q1} : ${d1} = ${q1}`, `${d2 * q2} : ${d2} = ${q2}`, `${q1} + ${q2} = ${ans}`]; }
      return { text: `פתרי. שימי לב לסדר הפעולות:<br>${ltr(expr + ' =')}`, answer: ans,
        hints: ['מי ראשון? קודם סוגריים, אחר כך כפל וחילוק, ובסוף חיבור וחיסור.', 'לא פותרים פשוט משמאל לימין. סמני לעצמך איזו פעולה עושים קודם.', `הצעד הראשון הוא ${eq(steps[0].split(' =')[0])}.`],
        solution: steps.map(eq).join(', ') + '.' };
  }},
{ id:'xn6', topic:'numbers', level:2, type:'num', make(r){
      const b = r.pick([12, 21, 23, 31, 14]); const down = r.pick([true, false]); const t = r.pick([30, 40, 50, 60]); const k = r.int(2, 4); const a = down ? t - k : t + k;
      return { text: `השלימי את המספר החסר, <b>בלי לחשב</b> את התרגילים:<br>${ltr(`${a} × ${b} = ${t} × ${b} ${down ? '−' : '+'} ___ × ${b}`)}`, answer: k,
        hints: [`${a} × ${b} פירושו ${a} פעמים ${b}.`, `${t} פעמים ${b} זה ${down ? 'יותר מדי' : 'פחות מדי'}. בכמה פעמים ${down ? 'יותר' : 'פחות'}?`, `מה ההפרש בין ${t} ל-${a}?`],
        solution: `${a} שווה ל-${eq(`${t} ${down ? '−' : '+'} ${k}`)}. לכן ${a} פעמים ${b} הן ${t} פעמים ${b}, ${down ? 'פחות' : 'ועוד'} ${k} פעמים ${b}.` };
  }},
{ id:'xn7', topic:'numbers', level:2, type:'mc', make(r){
      const n = r.int(312, 968), a = r.int(5, 8);
      return { text: `לפניך שני תרגילים:<br>${ltr(`${a} × ${n}`)}<br>${ltr(`${a + 1} × ${n}`)}<br>בכמה גדולה התוצאה של התרגיל השני מהתוצאה של הראשון? עני <b>בלי לפתור</b> את התרגילים.`,
        options: [n, 1, a + 1, n * 2].map(v => ({ html: ltr(fmt(v)), ok: v === n })),
        hints: [`${a} × ${n} פירושו ${a} פעמים ${fmt(n)}.`, `בתרגיל השני יש ${a + 1} פעמים ${fmt(n)}. כמה פעמים נוספו?`, `נוספה פעם אחת של ${fmt(n)}.`],
        solution: `בתרגיל השני יש פעם אחת נוספת של ${fmt(n)}, ולכן התוצאה שלו גדולה ב-${fmt(n)}.` };
  }},
{ id:'xn8', topic:'numbers', level:2, type:'mc', make(r){
      const [thing, pack] = r.pick([['חרוזים', 'שקית'], ['מדבקות', 'חבילה'], ['סוכריות', 'קופסה'], ['גולות', 'שקית']]); const packs = pack === 'שקית' ? 'שקיות' : pack === 'חבילה' ? 'חבילות' : 'קופסאות';
      const per = r.pick([40, 60, 80, 90]), T = r.pick([50, 70, 80, 90]), n = T - r.int(1, 3); const ans = per * T;
      return { text: `ב${pack} אחת יש כ-${per} ${thing}.<br>כמה ${thing} יש <b>בערך</b> ב-${n} ${packs}?`,
        options: [ans, ans / 10, (per / 10) * (T / 10 - 1) * 100, (per / 10) * (T / 10 - 1) * 10].map(v => ({ html: `כ-${ltr(fmt(v))} ${thing}`, ok: v === ans })),
        hints: ['"בערך" אומר שלא צריך חישוב מדויק. מעגלים למספר נוח.', `${n} קרוב ל-${T}. חשבי ${eq(`${per} × ${T}`)}.`, `${eq(`${per / 10} × ${T / 10} = ${per * T / 100}`)}, ועכשיו מוסיפים שני אפסים.`],
        solution: `מעגלים את ${n} ל-${T}. ${eq(`${per} × ${T} = ${fmt(ans)}`)}.` };
  }},
{ id:'xn9', topic:'numbers', level:2, type:'mc', make(r){
      const kind = r.int(0, 3); let L, R, sign, why;
      if (kind === 0) { const x = r.int(4, 8) * 1000 + r.int(100, 900), y = x - r.int(1, 3) * 1000, c = r.int(12, 29) * 50; L = `${fmt(x)} − ${fmt(c)}`; R = `${fmt(y)} + ${fmt(c)}`; const lv = x - c, rv = y + c; sign = lv > rv ? '>' : lv < rv ? '<' : '='; why = `צד שמאל הוא ${fmt(lv)} וצד ימין הוא ${fmt(rv)}. אפשר גם לאמוד: ${fmt(x)} גדול מ-${fmt(y)} ב-${fmt(x - y)}, אבל מורידים ממנו ${fmt(c)} ולשני מוסיפים ${fmt(c)}.`; }
      else if (kind === 1) { const a = r.int(11, 19), b = r.int(21, 48); L = `${a} × ${b}`; R = `${a + 1} × ${b}`; sign = '<'; why = `בשני הצדדים כופלים ב-${b}, אבל בצד ימין יש פעם אחת יותר.`; }
      else if (kind === 2) { const n = r.pick([63, 72, 48, 84, 96]), d = r.pick([12, 6, 8].filter(x => (n * 100) % x === 0)); L = `${fmt(n * 100)} : ${d}`; R = `${n} × 10`; const lv = n * 100 / d, rv = n * 10; sign = lv > rv ? '>' : lv < rv ? '<' : '='; why = `${fmt(n * 100)} זה ${n} מאות. כשמחלקים אותן ב-${d} מקבלים ${fmt(lv)}, וזה ${lv < rv ? 'פחות' : 'יותר'} מ-${fmt(rv)}.`; }
      else { const a = r.int(6, 9), b = r.pick([25, 35, 45]); L = `${a} × ${b}`; R = `${a - 1} × ${b} + ${b}`; sign = '='; why = `${a - 1} פעמים ${b} ועוד פעם אחת ${b} הן בדיוק ${a} פעמים ${b}.`; }
      if (r.pick([true, false])) { [L, R] = [R, L]; sign = sign === '<' ? '>' : sign === '>' ? '<' : '='; }
      return { text: `איזה סימן מתאים במקום הקו? נסי לענות <b>בלי חישוב מדויק</b>.<br>${ltr(`${L} ___ ${R}`)}`, options: SIGN_OPTS(sign),
        hints: ['חפשי מה דומה בשני הצדדים ומה שונה.', 'אפשר לעגל את המספרים ולאמוד כל צד בערך.', 'זכרי: הפה הפתוח של הסימן פונה תמיד לצד הגדול.'],
        solution: `${why} הסימן הוא ${eq(sign)}.` };
  }},
{ id:'xn10', topic:'numbers', level:3, type:'num', notebook:true, make(r){
      const d = r.pick([2, 4, 6, 10, 14, 30]) ; const small = r.int(24, 68), big = small + d, T = small + big; const askBig = r.pick([true, false]);
      const [intro, who1, who2, unit] = r.pick([[`בשתי כיתות ה יש ביחד ${T} תלמידים.`, 'בכיתה ה2', 'בכיתה ה1', 'תלמידים'], [`להדס ולאלון יש ביחד ${T} גולות.`, 'להדס', 'לאלון', 'גולות'], [`שתי כיתות אספו ביחד ${T} בקבוקים.`, 'כיתה ה2 אספה', 'כיתה ה1', 'בקבוקים']]);
      return { text: `${intro} ${who1} יש ${d} ${unit} יותר מאשר ${who2}.<br>כמה ${unit} יש ${askBig ? who1 : who2}?`.replace('אספה יש', 'אספה').replace('מאשר כיתה ה1', 'מכיתה ה1').replace('יש כיתה ה2 אספה', 'אספה כיתה ה2').replace('יש כיתה ה1', 'אספה כיתה ה1'), answer: askBig ? big : small,
        hints: [`אם מורידים את ${d} ה"עודפים", נשארות שתי כמויות שוות.`, `חשבי: ${eq(`${T} − ${d}`)}, ואז חלקי ל-2. זאת הכמות הקטנה.`, `הכמות הגדולה היא הכמות הקטנה ועוד ${d}. בדקי ששתיהן ביחד נותנות ${T}.`],
        solution: `${eq(`${T} − ${d} = ${T - d}`)}, ${eq(`${T - d} : 2 = ${small}`)}. הכמות הקטנה היא ${small} והגדולה היא ${eq(`${small} + ${d} = ${big}`)}. בדיקה: ${eq(`${small} + ${big} = ${T}`)}.` };
  }},
{ id:'xn11', topic:'numbers', level:3, type:'num', notebook:true, make(r){
      const h = r.int(310, 480), less = r.int(31, 78), more = r.int(101, 140); const bg = h - less, g = bg + more; const ask = r.int(0, 2);
      const q = ['כמה תלמידים השתתפו מבית ספר "גולדה"?', 'כמה תלמידים השתתפו מבית ספר "בגין"?', 'כמה תלמידים השתתפו משלושת בתי הספר "הרצל", "בן גוריון" ו"גולדה" ביחד?'][ask];
      return { text: `בצעדת האביב השתתפו כמה בתי ספר.<br>מבית ספר "הרצל" השתתפו ${h} תלמידים.<br>מבית ספר "בן גוריון" השתתפו ${less} תלמידים <b>פחות</b> מאשר מ"הרצל".<br>מבית ספר "גולדה" השתתפו ${more} תלמידים <b>יותר</b> מאשר מ"בן גוריון".<br>מבית ספר "בגין" השתתפו <b>פי שניים</b> ממספר התלמידים של "הרצל".<br>${q}`, answer: [g, 2 * h, h + bg + g][ask],
        hints: ['סמני בכל משפט את המילה החשובה: פחות, יותר, פי שניים.', ask === 1 ? '"פי שניים" פירושו כפול 2.' : `קודם מצאי כמה השתתפו מ"בן גוריון": ${eq(`${h} − ${less}`)}.`, ask === 1 ? `חשבי: ${eq(`${h} × 2`)}.` : `מ"גולדה" השתתפו ${more} יותר מ"בן גוריון": ${eq(`${bg} + ${more}`)}.`],
        solution: ask === 1 ? `${eq(`${h} × 2 = ${2 * h}`)} תלמידים.` : `"בן גוריון": ${eq(`${h} − ${less} = ${bg}`)}. "גולדה": ${eq(`${bg} + ${more} = ${g}`)}.${ask === 2 ? ` ביחד: ${eq(`${h} + ${bg} + ${g} = ${fmt(h + bg + g)}`)}.` : ''}` };
  }},
{ id:'xn12', topic:'numbers', level:3, type:'num', make(r){
      const a = r.int(3, 9), b = r.int(3, 8), c = r.pick([0, 1, 1, 2, 3]); const x = b * c + a;
      return { text: `השלימי את המספר החסר:<br>${ltr(`( ___ − ${a} ) : ${b} = ${c}`)}`, answer: x,
        hints: ['התחילי מהסוף: מה צריך להיות בתוך הסוגריים כדי שהחילוק ייתן את התוצאה?', c === 0 ? `רק 0 חלקי ${b} נותן 0. לכן בתוך הסוגריים צריך להיות 0.` : `איזה מספר חלקי ${b} נותן ${c}? ${eq(`${c} × ${b} = ${b * c}`)}.`, `עכשיו: איזה מספר פחות ${a} נותן ${b * c}?`],
        solution: `בתוך הסוגריים צריך להיות ${b * c}, כי ${eq(`${b * c} : ${b} = ${c}`)}. ${eq(`${x} − ${a} = ${b * c}`)}, ולכן המספר החסר הוא ${x}.` };
  }},
{ id:'xn13', topic:'numbers', level:2, type:'num', notebook:true, make(r){
      const a = r.int(41, 78) * 10 + 5, b = r.int(21, 39) * 10 + 5; const girls = Math.round((a + b) * r.pick([0.48, 0.52, 0.55]) / 5) * 5;
      return { text: `בבית הספר "שקמה" לומדים ${a} תלמידים. בבית הספר "אלון" לומדים ${b} תלמידים.<br>בשני בתי הספר <b>יחד</b> לומדות ${girls} <b>בנות</b>.<br>כמה <b>בנים</b> לומדים בשני בתי הספר יחד?`, answer: a + b - girls,
        hints: ['יש כאן שני שלבים. מה צריך לדעת קודם?', `קודם מצאי כמה תלמידים לומדים בשני בתי הספר ביחד: ${eq(`${a} + ${b}`)}.`, 'התלמידים הם בנים ובנות. הורידי את מספר הבנות ממספר כל התלמידים.'],
        solution: `בשני בתי הספר לומדים ${eq(`${a} + ${b} = ${fmt(a + b)}`)} תלמידים. מספר הבנים: ${eq(`${fmt(a + b)} − ${girls} = ${a + b - girls}`)}.` };
  }},
];
