/** Kinds added for the new site. They run on the word lists below, so a new unit only adds words. */
import type { Kind } from '../../../src/engine/types.ts';
import type { Rng } from '../../../src/engine/rng.ts';
import { GAP, en, eo } from '../format.ts';
import { CAN_HAS_HINT, GROUPS, G_DO, G_LETTERS, G_PPL, G_SUBJ, G_THINGS, LISTEN_HINT, NO_SOUND, gCan, gHas, gHe, gPic, pic, picFig, tapWords, type Group, type Person } from './common.ts';
import { DRAWN, familyTree } from './pictures.ts';

const ALL = Object.keys(GROUPS) as Group[], SEEN = ['actions', 'food', 'things'] as const;
const NAME: Record<Group, string> = { family: 'בני משפחה', actions: 'פעולות, דברים שעושים', food: 'אוכל ושתייה', things: 'חיות ודברים' };
/** Words whose picture could stand for another word of these lists. */
const CLOSE: Record<string, string[]> = { eat: ['noodles'], drink: ['apple juice', 'orange juice', 'milk'], 'ride a bike': ['bike'], orange: ['orange juice'], apple: ['apple juice'] };
const clash = (a: string, b: string) => a === b || !!CLOSE[a]?.includes(b) || !!CLOSE[b]?.includes(a);

const picture = (w: string): string => pic(DRAWN[w] ?? gPic(w));
const row = (words: string[]) => `<span class="ltr seq" dir="ltr">${words.map(picture).join(' ')}</span>`;
const some = (r: Rng, pool: readonly string[], n: number, not: string[] = []): string[] => {
  const out: string[] = [];
  for (const w of r.shuffle(pool)) if (out.length < n && ![...not, ...out].some((x) => clash(x, w))) out.push(w);
  return out;
};
const said = (words: string[]) => words.map((w) => `${w}.`).join(' ');
const heb = (words: string[]) => words.map((w) => `${eo(w)} (${gHe(w)})`).join(', ');
/** People and what they can sensibly do. */
const BABY = ['sleep', 'eat', 'drink'];
const does = (p: Person) => (p[0] === 'The baby' ? BABY : G_DO);
const someone = (r: Rng) => { const p = r.pick(G_PPL); return { p, v: r.pick(does(p)), t: r.pick(p[0] === 'The baby' ? G_THINGS.filter((t) => ['milk', 'apple juice', 'an orange', 'a box'].includes(t[0])) : G_THINGS) }; };

/** Letters of the unit, and words where each of them is heard as it is written, once. */
const OPEN: Record<string, string[]> = { b: ['baby', 'box', 'bike', 'bat', 'brother'], a: ['apple', 'aunt'], n: ['noodles'], t: ['tap'], g: ['grandma', 'gorilla', 'grandpa', 'go'], p: ['pan', 'play'] };
const PLACE: [word: string, letter: string, at: 0 | 1 | 2][] = [
  ...Object.entries(OPEN).flatMap(([l, ws]) => ws.filter((w) => !w.slice(1).includes(l)).map((w): [string, string, 0] => [w, l, 0])),
  ...([['tap', 'a'], ['pan', 'a'], ['bat', 'a'], ['dad', 'a'], ['dance', 'n'], ['apple', 'p'], ['uncle', 'n'], ['sister', 't'], ['orange', 'n']] as const).map(([w, l]): [string, string, 1] => [w, l, 1]),
  ...([['run', 'n'], ['listen', 'n'], ['pan', 'n'], ['bat', 't'], ['eat', 't'], ['wait', 't'], ['sit', 't'], ['aunt', 't'], ['dog', 'g'], ['tap', 'p'], ['stop', 'p'], ['jump', 'p'], ['sleep', 'p'], ['wake up', 'p'], ['stand up', 'p'], ['gorilla', 'a']] as const).map(([w, l]): [string, string, 2] => [w, l, 2]),
];
const WHERE = ['בהתחלה', 'באמצע', 'בסוף'];
const TPB = ['tap', 'pan', 'bat'];
const TPB_HINT = 'המילה היא אחת מאלה: tap, pan, bat.';

