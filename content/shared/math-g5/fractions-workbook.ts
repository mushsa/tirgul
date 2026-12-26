import type { Kind } from '../../../src/engine/types.ts';
import { barSvg, line02Svg } from '../figures.ts';
import { eq, frac, gcd, ltr, mixed } from '../format.ts';
import { SIGN_OPTS, signOf } from './common.ts';

export const fractionsWorkbook: Kind[] = [
/* ---- הרחבה וצמצום של שברים ---- */
  { id:'bf1', topic:'fractions', level:2, type:'num', make(r){
      const [a, b] = r.pick([[1, 3], [2, 3], [3, 5], [1, 2], [3, 4], [2, 5], [1, 4]]); const ms = r.shuffle([2, 3, 4, 6, 10]).slice(0, 3); const forms = [[a * ms[0], b * ms[0]], [a * ms[1], b * ms[1]], [a, b], [a * ms[2], b * ms[2]]]; const hole = r.int(1, 3), top = r.pick([true, false]);
      const show = forms.map((f, i) => i === hole ? (top ? frac('?', f[1]) : frac(f[0], '?')) : frac(f[0], f[1])).join(' = ');
      return { text: `השלימי את המספר החסר, כך שכל השברים יהיו שווים:<br><span class="ltr" dir="ltr">${show}</span>`, answer: top ? forms[hole][0] : forms[hole][1],
        hints: ['כל השברים בשרשרת שווים זה לזה. אפשר להשוות את השבר החסר לכל אחד מהם.', 'בחרי שבר נוח מהשרשרת, ובדקי: במה כפלו או חילקו כדי להגיע לשבר החסר?', 'את אותה פעולה עושים גם במונה וגם במכנה.'], solution: `כל השברים שווים ל-${eq(`${a}/${b}`)}. השבר החסר הוא ${eq(`${forms[hole][0]}/${forms[hole][1]}`)}.` };
  }},
{ id:'bf2', topic:'fractions', level:2, type:'mc', make(r){
      const [a, b] = r.pick([[2, 3], [3, 4], [5, 6], [1, 2], [3, 5], [4, 5], [2, 5]]); const m = r.pick([2, 3, 4]), k = r.pick([-1, 0, 0, 1]); const L = [a * m + k, b * m], R = [a, b]; const flip = r.pick([true, false]); const [P, Q] = flip ? [R, L] : [L, R]; const s = signOf(P[0] * Q[1], Q[0] * P[1]);
      return { text: `היעזרי בהרחבה או בצמצום, והשלימי את הסימן המתאים:<br><span class="ltr" dir="ltr">${frac(P[0], P[1])} &nbsp;☐&nbsp; ${frac(Q[0], Q[1])}</span>`, options: SIGN_OPTS(s),
        hints: ['כדי להשוות שברים, נוח שיהיה להם אותו מכנה.', `הרחיבי את ${eq(`${a}/${b}`)} ב-${m}, כך שהמכנה יהיה ${b * m}.`, 'כשהמכנים שווים, השבר עם המונה הגדול יותר הוא הגדול.'], solution: `${eq(`${a}/${b} = ${a * m}/${b * m}`)}. ${k === 0 ? 'השברים שווים' : `משווים את ${eq(`${L[0]}/${L[1]}`)} ל-${eq(`${a * m}/${b * m}`)}`}: ${eq(`${P[0]}/${P[1]} ${s} ${Q[0]}/${Q[1]}`)}.` };
  }},
{ id:'bf3', topic:'fractions', level:2, type:'num', make(r){
      const [a, b] = r.pick([[2, 5], [1, 2], [1, 3], [2, 3], [3, 4], [14, 15], [3, 5], [5, 6], [3, 7]]); const m = r.pick([2, 3, 4, 5, 6, 10]); const top = r.pick([true, false]);
      return { text: `צמצמי את השבר ${frac(a * m, b * m)} <b>ככל האפשר</b>.<br>מהו ${top ? '<b>המונה</b>' : '<b>המכנה</b>'} של השבר המצומצם?`, answer: top ? a : b,
        hints: ['צמצום: מחלקים את המונה ואת המכנה באותו מספר.', `חפשי מספר שגם ${a * m} וגם ${b * m} מתחלקים בו.`, 'אחרי הצמצום בדקי שוב: אולי אפשר לצמצם עוד פעם.'], solution: `מחלקים את המונה ואת המכנה ב-${m}: ${eq(`${a * m}/${b * m} = ${a}/${b}`)}. אי אפשר לצמצם יותר.` };
  }},
{ id:'bf4', topic:'fractions', level:1, type:'num', make(r){
      const [a, b] = r.pick([[2, 5], [3, 7], [1, 4], [2, 3], [3, 4], [5, 8], [4, 9]]); const m = r.pick([2, 3, 4, 5, 6, 10]); const down = r.pick([true, false]);
      return { text: down ? `כתבי את המספר שחילקו בו את המונה ואת המכנה:<br><span class="ltr" dir="ltr">${frac(a * m, b * m)} = ${frac(a, b)}</span>` : `פי כמה גדלו המונה והמכנה?<br><span class="ltr" dir="ltr">${frac(a, b)} = ${frac(a * m, b * m)}</span>`, answer: m,
        hints: [down ? 'בצמצום מחלקים את המונה ואת המכנה באותו מספר.' : 'בהרחבה כופלים את המונה ואת המכנה באותו מספר.', `הסתכלי על המונים: ${down ? `${a * m} חלקי כמה נותן ${a}?` : `${a} כפול כמה נותן ${a * m}?`}`, 'בדקי שאותו מספר מתאים גם למכנים.'], solution: down ? `${eq(`${a * m} : ${m} = ${a}`)} וגם ${eq(`${b * m} : ${m} = ${b}`)}. חילקו ב-${m}.` : `${eq(`${a} × ${m} = ${a * m}`)} וגם ${eq(`${b} × ${m} = ${b * m}`)}. גדלו פי ${m}.` };
  }},
{ id:'bf5', topic:'fractions', level:1, type:'num', make(r){
      const [a, b] = r.pick([[3, 7], [5, 8], [7, 10], [2, 9], [4, 5], [5, 6], [3, 8]]); const m = r.pick([2, 3, 4, 5]); const top = r.pick([true, false]);
      return { text: `הרחיבי את השבר ${frac(a, b)} באמצעות כפל המונה והמכנה ב-${m}.<br>מהו ${top ? '<b>המונה</b>' : '<b>המכנה</b>'} של השבר שהתקבל?`, answer: top ? a * m : b * m,
        hints: ['בהרחבה כופלים גם את המונה וגם את המכנה באותו מספר.', `המונה: ${eq(`${a} × ${m}`)}. המכנה: ${eq(`${b} × ${m}`)}.`, 'השבר החדש שווה לשבר המקורי, רק החלקים קטנים יותר ויש יותר מהם.'], solution: eq(`${a}/${b} = ${a * m}/${b * m}`) + '.' };
  }},
{ id:'bf6', topic:'fractions', level:2, type:'num', make(r){
      const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5]]); const m1 = r.pick([2, 3, 4, 5]), m2 = r.pick([2, 3, 4, 5, 6].filter(x => x !== m1)); const askFirst = r.pick([true, false]);
      return { text: `לפניך שרשרת של צמצום ואחריו הרחבה:<br><span class="ltr" dir="ltr">${frac(a * m1, b * m1)} → ${frac(a, b)} → ${frac(a * m2, b * m2)}</span><br>${askFirst ? 'במה <b>צמצמו</b> בצעד הראשון?' : 'במה <b>הרחיבו</b> בצעד השני?'}`, answer: askFirst ? m1 : m2,
        hints: ['בצמצום מחלקים את המונה ואת המכנה באותו מספר. בהרחבה כופלים.', askFirst ? `${a * m1} חלקי כמה נותן ${a}?` : `${a} כפול כמה נותן ${a * m2}?`, 'בדקי שהמספר מתאים גם למכנה.'], solution: `צמצמו ב-${m1}: ${eq(`${a * m1}/${b * m1} = ${a}/${b}`)}. הרחיבו ב-${m2}: ${eq(`${a}/${b} = ${a * m2}/${b * m2}`)}.` };
  }},
{ id:'bf7', topic:'fractions', level:2, type:'multi', make(r){
      const n = r.pick([4, 3, 6]); const pool = n === 4 ? [[8, 12, 1], [12, 16, 1], [4, 8, 1], [16, 20, 1], [5, 8, 0], [10, 16, 0], [9, 12, 0], [6, 20, 0], [8, 14, 0]] : n === 3 ? [[6, 9, 1], [9, 12, 1], [3, 15, 1], [12, 21, 1], [6, 8, 0], [9, 10, 0], [5, 12, 0], [3, 8, 0], [10, 15, 0]] : [[6, 12, 1], [12, 18, 1], [18, 24, 1], [6, 30, 1], [6, 8, 0], [9, 12, 0], [4, 18, 0], [10, 12, 0], [3, 6, 0]];
      const yes = r.shuffle(pool.filter(p => p[2])).slice(0, r.int(2, 3)), no = r.shuffle(pool.filter(p => !p[2])).slice(0, 5 - yes.length);
      return { text: `סמני את <b>כל</b> השברים שאפשר לצמצם ב-${n}.`, options: r.shuffle([...yes, ...no]).map(p => ({ html: `<span class="ltr" dir="ltr">${frac(p[0], p[1])}</span>`, ok: !!p[2] })),
        hints: [`אפשר לצמצם ב-${n} רק אם גם המונה וגם המכנה מתחלקים ב-${n}.`, 'בדקי כל שבר: קודם את המונה, אחר כך את המכנה.', 'יש יותר משבר אחד נכון.'], solution: `אפשר לצמצם ב-${n}: ${yes.map(p => eq(`${p[0]}/${p[1]}`)).join(', ')}. בשאר השברים המונה או המכנה לא מתחלקים ב-${n}.` };
  }},
{ id:'bf8', topic:'fractions', level:3, type:'multi', make(r){
      const d = r.pick([28, 24, 30, 36]); const divs = []; for (let i = 2; i < d; i++) if (d % i === 0) divs.push(i); const yes = r.shuffle(divs).slice(0, 3), no = r.shuffle([5, 8, 9, 11, 16, 18, 20, 21, 25].filter(x => d % x !== 0 && x < d)).slice(0, 3);
      return { text: `לשבר מסוים יש מכנה ${d}. צמצמו את השבר.<br>סמני את <b>כל</b> המספרים שיכולים להיות המכנה של השבר אחרי הצמצום.`, options: r.shuffle([...yes, ...no]).map(x => ({ html: ltr(String(x)), ok: yes.includes(x) })),
        hints: ['בצמצום מחלקים את המכנה במספר שלם.', `לכן המכנה החדש חייב להיות מספר ש-${d} מתחלק בו.`, `בדקי כל מספר: האם ${d} מתחלק בו בלי שארית?`], solution: `${d} מתחלק ב-${yes.slice().sort((x, y) => x - y).join(', ')}, ולכן הם יכולים להיות המכנה אחרי הצמצום. ${d} לא מתחלק ב-${no.slice().sort((x, y) => x - y).join(', ')}.` };
  }},
{ id:'bf9', topic:'fractions', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [a, b, n] = r.pick([[7, 8, 4], [9, 12, 4], [8, 12, 4], [5, 10, 2], [6, 9, 3], [10, 15, 2], [6, 14, 2], [9, 15, 5], [12, 16, 4], [6, 8, 4], [10, 12, 4], [9, 12, 3], [8, 20, 4], [10, 14, 5], [6, 15, 3], [4, 6, 3], [15, 20, 5], [9, 21, 3], [12, 18, 6], [6, 10, 6], [14, 21, 7], [8, 10, 5]]); const can = a % n === 0 && b % n === 0; const badNum = a % n ? a : b, goodNum = a % n === 0 ? a : b % n === 0 ? b : null;
      const opts = can ? [{ html: `כן, כי גם ${a} וגם ${b} מתחלקים ב-${n}`, ok: true }, { html: `לא, כי ${n} קטן מדי`, ok: false }, { html: `לא, כי מותר לצמצם רק במספר ששווה למונה`, ok: false }, { html: 'לא, כי אי אפשר לצמצם שברים שקטנים מ-1', ok: false }]
        : [{ html: `לא, כי ${badNum} לא מתחלק ב-${n}`, ok: true }, { html: goodNum ? `כן, כי ${goodNum} מתחלק ב-${n}` : `כן, כי ${n} קטן מ-${a} ומ-${b}`, ok: false }, { html: `כן, כי גם ${a} וגם ${b} מתחלקים ב-${n}`, ok: false }, { html: 'לא, כי אי אפשר לצמצם שברים שקטנים מ-1', ok: false }];
      return { text: `האם אפשר לצמצם את השבר ${frac(a, b)} ב-${n}?`, options: r.shuffle(opts),
        hints: ['בצמצום מחלקים גם את המונה וגם את המכנה באותו מספר.', `בדקי: האם ${a} מתחלק ב-${n}? האם ${b} מתחלק ב-${n}?`, 'אם אחד מהם לא מתחלק, אי אפשר לצמצם במספר הזה.'], solution: can ? `אפשר: ${eq(`${a}/${b} = ${a / n}/${b / n}`)}.` : `אי אפשר, כי ${badNum} לא מתחלק ב-${n}. בצמצום גם המונה וגם המכנה צריכים להתחלק.` };
  }},
{ id:'bf10', topic:'fractions', level:2, type:'mc', make(r){
      const d = r.pick([12, 10, 16, 20, 18]); const three = r.pick([true, false]); let nums, sub = false; let tries = 0;
      do { nums = three ? [r.int(1, 4), r.int(1, 4), r.int(1, 5)] : [r.int(1, d - 2), r.int(1, d - 2)]; sub = !three && r.pick([true, false]); if (sub && nums[0] <= nums[1]) nums = [Math.max(...nums) + 1, Math.min(...nums)]; tries++; } while (tries < 60 && (() => { const t = sub ? nums[0] - nums[1] : nums.reduce((x, y) => x + y, 0); return t <= 0 || t >= d || gcd(t, d) === 1; })());
      const t = sub ? nums[0] - nums[1] : nums.reduce((x, y) => x + y, 0); const g = gcd(t, d); const good = [t / g, d / g]; const cand = [[t, d * nums.length], [t / g, d], [t, d / g], [t / g + 1, d / g], [t + 1, d]].filter(c => c[0] * good[1] !== good[0] * c[1] && c[0] > 0);
      const seen = new Set(); const bads = cand.filter(c => { const k = c.join('/'); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 3);
      return { text: `פתרי, וכתבי את התוצאה כשבר <b>מצומצם</b>:<br><span class="ltr" dir="ltr">${nums.map(x => frac(x, d)).join(sub ? ' − ' : ' + ')} =</span>`, options: r.shuffle([good, ...bads]).map(c => ({ html: `<span class="ltr" dir="ltr">${frac(c[0], c[1])}</span>`, ok: c === good })),
        hints: [`המכנים שווים, אז ${sub ? 'מחסרים' : 'מחברים'} רק את המונים. המכנה נשאר ${d}.`, `${eq(nums.join(sub ? ' − ' : ' + ') + ' = ' + t)}, כלומר ${eq(`${t}/${d}`)}.`, `עכשיו צמצמי: במה מתחלקים גם ${t} וגם ${d}?`], solution: `${eq(`${nums.map(x => x + '/' + d).join(sub ? ' − ' : ' + ')} = ${t}/${d}`)}. מצמצמים ב-${g}: ${eq(`${t}/${d} = ${good[0]}/${good[1]}`)}.` };
  }},
{ id:'bf11', topic:'fractions', level:3, type:'mc', make(r){
      const d = r.pick([16, 15, 12, 10]); const sub = r.pick([true, false]); let w1, w2, n1, n2, t, tries = 0;
      do { w1 = r.int(2, 5); w2 = r.int(1, sub ? w1 - 1 : 3); n1 = r.int(1, d - 1); n2 = r.int(1, d - 1); t = sub ? n1 - n2 : n1 + n2; tries++; } while (tries < 80 && (t <= 0 || t >= d || gcd(t, d) === 1));
      const w = sub ? w1 - w2 : w1 + w2, g = gcd(t, d); const good = [w, t / g, d / g]; const bads = [[w, t, d * 2], [sub ? w1 + w2 : Math.abs(w1 - w2) || w + 1, t / g, d / g], (t / g + 1 < d / g ? [w, t / g + 1, d / g] : t / g > 1 ? [w, t / g - 1, d / g] : [w, t / g, d / g * 2])];
      return { text: `פתרי, וכתבי את התוצאה כשהשבר <b>מצומצם</b>:<br><span class="ltr" dir="ltr">${w1} ${frac(n1, d)} ${sub ? '−' : '+'} ${w2} ${frac(n2, d)} =</span>`, options: r.shuffle([good, ...bads]).map(c => ({ html: mixed(c[0], c[1], c[2]), ok: c === good })),
        hints: ['פתרי בנפרד את השלמים ובנפרד את השברים.', `שלמים: ${eq(`${w1} ${sub ? '−' : '+'} ${w2} = ${w}`)}. שברים: ${sub ? 'מחסרים' : 'מחברים'} את המונים, והמכנה נשאר ${d}.`, `קיבלת ${eq(`${t}/${d}`)}. עכשיו צמצמי אותו.`], solution: `שלמים: ${eq(`${w1} ${sub ? '−' : '+'} ${w2} = ${w}`)}. שברים: ${eq(`${n1}/${d} ${sub ? '−' : '+'} ${n2}/${d} = ${t}/${d} = ${t / g}/${d / g}`)}. התשובה: ${mixed(w, t / g, d / g)}.` };
  }},
{ id:'bf12', topic:'fractions', level:3, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const k = r.pick([3, 6, 8, 9, 14, 15, 16, 18, 20, 21, 4]); const forms = { 3: [[3, 12], [6, 24]], 4: [[1, 3], [12, 36]], 6: [[1, 2], [18, 36], [12, 24]], 8: [[2, 3], [16, 24]], 9: [[3, 4], [27, 36]], 14: [[7, 6], [28, 24]], 15: [[5, 4], [30, 24]], 16: [[4, 3], [32, 24]], 18: [[3, 2], [9, 6], [36, 24]], 20: [[5, 3], [10, 6]], 21: [[7, 4], [42, 24]] }[k]!;
      const good = r.pick(forms); const wrong = r.shuffle([[k, 24], [12, k], [k + 1, 12], [k - 1, 12], [k, 6]].filter(c => c[1] > 0 && c[0] > 0 && c[0] * 12 !== k * c[1])).slice(0, 3);
      return { text: 'איזה שבר מתאים לנקודה שמסומנת על ישר המספרים?<br>(הישר מחולק ל-12 חלקים שווים בין 0 ל-1, ול-12 חלקים שווים בין 1 ל-2.)', svg: line02Svg(k), options: r.shuffle([good, ...wrong]).map(c => ({ html: `<span class="ltr" dir="ltr">${frac(c[0], c[1])}</span>`, ok: c === good })),
        hints: ['ספרי כמה קפיצות קטנות יש מ-0 עד הנקודה. כל קפיצה היא חלק אחד מתוך 12.', `הנקודה נמצאת ב-${eq(`${k}/12`)}. עכשיו חפשי שבר ששווה לו.`, 'נסי לצמצם או להרחיב כל אחד מהשברים שבתשובות, כך שהמכנה יהיה 12.'], solution: `הנקודה נמצאת ב-${eq(`${k}/12`)}, וזה שווה ל-${eq(`${good[0]}/${good[1]}`)}.` };
  }},
{ id:'bf13', topic:'fractions', level:2, type:'frac', make(r){
      const d = r.pick([12, 10, 15, 16, 18]); let k; do { k = r.int(2, d - 2); } while (gcd(k, d) === 1); const [place, done] = r.pick([['ערוגה', 'שתולה בפרחים'], ['גדר', 'צבועה'], ['חומה', 'בנויה']]);
      return { text: `${frac(k, d)} מה${place} כבר ${done}.<br>איזה חלק מה${place} <b>נותר</b>? כתבי כשבר מצומצם.`, answer: [(d - k) / gcd(d - k, d), d / gcd(d - k, d)],
        hints: [`ה${place} השלמה היא ${eq(`${d}/${d}`)}.`, `חסרי: ${eq(`${d}/${d} − ${k}/${d}`)}.`, 'צמצמי את התוצאה: חלקי את המונה ואת המכנה באותו מספר.'], solution: `${eq(`${d}/${d} − ${k}/${d} = ${d - k}/${d}`)}. אחרי צמצום ב-${gcd(d - k, d)}: ${eq(`${(d - k) / gcd(d - k, d)}/${d / gcd(d - k, d)}`)}.` };
  }},
{ id:'bf14', topic:'fractions', level:3, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const total = r.pick([36, 24, 40, 32]), half = total / 2, quarter = total / 4; const ate = r.pick([total - quarter, total - quarter - 1, half + 2, half, half - 2]); const left = total - ate; const moreHalf = ate > half, leftQuarter = left === quarter;
      const ans = moreHalf && leftQuarter ? 'שניהם צודקים' : moreHalf ? 'רק אלון צודק' : leftQuarter ? 'רק נעמה צודקת' : 'אף אחד מהם לא צודק';
      return { text: `עוגה נחתכה ל-${total} חלקים שווים. הילדים אכלו ${ate} חלקים.<br>אלון אמר: "אכלנו יותר מחצי עוגה."<br>נעמה אמרה: "נותר רבע מהעוגה."<br>מי צודק?`, options: ['רק אלון צודק', 'רק נעמה צודקת', 'שניהם צודקים', 'אף אחד מהם לא צודק'].map(s => ({ html: s, ok: s === ans })),
        hints: [`חצי מהעוגה הוא ${half} חלקים. רבע מהעוגה הוא ${quarter} חלקים.`, `כמה חלקים נותרו? ${eq(`${total} − ${ate}`)}.`, 'בדקי כל משפט בנפרד.'], solution: `אכלו ${ate} חלקים, וחצי הוא ${half}: ${moreHalf ? 'אכלו יותר מחצי, אלון צודק' : 'לא אכלו יותר מחצי, אלון טועה'}. נותרו ${left} חלקים, ורבע הוא ${quarter}: ${leftQuarter ? 'נעמה צודקת' : 'נעמה טועה'}.` };
  }},
{ id:'bf15', topic:'fractions', level:3, type:'num', make(r){
      const [k, d] = r.pick([[2, 12], [3, 12], [2, 10], [4, 12], [3, 15], [2, 8], [6, 9], [4, 10], [8, 12], [6, 15], [4, 16], [6, 8], [10, 12], [9, 12], [4, 14], [6, 16], [10, 15], [6, 18], [8, 20], [9, 15]]); const g = gcd(k, d); const [who, what] = r.pick([['מהחניכים בקבוצה', 'לא הגיעו לפעולה'], ['מהתלמידים בחוג', 'הגיעו באופניים'], ['מהילדים בקייטנה', 'בחרו בחוג שחייה']]); return { text: `${frac(k, d)} ${who} ${what}.<br>מהו מספר הילדים <b>הקטן ביותר</b> שיכול להיות שם?`, answer: d / g, hints: ['מספר הילדים צריך להתאים לשבר, כך שיתקבל מספר שלם של ילדים.', `אפשר לצמצם את ${eq(`${k}/${d}`)} לשבר עם מכנה קטן יותר.`, 'המכנה של השבר המצומצם הוא המספר הקטן ביותר האפשרי.'], solution: `מצמצמים: ${eq(`${k}/${d} = ${k / g}/${d / g}`)}. בקבוצה של ${d / g} ילדים, ${k / g} מהם מתאימים לתיאור. זה המספר הקטן ביותר האפשרי.` };
  }},
{ id:'bf16', topic:'fractions', level:1, type:'num', small: 'ported as is: a short fixed list', make(r){
      const [b, m] = r.pick([[3, 2], [3, 4], [2, 3], [4, 2], [2, 4], [5, 2], [4, 3]]); const a = r.int(1, b - 1);
      return { text: `בפס העליון צבועים ${frac(a, b)}.<br>כמה חלקים צריך לצבוע בפס התחתון, כדי שיהיה צבוע בו <b>אותו חלק</b>?`, svg: `${barSvg(b, a)}<div style="height:10px"></div>${barSvg(b * m, 0)}`, answer: a * m,
        hints: [`הפס התחתון מחולק ל-${b * m} חלקים. כל חלק בפס העליון שווה ל-${m} חלקים בפס התחתון.`, `${eq(`${a}/${b} = ?/${b * m}`)}`, `המכנה גדל פי ${m}, אז גם המונה גדל פי ${m}.`], solution: `${eq(`${a}/${b} = ${a * m}/${b * m}`)}. צריך לצבוע ${a * m} חלקים.` };
  }},
{ id:'bf17', topic:'fractions', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [a1, b1] = r.pick([[8, 10], [6, 8], [9, 12], [4, 6]]); const g = gcd(a1, b1); const base = [a1 / g, b1 / g]; const m = r.pick([2, 3]); const k = r.pick([-1, 1]); const other = [base[0] * m + k, base[1] * m]; const win = k > 0 ? 2 : 1;
      return { text: `במשחק "מלחמת שברים" מנצח מי שיש לו השבר הגדול יותר.<br>אלון קיבל ${frac(a1, b1)} ונעמה קיבלה ${frac(other[0], other[1])}.<br>מי ניצח?`, options: [{ html: 'אלון', ok: win === 1 }, { html: 'נעמה', ok: win === 2 }, { html: 'תיקו, השברים שווים', ok: false }],
        hints: ['כדי להשוות, כדאי להביא את שני השברים לאותו מכנה.', `צמצמי את ${eq(`${a1}/${b1}`)} ואז הרחיבי אותו למכנה ${other[1]}.`, 'כשהמכנים שווים, משווים את המונים.'], solution: `${eq(`${a1}/${b1} = ${base[0]}/${base[1]} = ${base[0] * m}/${base[1] * m}`)}. משווים ל-${eq(`${other[0]}/${other[1]}`)}: ${win === 1 ? 'אלון' : 'נעמה'} ${win === 1 ? 'ניצח' : 'ניצחה'}.` };
  }},
];
