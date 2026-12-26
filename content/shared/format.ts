/** Text helpers for question authors. */
export const fmt = (n: number | string): string => Number(n).toLocaleString('en-US');

/**
 * A math run that must stay left to right. The engine wraps ordinary runs by itself (src/engine/text.ts);
 * use this for anything it cannot recognise. Never wrap Hebrew words.
 */
export const ltr = (s: string | number): string => {
  if (/[\u0590-\u05FF]/.test(String(s))) throw new Error(`Hebrew inside a math run: ${s}`);
  return `<span class="ltr" dir="ltr">${s}</span>`;
};
/** Older name of ltr(), kept for the ported kinds. */
export const eq = ltr;

export const frac = (n: number | string, d: number | string): string =>
  `<span class="frac" dir="ltr"><span>${n}</span><span>${d}</span></span>`;
export const mixed = (whole: number, n: number, d: number): string => ltr(`${whole} ${frac(n, d)}`);
/** An exercise on its own line. */
export const X = (s: string): string => `<br>${ltr(s)}`;
export const partsHe = (k: number): string => (k === 1 ? 'חלק אחד' : `${k} חלקים`);

/** An English word or sentence on its own line, and inside a line. */
export const en = (s: string): string => `<span class="en" dir="ltr" lang="en">${s}</span>`;
export const eo = (s: string): string => `<span class="ltr" dir="ltr" lang="en">${s}</span>`;
export const GAP = '_____';

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