export const moreWords: Kind[] = [
{ id: 'hv1', topic: 'gwords', level: 1, type: 'mc', make(r) {
  const g = r.pick(ALL), w = r.pick(GROUPS[g]), rest = r.shuffle(GROUPS[g].filter((x) => x !== w)).slice(0, 3);
  return { text: 'הקשיבי למילה. מה הפירוש שלה?', listen: w, tag: g, fallback: `${NO_SOUND}המילה היא:${en(w)}`, options: [w, ...rest].map((x) => ({ html: gHe(x), ok: x === w })),
    hints: [LISTEN_HINT, `כל התשובות כאן הן ${NAME[g]}.`, `המילה מתחילה באות ${eo(w[0]!)}. אמרי אותה בקול.`], solution: `${eo(w)} = ${gHe(w)}.` };
} },
{ id: 'hv2', topic: 'gwords', level: 1, type: 'mc', make(r) {
  const g = r.pick(SEEN), w = r.pick(GROUPS[g]), rest = some(r, GROUPS[g], 3, [w]);
  return { text: 'הקשיבי למילה. איזו תמונה מתאימה לה?', listen: w, tag: g, fallback: `${NO_SOUND}המילה היא:${en(w)}`, options: [w, ...rest].map((x) => ({ html: picture(x), ok: x === w })),
    hints: [LISTEN_HINT, 'הסתכלי על כל תמונה, ונסי לומר מה רואים בה באנגלית.', `הפירוש של המילה הוא: ${gHe(w)}.`], solution: `${eo(w)} = ${gHe(w)}.` };
} },
{ id: 'hv3', topic: 'gwords', level: 2, type: 'mc', small: 'the family has nine words', make(r) {
  const [w, ...rest] = r.shuffle(GROUPS.family), four = r.shuffle([w!, ...rest.slice(0, 3)]);
  return { text: `מי מוקף בעיגול? לחצי על מילה כדי לשמוע אותה.${familyTree(w!)}${tapWords(four.join(' '))}`, tag: 'family', say: w, options: four.map((x) => ({ html: eo(x), ok: x === w })),
    hints: ['מצאי קודם את "אני" בציור. מי זה בשביל הילדה הזאת?', 'סבא וסבתא למעלה. מתחתיהם ההורים, ולידם הדוד והדודה. למטה הילדים.', `בציור מסומן: ${gHe(w!)}. הקשיבי למילים וחפשי אותה.`], solution: `מסומן בציור: ${gHe(w!)}. באנגלית: ${eo(w!)}.` };
} },
{ id: 'hv4', topic: 'gwords', level: 2, type: 'mc', make(r) {
  const [shown, other] = r.shuffle(GROUPS.family), same = r.pick([true, false]), w = same ? shown! : other!;
  return { text: `הקשיבי למילה. האם היא מתאימה למי שמוקף בעיגול?${familyTree(shown!)}`, listen: w, tag: 'family', fallback: `${NO_SOUND}המילה היא:${en(w)}`, options: [{ html: 'כן, מתאימה', ok: same }, { html: 'לא מתאימה', ok: !same }],
    hints: ['מצאי קודם את "אני" בציור. מי מוקף בעיגול?', `בציור מסומן: ${gHe(shown!)}.`, `המילה ששמעת מתחילה באות ${eo(w[0]!)}. מה הפירוש שלה?`], solution: `${eo(w)} = ${gHe(w)}. בציור מסומן: ${gHe(shown!)}, ולכן המילה ${same ? 'מתאימה' : 'לא מתאימה'}.` };
} },
{ id: 'hv5', topic: 'gwords', level: 2, type: 'mc', make(r) {
  const g = r.pick(ALL), three = some(r, GROUPS[g].filter((w) => w !== 'fish'), 3);
  return { text: 'הקשיבי לשלוש המילים. לאיזו קבוצה הן שייכות?', listen: said(three), tag: g, fallback: `${NO_SOUND}המילים הן:${en(three.join(', '))}`, options: ALL.map((x) => ({ html: NAME[x], ok: x === g })),
    hints: [LISTEN_HINT, 'מספיק להבין שתי מילים כדי למצוא את הקבוצה.', `אחת המילים היא ${eo(three[0]!)}, והפירוש שלה: ${gHe(three[0]!)}.`], solution: `${heb(three)}. כולן ${NAME[g]}.` };
} },
{ id: 'hv6', topic: 'gwords', level: 3, type: 'mc', make(r) {
  // Food next to animals and things is not a fair choice, so one side is always people or actions.
  const [g, other] = r.pick([['family', 'actions'], ['family', 'food'], ['family', 'things'], ['actions', 'family'], ['food', 'family'], ['things', 'family'], ['actions', 'things'], ['things', 'actions']] as const);
  const odd = r.pick(GROUPS[other]), three = some(r, GROUPS[g], 3, [odd]), all = r.shuffle([...three, odd]);
  return { text: 'הקשיבי לארבע המילים. איזו מילה <b>לא שייכת</b>?', listen: said(all), tag: g, fallback: `${NO_SOUND}המילים הן:${en(all.join(', '))}`, options: all.map((w) => ({ html: gHe(w), ok: w === odd })),
    hints: [LISTEN_HINT, 'אחרי כל מילה, אמרי לעצמך מה הפירוש שלה בעברית.', `שלוש מהמילים הן ${NAME[g]}.`], solution: `${heb(three)}: כולן ${NAME[g]}. המילה ${eo(odd)} (${gHe(odd)}) לא שייכת.` };
} },
{ id: 'hv7', topic: 'gwords', level: 3, type: 'mc', make(r) {
  const g = r.pick(SEEN), [a, b, c, d] = some(r, GROUPS[g], 4) as [string, string, string, string];
  return { text: 'הקשיבי לשתי המילים. באיזו תשובה מופיעות שתי התמונות, לפי הסדר?', listen: said([a, b]), tag: g, fallback: `${NO_SOUND}המילים הן:${en(`${a}, ${b}`)}`, options: [[a, b], [b, a], [a, c], [d, b]].map((x, i) => ({ html: row(x), ok: i === 0 })),
    hints: [LISTEN_HINT, 'הקשיבי קודם רק למילה הראשונה, ומצאי את התשובות שמתחילות בה. מתחילים מצד שמאל.', `המילה הראשונה היא ${eo(a)}: ${gHe(a)}.`], solution: `שמענו: ${heb([a, b])}.` };
} },
{ id: 'hv8', topic: 'gwords', level: 2, type: 'multi', make(r) {
  const g = r.pick(SEEN), good = some(r, GROUPS[g], 2), bad = some(r, r.shuffle(SEEN.filter((x) => x !== g && !(g === 'food' && x === 'things') && !(g === 'things' && x === 'food'))).flatMap((x) => GROUPS[x]), 2, good);
  const all = r.shuffle([...good, ...bad]);
  return { text: `סמני את <b>שתי</b> המילים שהן ${NAME[g]}. לחצי על מילה כדי לשמוע אותה.<div class="words">${all.map((w) => `<button class="w" data-act="say" data-text="${w}">${w}</button>`).join('')}</div>`, tag: g, say: said(good), options: all.map((w) => ({ html: eo(w), ok: good.includes(w) })),
    hints: ['לחצי על כל מילה והקשיבי לה.', 'אמרי לעצמך מה הפירוש של כל מילה בעברית.', `אחת המילים הנכונות היא ${eo(good[0]!)}: ${gHe(good[0]!)}.`], solution: `${heb(good)}.` };
} },
];

