/** Kinds added for the new site, built from the lists in data.ts. */
import type { Hints, Kind } from '../../../src/engine/types.ts';
import type { Rng } from '../../../src/engine/rng.ts';
import { GAP, en, eo } from '../format.ts';
import { BE_HINTS, HAVE_HINTS } from './common.ts';
import { BE, HAVE, WHO, askable, contraction, does, isNew, shortAnswer, spellings, type Fact, type Who } from './data.ts';

const LISTEN = 'אפשר להקשיב כמה פעמים שרוצים. הכפתור "לאט" משמיע לאט יותר.';
const NO_SOUND = 'ההשמעה לא זמינה במכשיר הזה. ';
const one = (ok: string, bad: readonly string[]) => [ok, ...bad].map((c, i) => ({ html: eo(c), ok: i === 0 }));
const heb = (ok: string, bad: readonly string[]) => [ok, ...bad].map((c, i) => ({ html: c, ok: i === 0 }));
const BOTH = [...BE, ...HAVE], BE_NEW = BE.filter(isNew), HAVE_NEW = HAVE.filter(isNew), ASK_BE = BE_NEW.filter(askable), ASK_HAVE = HAVE_NEW.filter(askable), ASK = [...ASK_BE, ...ASK_HAVE];
const PRON = BE.filter((f) => f.who.pronoun);
const VERBS = ['am', 'is', 'are'] as const;
const right = (w: Who) => (w.be === 'is' ? 'has' : 'have');
const swap = (f: Fact) => (f.verb === 'be' ? VERBS.filter((v) => v !== f.who.be).map((v) => `${f.who.en} ${v} ${f.rest}.`) : [`${f.who.en} ${right(f.who) === 'has' ? 'have' : 'has'} ${f.rest}.`]);
/** Tiles: the subject and what comes after the verb stay whole, so there is one right order. */
const split = (s: string, f: Fact) => { const t = s.replace(/[.?]$/, ''), i = t.indexOf(f.rest), head = t.slice(0, i).trim(); return { head, rest: f.rest }; };
const statement = (f: Fact, no: boolean): string[] => {
  const s = split(no ? f.no : f.yes, f), subject = no && f.who.en === 'I' && f.verb === 'be' ? "I'm" : f.who.en;
  return [subject, ...s.head.slice(subject.length).trim().split(' '), s.rest];
};
const question = (f: Fact): string[] => {
  const { head } = split(f.ask, f), words = head.split(' '), first = words.shift()!, have = f.verb === 'have' ? [words.pop()!] : [];
  return [first, words.join(' '), ...have, f.rest];
};
const NOT_HINTS = (f: Fact): Hints => (f.verb === 'be'
  ? ['מוסיפים not אחרי am, is או are.', "אפשר לקצר: is not = isn't, are not = aren't, I am not = I'm not.", `הנושא הוא "${f.who.en}", והוא הולך עם ${f.who.be}.`]
  : ["בשלילה עם have / has מוסיפים don't או doesn't לפני הפועל.", "אחרי doesn't ואחרי don't כותבים תמיד have.", `הנושא הוא "${f.who.en}". איתו כותבים ${does(f.who).toLowerCase()}n't.`]);
const ASK_HINTS = (f: Fact): Hints => (f.verb === 'be'
  ? ['בשאלה, am, is או are עובר לתחילת המשפט.', 'אחריו בא הנושא, ואחריו שאר המשפט.', `השאלה מתחילה ב-${eo(f.ask.split(' ')[0]!)}.`]
  : ['בשאלה עם have מתחילים ב-Do או ב-Does.', 'Does הולך עם he, she, it או עם אחד. Do הולך עם כל השאר.', `השאלה מתחילה ב-${does(f.who)}, והפועל הוא תמיד have.`]);
