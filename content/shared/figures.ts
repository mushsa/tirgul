/** SVG figures. Colours come from CSS variables so they follow the theme. */
const STROKE = 'stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';

export function pieSvg(n: number, k: number): string {
  const c = 80, r = 70;
  let parts = '';
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / n, a1 = a0 + (2 * Math.PI) / n;
    const p = (a: number) => `${(c + r * Math.cos(a)).toFixed(1)} ${(c + r * Math.sin(a)).toFixed(1)}`;
    parts += `<path d="M${c} ${c} L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)} Z" fill="var(${i < k ? '--fig-fill' : '--fig-empty'})" ${STROKE}/>`;
  }
  return `<svg viewBox="0 0 160 160" width="170" role="img" aria-label="עיגול מחולק ל-${n} חלקים שווים, ${k} מהם צבועים">${parts}</svg>`;
}

export function barSvg(n: number, k: number): string {
  const w = 300 / n;
  let cells = '';
  for (let i = 0; i < n; i++) {
    cells += `<rect x="${(i * w).toFixed(1)}" y="2" width="${w.toFixed(1)}" height="50" fill="var(${i < k ? '--fig-fill' : '--fig-empty'})" ${STROKE}/>`;
  }
  return `<svg viewBox="-2 0 304 54" width="300" role="img" aria-label="מלבן מחולק ל-${n} חלקים שווים, ${k} מהם צבועים">${cells}</svg>`;
}

/** The label must not give the size away: naming the angle is usually the question. */
export function angleSvg(deg: number, turn = 0): string {
  const c = 90, len = 72, rad = (d: number) => (d * Math.PI) / 180;
  const at = (d: number, l: number) => `${(c + l * Math.cos(rad(d))).toFixed(1)} ${(c - l * Math.sin(rad(d))).toFixed(1)}`;
  const mark = deg === 90
    ? `<path d="M${at(turn, 16)} L${at(turn + 45, 16 * Math.SQRT2)} L${at(turn + 90, 16)}" fill="none" ${STROKE}/>`
    : `<path d="M${at(turn, 24)} A24 24 0 0 0 ${at(turn + deg, 24)}" fill="none" ${STROKE}/>`;
  return `<svg viewBox="0 0 180 180" width="180" role="img" aria-label="ציור של זווית"><path d="M${at(turn, len)} L${c} ${c} L${at(turn + deg, len)}" fill="none" ${STROKE}/>${mark}</svg>`;
}
