/** Text helpers for question authors. */
export const fmt = (n: number): string => n.toLocaleString('en-US');

/** Every math run inside Hebrew text goes through here, so it renders left to right. Never wrap Hebrew words. */
export const ltr = (s: string | number): string => {
  if (/[\u0590-\u05FF]/.test(String(s))) throw new Error(`Hebrew inside a math run: ${s}`);
  return `<span class="ltr" dir="ltr">${s}</span>`;
};

export const frac = (n: number | string, d: number | string): string =>
  `<span class="frac" dir="ltr"><span>${n}</span><span>${d}</span></span>`;

/** An English word or sentence on its own line. */
export const en = (s: string): string => `<span class="en" dir="ltr" lang="en">${s}</span>`;

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