const SHORT_HINTS = (f: Fact): Hints => ['בתשובה קצרה חוזרים על הפועל שפתח את השאלה: Is עם is, Are עם are, Do עם do, Does עם does.', 'בתשובה עם Yes לא מקצרים. בתשובה עם No מוסיפים not או מקצרים.', `במקום השם כותבים he, she, it, they או I. כאן: ${eo(f.who.answer!)}.`];
const translation = (f: Fact, no: boolean) => `${eo(no ? f.no : f.yes)} בעברית: ${no ? f.heNo : f.heYes}`;
const pickNo = (r: Rng) => r.pick([true, false]);
/** Two more facts with another subject or another ending, for a choice between sentences. */
function near(r: Rng, f: Fact, pool: readonly Fact[]): Fact[] {
  const others = r.shuffle(pool.filter((x) => x !== f));
  return [others.find((x) => x.who === f.who && x.rest !== f.rest)!, others.find((x) => x.rest === f.rest && x.who !== f.who)!].filter(Boolean).concat(others).filter((x, i, a) => a.indexOf(x) === i).slice(0, 2);
}

export const moreBe: Kind[] = [
{ id: 'nb1', topic: 'enbe', level: 1, type: 'mc', make(r) {
  const f = r.pick(BE_NEW);
  return { text: `בחרי את המילה הנכונה:${en(`${f.who.en} ${GAP} ${f.rest}.`)}`, say: f.yes, tag: 'be', options: one(f.who.be, VERBS.filter((v) => v !== f.who.be)), hints: BE_HINTS(f.who.en), solution: translation(f, false) };
} },
{ id: 'nb2', topic: 'enbe', level: 2, type: 'mc', make(r) {
  const f = r.pick(BE), fits = (w: Who) => w.be === f.who.be;
  const bad = r.shuffle(WHO.filter((w) => !fits(w) && !w.animal)).filter((w, i, a) => a.findIndex((x) => x.be === w.be) === i || i < 5).slice(0, 3);
  return { text: `מי מתאים לתחילת המשפט?${en(`${GAP} ${f.who.be} ${f.rest}.`)}`, say: f.yes, tag: 'be', options: one(f.who.en, bad.map((w) => w.en)),
    hints: [`המילה במשפט היא ${eo(f.who.be)}. עם מי היא הולכת?`, 'I הולך עם am. אחד הולך עם is. you, we, they ושניים או יותר הולכים עם are.', 'בדקי כל תשובה: זה אחד, או יותר מאחד?'], solution: translation(f, false) };
} },
{ id: 'nb3', topic: 'enbe', level: 1, type: 'mc', small: 'six pronouns, each in a few sentences', make(r) {
  const f = r.pick(PRON), short = contraction(f.who), s = f.who.en, end = short.split("'")[1]!;
  return { text: `איך מקצרים את המשפט?${en(f.yes)}`, say: `${short} ${f.rest}.`, tag: 'short', options: one(`${short} ${f.rest}.`, [`${s}${end} ${f.rest}.`, `${s}'${f.who.be} ${f.rest}.`, `${s}'${end === 's' ? 're' : 's'} ${f.rest}.`]),
    hints: ['בצורה הקצרה מחברים את שתי המילים למילה אחת.', 'במקום האות שנעלמת שמים גרש.', `מהמילה ${eo(f.who.be)} נעלמת האות הראשונה, ונשאר ${eo(end)}.`], solution: `${eo(`${s} ${f.who.be} = ${short}`)}<br>${eo(`${short} ${f.rest}.`)}` };
} },
{ id: 'nb4', topic: 'enbe', level: 2, type: 'str', strict: true, small: 'six pronouns, each in a few sentences', make(r) {
  const f = r.pick(PRON), short = contraction(f.who);
  return { text: `כתבי רק את שתי המילים הראשונות, <b>בצורה הקצרה</b>:${en(f.yes)}`, say: `${short} ${f.rest}.`, tag: 'short', accept: [short, `${short} ${f.rest}`],
    hints: ['בצורה הקצרה מחברים את שתי המילים למילה אחת.', 'במקום האות שנעלמת שמים גרש (\').', `מהמילה ${eo(f.who.be)} נעלמת האות הראשונה.`], solution: eo(`${f.who.en} ${f.who.be} = ${short}`) };
} },
{ id: 'nb5', topic: 'enbe', level: 2, type: 'mc', make(r) {
  const f = r.pick(BE), bad = near(r, f, BE);
  return { text: 'הקשיבי למשפט. איזה משפט שמעת?', listen: f.yes, tag: 'be', fallback: `${NO_SOUND}המשפט בעברית: <b>${f.heYes}</b>`, options: one(f.yes, bad.map((x) => x.yes)),
    hints: [LISTEN, 'שימי לב למילה הראשונה: על מי מדברים?', `המשפט נגמר ב-${eo(f.rest)}.`], solution: translation(f, false) };
} },
{ id: 'nb6', topic: 'enbe', level: 3, type: 'order', make(r) {
  const f = r.pick(BE), extra = r.pick(VERBS.filter((v) => v !== f.who.be));
  return { text: `בני את המשפט באנגלית: <b>${f.heYes}</b><br>אריח אחד מיותר.`, say: f.yes, tag: 'be build', tiles: statement(f, false), extra: [extra], end: '.',
    hints: ['באנגלית לא מוותרים על am, is או are, גם אם בעברית אין מילה כזאת.', `מתחילים בנושא: ${eo(f.who.en)}.`, BE_HINTS(f.who.en)[1]], solution: translation(f, false) };
} },
{ id: 'nb7', topic: 'enbe', level: 3, type: 'str', make(r) {
  const f = r.pick(BE);
  return { text: `כתבי באנגלית: <b>${f.heYes}</b><br>מילים שיעזרו לך: ${eo(f.who.en)}, ${eo(f.rest)}.`, say: f.yes, tag: 'be', accept: spellings(f),
    hints: ['באנגלית לא מוותרים על am, is או are.', `המשפט מתחיל ב-${eo(f.who.en)}.`, `איזו מילה הולכת עם ${eo(f.who.en)}: am, is או are?`], solution: translation(f, false) };
} },
{ id: 'nb8', topic: 'enbe', level: 1, type: 'mc', make(r) {
  const f = r.pick(BE), [a, b] = near(r, f, BE);
  return { text: `מה הפירוש של המשפט?${en(f.yes)}`, say: f.yes, tag: 'be', options: heb(f.heYes, [a!.heYes, b!.heYes]),
    hints: ['קודם בדקי על מי מדברים. זאת המילה הראשונה.', 'am, is ו-are לא מתורגמים לעברית.', `המילים ${eo(f.rest)} אומרות איך או איפה.`], solution: translation(f, false) };
} },
];

