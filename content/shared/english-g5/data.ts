/** Sentences for to be and to have. New words go here: every kind in more.ts builds on these lists. */
type Form = 0 | 1 | 2 | 3; // Hebrew agreement: he, she, they (masculine), they (feminine)
export interface Who {
  en: string;
  he: string;
  /** Hebrew "to ...", for "has". */
  to: string;
  form: Form;
  be: 'am' | 'is' | 'are';
  /** The pronoun of a short answer. Without it there are no questions about this subject. */
  answer?: string;
  pronoun?: true;
  animal?: true;
}
const he = (en: string, h: string, to: string, form: Form, be: Who['be'], answer?: string, more: Partial<Who> = {}): Who => ({ en, he: h, to, form, be, ...(answer ? { answer } : {}), ...more });
export const WHO: Who[] = [
  he('I', 'אני', 'לי', 1, 'am', undefined, { pronoun: true }), he('You', 'את', 'לך', 1, 'are', 'I', { pronoun: true }),
  he('He', 'הוא', 'לו', 0, 'is', 'he', { pronoun: true }), he('She', 'היא', 'לה', 1, 'is', 'she', { pronoun: true }),
  he('We', 'אנחנו', 'לנו', 2, 'are', undefined, { pronoun: true }), he('They', 'הם', 'להם', 2, 'are', 'they', { pronoun: true }),
  he('Dana', 'דנה', 'לדנה', 1, 'is', 'she'), he('Tom', 'תום', 'לתום', 0, 'is', 'he'),
  he('My sister', 'אחותי', 'לאחותי', 1, 'is', 'she'), he('My uncle', 'הדוד שלי', 'לדוד שלי', 0, 'is', 'he'),
  he('My brothers', 'האחים שלי', 'לאחים שלי', 2, 'are', 'they'), he('Dana and Tom', 'דנה ותום', 'לדנה ולתום', 2, 'are', 'they'), he('Dana and I', 'דנה ואני', 'לדנה ולי', 3, 'are'),
  he('The dog', 'הכלב', 'לכלב', 0, 'is', 'it', { animal: true }), he('The cats', 'החתולים', 'לחתולים', 2, 'are', 'they', { animal: true }),
];
/** English, then Hebrew for he, she, they, they (feminine). */
type State = [en: string, ...he: [string, string, string, string]];
const same = (en: string, h: string): State => [en, h, h, h, h];
const STATES: State[] = [
  ['happy', 'שמח', 'שמחה', 'שמחים', 'שמחות'], ['sad', 'עצוב', 'עצובה', 'עצובים', 'עצובות'], ['tired', 'עייף', 'עייפה', 'עייפים', 'עייפות'], ['hungry', 'רעב', 'רעבה', 'רעבים', 'רעבות'],
  same('in the garden', 'בגינה'), same('at home', 'בבית'), same('in the park', 'בפארק'),
];
const PEOPLE_ONLY: State[] = [same('at school', 'בבית הספר'), same('in the classroom', 'בכיתה'), ['late', 'מאחר', 'מאחרת', 'מאחרים', 'מאחרות'], ['funny', 'מצחיק', 'מצחיקה', 'מצחיקים', 'מצחיקות']];
const THINGS: [string, string][] = [['a dog', 'כלב'], ['a cat', 'חתול'], ['a blue bag', 'תיק כחול'], ['a red bike', 'אופניים אדומים'], ['a new book', 'ספר חדש'], ['a computer', 'מחשב'], ['a big garden', 'גינה גדולה'], ['a small ball', 'כדור קטן'], ['a new pencil', 'עיפרון חדש']];
const TOYS: [string, string][] = [['a small ball', 'כדור קטן'], ['a new toy', 'צעצוע חדש'], ['a red ball', 'כדור אדום'], ['a big box', 'קופסה גדולה']];

