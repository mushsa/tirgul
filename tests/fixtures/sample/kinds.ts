/**
 * Sample kinds, at least one per answer type. They exist so the engine and the
 * checks have real content before the full bank is ported.
 */
import type { Kind } from '../../../src/engine/types.ts';
import { angleSvg, barSvg, pieSvg } from '../../../content/shared/figures.ts';
import { en, fmt, frac, ltr } from '../../../content/shared/format.ts';

const PLACE = ['יחידות', 'עשרות', 'מאות', 'אלפים', 'עשרות האלפים', 'מאות האלפים'];

const numbers: Kind[] = [
  { id: 'sn-value', topic: 'numbers', level: 1, type: 'mc', make(r) {
    const len = r.int(5, 6), at = r.int(0, len - 1), d = r.int(1, 9);
    const others = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d));
    const digits = Array.from({ length: len }, (_, i) => (i === at ? d : others[i]!));
    if (digits[0] === 0) digits[0] = others[len]!;
    const p = len - 1 - at, value = d * 10 ** p, lo = Math.max(0, Math.min(p - r.int(0, 3), 2));
    return {
      text: `מהו הערך של הספרה ${ltr(d)} במספר ${ltr(fmt(Number(digits.join(''))))}?`,
      options: [0, 1, 2, 3].map((k) => d * 10 ** (lo + k)).map((v) => ({ html: ltr(fmt(v)), ok: v === value })),
      hints: ['לכל ספרה יש מקום: יחידות, עשרות, מאות, אלפים. סופרים מימין.',
        `ספרי את המקומות מימין לשמאל. באיזה מקום נמצאת הספרה ${ltr(d)}?`,
        `הספרה נמצאת במקום ה${PLACE[p]}. כפלי אותה בערך המקום.`],
      solution: `הספרה ${ltr(d)} נמצאת במקום ה${PLACE[p]}, ולכן הערך שלה הוא ${ltr(`${d} × ${fmt(10 ** p)} = ${fmt(value)}`)}.`,
    };
  } },
  { id: 'sn-table', topic: 'numbers', level: 1, type: 'num', make(r) {
    const a = r.int(3, 9), b = r.int(3, 12);
    return {
      text: `פתרי: ${ltr(`${a * b} : ${a} = ?`)}`, answer: b,
      hints: ['חילוק הוא הפעולה ההפוכה לכפל.', `חשבי: כמה פעמים ${ltr(a)} נכנס ב-${ltr(a * b)}?`,
        `השלימי את הכפל: ${ltr(`${a} × ? = ${a * b}`)}`],
      solution: `${ltr(`${a} × ${b} = ${a * b}`)}, ולכן ${ltr(`${a * b} : ${a} = ${b}`)}.`,
    };
  } },
  { id: 'sn-series', topic: 'numbers', level: 2, type: 'num', make(r) {
    const step = r.pick([150, 250, 500, 1500, 2500]), start = r.int(10, 90) * 100;
    const s = [0, 1, 2, 3].map((i) => start + i * step);
    return {
      text: `הסדרה גדלה בקפיצות שוות. מהו המספר הבא?<br>${ltr(`${s.slice(0, 3).map(fmt).join(' , ')} , ?`)}`, answer: s[3]!,
      hints: ['בקפיצות שוות מוסיפים בכל פעם את אותו מספר.', 'מצאי בכמה גדל המספר הראשון עד השני. זאת הקפיצה.',
        `הקפיצה היא ${ltr(fmt(step))}. הוסיפי אותה למספר האחרון.`],
      solution: `הקפיצה היא ${ltr(fmt(step))}, ולכן ${ltr(`${fmt(s[2]!)} + ${fmt(step)} = ${fmt(s[3]!)}`)}.`,
    };
  } },
  { id: 'sn-order', topic: 'numbers', level: 2, type: 'num', make(r) {
    const a = r.int(5, 40), b = r.int(2, 9), c = r.int(3, 9);
    return {
      text: `פתרי לפי סדר פעולות החשבון:<br>${ltr(`${a} + ${b} × ${c} = ?`)}`, answer: a + b * c,
      hints: ['יש סדר לפעולות: לא תמיד מתחילים משמאל.', 'כפל וחילוק קודמים לחיבור וחיסור.',
        `קודם ${ltr(`${b} × ${c} = ${b * c}`)}, ואז מוסיפים ${ltr(a)}.`],
      solution: `קודם כפל: ${ltr(`${b} × ${c} = ${b * c}`)}. אחר כך חיבור: ${ltr(`${a} + ${b * c} = ${a + b * c}`)}.`,
    };
  } },
  { id: 'sn-same-result', topic: 'numbers', level: 3, type: 'multi', make(r) {
    const n = r.pick([12, 18, 20, 24, 30, 36, 40, 48, 60]);
    const add = r.int(2, n - 3), k = r.pick([2, 3, 4, 5]), off = r.pick([-2, -1, 1, 2]);
    const divisor = r.pick([2, 3, 4, 6].filter((d) => n % d === 0));
    return {
      text: `סמני את כל התרגילים שהתוצאה שלהם היא ${ltr(n)}.`,
      options: [
        { html: ltr(`${add} + ${n - add}`), ok: true }, { html: ltr(`${divisor} × ${n / divisor}`), ok: true },
        { html: ltr(`${n * k} : ${k}`), ok: true }, { html: ltr(`${n + 10 + off} − 10`), ok: false },
      ],
      hints: ['פתרי כל תרגיל לבד, ורק אחר כך סמני.', 'יש יותר מתשובה נכונה אחת.', `בדקי בכל תרגיל: האם יצא בדיוק ${ltr(n)}?`],
      solution: `שלושה תרגילים שווים ל-${ltr(n)}. התרגיל ${ltr(`${n + 10 + off} − 10 = ${n + off}`)} לא מתאים.`,
    };
  } },
  { id: 'sn-story', topic: 'numbers', level: 3, type: 'num', notebook: true, make(r) {
    const boxes = r.int(12, 38), each = r.int(6, 9), given = r.int(11, 49), total = boxes * each;
    return {
      text: `בחנות יש ${ltr(boxes)} קופסאות, ובכל קופסה ${ltr(each)} עפרונות. מכרו ${ltr(given)} עפרונות. כמה עפרונות נשארו?`,
      answer: total - given,
      hints: ['אלה שני שלבים: קודם כמה היו, אחר כך כמה נשארו.', 'כמה עפרונות יש בכל הקופסאות יחד? כפלי.',
        `היו ${ltr(total)} עפרונות. עכשיו הורידי את מה שנמכר.`],
      solution: `${ltr(`${boxes} × ${each} = ${total}`)}, ואז ${ltr(`${total} − ${given} = ${total - given}`)}. נשארו ${ltr(total - given)} עפרונות.`,
    };
  } },
];