export const moreHave: Kind[] = [
{ id: 'nh1', topic: 'enhave', level: 1, type: 'mc', make(r) {
  const f = r.pick(HAVE_NEW), v = right(f.who);
  return { text: `בחרי את המילה הנכונה:${en(`${f.who.en} ${GAP} ${f.rest}.`)}`, say: f.yes, tag: 'have', options: one(v, [v === 'has' ? 'have' : 'has']), hints: HAVE_HINTS(f.who.en), solution: translation(f, false) };
} },
{ id: 'nh2', topic: 'enhave', level: 2, type: 'mc', make(r) {
  const f = r.pick(HAVE), bad = r.shuffle(WHO.filter((w) => right(w) !== right(f.who) && !w.animal)).slice(0, 2);
  return { text: `מי מתאים לתחילת המשפט?${en(`${GAP} ${right(f.who)} ${f.rest}.`)}`, say: f.yes, tag: 'have', options: one(f.who.en, bad.map((w) => w.en)),
    hints: [`המילה במשפט היא ${eo(right(f.who))}. עם מי היא הולכת?`, 'has הולך רק עם he, she, it או עם אחד. have הולך עם כל השאר, גם עם I ו-you.', 'בדקי כל תשובה: זה אחד, או יותר מאחד?'], solution: translation(f, false) };
} },
{ id: 'nh3', topic: 'enhave', level: 2, type: 'mc', make(r) {
  const f = r.pick(HAVE), bad = near(r, f, HAVE);
  return { text: 'הקשיבי למשפט. איזה משפט שמעת?', listen: f.yes, tag: 'have', fallback: `${NO_SOUND}המשפט בעברית: <b>${f.heYes}</b>`, options: one(f.yes, bad.map((x) => x.yes)),
    hints: [LISTEN, 'שימי לב למילה הראשונה: למי יש?', `המשפט נגמר ב-${eo(f.rest)}.`], solution: translation(f, false) };
} },
{ id: 'nh4', topic: 'enhave', level: 3, type: 'order', make(r) {
  const f = r.pick(HAVE), v = right(f.who);
  return { text: `בני את המשפט באנגלית: <b>${f.heYes}</b><br>אריח אחד מיותר.`, say: f.yes, tag: 'have build', tiles: statement(f, false), extra: [v === 'has' ? 'have' : 'has'], end: '.',
    hints: ['"יש ל..." אומרים באנגלית עם have או has.', `מתחילים במי שיש לו: ${eo(f.who.en)}.`, HAVE_HINTS(f.who.en)[0]], solution: translation(f, false) };
} },
{ id: 'nh5', topic: 'enhave', level: 3, type: 'str', make(r) {
  const f = r.pick(HAVE);
  return { text: `כתבי באנגלית: <b>${f.heYes}</b><br>מילים שיעזרו לך: ${eo(f.who.en)}, ${eo(f.rest)}.`, say: f.yes, tag: 'have', accept: spellings(f),
    hints: ['"יש ל..." אומרים באנגלית עם have או has.', `המשפט מתחיל ב-${eo(f.who.en)}.`, `איזו מילה הולכת עם ${eo(f.who.en)}: have או has?`], solution: translation(f, false) };
} },
{ id: 'nh6', topic: 'enhave', level: 3, type: 'mc', make(r) {
  const f = r.pick(BOTH), v = f.verb === 'be' ? f.who.be : right(f.who);
  return { text: `איזו מילה מתאימה למשפט?${en(`${f.who.en} ${GAP} ${f.rest}.`)}`, say: f.yes, tag: 'choose', options: one(v, [...VERBS, 'have', 'has'].filter((x) => x !== v)),
    hints: ['קודם החליטי: המשפט מספר מה יש למישהו, או איך ואיפה הוא?', f.verb === 'be' ? 'כאן מספרים איך או איפה, ולכן צריך am, is או are.' : 'כאן מספרים מה יש, ולכן צריך have או has.', `עכשיו בדקי את הנושא "${f.who.en}": אחד, או יותר מאחד?`], solution: translation(f, false) };
} },
{ id: 'nh7', topic: 'enhave', level: 1, type: 'mc', make(r) {
  const f = r.pick(BOTH);
  return { text: `מה המשפט מספר לנו?${en(f.yes)}`, say: f.yes, tag: 'choose', options: [{ html: 'מה <b>יש</b> למישהו', ok: f.verb === 'have' }, { html: '<b>איך</b> מישהו מרגיש או <b>איפה</b> הוא', ok: f.verb === 'be' }].map((o) => (f.rest === 'funny' || f.rest === 'late' ? { ...o, html: o.html.replace('מרגיש או', 'או') } : o)),
    hints: ['חפשי את הפועל: am, is, are, או have, has?', 'have ו-has מספרים מה יש. am, is ו-are מספרים איך או איפה.', `הפועל כאן הוא ${eo(f.verb === 'be' ? f.who.be : right(f.who))}.`], solution: translation(f, false) };
} },
];

