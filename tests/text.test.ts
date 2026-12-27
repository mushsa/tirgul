import { expect, it } from 'vitest';
import { autoLtr, plainText } from '../src/engine/text.ts';

const L = (s: string) => `<span class="ltr" dir="ltr">${s}</span>`;
const F = '<span class="frac" dir="ltr"><span>1</span><span>2</span></span>';

it.each([
  ['an exercise in a sentence', 'חשבי: 3 + 4 = 7. יפה', `חשבי: ${L('3 + 4 = 7')}. יפה`],
  ['brackets inside', 'קודם (3 + 4) × 2 = 14', `קודם ${L('(3 + 4) × 2 = 14')}`],
  ['brackets of the sentence', 'נכון (כי 3 + 4 = 7)', `נכון (כי ${L('3 + 4 = 7')})`],
  ['thousands and a comma after', '1,200 : 4 = 300, ולכן', `${L('1,200 : 4 = 300')}, ולכן`],
  ['fractions joined by a sign', `${F} &lt; ${F}`, L(`${F} &lt; ${F}`)],
  ['two finished runs joined by a sign', `${L('3')} + ${L('4')}`, L(`${L('3')} + ${L('4')}`)],
  ['a bold number inside', '3 + <b>4</b> = 7', L('3 + <b>4</b> = 7')],
  ['inside bold text', '<b>כמה זה 3 + 4?</b>', `<b>כמה זה ${L('3 + 4')}?</b>`],
  ['already marked', L('3 + 4'), L('3 + 4')],
  ['a prefix is not a minus', 'מ-7 ועד ל-9', 'מ-7 ועד ל-9'],
  ['a colon that is punctuation', 'מצמצמים ב-4: 12 : 4 = 3', `מצמצמים ב-4: ${L('12 : 4 = 3')}`],
  ['a colon between two sums', 'קל יותר לחשב 5 + 5: 10 − 1', `קל יותר לחשב ${L('5 + 5')}: ${L('10 − 1')}`],
  ['a prefix before an exercise', 'שווה ל-3 + 4', `שווה ל-${L('3 + 4')}`],
  ['a negative number', 'התוצאה: -3 + 4', `התוצאה: ${L('-3 + 4')}`],
  ['a drawing is not touched', '<svg viewBox="0 0 1 1"><text>3 + 4</text></svg>', '<svg viewBox="0 0 1 1"><text>3 + 4</text></svg>'],
  ['no math', 'שלום', 'שלום'],
])('marks math: %s', (_name, html, out) => {
  expect(autoLtr(html)).toBe(out);
  expect(autoLtr(out)).toBe(out);
  expect(plainText(out)).toBe(plainText(html));
});

it('refuses broken markup', () => {
  expect(() => autoLtr('<b>3 + 4')).toThrow();
  expect(() => autoLtr('3 + 4</b>')).toThrow();
});

it('plain text ignores wrappers and colours, but not content', () => {
  expect(plainText(L('6 ÷ 2'))).toBe(plainText('6 : 2'));
  const svg = (fill: string, x: number) => `<svg><rect x="${x}" fill="${fill}"/></svg>`;
  expect(plainText(svg('red', 1))).toBe(plainText(svg('blue', 1)));
  expect(plainText(svg('red', 1))).not.toBe(plainText(svg('red', 2)));
});