const fractions: Kind[] = [
  { id: 'sf-pie', topic: 'fractions', level: 1, type: 'mc', make(r) {
    const n = r.int(4, 12), k = r.int(1, n - 1);
    const all: [number, number][] = [[n - k, n], [k, n + 1], [k + 1, n], [k, n + 2], [k + 1, n + 1]];
    const wrong = all.filter(([a, b], i) => a * n !== k * b && all.findIndex(([c, d]) => c * b === a * d) === i).slice(0, 3);
    return {
      text: 'איזה חלק מהעיגול צבוע?', svg: pieSvg(n, k),
      options: [{ html: frac(k, n), ok: true }, ...wrong.map(([a, b]) => ({ html: frac(a, b), ok: false }))],
      hints: ['המכנה אומר לכמה חלקים שווים חילקו.', 'ספרי את כל החלקים, ואחר כך רק את הצבועים.',
        `בעיגול יש ${ltr(n)} חלקים שווים. כמה מהם צבועים?`],
      solution: `יש ${ltr(n)} חלקים שווים, ${ltr(k)} מהם צבועים: ${frac(k, n)}.`,
    };
  } },
  { id: 'sf-bar', topic: 'fractions', level: 2, type: 'frac', make(r) {
    const n = r.int(4, 12), k = r.int(1, n - 1);
    return {
      text: 'איזה חלק מהמלבן <b>לא</b> צבוע? כתבי שבר.', svg: barSvg(n, k), answer: [n - k, n],
      hints: ['שימי לב: שואלים על החלק שלא צבוע.', 'ספרי את כל החלקים. זה המכנה.', `המכנה הוא ${ltr(n)}. עכשיו ספרי את החלקים הריקים.`],
      solution: `${ltr(`${n} − ${k} = ${n - k}`)} חלקים לא צבועים מתוך ${ltr(n)}, כלומר ${frac(n - k, n)}.`,
    };
  } },
  { id: 'sf-of', topic: 'fractions', level: 2, type: 'num', make(r) {
    const d = r.int(3, 8), n = r.int(2, d - 1), unit = r.int(3, 10);
    return {
      text: `כמה הם ${frac(n, d)} של ${ltr(d * unit)}?`, answer: n * unit,
      hints: ['קודם מוצאים חלק אחד, ואז כמה חלקים.', `חלקי את ${ltr(d * unit)} ל-${ltr(d)} חלקים שווים.`,
        `חלק אחד הוא ${ltr(unit)}. לוקחים ${ltr(n)} חלקים כאלה.`],
      solution: `${ltr(`${d * unit} : ${d} = ${unit}`)}, ואז ${ltr(`${unit} × ${n} = ${n * unit}`)}.`,
    };
  } },
  { id: 'sf-expand', topic: 'fractions', level: 2, type: 'num', make(r) {
    const d = r.int(3, 9), n = r.int(1, d - 1), k = r.int(2, 6);
    return {
      text: `השלימי את המונה החסר:<br>${ltr(`${frac(n, d)} = ${frac('?', d * k)}`)}`, answer: n * k,
      hints: ['הרחבה: כופלים את המונה ואת המכנה באותו מספר.', `פי כמה גדל המכנה מ-${ltr(d)} ל-${ltr(d * k)}?`,
        `המכנה גדל פי ${ltr(k)}, ולכן גם המונה גדל פי ${ltr(k)}.`],
      solution: `${ltr(`${d} × ${k} = ${d * k}`)}, ולכן גם ${ltr(`${n} × ${k} = ${n * k}`)}.`,
    };
  } },
  { id: 'sf-compare', topic: 'fractions', level: 3, type: 'mc', make(r) {
    const d = r.int(3, 9), k = r.pick([2, 3]), n = r.int(1, d - 1);
    const m = Math.max(1, Math.min(d * k - 1, n * k + r.pick([-1, 0, 1]))), sign = Math.sign(n * k - m);
    return {
      text: `איזה סימן מתאים?<br>${ltr(`${frac(n, d)} ? ${frac(m, d * k)}`)}`,
      options: [['&gt;', 1], ['&lt;', -1], ['=', 0]].map(([s, v]) => ({ html: ltr(s!), ok: v === sign })),
      hints: ['כדי להשוות, כדאי להגיע לאותו מכנה.', `הרחיבי את השבר הראשון למכנה ${ltr(d * k)}.`,
        `השבר הראשון שווה ל-${frac(n * k, d * k)}. עכשיו השווי את המונים.`],
      solution: `${frac(n, d)} שווה ל-${frac(n * k, d * k)}, ומשווים ${ltr(n * k)} מול ${ltr(m)}.`,
    };
  } },
];