export const moreNegatives: Kind[] = [
{ id: 'nn1', topic: 'enneg', level: 1, type: 'mc', make(r) {
  const f = r.pick(BOTH), no = pickNo(r);
  return { text: 'הקשיבי למשפט. הוא בחיוב או בשלילה?', listen: no ? f.no : f.yes, tag: f.verb, fallback: `${NO_SOUND}המשפט הוא:${en(no ? f.no : f.yes)}`, options: [{ html: 'בחיוב (כן)', ok: !no }, { html: 'בשלילה (לא)', ok: no }],
    hints: [LISTEN, "בשלילה שומעים not, isn't, aren't, don't או doesn't.", `הקשיבי טוב למה שבא מיד אחרי ${eo(f.who.en)}.`], solution: translation(f, no) };
} },
{ id: 'nn2', topic: 'enneg', level: 1, type: 'mc', make(r) {
  const f = r.pick(BE_NEW), v = f.who.be === 'am' ? 'am not' : `${f.who.be}n't`, no = `${f.who.en} ${v} ${f.rest}.`;
  return { text: `השלימי למשפט שלילה:${en(`${f.who.en} ${GAP} ${f.rest}.`)}`, say: no, tag: 'be', options: one(v, ['am not', "isn't", "aren't"].filter((x) => x !== v)),
    hints: ["isn't = is not, aren't = are not.", 'I הולך עם am not. אחד הולך עם isn\'t. כל השאר הולכים עם aren\'t.', `הנושא הוא "${f.who.en}". אחד, או יותר מאחד?`], solution: `${eo(no)} בעברית: ${f.heNo}` };
} },
{ id: 'nn3', topic: 'enneg', level: 2, type: 'mc', make(r) {
  const f = r.pick(HAVE_NEW), v = `${does(f.who).toLowerCase()}n't`;
  return { text: `השלימי למשפט שלילה:${en(`${f.who.en} ${GAP} have ${f.rest}.`)}`, say: f.no, tag: 'have', options: one(v, [v === "don't" ? "doesn't" : "don't", "isn't", 'not']),
    hints: NOT_HINTS(f), solution: translation(f, true) };
} },
{ id: 'nn4', topic: 'enneg', level: 2, type: 'str', make(r) {
  const f = r.pick(BE_NEW);
  return { text: `כתבי את המשפט בשלילה:${en(f.yes)}`, say: f.no, tag: 'be', accept: spellings(f, true), hints: NOT_HINTS(f), solution: translation(f, true) };
} },
{ id: 'nn5', topic: 'enneg', level: 3, type: 'str', make(r) {
  const f = r.pick(HAVE_NEW);
  return { text: `כתבי את המשפט בשלילה:${en(f.yes)}`, say: f.no, tag: 'have', accept: spellings(f, true), hints: NOT_HINTS(f), solution: translation(f, true) };
} },
{ id: 'nn6', topic: 'enneg', level: 3, type: 'str', make(r) {
  const f = r.pick(BOTH);
  return { text: `המשפט בשלילה. כתבי אותו <b>בחיוב</b>:${en(f.no)}`, say: f.yes, tag: f.verb, accept: spellings(f),
    hints: f.verb === 'be' ? ['מורידים את not, וכל השאר נשאר.', "isn't = is not, aren't = are not, I'm not = I am not.", `עם ${eo(f.who.en)} כותבים ${eo(f.who.be)}.`] : ["מורידים את don't או doesn't.", 'שימי לב לפועל: have או has, לפי הנושא.', `הנושא הוא "${f.who.en}". איתו כותבים ${eo(right(f.who))}.`], solution: translation(f, false) };
} },
{ id: 'nn7', topic: 'enneg', level: 2, type: 'order', make(r) {
  const f = r.pick(BOTH);
  return { text: `בני את המשפט באנגלית: <b>${f.heNo}</b>`, say: f.no, tag: `${f.verb} build`, tiles: statement(f, true), end: '.', hints: ['המשפט מתחיל בנושא, במי שמדברים עליו.', NOT_HINTS(f)[0], `המשפט נגמר ב-${eo(f.rest)}.`], solution: translation(f, true) };
} },
{ id: 'nn8', topic: 'enneg', level: 3, type: 'order', make(r) {
  const f = r.pick(HAVE), v = `${does(f.who).toLowerCase()}n't`;
  return { text: `בני את המשפט באנגלית: <b>${f.heNo}</b><br>שני אריחים מיותרים.`, say: f.no, tag: 'have build', tiles: statement(f, true), extra: [v === "don't" ? "doesn't" : "don't", 'has'], end: '.', hints: NOT_HINTS(f), solution: translation(f, true) };
} },
{ id: 'nn9', topic: 'enneg', level: 3, type: 'mc', make(r) {
  const f = r.pick(BOTH), s = f.who.en, v = `${does(f.who).toLowerCase()}n't`;
  const bad = f.verb === 'be' ? [`${s} ${v} ${f.rest}.`, `${s} not ${f.rest}.`, `${s} ${f.who.be === 'is' ? "aren't" : "isn't"} ${f.rest}.`] : [`${s} ${v === "don't" ? "doesn't" : "don't"} have ${f.rest}.`, `${s} ${v} has ${f.rest}.`, `${s} not have ${f.rest}.`];
  return { text: `איך אומרים באנגלית: <b>${f.heNo}</b>`, say: f.no, tag: f.verb, options: one(f.no, bad), hints: NOT_HINTS(f), solution: translation(f, true) };
} },
];

