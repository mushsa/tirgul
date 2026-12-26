import type { Hints } from '../../../src/engine/types.ts';
import type { Rng } from '../../../src/engine/rng.ts';
import { eq } from '../format.ts';

export const PLACE3: Record<number, string> = { 1: 'יחידות', 10: 'עשרות', 100: 'מאות', 1000: 'אלפים' };
export function addSteps(a: number, b: number): string{
  const names = ['יחידות', 'עשרות', 'מאות', 'אלפים']; let carry = 0; const out: string[] = [];
  for (let i = 0; i < 4; i++) {
    if (a < 10 ** i && b < 10 ** i && !carry) break;
    const da = Math.floor(a / 10 ** i) % 10, db = Math.floor(b / 10 ** i) % 10, s = da + db + carry;
    out.push(`${names[i]}: ${eq(`${da} + ${db}${carry ? ' + 1' : ''} = ${s}`)}${s > 9 && i < 3 ? `, כותבים ${s % 10} ומעבירים 1 ל${names[i + 1]}` : ''}`); carry = s > 9 ? 1 : 0;
  }
  return out.join('. ') + '.';
}
export function addPair(r: Rng, digitsA: number, digitsB: number, carries: number): [number, number]{
  for (let guard = 0; guard < 400; guard++) {
    const a = r.int(10 ** (digitsA - 1), 10 ** digitsA - 1), b = r.int(10 ** (digitsB - 1), 10 ** digitsB - 1);
    if (a + b > 9999 || a % 10 === 0 || b % 10 === 0) continue;
    let c = 0, n = 0; for (let i = 0; i < 4; i++) { const s = Math.floor(a / 10 ** i) % 10 + Math.floor(b / 10 ** i) % 10 + c; c = s > 9 ? 1 : 0; n += c; }
    if (n === carries) return [a, b];
  }
  return carries === 0 ? [2143, 325] : carries === 1 ? [2436, 1247] : [2768, 1456];
}
export const ADD_HINTS: Hints = ['כתבי את המספרים במחברת אחד מתחת לשני: יחידות מתחת ליחידות, עשרות מתחת לעשרות, מאות מתחת למאות.', 'מתחילים תמיד מהיחידות, בצד ימין, ומתקדמים שמאלה.', 'אם הסכום בטור הוא 10 או יותר, כותבים רק את ספרת היחידות שלו ומעבירים 1 לטור הבא.'];
export const MUL_ITEMS: [string, string, string][] = [['שקיות', 'בכל שקית', 'סוכריות'], ['קופסאות', 'בכל קופסה', 'עפרונות'], ['צלחות', 'בכל צלחת', 'עוגיות'], ['שורות', 'בכל שורה', 'כיסאות'], ['אגרטלים', 'בכל אגרטל', 'פרחים']];
export const DIV_ITEMS: [string, string, string, string][] = [['מדבקות', 'אותן', 'חברות', 'כל חברה'], ['סוכריות', 'אותן', 'ילדות', 'כל ילדה'], ['בלונים', 'אותם', 'ילדות', 'כל ילדה'], ['חרוזים', 'אותם', 'חברות', 'כל חברה'], ['עוגיות', 'אותן', 'בנות דודות', 'כל בת דודה']];
export function subSteps(a: number, b: number): string{
  const names = ['יחידות', 'עשרות', 'מאות', 'אלפים'], one = ['', 'עשרת אחת', 'מאה אחת', 'אלף אחד']; let br = 0; const out: string[] = [];
  for (let i = 0; i < 4; i++) {
    if (a < 10 ** i) break;
    const da = Math.floor(a / 10 ** i) % 10 - br, db = Math.floor(b / 10 ** i) % 10; const need = da < db; const top = need ? da + 10 : da;
    out.push(`${names[i]}: ${br ? `נשארו ${da}. ` : ''}${need ? `אי אפשר להוריד ${db} מ-${da}, אז פורטים ${one[i + 1]} ומקבלים ${top}. ` : ''}${eq(`${top} − ${db} = ${top - db}`)}`); br = need ? 1 : 0;
  }
  return out.join('. ') + '.';
}
export function subPair(r: Rng, digitsA: number, digitsB: number, borrows: number): [number, number]{
  for (let guard = 0; guard < 600; guard++) {
    const a = r.int(10 ** (digitsA - 1), 10 ** digitsA - 1), b = r.int(10 ** (digitsB - 1), 10 ** digitsB - 1);
    if (String(a).includes('0') || b % 10 === 0 || a - b < 100) continue;
    let br = 0, n = 0; for (let i = 0; i < 4; i++) { const need = Math.floor(a / 10 ** i) % 10 - br < Math.floor(b / 10 ** i) % 10; br = need ? 1 : 0; n += br; }
    if (n === borrows) return [a, b];
  }
  return borrows === 0 ? [4687, 352] : borrows === 1 ? [5472, 2138] : [6342, 1785];
}
export const SUB_HINTS: Hints = ['כתבי את המספרים במחברת אחד מתחת לשני: המספר הגדול למעלה, יחידות מתחת ליחידות, עשרות מתחת לעשרות.', 'מתחילים תמיד מהיחידות, בצד ימין, ומתקדמים שמאלה.', 'אם הספרה למעלה קטנה מהספרה שמתחתיה, פורטים אחד מהטור שמשמאל. הוא שווה 10 בטור שלך, ובטור שמשמאל נשאר אחד פחות.'];
