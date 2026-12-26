import type { Rng } from '../../../src/engine/rng.ts';
import type { Kind } from '../../../src/engine/types.ts';
import { angleRowSvg, clockSvg } from '../figures.ts';

/** New kinds: the ported angle kinds had 1 to 5 versions each and ran out after ten exams. */
const NAMES = ['א', 'ב', 'ג', 'ד', 'ה'];
const ACUTE = [25, 35, 45, 55, 65], WIDE = [115, 125, 135, 145, 155];
const PAPER = 'קחי דף, והשווי את הפינה שלו לכל זווית.';
type Sort = 'acute' | 'right' | 'wide';
const sortOf = (d: number): Sort => (d < 90 ? 'acute' : d === 90 ? 'right' : 'wide');
const draw = (r: Rng, degs: number[]) => angleRowSvg(degs.map((deg, i) => ({ deg, turn: r.pick([0, 0, 15, 30, 180, 200, 330]), label: NAMES[i]! })));
/** Three sizes that are easy to tell apart by eye: at least 25 degrees between any two. */
const three = (r: Rng) => r.shuffle([r.pick([25, 30, 35, 40]), r.pick([65, 70, 90]), r.pick([120, 130, 140, 150])]);

export const anglesMore: Kind[] = [
  { id: 'a6', topic: 'angles', level: 1, type: 'mc', make(r) {
    const degs = three(r), big = r.pick([true, false]);
    const target = big ? Math.max(...degs) : Math.min(...degs);
    return {
      text: `איזו זווית היא <b>${big ? 'הגדולה' : 'הקטנה'} ביותר</b>?`, svg: draw(r, degs),
      options: degs.map((d, i) => ({ html: `זווית ${NAMES[i]}`, ok: d === target })),
      hints: ['גודל הזווית הוא כמה הקווים פתוחים. אורך הקווים לא משנה.', big ? 'חפשי את הזווית הפתוחה ביותר.' : 'חפשי את הזווית הצרה ביותר.', PAPER],
      solution: `זווית ${NAMES[degs.indexOf(target)]} היא ${big ? 'הפתוחה ביותר, ולכן היא הגדולה' : 'הצרה ביותר, ולכן היא הקטנה'} ביותר.`,
    };
  } },
  { id: 'a7', topic: 'angles', level: 2, type: 'num', make(r) {
    const ask = r.pick<Sort>(['acute', 'right', 'wide']), n = r.int(1, 3);
    const mine: Record<Sort, number[]> = { acute: ACUTE, right: [90], wide: WIDE };
    const others = (['acute', 'right', 'wide'] as Sort[]).filter((s) => s !== ask);
    const degs = r.shuffle([...Array.from({ length: n }, () => r.pick(mine[ask])), ...Array.from({ length: 5 - n }, (_, i) => r.pick(mine[others[i % 2]]))]);
    const name = { acute: 'זוויות חדות', right: 'זוויות ישרות', wide: 'זוויות שגדולות מזווית ישרה' }[ask];
    const hits = degs.flatMap((d, i) => (sortOf(d) === ask ? [NAMES[i]] : []));
    return {
      text: `כמה <b>${name}</b> יש בציור?`, svg: draw(r, degs), answer: n,
      hints: ['בדקי את הזוויות אחת אחרי השנייה, וסמני לעצמך כל זווית שמתאימה.',
        { acute: 'זווית חדה קטנה מזווית ישרה, ולכן היא צרה יותר מפינה של דף.', right: 'זווית ישרה היא בדיוק כמו פינה של דף. מציירים בה ריבוע קטן.', wide: 'זווית שגדולה מישרה פתוחה יותר מפינה של דף.' }[ask], PAPER],
      solution: n === 1 ? `רק זווית ${hits[0]} מתאימה. התשובה 1.` : `הזוויות המתאימות הן ${hits.slice(0, -1).join(', ')} ו-${hits.at(-1)}. התשובה ${n}.`,
    };
  } },
  { id: 'a8', topic: 'angles', level: 2, type: 'mc', make(r) {
    const degs = three(r), order = degs.map((d, i) => ({ d, n: NAMES[i]! })).sort((x, y) => x.d - y.d).map((x) => x.n);
    const [x, y, z] = order as [string, string, string];
    const show = (o: string[]) => o.join(', ');
    return {
      text: 'סדרי את הזוויות <b>מהקטנה לגדולה</b>. איזה סידור נכון?', svg: draw(r, degs),
      options: [order, [z, y, x], [y, x, z], [x, z, y]].map((o, i) => ({ html: show(o), ok: i === 0 })),
      hints: ['ככל שהזווית פתוחה יותר, היא גדולה יותר.', 'מצאי קודם את הזווית הצרה ביותר. היא הראשונה בסידור.', `הזווית הקטנה ביותר היא ${x}. איזו זווית באה אחריה?`],
      solution: `מהקטנה לגדולה: ${show(order)}.`,
    };
  } },
  { id: 'a9', topic: 'angles', level: 3, type: 'mc', small: 'a clock has ten whole hours with a clear angle', make(r) {
    const hours: Record<Sort, number[]> = { acute: [1, 2, 10, 11], right: [3, 9], wide: [4, 5, 7, 8] };
    const ask = r.pick<Sort>(['acute', 'right', 'wide']);
    const good = r.pick(hours[ask]), bad = r.shuffle((Object.keys(hours) as Sort[]).filter((s) => s !== ask).flatMap((s) => hours[s])).slice(0, 3);
    const name = { acute: 'זווית חדה', right: 'זווית ישרה', wide: 'זווית שגדולה מזווית ישרה' }[ask];
    return {
      text: `באיזה שעון המחוגים יוצרים <b>${name}</b>?<br>הסתכלי על הצד הצר שבין המחוגים.`,
      options: [good, ...bad].map((h, i) => ({ html: `<span class="optfig">${clockSvg(h)}</span>`, ok: i === 0 })),
      hints: ['המחוגים הם שני הקווים של הזווית, ומרכז השעון הוא הקודקוד שלה.', 'בשעה 3 המחוגים יוצרים זווית ישרה, בדיוק כמו פינה של דף.', 'השווי כל שעון לשעה 3: האם המחוגים קרובים יותר זה לזה, או רחוקים יותר?'],
      solution: `בשעה ${good} המחוגים יוצרים ${name}.`,
    };
  } },
];