export const moreListening: Kind[] = [
{ id: 'hl1', topic: 'glisten', level: 2, type: 'order', make(r) {
  const three = some(r, GROUPS.actions, 3);
  return { text: 'הקשיבי לפעולות, וסדרי את התמונות לפי הסדר ששמעת.', listen: said(three), tag: 'order', fallback: `${NO_SOUND}הסדר הוא:${en(three.join(', '))}`, tiles: three.map(picture),
    hints: [LISTEN_HINT, 'הקשיבי קודם רק לפעולה הראשונה, ולחצי על התמונה שלה.', `הפעולה הראשונה היא ${eo(three[0]!)}: ${gHe(three[0]!)}.`], solution: `הסדר: ${heb(three)}.` };
} },
{ id: 'hl2', topic: 'glisten', level: 1, type: 'mc', make(r) {
  const [a, b, c] = some(r, SEEN.flatMap((g) => GROUPS[g]), 3) as [string, string, string], first = r.pick([true, false]), w = first ? a : b;
  return { text: `הקשיבי לשתי המילים. איזו תמונה מתאימה למילה <b>${first ? 'הראשונה' : 'השנייה'}</b>?`, listen: said([a, b]), tag: 'word', fallback: `${NO_SOUND}המילים הן:${en(`${a}, ${b}`)}`, options: [a, b, c].map((x) => ({ html: picture(x), ok: x === w })),
    hints: [LISTEN_HINT, `שימי לב רק למילה ${first ? 'הראשונה' : 'השנייה'}.`, `המילה הזאת היא ${eo(w)}. מה הפירוש שלה?`], solution: `שמענו: ${heb([a, b])}. ${first ? 'הראשונה' : 'השנייה'} היא ${eo(w)}.` };
} },
{ id: 'hl3', topic: 'glisten', level: 3, type: 'mc', make(r) {
  const four = some(r, SEEN.flatMap((g) => GROUPS[g]), 4), missing = four[3]!, three = four.slice(0, 3);
  return { text: 'הקשיבי לשלוש המילים. איזו תמונה <b>לא</b> שמעת?', listen: said(three), tag: 'word', fallback: `${NO_SOUND}המילים הן:${en(three.join(', '))}`, options: four.map((x) => ({ html: picture(x), ok: x === missing })),
    hints: [LISTEN_HINT, 'אחרי כל מילה, מצאי את התמונה שלה. התמונה שנשארת היא התשובה.', `המילה הראשונה היא ${eo(three[0]!)}: ${gHe(three[0]!)}.`], solution: `שמענו: ${heb(three)}. לא שמענו ${eo(missing)} (${gHe(missing)}).` };
} },
{ id: 'hl4', topic: 'glisten', level: 2, type: 'mc', make(r) {
  const [s, s2] = r.shuffle(G_SUBJ), fits = (x: string) => (s![0] === 'The baby' || s2![0] === 'The baby' ? ['milk', 'an orange', 'a box', 'apple juice'].includes(x) : true);
  const [o, o2] = r.shuffle(G_THINGS.filter((t) => fits(t[0]) && !(t[0] === 'a dog' && [s, s2].some((x) => x![0] === 'The dog')))), line = `${s![0]} has ${o![0]}.`;
  const pair = (a: string, b: string) => `<span class="ltr seq" dir="ltr">${pic(a)}${pic(b)}</span>`;
  return { text: 'הקשיבי למשפט, ובחרי את התמונות שמתאימות לו.', listen: line, tag: 'sentence', fallback: `${NO_SOUND}המשפט הוא:${en(line)}`, options: ([[s, o], [s, o2], [s2, o], [s2, o2]] as const).map(([a, b], i) => ({ html: pair(a![1], b![2]), ok: i === 0 })),
    hints: [LISTEN_HINT, 'המילה הראשונה אומרת למי יש. סוף המשפט אומר מה יש.', `במשפט מדברים על ${eo(s![0])}. מצאי את התמונות שלו.`], solution: `המשפט: ${eo(line)}` };
} },
{ id: 'hl5', topic: 'glisten', level: 3, type: 'order', make(r) {
  const four = some(r, SEEN.flatMap((g) => GROUPS[g]), 4);
  return { text: 'הקשיבי למילים, וסדרי את התמונות לפי הסדר ששמעת.', listen: said(four), tag: 'order', fallback: `${NO_SOUND}הסדר הוא:${en(four.join(', '))}`, tiles: four.map(picture),
    hints: [LISTEN_HINT, 'אפשר להקשיב שוב אחרי כל תמונה שבחרת.', `מתחילים ב-${eo(four[0]!)} (${gHe(four[0]!)}), ומסיימים ב-${eo(four[3]!)} (${gHe(four[3]!)}).`], solution: `הסדר: ${heb(four)}.` };
} },
];