export const moreQuestions: Kind[] = [
{ id: 'nq1', topic: 'enq', level: 1, type: 'mc', make(r) {
  const f = r.pick(ASK_BE), [v, ...rest] = f.ask.split(' ');
  return { text: `איזו מילה פותחת את השאלה?${en(`${GAP} ${rest.join(' ')}`)}`, say: f.ask, tag: 'be', options: one(v!, ['Is', 'Are', 'Do', 'Does'].filter((x) => x !== v)), hints: ['אין בשאלה have, ולכן היא מתחילה ב-Is או ב-Are.', 'Is הולך עם אחד. Are הולך עם you, they או עם שניים ויותר.', `הנושא הוא "${f.who.en}". אחד, או יותר מאחד?`], solution: eo(f.ask) };
} },
{ id: 'nq2', topic: 'enq', level: 2, type: 'mc', make(r) {
  const f = r.pick(ASK_HAVE), [v, ...rest] = f.ask.split(' ');
  return { text: `איזו מילה פותחת את השאלה?${en(`${GAP} ${rest.join(' ')}`)}`, say: f.ask, tag: 'have', options: one(v!, ['Is', 'Are', 'Do', 'Does'].filter((x) => x !== v)), hints: ASK_HINTS(f).slice(0, 2).concat(`הנושא הוא "${f.who.en}". אחד, או יותר מאחד?`) as unknown as Hints, solution: eo(f.ask) };
} },
{ id: 'nq3', topic: 'enq', level: 2, type: 'mc', make(r) {
  const f = r.pick(ASK), yes = pickNo(r), ok = shortAnswer(f, yes), other: Fact = { ...f, verb: f.verb === 'be' ? 'have' : 'be' };
  const flip: Fact = { ...f, who: { ...f.who, be: f.who.be === 'is' ? 'are' : 'is' } }, bad = [shortAnswer(other, yes), f.who.answer === 'I' ? `${yes ? 'Yes' : 'No'}, you ${f.verb === 'be' ? 'are' : 'do'}${yes ? '' : "n't"}.` : shortAnswer(flip, yes)];
  return { text: `בחרי את התשובה הקצרה הנכונה (${yes ? 'כן' : 'לא'}):${en(f.ask)}`, say: `${f.ask} ${ok}`, tag: 'short', options: one(ok, bad), hints: SHORT_HINTS(f), solution: `${eo(`${f.ask} ${ok}`)}` };
} },
{ id: 'nq4', topic: 'enq', level: 3, type: 'str', strict: true, make(r) {
  const f = r.pick(ASK), yes = pickNo(r), ok = shortAnswer(f, yes), s = f.who.answer!, long = ok.replace("n't", ' not').replace("I'm not", 'I am not');
  return { text: `כתבי תשובה קצרה עם ${eo(yes ? 'Yes' : 'No')}:${en(f.ask)}`, say: `${f.ask} ${ok}`, tag: 'short', accept: (yes ? [ok] : [ok, long, ...(f.verb === 'be' && s !== 'I' ? [`No, ${s}'${f.who.be === 'is' ? 's' : 're'} not.`] : [])]).filter((x, i, a) => a.indexOf(x) === i).flatMap((x) => (s === 'it' ? [x, x.replace(' it', ' he'), x.replace(' it', ' she')] : [x])), hints: SHORT_HINTS(f), solution: `${eo(`${f.ask} ${ok}`)}` };
} },
{ id: 'nq5', topic: 'enq', level: 3, type: 'str', make(r) {
  const f = r.pick(ASK_BE);
  return { text: `הפכי את המשפט לשאלה:${en(f.yes)}`, say: f.ask, tag: 'be', accept: [f.ask], hints: ASK_HINTS(f), solution: eo(f.ask) };
} },
{ id: 'nq6', topic: 'enq', level: 3, type: 'str', make(r) {
  const f = r.pick(ASK_HAVE);
  return { text: `הפכי את המשפט לשאלה עם Do או Does:${en(f.yes)}`, say: f.ask, tag: 'have', accept: [f.ask], hints: ASK_HINTS(f), solution: eo(f.ask) };
} },
{ id: 'nq7', topic: 'enq', level: 2, type: 'order', make(r) {
  const f = r.pick(ASK);
  return { text: `בני שאלה באנגלית: <b>האם ${f.heYes.replace('.', '?')}</b>`, say: f.ask, tag: `${f.verb} build`, tiles: question(f), end: '?', hints: ASK_HINTS(f), solution: `${eo(f.ask)} בעברית: האם ${f.heYes.replace('.', '?')}` };
} },
{ id: 'nq8', topic: 'enq', level: 2, type: 'mc', make(r) {
  const f = r.pick(ASK), yes = pickNo(r), ok = shortAnswer(f, yes), rest = r.shuffle(ASK.filter((x) => (x.verb !== f.verb || x.who.be !== f.who.be) && x.who.answer !== f.who.answer)), a = rest[0]!, b = rest.find((x) => shortAnswer(x, yes) !== shortAnswer(a, yes))!;
  return { text: 'הקשיבי לשאלה. איזו תשובה מתאימה לה?', listen: f.ask, tag: 'short', fallback: `${NO_SOUND}השאלה היא:${en(f.ask)}`, options: one(ok, [shortAnswer(a, yes), shortAnswer(b, yes)]), hints: [LISTEN, 'שימי לב למילה הראשונה בשאלה: Is, Are, Do או Does?', `השאלה היא על ${eo(f.who.en)}.`], solution: `${eo(`${f.ask} ${ok}`)}` };
} },
{ id: 'nq9', topic: 'enq', level: 1, type: 'mc', make(r) {
  const f = r.pick(ASK), asks = pickNo(r);
  return { text: 'הקשיבי. שמעת שאלה או משפט רגיל?', listen: asks ? f.ask : f.yes, tag: f.verb, fallback: `${NO_SOUND}המשפט הוא:${en((asks ? f.ask : f.yes).replace(/[.?]$/, ''))}`, options: [{ html: 'שאלה', ok: asks }, { html: 'משפט רגיל', ok: !asks }],
    hints: [LISTEN, 'שאלה מתחילה ב-Is, Are, Do או Does.', 'משפט רגיל מתחיל במי שמדברים עליו.'], solution: asks ? `${eo(f.ask)} זאת שאלה.` : `${translation(f, false)} זה משפט רגיל.` };
} },
];

