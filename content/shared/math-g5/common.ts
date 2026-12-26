import type { Rng } from '../../../src/engine/rng.ts';
import type { OptionDef } from '../../../src/engine/types.ts';
import { surveySvg } from '../figures.ts';
import { X, ltr } from '../format.ts';

export const PLACE: Record<number, string> = {1:'יחידות',10:'עשרות',100:'מאות',1000:'אלפים',10000:'עשרות האלפים',100000:'מאות האלפים'};
export type Side = 'אב' | 'בג' | 'גד' | 'דא';
export const SIDES: Side[] = ['אב','בג','גד','דא'];
export const OPP: Record<Side, Side> = { 'אב':'גד', 'בג':'דא', 'גד':'אב', 'דא':'בג' };
export const ADJ: Record<Side, [Side, Side]> = { 'אב':['בג','דא'], 'בג':['אב','גד'], 'גד':['בג','דא'], 'דא':['גד','אב'] };
export const SIDE_IDX: Record<Side, [number, number]> = { 'אב':[0,1], 'בג':[1,2], 'גד':[2,3], 'דא':[3,0] };
export const SURVEYS: [string, string[]][] = [['מהו הספורט האהוב עליכם?', ['כדורגל', 'כדורסל', 'שחייה', 'ריקוד']], ['מהי החיה האהובה עליכם?', ['כלב', 'חתול', 'סוס', 'ארנב']], ['מהי העונה האהובה עליכם?', ['קיץ', 'חורף', 'אביב', 'סתיו']], ['מהו טעם הגלידה האהוב עליכם?', ['שוקולד', 'וניל', 'תות', 'לימון']]];
export function survey(r: Rng){
  const [ask, names] = r.pick(SURVEYS); const ks = r.shuffle(r.pick([[4, 2, 1, 1], [3, 2, 2, 1], [4, 3, 1], [5, 2, 1], [3, 2, 1, 2]])); const nm = r.shuffle(names);
  const parts = ks.map((k, i) => ({ k, name: nm[i]! }));
  return { parts, svg: surveySvg(parts), intro: `בסקר שאלו את תלמידי שכבה ה: "${ask}"<br>התוצאות מוצגות בדיאגרמת העיגול. הקווים המקווקווים מחלקים את העיגול ל-8 חלקים שווים.` };
}
export const ROUND_TO: Record<number, [string, string]> = { 10: ['לעשרות הקרובות', 'היחידות'], 100: ['למאות הקרובות', 'העשרות'], 1000: ['לאלפים הקרובים', 'המאות'] };
export const SIGN_OPTS = (ok: string): OptionDef[] => [['&lt;', '<'], ['&gt;', '>'], ['=', '=']].map(([h, s]) => ({ html: ltr(h!), ok: s === ok }));
export const ORDER_RULES = 'קודם פותרים את מה שבסוגריים. אחר כך כפל וחילוק, ורק בסוף חיבור וחיסור.';
export const LEFT_RIGHT = 'כשיש רק חיבור וחיסור, או רק כפל וחילוק, פותרים לפי הסדר משמאל לימין.';
export const signOf = (a: number, b: number) => a < b ? '<' : a > b ? '>' : '=';
export const cmpText = (L: string, R: string) => `בלי לחשב במדויק, איזה סימן מתאים במקום הריבוע?${X(`${L} &nbsp;☐&nbsp; ${R}`)}`;