export const moreLetters: Kind[] = [
{ id: 'hp1', topic: 'gletters', level: 1, type: 'mc', small: 'six letters and the words that open with them', make(r) {
  const l = r.pick(G_LETTERS), w = r.pick(OPEN[l]!), rest = r.shuffle(G_LETTERS.filter((x) => x !== l)).slice(0, 3);
  return { text: 'הקשיבי למילה. באיזו אות היא מתחילה?', listen: w, tag: 'open', fallback: `${NO_SOUND}המילה בעברית: <b>${gHe(w)}</b>`, options: [l, ...rest].map((x) => ({ html: eo(`<b class="bigl">${x}</b>`), ok: x === l })),
    hints: [LISTEN_HINT, 'אמרי את המילה לאט. מה הצליל הראשון שיוצא מהפה?', `הפירוש של המילה הוא ${gHe(w)}.`], solution: `המילה ${eo(w)} (${gHe(w)}) מתחילה באות ${eo(l)}.` };
} },
{ id: 'hp2', topic: 'gletters', level: 2, type: 'mc', make(r) {
  const [w, l, at] = r.pick(PLACE);
  return { text: `הקשיבי למילה. איפה שומעים את הצליל של האות <b>${eo(l)}</b>?`, listen: w, tag: 'place', fallback: `${NO_SOUND}המילה היא:${en(w)}`, options: WHERE.map((t, i) => ({ html: t, ok: i === at })),
    hints: [LISTEN_HINT, 'אמרי את המילה לאט, ושימי לב מתי מגיע הצליל הזה.', `כך כותבים את המילה: ${eo(w)}. קוראים משמאל לימין.`], solution: `במילה ${eo(w)} (${gHe(w)}) הצליל של ${eo(l)} נמצא ${WHERE[at]}.` };
} },
{ id: 'hp3', topic: 'gletters', level: 2, type: 'mc', make(r) {
  const l = r.pick(['b', 'a', 'g', 'p']), [w, same] = r.shuffle(OPEN[l]!), rest = r.shuffle(Object.entries(OPEN).flatMap(([k, ws]) => (k === l ? [] : ws)).concat('dog', 'fish', 'milk', 'sing', 'dance')).slice(0, 2), all = r.shuffle([same!, ...rest]);
  return { text: `הקשיבי למילה ${eo(w!)}. איזו מילה מתחילה באותו צליל? לחצי על מילה כדי לשמוע אותה.${tapWords(all.join(' '))}`, listen: w, tag: 'open', options: all.map((x) => ({ html: eo(x), ok: x === same })),
    hints: [LISTEN_HINT, 'הקשיבי לצליל הראשון בכל מילה.', `המילה ${eo(w!)} מתחילה באות ${eo(l)}. חפשי עוד מילה שמתחילה באות הזאת.`], solution: `${eo(w!)} וגם ${eo(same!)} מתחילות באות ${eo(l)}.` };
} },
{ id: 'hp4', topic: 'gletters', level: 3, type: 'mc', make(r) {
  const [w, l, at] = r.pick(PLACE.filter(([x, c]) => x.split(c).length === 2)), i = w.indexOf(l), rest = r.shuffle(G_LETTERS.filter((x) => x !== l)).slice(0, 3);
  return { text: `הקשיבי למילה. איזו אות חסרה?${en(`${w.slice(0, i)}_${w.slice(i + 1)}`)}`, listen: w, tag: 'place', fallback: `${NO_SOUND}המילה בעברית: <b>${gHe(w)}</b>`, options: [l, ...rest].map((x) => ({ html: eo(`<b class="bigl">${x}</b>`), ok: x === l })),
    hints: [LISTEN_HINT, `האות החסרה נמצאת ${WHERE[at]} של המילה.`.replace('בהתחלה של', 'בתחילת').replace('בסוף של', 'בסוף').replace('באמצע של', 'באמצע'), 'נסי לומר את המילה עם כל אחת מהאותיות. איזו נשמעת כמו מה ששמעת?'], solution: `המילה היא ${eo(w)} (${gHe(w)}). האות החסרה היא ${eo(l)}.` };
} },
{ id: 'hp5', topic: 'gletters', level: 1, type: 'multi', small: 'pairs out of six letters', make(r) {
  const [a, b, c, d, e, f] = r.shuffle(G_LETTERS) as [string, string, string, string, string, string], pair = (x: string, y: string) => eo(`<b class="bigl">${x.toUpperCase()} ${y}</b>`);
  return { text: 'באילו זוגות יש <b>אותה אות</b>, גדולה וקטנה? סמני שניים.', tag: 'letters', options: [{ html: pair(a, a), ok: true }, { html: pair(b, b), ok: true }, { html: pair(c, d), ok: false }, { html: pair(e, f), ok: false }],
    hints: ['אמרי את השם של כל אות. בזוג נכון לשתי האותיות יש אותו שם.', 'האותיות שלמדת: Bb, Aa, Nn, Tt, Gg, Pp.', `אחד הזוגות הנכונים הוא ${eo(`${a.toUpperCase()} ${a}`)}.`], solution: `הזוגות הנכונים: ${eo(`${a.toUpperCase()} ${a}`)}, ${eo(`${b.toUpperCase()} ${b}`)}.` };
} },
{ id: 'hp6', topic: 'gletters', level: 3, type: 'str', small: 'words that end with one of the six letters', make(r) {
  const [w, l] = r.pick(PLACE.filter((p) => p[2] === 2));
  return { text: `הקשיבי למילה. איזו אות חסרה <b>בסוף</b>? כתבי אותה.${en(`${w.slice(0, -1)}_`)}`, listen: w, tag: 'place', fallback: `${NO_SOUND}המילה בעברית: <b>${gHe(w)}</b>`, accept: [l],
    hints: [LISTEN_HINT, 'אמרי את המילה לאט. מה הצליל האחרון?', 'האות האחרונה היא אחת מאלה: a, n, t, g, p.'], solution: `המילה היא ${eo(w)} (${gHe(w)}). היא נגמרת באות ${eo(l)}.` };
} },
];