export interface Fact { verb: 'be' | 'have'; who: Who; rest: string; yes: string; no: string; ask: string; heYes: string; heNo: string }
const low = (w: Who) => (w.pronoun && w.en !== 'I' || /^(?:My|The)\b/.test(w.en) ? w.en.charAt(0).toLowerCase() + w.en.slice(1) : w.en);
export const does = (w: Who) => (w.be === 'is' ? 'Does' : 'Do');
/** A part of all the pairs, spread evenly: enough for years of exams, and few enough to record. */
const spread = <T>(who: Who, i: number, list: readonly T[]): T[] => list.filter((_, j) => (i * 2 + j) % (who.pronoun ? 3 : 5) < 2);

export const BE: Fact[] = WHO.flatMap((who, i) => spread(who, i, who.animal ? STATES : [...STATES, ...PEOPLE_ONLY]).map((s): Fact => {
  const cap = who.be.charAt(0).toUpperCase() + who.be.slice(1), h = s[1 + who.form]!;
  return { verb: 'be', who, rest: s[0], yes: `${who.en} ${who.be} ${s[0]}.`, no: who.be === 'am' ? `I'm not ${s[0]}.` : `${who.en} ${who.be}n't ${s[0]}.`, ask: `${cap} ${low(who)} ${s[0]}?`, heYes: `${who.he} ${h}.`, heNo: `${who.he} לא ${h}.` };
}));
export const HAVE: Fact[] = WHO.flatMap((who, i) => spread(who, i, who.animal ? TOYS : THINGS).map((t): Fact => {
  const one = who.be === 'is';
  return { verb: 'have', who, rest: t[0], yes: `${who.en} ${one ? 'has' : 'have'} ${t[0]}.`, no: `${who.en} ${one ? "doesn't" : "don't"} have ${t[0]}.`, ask: `${does(who)} ${low(who)} have ${t[0]}?`, heYes: who.pronoun ? `יש ${who.to} ${t[1]}.` : `${who.to} יש ${t[1]}.`, heNo: who.pronoun ? `אין ${who.to} ${t[1]}.` : `${who.to} אין ${t[1]}.` };
}));
export const askable = (f: Fact) => !!f.who.answer;

/** Yes, she is. / No, they don't. */
export function shortAnswer(f: Fact, yes: boolean): string {
  const s = f.who.answer!, me = s === 'I';
  if (f.verb === 'be') return yes ? `Yes, ${s} ${me ? 'am' : f.who.be}.` : me ? "No, I'm not." : `No, ${s} ${f.who.be}n't.`;
  const v = f.who.be === 'is' ? 'does' : 'do';
  return yes ? `Yes, ${s} ${v}.` : `No, ${s} ${v}n't.`;
}
/** The short form of "she is" and the like. Only pronouns have one here. */
export const contraction = (w: Who) => `${w.en}'${{ am: 'm', is: 's', are: 're' }[w.be]}`;

/** Every correct way to write a sentence. Case, punctuation and he's / isn't are handled by the grader. */
export function spellings(f: Fact, no = false): string[] {
  const { who, rest } = f;
  if (f.verb === 'have') return no ? [f.no, f.no.replace("n't", ' not')] : [f.yes];
  if (!no) return who.be === 'is' && !who.pronoun ? [f.yes, `${who.en}'s ${rest}.`] : [f.yes];
  return [f.no, `${who.en} ${who.be} not ${rest}.`, ...(who.be === 'is' ? [`${who.en}'s not ${rest}.`] : [])];
}

/** Sentences the ported kinds already ask about in the same way. The new kinds leave them out, so no exercise comes twice. */
const PORTED = new Set(['They are at school.', 'She is happy.', 'We are in the park.', 'She is sad.', 'We are late.', 'I am tired.', 'I am sad.', 'I am late.', 'I am hungry.', 'They are at home.', 'You are happy.', 'They are in the garden.', 'They are in the park.', 'She is at home.', 'She has a cat.', 'She has a dog.', 'You have a dog.', 'We have a dog.']);
export const isNew = (f: Fact) => !PORTED.has(f.yes);