const wrong = (r: Rng, f: Fact) => r.pick(swap(f));
export const moreMixed: Kind[] = [
{ id: 'nm1', topic: 'enmix', level: 2, type: 'str', make(r) {
  const f = r.pick(BE_NEW);
  return { text: `במשפט יש טעות אחת, בפועל. כתבי את המשפט הנכון:${en(wrong(r, f))}`, say: f.yes, tag: 'be fix', accept: spellings(f), hints: BE_HINTS(f.who.en), solution: translation(f, false) };
} },
{ id: 'nm2', topic: 'enmix', level: 3, type: 'str', make(r) {
  const f = r.pick(HAVE_NEW), no = pickNo(r), v = `${does(f.who).toLowerCase()}n't`, bad = no ? f.no.replace(v, v === "don't" ? "doesn't" : "don't") : wrong(r, f);
  return { text: `במשפט יש טעות אחת, בפועל. כתבי את המשפט הנכון:${en(bad)}`, say: no ? f.no : f.yes, tag: 'have fix', accept: spellings(f, no), hints: no ? NOT_HINTS(f) : HAVE_HINTS(f.who.en), solution: translation(f, no) };
} },
{ id: 'nm3', topic: 'enmix', level: 2, type: 'mc', make(r) {
  const f = r.pick(BOTH), good = near(r, f, BOTH), bad = wrong(r, f);
  return { text: 'באיזה משפט יש <b>טעות</b>?', tag: `${f.verb} fix`, options: one(bad, good.map((x) => x.yes)), hints: ['בדקי כל משפט לבד: מי הנושא, ואיזה פועל בא אחריו?', 'I הולך עם am ועם have. אחד הולך עם is ועם has. כל השאר הולכים עם are ועם have.', `הטעות היא במשפט שמתחיל ב-${eo(f.who.en)}.`], solution: `התיקון: ${eo(f.yes)}` };
} },
{ id: 'nm4', topic: 'enmix', level: 2, type: 'order', make(r) {
  const f = r.pick(BOTH), no = pickNo(r);
  return { text: 'הקשיבי למשפט, וסדרי את האריחים לפי מה ששמעת.', listen: no ? f.no : f.yes, tag: 'build', fallback: `${NO_SOUND}המשפט בעברית: <b>${no ? f.heNo : f.heYes}</b>`, tiles: statement(f, no), end: '.', hints: [LISTEN, `המשפט מתחיל ב-${eo(f.who.en)}.`, `המשפט נגמר ב-${eo(f.rest)}.`], solution: translation(f, no) };
} },
{ id: 'nm5', topic: 'enmix', level: 3, type: 'order', make(r) {
  const f = r.pick(ASK), first = f.ask.split(' ')[0]!, extra = { Is: 'Are', Are: 'Is', Do: 'Does', Does: 'Do' }[first]!;
  return { text: `בני שאלה באנגלית: <b>האם ${f.heYes.replace('.', '?')}</b><br>אריח אחד מיותר.`, say: f.ask, tag: 'build', tiles: question(f), extra: [extra], end: '?', hints: ASK_HINTS(f), solution: eo(f.ask) };
} },
{ id: 'nm6', topic: 'enmix', level: 3, type: 'multi', make(r) {
  const [a, b, c, d] = r.shuffle(BOTH) as [Fact, Fact, Fact, Fact];
  return { text: 'סמני את <b>שני</b> המשפטים הנכונים.', tag: 'fix', say: `${a.yes} ${b.yes}`, options: [...[a, b].map((f) => ({ html: eo(f.yes), ok: true })), ...[c, d].map((f) => ({ html: eo(wrong(r, f)), ok: false }))], hints: ['בדקי כל משפט לבד: מי הנושא, ואיזה פועל בא אחריו?', 'I הולך עם am ועם have. אחד הולך עם is ועם has. כל השאר הולכים עם are ועם have.', `אחד המשפטים הנכונים מתחיל ב-${eo(a.who.en)}.`], solution: `הנכונים: ${eo(`${a.yes} ${b.yes}`)} התיקון לאחרים: ${eo(`${c.yes} ${d.yes}`)}` };
} },
];
