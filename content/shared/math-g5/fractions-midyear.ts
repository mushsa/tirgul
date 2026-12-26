import type { Kind } from '../../../src/engine/types.ts';
import { barSvg, gridAreaSvg, pieSvg, triRectSvg, wholesSvg } from '../figures.ts';
import { eq, fmt, frac, ltr, mixed } from '../format.ts';
import { SIGN_OPTS } from './common.ts';

export const fractionsMidyear: Kind[] = [
/* ---- שברים פשוטים ---- */
  { id:'fb3', topic:'fractions', level:2, type:'mc', make(r){
      const kind = r.pick(['den', 'num', 'num', 'half', 'half', 'mixed', 'mixed']); let L, R, lv, rv, why, h2;
      if (kind === 'den') { const d = r.pick([7, 8, 9, 10, 12]), a = r.int(1, d - 1); let c; do { c = r.int(1, d - 1); } while (c === a); L = frac(a, d); R = frac(c, d); lv = a / d; rv = c / d; why = 'המכנים שווים, ולכן השבר עם המונה הגדול יותר הוא הגדול יותר.'; h2 = 'המכנים שווים, אז החלקים באותו גודל. באיזה שבר יש יותר חלקים?'; }
      else if (kind === 'num') { const a = r.int(2, 5), b = r.int(a + 1, 9); let d; do { d = r.int(a + 1, 12); } while (d === b); L = frac(a, b); R = frac(a, d); lv = a / b; rv = a / d; why = 'המונים שווים. בשבר עם המכנה הקטן יותר כל חלק גדול יותר, ולכן הוא השבר הגדול יותר.'; h2 = 'המונים שווים, אז לוקחים אותו מספר חלקים. באיזה שבר החלקים גדולים יותר?'; }
      else if (kind === 'half') { const b = r.pick([6, 8, 10, 12]), a = r.pick([b / 2 - 1, b / 2 + 1, b / 2, b / 2 - 2, b / 2 + 2]); const flip = r.pick([true, false]); L = flip ? frac(1, 2) : frac(a, b); R = flip ? frac(a, b) : frac(1, 2); lv = flip ? .5 : a / b; rv = flip ? a / b : .5; why = `חצי מ-${b} הוא ${b / 2}, כלומר ${eq(`1/2 = ${b / 2}/${b}`)}. משווים את ${eq(`${a}/${b}`)} אל ${eq(`${b / 2}/${b}`)}.`; h2 = `כמה חלקים מתוך ${b} הם בדיוק חצי?`; }
      else { const d = r.pick([3, 4, 5, 6]), w = r.int(1, 2), k = r.int(1, d - 1), n = w * d + k + r.pick([-1, 0, 1, 0]); const flip = r.pick([true, false]); L = flip ? mixed(w, k, d) : frac(n, d); R = flip ? frac(n, d) : mixed(w, k, d); lv = flip ? w * d + k : n; rv = flip ? n : w * d + k; why = `המספר המעורב שווה ל-${eq(`${w * d + k}/${d}`)}, כי ב-${w} שלמים יש ${w * d} חלקים ועוד ${k}. משווים אותו אל ${eq(`${n}/${d}`)}.`; h2 = 'כדאי לכתוב את המספר המעורב כשבר אחד, ואז להשוות את המונים.'; }
      const sign = lv < rv ? '<' : lv > rv ? '>' : '=';
      return { text: `איזה סימן מתאים?<br><span class="ltr" dir="ltr">${L} ___ ${R}</span>`, options: ['<', '>', '='].map(x => ({ html: ltr(x === '<' ? '&lt;' : x === '>' ? '&gt;' : x), ok: x === sign })),
        hints: ['הפה הפתוח של הסימן פונה תמיד למספר הגדול.', h2, 'אפשר לדמיין את שני המספרים על ישר המספרים: מי נמצא ימינה יותר?'],
        solution: `המספר השמאלי ${sign === '<' ? 'קטן יותר' : sign === '>' ? 'גדול יותר' : 'שווה למספר הימני'}. ${why}` };
  }},
{ id:'fb4', topic:'fractions', level:2, type:'frac', make(r){
      const d = r.pick([3, 4, 5, 6, 8]), w = r.int(1, 3), k = r.int(1, d - 1);
      return { text: `כתבי את המספר המעורב ${mixed(w, k, d)} כשבר אחד, עם מונה ומכנה.`, answer: [w * d + k, d],
        hints: [`בכל שלם יש ${d} חלקים של ${eq(`1/${d}`)}.`, `ב-${w} שלמים יש ${eq(`${w} × ${d} = ${w * d}`)} חלקים כאלה.`, `הוסיפי את ${k} החלקים שבשבר. המכנה נשאר ${d}.`],
        solution: `ב-${w} שלמים יש ${w * d} חלקים, ועוד ${k} חלקים: ${eq(`${w * d} + ${k} = ${w * d + k}`)}. התשובה: ${eq(`${w * d + k}/${d}`)}.` };
  }},
{ id:'fb5', topic:'fractions', level:2, type:'mc', make(r){
      const d = r.pick([3, 4, 5, 6]), w = r.int(1, 3), k = r.int(1, d - 1), n = w * d + k;
      const seen = new Set(), opts = [];
      for (const [W, K] of [[w, k], [w + 1, k], [k, w], [w, k === d - 1 ? k - 1 : k + 1], [w + 2, k], [w + 1, k === 1 ? 2 : k - 1]]) { if (K < 1 || K >= d || W < 1 || seen.has(W + ' ' + K)) continue; seen.add(W + ' ' + K); opts.push({ html: mixed(W, K, d), ok: W === w && K === k }); if (opts.length === 4) break; }
      return { text: `איזה מספר מעורב שווה לשבר ${frac(n, d)}?`, options: opts,
        hints: [`כל ${d} חלקים של ${eq(`1/${d}`)} הם שלם אחד.`, `כמה פעמים נכנס ${d} בתוך ${n}? זה מספר השלמים.`, `${eq(`${n} : ${d} = ${w}`)} ושארית ${k}. השארית היא המונה של השבר.`],
        solution: `${eq(`${n} : ${d} = ${w}`)} ושארית ${k}, ולכן השבר שווה ל-${w} שלמים ועוד ${eq(`${k}/${d}`)}.` };
  }},
{ id:'fb6', topic:'fractions', level:1, type:'frac', make(r){
      const d = r.pick([5, 6, 7, 8, 9, 10, 12]), a = r.int(1, d - 2), b = r.int(1, d - 1 - a);
      return { text: `חשבי:<br>${ltr(frac(a, d) + ' + ' + frac(b, d) + ' =')}`, answer: [a + b, d],
        hints: ['המכנים זהים, אז החלקים באותו גודל.', 'מחברים רק את המונים. המכנה נשאר כמו שהוא.', `חשבי: ${eq(`${a} + ${b}`)}. זה המונה. המכנה הוא ${d}.`],
        solution: `מחברים את המונים והמכנה נשאר: ${eq(`${a}/${d} + ${b}/${d} = ${a + b}/${d}`)}.` };
  }},
{ id:'fb7', topic:'fractions', level:2, type:'frac', make(r){
      const d = r.pick([5, 6, 7, 8, 9, 10]), a = r.int(1, d - 2), b = r.int(a + 1, d - 1);
      return { text: `חשבי, וכתבי את התשובה כשבר:<br><span class="ltr" dir="ltr">${mixed(1, a, d)} − ${frac(b, d)} =</span>`, answer: [d + a - b, d],
        hints: [`אי אפשר להוריד ${b} חלקים מ-${a} חלקים, אז צריך לפרוט את השלם.`, `שלם אחד הוא ${eq(`${d}/${d}`)}. לכן המספר המעורב שווה ל-${eq(`${d + a}/${d}`)}.`, `עכשיו חסרי את המונים: ${eq(`${d + a} − ${b}`)}. המכנה נשאר ${d}.`],
        solution: `פורטים את השלם: המספר המעורב שווה ל-${eq(`${d + a}/${d}`)}. ואז ${eq(`${d + a}/${d} − ${b}/${d} = ${d + a - b}/${d}`)}.` };
  }},
{ id:'fb8', topic:'fractions', level:3, type:'mc', notebook:true, make(r){
      const d = r.pick([4, 5, 6, 8]), w1 = r.int(1, 2), w2 = r.int(1, 2); let a, b; do { a = r.int(2, d - 1); b = r.int(2, d - 1); } while (a + b <= d); const W = w1 + w2, k = a + b - d;
      const opts = [{ html: mixed(W + 1, k, d), ok: true }, { html: mixed(W, k, d), ok: false }, { html: mixed(W + 1, k + 1, d), ok: false }, { html: mixed(W + 2, k, d), ok: false }];
      return { text: `חשבי:<br><span class="ltr" dir="ltr">${mixed(w1, a, d)} + ${mixed(w2, b, d)} =</span>`, options: opts,
        hints: ['מחברים שלמים עם שלמים ושברים עם שברים.', `השלמים: ${eq(`${w1} + ${w2} = ${W}`)}. השברים: ${eq(`${a}/${d} + ${b}/${d} = ${a + b}/${d}`)}. זה יותר משלם אחד.`, `מתוך ${a + b} החלקים, ${d} הם שלם נוסף. כמה חלקים נשארים?`],
        solution: `השלמים: ${eq(`${w1} + ${w2} = ${W}`)}. השברים: ${eq(`${a}/${d} + ${b}/${d} = ${a + b}/${d}`)}, כלומר שלם אחד ועוד ${eq(`${k}/${d}`)}. ביחד: ${W + 1} שלמים ועוד ${eq(`${k}/${d}`)}.` };
  }},
/* ---- שברים פשוטים ---- */
  { id:'fc1', topic:'fractions', level:1, type:'mc', make(r){
      const n = r.pick([5, 6, 8, 10]), k = r.int(1, n - 1); const shape = r.pick(['pie', 'bar']);
      const seen = new Set(), opts = [];
      for (const [a, b] of [[n - k, n], [k, n], [n - k, n + 1], [k, n + 1], [n - k + 1, n], [n - k, n + 2]]) { const key = a + '/' + b; if (a < 1 || b < 1 || seen.has(key)) continue; seen.add(key); opts.push({ html: frac(a, b), ok: opts.length === 0 }); if (opts.length === 4) break; }
      return { text: 'איזה שבר מתאר את החלק ש<b>לא</b> צבוע בציור?', svg: shape === 'pie' ? pieSvg(n, k) : barSvg(n, k), options: opts,
        hints: ['המכנה אומר לכמה חלקים שווים חילקו את השלם.', 'שימי לב: שואלים על החלקים שלא צבועים.', `יש ${n} חלקים בסך הכול, ו-${k} מהם צבועים. כמה לא צבועים?`],
        solution: `השלם מחולק ל-${n} חלקים שווים. ${k} צבועים, ולכן ${eq(`${n} − ${k} = ${n - k}`)} לא צבועים. התשובה: ${eq(`${n - k}/${n}`)}.` };
  }},
{ id:'fc5', topic:'fractions', level:1, type:'num', make(r){
      const d = r.pick([3, 4, 5, 6]), w = r.int(2, 5), k = r.int(1, d - 1), n = w * d + k;
      return { text: `כמה <b>שלמים</b> יש בשבר ${frac(n, d)}?`, answer: w,
        hints: [`כל ${d} חלקים של ${eq(`1/${d}`)} הם שלם אחד.`, `כמה פעמים נכנס ${d} בתוך ${n}?`, `חשבי: ${eq(`${n} : ${d}`)}. המנה היא מספר השלמים, והשארית היא החלקים שנשארו.`],
        solution: `${eq(`${n} : ${d} = ${w}`)} ושארית ${k}. בשבר יש ${w} שלמים, ועוד ${eq(`${k}/${d}`)}.` };
  }},
{ id:'fc3', topic:'fractions', level:2, type:'mc', make(r){
      const sameDen = r.pick([true, false]); let fr;
      if (sameDen) { const d = r.pick([7, 8, 9, 10, 12]); fr = r.shuffle(Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, 3).map(a => [a, d]); }
      else { const a = r.int(1, 3); fr = r.shuffle([3, 4, 5, 6, 8, 9, 10, 12].filter(d => d > a)).slice(0, 3).map(d => [a, d]); }
      const sorted = fr.slice().sort((x, y) => x[0] / x[1] - y[0] / y[1]); const show = (arr: number[][]) => `<span class="ltr" dir="ltr">${arr.map(f => frac(f[0], f[1])).join(' , ')}</span>`;
      return { text: `סדרי את השברים <b>מהקטן לגדול</b>, משמאל לימין:<br>${show(fr)}<br>איזה סידור נכון?`,
        options: [sorted, sorted.slice().reverse(), [sorted[1], sorted[0], sorted[2]], [sorted[0], sorted[2], sorted[1]]].map((arr, i) => ({ html: show(arr), ok: i === 0 })),
        hints: [sameDen ? 'לכל השברים אותו מכנה, אז החלקים באותו גודל.' : 'לכל השברים אותו מונה, אז לוקחים אותו מספר חלקים.', sameDen ? 'השבר עם המונה הקטן ביותר הוא הקטן ביותר.' : 'ככל שהמכנה גדול יותר, כל חלק קטן יותר. לכן השבר עם המכנה הגדול ביותר הוא הקטן ביותר.', 'מצאי קודם את השבר הקטן ביותר, ואחר כך את הגדול ביותר.'],
        solution: `${sameDen ? 'המכנים שווים, ולכן מסדרים לפי המונים, מהקטן לגדול' : 'המונים שווים, ולכן השבר עם המכנה הגדול ביותר הוא הקטן ביותר'}: ${sorted.map(f => eq(`${f[0]}/${f[1]}`)).join(' , ')}.` };
  }},
{ id:'fc4', topic:'fractions', level:2, type:'num', small: 'ported as is: a short fixed list', notebook:true, make(r){
      const [whole, one, N, unit, list] = r.pick([['שעה', 'בשעה אחת', 60, 'דקות', [[1, 4], [3, 4], [2, 3], [5, 6], [3, 5], [7, 10]]], ['מטר', 'במטר אחד', 100, 'סנטימטרים', [[1, 4], [3, 4], [2, 5], [3, 10], [7, 10], [4, 5]]], ['קילוגרם', 'בקילוגרם אחד', 1000, 'גרם', [[1, 4], [3, 4], [2, 5], [3, 10], [7, 10], [3, 5]]]]);
      const [k, d] = r.pick(list);
      return { text: `כמה ${unit} יש ב-${frac(k, d)} ${whole}?`, answer: N / d * k,
        hints: [`${one} יש ${fmt(N)} ${unit}.`, `קודם מצאי כמה זה ${frac(1, d)}: ${eq(`${fmt(N)} : ${d}`)}.`, `${k === 1 ? 'זאת כבר התשובה.' : `עכשיו כפלי ב-${k}, כי צריך ${k} חלקים כאלה.`}`],
        solution: `${one} יש ${fmt(N)} ${unit}. ${eq(`${fmt(N)} : ${d} = ${N / d}`)}${k === 1 ? '' : `, ואז ${eq(`${N / d} × ${k} = ${N / d * k}`)}`}. התשובה: ${fmt(N / d * k)} ${unit}.` };
  }},
{ id:'fc6', topic:'fractions', level:2, type:'frac', make(r){
      const d = r.pick([7, 8, 9, 10, 12]), a = r.int(1, d - 3), c = r.int(a + 2, d - 1);
      return { text: `איזה שבר חסר?<br><span class="ltr" dir="ltr">${frac(a, d)} + ___ = ${frac(c, d)}</span>`, answer: [c - a, d],
        hints: ['המכנים זהים, אז החלקים באותו גודל.', `היו ${a} חלקים, ואחרי החיבור יש ${c}. כמה חלקים נוספו?`, `חשבי: ${eq(`${c} − ${a}`)}. זה המונה. המכנה נשאר ${d}.`],
        solution: `${eq(`${c} − ${a} = ${c - a}`)}, ולכן השבר החסר הוא ${eq(`${c - a}/${d}`)}. בדיקה: ${eq(`${a}/${d} + ${c - a}/${d} = ${c}/${d}`)}.` };
  }},
{ id:'fc7', topic:'fractions', level:2, type:'mc', make(r){
      const W = r.int(2, 3), d = r.pick([4, 5, 6, 8]), b = r.int(1, d - 1), k = d - b; const seen = new Set(), opts = [];
      for (const [w, n] of [[W - 1, k], [W, k], [W - 1, b], [W, b], [W - 1, k + 1 < d ? k + 1 : k - 1], [W + 1, k]]) { if (w < 1 || n < 1 || n >= d || seen.has(w + ' ' + n)) continue; seen.add(w + ' ' + n); opts.push({ html: mixed(w, n, d), ok: opts.length === 0 }); if (opts.length === 4) break; }
      return { text: `חשבי:<br><span class="ltr" dir="ltr">${W} − ${frac(b, d)} =</span>`, options: opts,
        hints: ['כדי לחסר שבר ממספר שלם, פורטים שלם אחד לחלקים.', `שלם אחד הוא ${eq(`${d}/${d}`)}. אז ${W} שווה ל-${W - 1} שלמים ועוד ${eq(`${d}/${d}`)}.`, `עכשיו חסרי: ${eq(`${d}/${d} − ${b}/${d}`)}. השלמים שנשארו לא משתנים.`],
        solution: `פורטים שלם אחד: ${W} שווה ל-${W - 1} ועוד ${eq(`${d}/${d}`)}. ${eq(`${d}/${d} − ${b}/${d} = ${k}/${d}`)}. התשובה: ${W - 1} שלמים ועוד ${eq(`${k}/${d}`)}.` };
  }},
{ id:'fc8', topic:'fractions', level:3, type:'mc', notebook:true, make(r){
      const d = r.pick([4, 5, 6, 8]), W1 = r.int(3, 5), a = r.int(1, d - 2), W2 = r.int(1, W1 - 2), b = r.int(a + 1, d - 1); const R = W1 - W2 - 1, k = d + a - b;
      const [story, ask] = r.pick([[`לסבתא היה סרט באורך ${mixed(W1, a, d)} מטרים. היא גזרה ממנו ${mixed(W2, b, d)} מטרים כדי לקשור מתנה.`, 'כמה מטרים של סרט נשארו לסבתא?'], [`בקנקן היו ${mixed(W1, a, d)} ליטרים של מיץ. הילדים שתו ${mixed(W2, b, d)} ליטרים.`, 'כמה ליטרים של מיץ נשארו בקנקן?'], [`המסלול כולו הוא באורך ${mixed(W1, a, d)} קילומטרים. המטיילים כבר הלכו ${mixed(W2, b, d)} קילומטרים.`, 'כמה קילומטרים נשארו להם ללכת?']]);
      const seen = new Set(), opts = [];
      for (const [w, n] of [[R, k], [R + 1, k], [R + 1, b - a], [R, b - a], [R + 2, k], [R + 1, k > 1 ? k - 1 : k + 1]]) { if (w < 1 || n < 1 || n >= d || seen.has(w + ' ' + n)) continue; seen.add(w + ' ' + n); opts.push({ html: mixed(w, n, d), ok: opts.length === 0 }); if (opts.length === 4) break; }
      return { text: `${story}<br>${ask}`, options: opts,
        hints: ['"נשארו" אומר שמחסרים את המספר הקטן מהמספר הגדול.', `אי אפשר להוריד ${b} חלקים מ-${a} חלקים, אז פורטים שלם אחד: ${W1} שלמים ועוד ${eq(`${a}/${d}`)} הם ${W1 - 1} שלמים ועוד ${eq(`${d + a}/${d}`)}.`, `עכשיו חסרי שלמים משלמים ושברים משברים: ${eq(`${W1 - 1} − ${W2}`)} וגם ${eq(`${d + a}/${d} − ${b}/${d}`)}.`],
        solution: `פורטים שלם אחד: ${W1 - 1} שלמים ועוד ${eq(`${d + a}/${d}`)}. השלמים: ${eq(`${W1 - 1} − ${W2} = ${R}`)}. השברים: ${eq(`${d + a}/${d} − ${b}/${d} = ${k}/${d}`)}. התשובה: ${R} שלמים ועוד ${eq(`${k}/${d}`)}.` };
  }},
/* ---- שברים פשוטים ---- */
  { id:'xf1', topic:'fractions', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const d = r.pick([3, 4, 5, 6]), w = r.int(1, 2), k = r.int(1, d - 1), n = w * d + k; const seen = new Set(), opts = [];
      for (const [W, K] of [[w, k], [w + 1, k], [w, d - k], [k, w], [w, k + 1 < d ? k + 1 : k - 1], [w + 1, d - k]]) { if (W < 1 || K < 1 || K >= d || seen.has(W + ' ' + K)) continue; seen.add(W + ' ' + K); opts.push({ html: mixed(W, K, d), ok: opts.length === 0 }); if (opts.length === 4) break; }
      return { text: `כל מלבן בציור הוא שלם אחד שמחולק לחלקים שווים. בציור צבועים ${frac(n, d)}.<br>איזה מספר מעורב שווה ל-${frac(n, d)}?`, svg: wholesSvg(d, n), options: opts,
        hints: ['ספרי כמה מלבנים צבועים במלואם. אלה השלמים.', `כל ${d} חלקים הם שלם אחד.`, 'עכשיו ספרי כמה חלקים צבועים במלבן האחרון, זה שלא מלא.'],
        solution: `${w === 1 ? 'מלבן אחד צבוע במלואו' : `${w} מלבנים צבועים במלואם`}, ובמלבן האחרון ${k === 1 ? 'צבוע חלק אחד' : `צבועים ${k} חלקים`} מתוך ${d}. ${eq(`${n}/${d}`)} שווה ל-${w === 1 ? 'שלם אחד' : w + ' שלמים'} ועוד ${eq(`${k}/${d}`)}.` };
  }},
{ id:'xf4', topic:'fractions', level:2, type:'mc', make(r){
      const byOne = r.pick([true, false]); let big, small, why;
      if (byOne) { const d1 = r.pick([2, 3, 4, 5, 7]); big = [d1 + r.int(1, 3), d1]; const d2 = r.pick([5, 6, 8, 9, 10]); small = [d2 - r.int(1, 2), d2]; why = `${eq(`${big[0]}/${big[1]}`)} גדול מ-1 כי המונה גדול מהמכנה, ו-${eq(`${small[0]}/${small[1]}`)} קטן מ-1.`; }
      else { const d1 = r.pick([5, 7, 9, 10, 12]); big = [Math.floor(d1 / 2) + r.int(2, 3), d1]; if (big[0] >= d1) big[0] = d1 - 1; const d2 = r.pick([7, 8, 9, 10, 12]); small = [Math.ceil(d2 / 2) - r.int(2, 3), d2]; why = `${eq(`${big[0]}/${big[1]}`)} גדול מחצי, כי ${big[0]} הוא יותר מחצי של ${big[1]}. ${eq(`${small[0]}/${small[1]}`)} קטן מחצי, כי ${small[0]} הוא פחות מחצי של ${small[1]}.`; }
      const flip = r.pick([true, false]); const [L, R] = flip ? [small, big] : [big, small];
      return { text: `איזה סימן מתאים בין שני השברים?<br><span class="ltr" dir="ltr">${frac(L[0], L[1])} ___ ${frac(R[0], R[1])}</span>`, options: SIGN_OPTS(flip ? '<' : '>'),
        hints: [byOne ? 'השווי כל אחד מהשברים ל-1.' : 'השווי כל אחד מהשברים לחצי.', byOne ? 'שבר שהמונה שלו גדול מהמכנה הוא גדול מ-1. שבר שהמונה שלו קטן מהמכנה הוא קטן מ-1.' : 'שבר גדול מחצי כשהמונה שלו הוא יותר מחצי של המכנה.', 'הפה הפתוח של הסימן פונה תמיד לשבר הגדול.'],
        solution: `${why} לכן ${eq(`${L[0]}/${L[1]} ${flip ? '<' : '>'} ${R[0]}/${R[1]}`)}.` };
  }},
{ id:'xf5', topic:'fractions', level:2, type:'num', make(r){
      const [k, d] = r.pick([[3, 5], [2, 5], [3, 4], [2, 3], [5, 6], [4, 5], [3, 8]]); const N = d * r.int(3, 7);
      const [a, b] = r.pick([[`בכיתה ${N} תלמידים.`, 'מהם הלכו לשיעור מחשב. כמה תלמידים הלכו לשיעור מחשב?'], [`בחוג ריקוד יש ${N} ילדים.`, 'מהם בנות. כמה בנות יש בחוג?'], [`על המדף יש ${N} ספרים.`, 'מהם ספרי הרפתקאות. כמה ספרי הרפתקאות יש על המדף?']]);
      return { text: `${a} ${frac(k, d)} ${b}`, answer: N / d * k,
        hints: [`קודם מוצאים כמה זה ${frac(1, d)} מ-${N}: מחלקים ב-${d}.`, `${eq(`${N} : ${d} = ${N / d}`)}.`, `עכשיו צריך ${k} חלקים כאלה: כופלים ב-${k}.`],
        solution: `${eq(`${N} : ${d} = ${N / d}`)}, ואז ${eq(`${N / d} × ${k} = ${N / d * k}`)}.` };
  }},
{ id:'xf6', topic:'fractions', level:3, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const d = r.pick([3, 4, 6]); const N = r.pick({ 3: [10, 14, 20], 4: [10, 18, 22], 6: [10, 15, 20] }[d]!); const [kid, animal] = r.pick([['רועי', 'ברווזים'], ['נועה', 'ארנבות'], ['תומר', 'תרנגולות']]);
      return { text: `בפינת החי יש ברווזים, ארנבות ותרנגולות. בסך הכול יש שם ${N} בעלי חיים.<br>${kid} ${kid === 'נועה' ? 'אמרה' : 'אמר'}: "${frac(1, d)} מבעלי החיים בפינת החי הם ${animal}."<br>איך אפשר לדעת ש${kid} ${kid === 'נועה' ? 'טעתה' : 'טעה'}?`,
        options: [`כי אי אפשר לחלק ${N} בעלי חיים ל-${d} קבוצות שוות בלי שארית`, `כי ${frac(1, d)} הוא שבר קטן מדי בשביל ${N} בעלי חיים`, 'כי יש שם שלושה סוגים של בעלי חיים, ולא רק סוג אחד', `כי ${N} הוא מספר זוגי`].map((t, i) => ({ html: t, ok: i === 0 })),
        hints: [`כדי למצוא ${frac(1, d)} מכמות, מחלקים אותה ל-${d} חלקים שווים.`, `נסי לחלק: ${eq(`${N} : ${d}`)}. מה יוצא?`, 'מספר של בעלי חיים חייב להיות מספר שלם. אין חצי ברווז.'],
        solution: `${eq(`${N} : ${d}`)} לא יוצא מספר שלם (נשארת שארית ${N % d}). מספר בעלי החיים חייב להיות שלם, ולכן זה לא ייתכן.` };
  }},
{ id:'xf8', topic:'fractions', level:2, type:'num', make(r){
      const [a, b] = r.pick([[2, 3], [3, 4], [1, 2], [2, 5], [3, 5], [1, 3], [1, 4]]); const m = r.pick([2, 3, 4]), m2 = r.pick([2, 3, 4, 5, 6].filter(x => x !== m)); const top = r.pick([true, false]); const up = r.pick([true, false]);
      const L = up ? [a, b] : [a * m, b * m], R = up ? [a * m2, b * m2] : [a, b]; const ans = top ? R[0] : R[1];
      return { text: `השלימי את המספר החסר, כך שהשברים יהיו שווים:<br><span class="ltr" dir="ltr">${frac(L[0], L[1])} = ${top ? frac('?', R[1]) : frac(R[0], '?')}</span>`, answer: ans,
        hints: ['שברים שווים מקבלים כשכופלים או מחלקים את המונה ואת המכנה באותו מספר.', top ? `מה קרה למכנה? מ-${L[1]} הוא הפך ל-${R[1]}. ${up ? 'בכמה כפלו' : 'בכמה חילקו'} אותו?` : `מה קרה למונה? מ-${L[0]} הוא הפך ל-${R[0]}. ${up ? 'בכמה כפלו' : 'בכמה חילקו'} אותו?`, 'עשי את אותה פעולה בדיוק גם בחלק השני של השבר.'],
        solution: up ? `כופלים את המונה ואת המכנה ב-${m2}: ${eq(`${L[0]}/${L[1]} = ${R[0]}/${R[1]}`)}.` : `מחלקים את המונה ואת המכנה ב-${m}: ${eq(`${L[0]}/${L[1]} = ${R[0]}/${R[1]}`)}.` };
  }},
{ id:'xf9', topic:'fractions', level:2, type:'num', make(r){
      const d = r.pick([4, 5, 6, 8]), a = r.int(1, d - 1), w = r.int(1, 3);
      return { text: `פתרי:<br><span class="ltr" dir="ltr">${w} ${frac(a, d)} + ${frac(d - a, d)} =</span>`, answer: w + 1,
        hints: ['המכנים זהים, אז מחברים את המונים. השלם נשאר בצד.', `${eq(`${a}/${d} + ${d - a}/${d} = ${d}/${d}`)}. מה מיוחד בשבר הזה?`, `${eq(`${d}/${d}`)} הוא שלם אחד. הוסיפי אותו לשלמים שכבר יש.`],
        solution: `${eq(`${a}/${d} + ${d - a}/${d} = ${d}/${d}`)}, וזה שלם אחד. ${eq(`${w} + 1 = ${w + 1}`)}.` };
  }},
{ id:'xf10', topic:'fractions', level:3, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [f1, f2, res, why] = r.pick([[[1, 2], [3, 4], 2, 'חצי שעה ועוד חצי שעה הן בדיוק שעה, ושלושה רבעים הם יותר מחצי.'], [[1, 4], [1, 2], 0, 'רבע שעה קטן מחצי שעה, וחצי ועוד פחות מחצי הם פחות משלם.'], [[1, 2], [2, 4], 1, 'שני רבעים שווים לחצי, וחצי ועוד חצי הם בדיוק שלם.'], [[1, 4], [3, 4], 1, 'רבע ועוד שלושה רבעים הם ארבעה רבעים, כלומר בדיוק שלם.'], [[2, 3], [1, 2], 2, 'שני שלישים הם יותר מחצי, וחצי ועוד יותר מחצי הם יותר משלם.'], [[1, 3], [1, 2], 0, 'שליש קטן מחצי, וחצי ועוד פחות מחצי הם פחות משלם.']]);
      const [kid, s1, s2] = r.pick([['נדב', 'מדעים', 'מתמטיקה'], ['מיכל', 'אנגלית', 'מדעים'], ['יואב', 'מתמטיקה', 'אנגלית']]); const v = kid === 'מיכל' ? 'הקדישה' : 'הקדיש';
      return { text: `${kid} ${v} ${frac(f1[0], f1[1])} שעה לשיעורי הבית ב${s1}, ו-${frac(f2[0], f2[1])} שעה לשיעורי הבית ב${s2}.<br>כמה זמן ${v} ${kid} לשיעורי הבית בשני המקצועות יחד?`,
        options: ['פחות משעה', 'בדיוק שעה', 'יותר משעה'].map((t, i) => ({ html: t, ok: i === res })),
        hints: ['לא חייבים לחשב במדויק. השווי כל שבר לחצי שעה.', 'חצי שעה ועוד חצי שעה הן בדיוק שעה אחת.', 'אם אחד השברים הוא חצי, בדקי אם השבר השני גדול מחצי, קטן מחצי או שווה לחצי.'],
        solution: why };
  }},
{ id:'xf11', topic:'fractions', level:2, type:'mc', make(r){
      const [d1, d2] = r.shuffle([3, 4, 5, 6, 8]).slice(0, 2); const [k1, k2] = r.pick([['רון', 'דפנה'], ['עומר', 'שירה'], ['איתי', 'מאיה']]); const win = d1 < d2 ? k1 : k2; const sm = Math.min(d1, d2), bg = Math.max(d1, d2);
      return { text: `${k1} ו${k2} קוראים את אותו ספר. ${k1} קרא ${frac(1, d1)} מהספר, ו${k2} קראה ${frac(1, d2)} מהספר.<br>מי קרא יותר, ולמה?`,
        options: [`${win}, כי כשמחלקים את הספר ל-${sm} חלקים, כל חלק גדול יותר מאשר כשמחלקים ל-${bg}`, `${win === k1 ? k2 : k1}, כי ${bg} גדול מ-${sm}`, 'שניהם קראו אותו דבר, כי שניהם קראו חלק אחד', 'אי אפשר לדעת בלי לדעת כמה עמודים יש בספר'].map((t, i) => ({ html: t, ok: i === 0 })),
        hints: ['בשני השברים המונה הוא 1. כל אחד קרא חלק אחד.', 'השאלה היא איזה חלק גדול יותר.', 'ככל שמחלקים שלם ליותר חלקים, כל חלק קטן יותר.'],
        solution: `${eq(`1/${sm}`)} גדול מ-${eq(`1/${bg}`)}, כי כשמחלקים לפחות חלקים כל חלק גדול יותר. לכן ${win} קרא${win === k2 ? 'ה' : ''} יותר.` };
  }},
{ id:'xf12', topic:'fractions', level:3, type:'num', small: 'ported as is: a short fixed list', make(r){
      const w = r.int(2, 4), h = r.int(1, 2), d = r.pick([2, 3, 4]); const A = w * h;
      return { text: `השטח הצבוע בציור הוא ${frac(1, d)} מהשטח של צורה שלמה.<br>מהו השטח של <b>הצורה השלמה</b>? כתבי את התשובה בסמ"ר.`, svg: gridAreaSvg(w, h), answer: A * d,
        hints: ['קודם ספרי כמה משבצות צבועות. זה השטח של החלק הצבוע.', `החלק הצבוע הוא חלק אחד מתוך ${d} חלקים שווים של הצורה השלמה.`, `הצורה השלמה גדולה פי ${d} מהחלק הצבוע.`],
        solution: `השטח הצבוע הוא ${A} סמ"ר. הוא ${eq(`1/${d}`)} מהצורה השלמה, ולכן השטח שלה הוא ${eq(`${A} × ${d} = ${A * d}`)} סמ"ר.` };
  }},
{ id:'xf13', topic:'fractions', level:3, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const m = r.int(1, 3), b = r.pick([10, 20]), a = b * m; const d = 2 * (m + 1);
      return { text: `אורית סרטטה משולש על דף בצורת מלבן, וצבעה אותו.<br>איזה חלק מהשטח של הדף צבעה אורית?`, svg: triRectSvg(a, b), options: [d, d / 2, d + 2, m + 2 === d / 2 ? d + 4 : m + 2].filter((v, i, arr) => arr.indexOf(v) === i).map(v => ({ html: `${frac(1, v)} משטח הדף`, ok: v === d })),
        hints: [`הקו הישר מחלק את הדף לשני חלקים: ${a} ס"מ ו-${b} ס"מ. איזה חלק מהדף הוא החלק של ${b} הסנטימטרים?`, `הרוחב של כל הדף הוא ${a + b} ס"מ, ולכן החלק הזה הוא ${eq(`1/${m + 1}`)} מהדף.`, 'האלכסון מחלק את החלק הזה לשני משולשים שווים. המשולש הצבוע הוא חצי ממנו.'],
        solution: `החלק של ${b} הסנטימטרים הוא ${eq(`1/${m + 1}`)} מהדף. המשולש הצבוע הוא חצי ממנו, כלומר ${eq(`1/${d}`)} משטח הדף.` };
  }},
];