const ANGLES = [['זווית חדה', 0], ['זווית ישרה', 1], ['זווית קהה', 2]] as const;
const angleType = (deg: number) => (deg < 90 ? 0 : deg === 90 ? 1 : 2);

const geometry: Kind[] = [
  { id: 'sg-angle', topic: 'geometry', level: 1, type: 'mc', make(r) {
    const type = r.int(0, 2), deg = type === 0 ? r.int(20, 75) : type === 1 ? 90 : r.int(105, 160);
    return {
      text: 'איזו זווית מצוירת כאן?', svg: angleSvg(deg),
      options: ANGLES.map(([html, t]) => ({ html, ok: t === type })),
      hints: ['השווי לפינה של דף. זאת זווית ישרה.', 'קטנה מפינה של דף: חדה. גדולה ממנה: קהה.',
        type === 1 ? 'הריבוע הקטן בפינה הוא סימן מיוחד. של איזו זווית?' : `הזווית הזאת ${type === 0 ? 'קטנה' : 'גדולה'} מפינה של דף.`],
      solution: `זאת ${ANGLES[type]![0]}, כי היא ${['קטנה מ', 'שווה ל', 'גדולה מ'][type]}זווית ישרה.`,
    };
  } },
  { id: 'sg-obtuse', topic: 'geometry', level: 2, type: 'multi', make(r) {
    const degs = r.shuffle([r.int(10, 50), r.int(51, 89), r.int(91, 130), r.int(131, 175)]);
    const big = degs.filter((d) => angleType(d) === 2);
    return {
      text: 'סמני את כל הזוויות הקהות.', options: degs.map((d) => ({ html: ltr(`${d}°`), ok: angleType(d) === 2 })),
      hints: ['זווית ישרה היא בת 90 מעלות.', 'זווית קהה גדולה מזווית ישרה.', `סמני כל מספר שגדול מ-${ltr('90°')}.`],
      solution: `זווית קהה גדולה מ-${ltr('90°')}. הזוויות הקהות הן ${ltr(big.map((d) => `${d}°`).join(' , '))}.`,
    };
  } },
  { id: 'sg-perimeter', topic: 'geometry', level: 2, type: 'num', make(r) {
    const a = r.int(3, 15), b = a + r.int(1, 9);
    return {
      text: `אורך של מלבן הוא ${ltr(b)} ס"מ, והרוחב שלו ${ltr(a)} ס"מ. מה ההיקף של המלבן בס"מ?`, answer: 2 * (a + b),
      hints: ['היקף הוא סכום כל הצלעות.', 'במלבן יש ארבע צלעות: שתיים ארוכות ושתיים קצרות.',
        `חברי ${ltr(`${a} + ${b} = ${a + b}`)}, ואז כפלי פי 2.`],
      solution: `${ltr(`2 × (${a} + ${b}) = ${2 * (a + b)}`)} ס"מ.`,
    };
  } },
  { id: 'sg-side', topic: 'geometry', level: 3, type: 'num', make(r) {
    const a = r.int(3, 9), b = r.int(4, 12);
    return {
      text: `השטח של מלבן הוא ${ltr(a * b)} סמ"ר. אורך צלע אחת הוא ${ltr(a)} ס"מ. מה אורך הצלע השנייה בס"מ?`, answer: b,
      hints: ['שטח מלבן הוא אורך כפול רוחב.', 'יש לך את השטח ואת אחת הצלעות. איזו פעולה הפוכה לכפל?',
        `פתרי: ${ltr(`${a * b} : ${a} = ?`)}`],
      solution: `${ltr(`${a * b} : ${a} = ${b}`)}, ולכן הצלע השנייה היא ${ltr(b)} ס"מ.`,
    };
  } },
];