export const moreSentences: Kind[] = [
{ id: 'hs1', topic: 'gsent', level: 2, type: 'order', make(r) {
  const { p, v, t } = someone(r), can = r.pick([true, false]), full = can ? gCan(p, v) : gHas(p, t);
  return { text: 'הקשיבי למשפט, וסדרי את המילים לפי מה ששמעת.', listen: full.en, tag: can ? 'can' : 'has', fallback: `${NO_SOUND}המשפט בעברית: <b>${full.he}</b>`, tiles: [p[0], can ? 'can' : 'has', can ? v : t[0]], end: '.',
    hints: [LISTEN_HINT, 'המשפט מתחיל במי שמדברים עליו. למילה הזאת יש אות גדולה.', `אחרי ${eo(p[0])} באה המילה ${eo(can ? 'can' : 'has')}.`], solution: `${eo(full.en)} בעברית: ${full.he}` };
} },
{ id: 'hs2', topic: 'gsent', level: 1, type: 'mc', make(r) {
  const { p, v, t } = someone(r), can = r.pick([true, false]), full = can ? gCan(p, v) : gHas(p, t);
  return { text: 'הקשיבי למשפט. מה הוא מספר לנו?', listen: full.en, tag: can ? 'can' : 'has', fallback: `${NO_SOUND}המשפט הוא:${en(full.en)}`, options: [{ html: 'מה מישהו <b>יכול</b> לעשות', ok: can }, { html: 'מה <b>יש</b> למישהו', ok: !can }],
    hints: [LISTEN_HINT, CAN_HAS_HINT, 'הקשיבי למילה שבאה מיד אחרי מי שמדברים עליו. שמעת can או has?'], solution: `${eo(full.en)} בעברית: ${full.he}` };
} },
{ id: 'hs3', topic: 'gsent', level: 3, type: 'order', make(r) {
  const { p, v, t } = someone(r), can = r.pick([true, false]), full = can ? gCan(p, v) : gHas(p, t);
  return { text: `בני את המשפט באנגלית: <b>${full.he}</b><br>אריח אחד מיותר.`, say: full.en, tag: can ? 'can' : 'has', tiles: [p[0], can ? 'can' : 'has', can ? v : t[0]], extra: [can ? 'has' : 'can'], end: '.',
    hints: [CAN_HAS_HINT, `מתחילים במי שמדברים עליו: ${eo(p[0])}.`, can ? 'במשפט כתוב "יכול" או "יכולה". איזו מילה מתאימה?' : 'במשפט כתוב "יש". איזו מילה מתאימה?'], solution: `${eo(full.en)} בעברית: ${full.he}` };
} },
];