const PEOPLE = [['I', 'am'], ['She', 'is'], ['He', 'is'], ['We', 'are'], ['They', 'are'], ['The dog', 'is'], ['The girls', 'are']] as const;
const STATES = ['happy', 'tired', 'at home', 'in the park', 'hungry', 'at school'];
const WORDS = [['dog', 'כלב'], ['cat', 'חתול'], ['fish', 'דג'], ['book', 'ספר'], ['sun', 'שמש'], ['tree', 'עץ'], ['house', 'בית'], ['ball', 'כדור'], ['milk', 'חלב'], ['bread', 'לחם']] as const;

const english: Kind[] = [
  { id: 'se-listen', topic: 'english', level: 1, type: 'mc', make(r) {
    const four = r.shuffle(WORDS).slice(0, 4), [word, he] = four[0]!;
    return {
      // The options are part of what makes this a different question, so the wrong ones are named in the text.
      text: `הקשיבי למילה ובחרי: ${r.shuffle(four).map((w) => w[1]).join(', ')}`, listen: word,
      options: four.map((w) => ({ html: w[1], ok: w[1] === he })),
      hints: ['הקשיבי שוב, לאט.', 'שימי לב לצליל הראשון.', `המילה מתחילה באות ${en(word[0]!)}`],
      solution: `שמענו ${en(word)} וזה ${he}.`,
    };
  } },
  { id: 'se-be', topic: 'english', level: 2, type: 'mc', make(r) {
    const [who, be] = r.pick(PEOPLE), state = r.pick(STATES);
    return {
      text: `בחרי את המילה המתאימה:${en(`${who} ___ ${state}.`)}`,
      options: ['am', 'is', 'are'].map((w) => ({ html: en(w), ok: w === be })),
      hints: ['המילה תלויה במי שמדברים עליו.', 'אחד או אחת, או כמה יחד?', `נסי לומר בקול:${en(`${who} ${be}`)}`],
      solution: `אומרים ${en(`${who} ${be} ${state}.`)}`,
    };
  } },
  { id: 'se-negative', topic: 'english', level: 3, type: 'str', make(r) {
    const [who, be] = r.pick(PEOPLE), state = r.pick(STATES);
    return {
      text: `כתבי את המשפט בשלילה:${en(`${who} ${be} ${state}.`)}`, accept: [`${who} ${be} not ${state}.`, ...(be === 'am' ? [] : [`${who} ${be}n't ${state}.`])],
      hints: ['בשלילה מוסיפים מילה אחת.', `המילה היא ${en('not')}`, `היא באה מיד אחרי ${en(be)}`],
      solution: `המשפט הוא ${en(`${who} ${be} not ${state}.`)}`,
    };
  } },
  { id: 'se-write', topic: 'english', level: 3, type: 'text', small: 'free writing prompt', make(r) {
    const subject = r.pick(['המשפחה שלך', 'החיה שאת אוהבת', 'הבית שלך', 'חברה שלך', 'היום שלך']);
    return {
      text: `כתבי שני משפטים באנגלית על ${subject}.`, model: 'I have a cat. She is happy.',
      hints: ['התחילי במשפט קצר.', `אפשר להתחיל כך:${en('I have ...')}`, 'בדקי: אות גדולה בהתחלה ונקודה בסוף.'],
      solution: `דוגמה:${en('I have a cat. She is happy.')}`,
    };
  } },
];

export const sampleKinds: Kind[] = [...numbers, ...fractions, ...geometry, ...english];