export const moreWriting: Kind[] = [
{ id: 'hw1', topic: 'gwrite', level: 2, type: 'str', small: 'only three words are written at this stage', make(r) {
  const p = r.pick(G_PPL.filter((x) => x[0] !== 'The baby')), w = r.pick(TPB);
  return { text: `השלימי את המשפט לפי התמונה.${picFig(gPic(w))}${en(`${p[0]} has a ${GAP}.`)}`, say: `${p[0]} has a ${w}.`, tag: 'write', accept: [w],
    hints: [`בתמונה רואים ${gHe(w)}.`, TPB_HINT, `המילה מתחילה באות ${eo(w[0]!)}.`], solution: `${eo(`${p[0]} has a ${w}.`)} בעברית: ${p[2]} יש ${gHe(w)}.` };
} },
{ id: 'hw2', topic: 'gwrite', level: 1, type: 'mc', make(r) {
  const { p, v, t } = someone(r), can = r.pick([true, false]), full = can ? gCan(p, v) : gHas(p, t);
  return { text: `איזו מילה חסרה? לחצי על מילה כדי לשמוע אותה.${tapWords(`${p[0]} ${GAP} ${can ? v : t[0]}.`)}`, say: full.en, tag: 'canhas', options: ['can', 'has'].map((x) => ({ html: eo(x), ok: x === (can ? 'can' : 'has') })),
    hints: [CAN_HAS_HINT, 'הסתכלי על מה שבא אחרי הקו. זאת פעולה, או דבר?', can ? `${eo(v)} זאת פעולה: ${gHe(v)}.` : `${eo(t[0])} זה דבר: ${t[1]}.`], solution: `${eo(full.en)} בעברית: ${full.he}` };
} },
{ id: 'hw3', topic: 'gwrite', level: 3, type: 'order', make(r) {
  const [s] = r.shuffle(G_SUBJ), [o, o2] = r.shuffle(G_THINGS.filter((t) => (s![0] === 'The baby' ? ['milk', 'an orange', 'a box', 'apple juice'].includes(t[0]) : !(s![0] === 'The dog' && t[0] === 'a dog')))), line = `${s![0]} has ${o![0]}.`;
  return { text: `בני משפט שמתאים לתמונות. אריח אחד מיותר.<div class="figure"><span class="ltr seq" dir="ltr">${pic(s![1])}${pic(o![2])}</span></div>`, say: line, tag: 'canhas', tiles: [s![0], 'has', o![0]], extra: [o2![0]], end: '.',
    hints: ['קודם כותבים למי יש, אחר כך has, ובסוף מה יש לו.', `המשפט מתחיל ב-${eo(s![0])}.`, `בתמונה השנייה רואים ${o![1]}.`], solution: `${eo(line)}` };
} },
{ id: 'hw4', topic: 'gwrite', level: 2, type: 'mc', make(r) {
  const p = r.pick(G_PPL.filter((x) => x[0] !== 'The baby')), can = r.pick([true, false]);
  const [v, ...vs] = r.shuffle(G_DO.filter((x) => gPic(x) || DRAWN[x])), [t, ...ts] = r.shuffle(G_THINGS), full = can ? gCan(p, v!) : gHas(p, t!);
  const words = r.shuffle(can ? [v!, ...vs.slice(0, 2)] : [t![0], ts[0]![0], ts[1]![0]]), good = can ? v! : t![0];
  return { text: `איך גומרים את המשפט לפי התמונה? לחצי על מילה כדי לשמוע אותה.${can ? `<div class="figure">${picture(v!)}</div>` : picFig(t![2])}${tapWords(`${p[0]} ${can ? 'can' : 'has'} ${GAP}.`)}`, say: full.en, tag: 'canhas', options: words.map((x) => ({ html: eo(x), ok: x === good })),
    hints: [`בתמונה רואים: ${can ? gHe(v!) : t![1]}.`, 'קראי כל תשובה בקול. אפשר להתחיל מהאות הראשונה.', `התשובה מתחילה ב-${eo(good.split(' ').length > 1 && !can ? good.split(' ').slice(0, 2).join(' ').slice(0, good.indexOf(' ') + 2) : good[0]!)}.`], solution: `${eo(full.en)} בעברית: ${full.he}` };
} },
];
