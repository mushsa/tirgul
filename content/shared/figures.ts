/** SVG figures. Colours come from CSS variables, so they follow the theme. */
import { fmt } from './format.ts';

const SVG_STROKE = 'stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"';
type Point = [number, number];
export type Quad = 'rectangle' | 'square' | 'parallelogram' | 'trapezoid' | 'kite';
const QUADS: Record<Quad, Point[]> = {
  rectangle: [[190,20],[20,20],[20,120],[190,120]],
  square:    [[160,20],[40,20],[40,140],[160,140]],
  parallelogram: [[200,20],[60,20],[20,120],[160,120]],
  trapezoid: [[160,20],[60,20],[20,120],[200,120]],
  kite: [[170,60],[110,15],[50,60],[110,140]],
};
export function angleSvg(deg: number, label?: string, size = 150): string{
  const rad = deg * Math.PI / 180;
  // Past a right angle the second side leans left: move the corner and shorten the sides so that it is not cut off.
  const lean = Math.max(0, -Math.cos(rad)), L = Math.min(size - 44, (size - 30) / (1 + lean));
  const vx = lean ? 15 + L * lean : 22, vy = size - 28;
  const x2 = vx + L * Math.cos(rad), y2 = vy - L * Math.sin(rad);
  let marker: string;
  if (deg === 90) marker = `<path d="M${vx} ${vy - 16} h16 v16" ${SVG_STROKE} stroke-width="2"/>`;
  else { const r = 24, ax = vx + r, ay = vy, bx = vx + r * Math.cos(rad), by = vy - r * Math.sin(rad); marker = `<path d="M${ax} ${ay} A${r} ${r} 0 ${deg > 180 ? 1 : 0} 0 ${bx.toFixed(1)} ${by.toFixed(1)}" ${SVG_STROKE} stroke-width="2"/>`; }
  const lab = label ? `<text x="${vx + 2}" y="${vy + 22}" font-size="18" font-family="Rubik,Heebo,sans-serif" font-weight="700" fill="currentColor">${label}</text>` : '';
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="זווית של ${deg} מעלות"><path d="M${vx + L} ${vy} L${vx} ${vy} L${x2.toFixed(1)} ${y2.toFixed(1)}" ${SVG_STROKE}/>${marker}${lab}</svg>`;
}
export function quadSvg(kind: Quad, opts: { highlight?: Point } = {}): string{
  const pts = QUADS[kind]; const names = ['א','ב','ג','ד'];
  const path = 'M' + pts.map(p => p.join(' ')).join(' L') + ' Z';
  const labels = pts.map((p, i) => { const cx = 110, cy = 80; const dx = p[0] - cx, dy = p[1] - cy; const len = Math.hypot(dx, dy); const lx = p[0] + dx / len * 20, ly = p[1] + dy / len * 18 + 6; return `<text x="${lx}" y="${ly}" font-size="20" font-family="Rubik,Heebo,sans-serif" font-weight="700" text-anchor="middle" fill="currentColor">${names[i]}</text>`; }).join('');
  let marks = '';
  if (kind === 'rectangle' || kind === 'square') marks = pts.map((p, i) => { const sx = i === 0 || i === 3 ? -1 : 1, sy = i < 2 ? 1 : -1; return `<path d="M${p[0]} ${p[1] + sy * 14} h${sx * 14} v${-sy * 14}" ${SVG_STROKE} stroke-width="1.8"/>`; }).join('');
  if (opts.highlight) { const [i, j] = opts.highlight; marks += `<path d="M${pts[i].join(' ')} L${pts[j].join(' ')}" stroke="var(--fig-fill)" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/>`; }
  return `<svg viewBox="-10 -18 240 190" width="300" height="237" role="img" aria-label="מרובע אבגד">${marks}<path d="${path}" ${SVG_STROKE}/>${labels}</svg>`;
}
export function numberLineSvg(n: number, k: number): string{
  const x0 = 24, x1 = 316, w = 340, y = 46; const step = (x1 - x0) / n; let ticks = '';
  for (let i = 0; i <= n; i++) { const x = x0 + i * step; const major = i === 0 || i === n; ticks += `<line x1="${x}" y1="${y - (major ? 14 : 8)}" x2="${x}" y2="${y + (major ? 14 : 8)}" ${SVG_STROKE} stroke-width="2"/>`; }
  const px = x0 + k * step;
  return `<svg viewBox="0 0 ${w} 90" width="${w}" height="90" role="img" aria-label="ישר מספרים מ-0 עד 1 מחולק ל-${n} חלקים, עם נקודה מסומנת"><line x1="8" y1="${y}" x2="${w - 8}" y2="${y}" ${SVG_STROKE}/>${ticks}<circle cx="${px}" cy="${y}" r="9" fill="var(--fig-fill)"/><text x="${x0}" y="${y + 36}" font-size="20" font-family="Rubik,Heebo,sans-serif" text-anchor="middle" fill="currentColor">0</text><text x="${x1}" y="${y + 36}" font-size="20" font-family="Rubik,Heebo,sans-serif" text-anchor="middle" fill="currentColor">1</text></svg>`;
}
export function pieSvg(n: number, k: number): string{
  const cx = 80, cy = 80, r = 70; let parts = '';
  for (let i = 0; i < n; i++) { const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n; const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1); parts += `<path d="M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${i < k ? 'var(--fig-fill)' : 'var(--fig-empty)'}" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`; }
  return `<svg viewBox="0 0 160 160" width="170" height="170" role="img" aria-label="עיגול מחולק ל-${n} חלקים שווים, ${k} מהם צבועים">${parts}</svg>`;
}
export function barSvg(n: number, k: number): string{
  const w = 300, h = 54, cw = w / n; let cells = '';
  for (let i = 0; i < n; i++) cells += `<rect x="${(i * cw).toFixed(1)}" y="2" width="${cw.toFixed(1)}" height="${h - 4}" fill="${i < k ? 'var(--fig-fill)' : 'var(--fig-empty)'}" stroke="currentColor" stroke-width="2.5"/>`;
  return `<svg viewBox="-2 0 ${w + 4} ${h}" width="${w}" height="${h}" role="img" aria-label="מלבן מחולק ל-${n} חלקים שווים, ${k} מהם צבועים">${cells}</svg>`;
}
export function dotsSvg(rows: number, cols: number): string{
  const g = 34, pad = 20, w = pad * 2 + (cols - 1) * g, h = pad * 2 + (rows - 1) * g; let c = '';
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) c += `<circle cx="${pad + j * g}" cy="${pad + i * g}" r="11" fill="var(--fig-fill)"/>`;
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${rows} שורות של עיגולים, בכל שורה ${cols} עיגולים">${c}</svg>`;
}
export function rectSvg(w: number, h: number, unit: string): string{
  const rw = 190, rh = Math.max(64, Math.min(130, Math.round(rw * h / w))), x = 78, y = 16;
  const t = 'font-size="18" font-family="Rubik,Heebo,sans-serif" font-weight="600" fill="currentColor" text-anchor="middle" direction="rtl"';
  return `<svg viewBox="0 0 290 ${rh + 56}" width="290" height="${rh + 56}" role="img" aria-label="מלבן שאורכו ${w} ${unit} ורוחבו ${h} ${unit}"><rect x="${x}" y="${y}" width="${rw}" height="${rh}" ${SVG_STROKE}/><text x="${x + rw / 2}" y="${y + rh + 26}" ${t}>${w} ${unit}</text><text x="${x - 38}" y="${y + rh / 2 + 6}" ${t}>${h} ${unit}</text></svg>`;
}
export interface SurveyPart { k: number; name: string }
export function surveySvg(parts: SurveyPart[]): string{
  const cx = 180, cy = 128, R = 78; let out = '', at = 0; const pt = (k: number, rad: number): Point => [cx + rad * Math.sin(k * Math.PI / 4), cy - rad * Math.cos(k * Math.PI / 4)];
  parts.forEach((p, i) => { const [x0, y0] = pt(at, R), [x1, y1] = pt(at + p.k, R), [lx, ly] = pt(at + p.k / 2, R + 30);
    out += `<path d="M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 ${p.k > 4 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="var(--fig-fill)" fill-opacity="${[.85, .5, .28, .1][i]}" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><text x="${lx.toFixed(1)}" y="${(ly + 6).toFixed(1)}" font-size="17" font-family="Rubik,Heebo,sans-serif" font-weight="600" fill="currentColor" text-anchor="middle" direction="rtl">${p.name}</text>`; at += p.k; });
  for (let k = 0; k < 8; k++) { const [x, y] = pt(k, R); out += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 5" opacity=".55"/>`; }
  return `<svg viewBox="0 0 360 256" width="360" height="256" role="img" aria-label="דיאגרמת עיגול: ${parts.map(p => p.name + ' ' + p.k + ' שמיניות').join(', ')}">${out}</svg>`;
}
export function wholesSvg(d: number, n: number): string{ /* n parts shaded out of bars cut into d equal parts */
  const bars = Math.ceil(n / d), bw = 96, gap = 12, h = 44, cw = bw / d; let out = '';
  for (let b = 0; b < bars; b++) for (let i = 0; i < d; i++) out += `<rect x="${(b * (bw + gap) + i * cw).toFixed(1)}" y="2" width="${cw.toFixed(1)}" height="${h - 4}" fill="${b * d + i < n ? 'var(--fig-fill)' : 'var(--fig-empty)'}" stroke="currentColor" stroke-width="2.2"/>`;
  const w = bars * bw + (bars - 1) * gap;
  return `<svg viewBox="-2 0 ${w + 4} ${h}" width="${Math.min(w, 330)}" height="${h}" role="img" aria-label="${bars} מלבנים, כל אחד מחולק ל-${d} חלקים שווים. בסך הכול ${n} חלקים צבועים">${out}</svg>`;
}
export function gridAreaSvg(w: number, h: number): string{
  const c = 26, W = 8, H = 5; let lines = '';
  for (let i = 0; i <= W; i++) lines += `<line x1="${i * c}" y1="0" x2="${i * c}" y2="${H * c}" stroke="currentColor" stroke-width="1" opacity=".3"/>`;
  for (let j = 0; j <= H; j++) lines += `<line x1="0" y1="${j * c}" x2="${W * c}" y2="${j * c}" stroke="currentColor" stroke-width="1" opacity=".3"/>`;
  return `<svg viewBox="-4 -4 ${W * c + 8} ${H * c + 30}" width="${W * c + 8}" height="${H * c + 30}" role="img" aria-label="רשת משבצות. כל משבצת היא סנטימטר רבוע אחד. צבוע מלבן של ${w} על ${h} משבצות">${lines}<rect x="${c}" y="${c}" width="${w * c}" height="${h * c}" fill="var(--fig-fill)" opacity=".8" stroke="currentColor" stroke-width="2.5"/><text x="${W * c / 2}" y="${H * c + 20}" font-size="14" text-anchor="middle" fill="currentColor" font-family="Heebo,sans-serif">כל משבצת היא סמ"ר אחד</text></svg>`;
}
export function triRectSvg(a: number, b: number): string{ /* rectangle a+b wide; the right part (b) is cut by a diagonal and one triangle is shaded */
  const k = 240 / (a + b), W = 240, H = 100, x = a * k;
  return `<svg viewBox="-6 -6 ${W + 12} ${H + 44}" width="${W + 12}" height="${H + 44}" role="img" aria-label="דף מלבני. קו מחלק אותו לחלק של ${a} סנטימטרים ולחלק של ${b} סנטימטרים. בחלק של ${b} הסנטימטרים עובר אלכסון, וחצי ממנו צבוע"><path d="M${x} 0 L${W} ${H} L${x} ${H} Z" fill="var(--fig-fill)" opacity=".8"/><rect x="0" y="0" width="${W}" height="${H}" ${SVG_STROKE}/><line x1="${x}" y1="0" x2="${x}" y2="${H}" ${SVG_STROKE} stroke-width="2"/><line x1="${x}" y1="0" x2="${W}" y2="${H}" ${SVG_STROKE} stroke-width="2"/><text x="${x / 2}" y="${H + 24}" font-size="15" text-anchor="middle" fill="currentColor" font-family="Heebo,sans-serif">${a} ס"מ</text><text x="${x + (W - x) / 2}" y="${H + 24}" font-size="15" text-anchor="middle" fill="currentColor" font-family="Heebo,sans-serif">${b} ס"מ</text></svg>`;
}
export function bricksSvg(rows: (number | '?' | null)[][]): string{ /* rows from the top; each brick is the product of the two bricks under it */
  const bw = 78, bh = 44, W = 4 * bw + 8; let out = '';
  rows.forEach((row, ri) => { const x0 = 4 + (4 - row.length) * bw / 2; row.forEach((v, i) => { const x = x0 + i * bw, y = 4 + ri * bh; out += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${v === '?' ? 'var(--coral-soft)' : 'var(--fig-empty)'}" stroke="currentColor" stroke-width="2.5"/><text x="${x + bw / 2}" y="${y + bh / 2 + 7}" font-size="19" font-family="Rubik,Heebo,sans-serif" font-weight="${v === '?' ? 700 : 500}" text-anchor="middle" fill="currentColor">${v == null ? '' : v === '?' ? '?' : fmt(v)}</text>`; }); });
  return `<svg viewBox="0 0 ${W} ${rows.length * bh + 8}" width="${W}" height="${rows.length * bh + 8}" role="img" aria-label="תבנית לבנים: כל מספר הוא מכפלה של שני המספרים שמתחתיו">${out}</svg>`;
}
export function line02Svg(k: number): string{ /* number line from 0 to 2 in twelfths, with a point at k twelfths */
  const x0 = 22, x1 = 338, y = 40, step = (x1 - x0) / 24; let t = '';
  for (let i = 0; i <= 24; i++) { const x = x0 + i * step, major = i % 12 === 0; t += `<line x1="${x.toFixed(1)}" y1="${y - (major ? 14 : 7)}" x2="${x.toFixed(1)}" y2="${y + (major ? 14 : 7)}" ${SVG_STROKE} stroke-width="2"/>`; if (major) t += `<text x="${x.toFixed(1)}" y="${y + 36}" font-size="20" font-family="Rubik,Heebo,sans-serif" text-anchor="middle" fill="currentColor">${i / 12}</text>`; }
  return `<svg viewBox="0 0 360 84" width="360" height="84" role="img" aria-label="ישר מספרים מ-0 עד 2, מחולק לחלקים שווים, עם נקודה מסומנת"><line x1="6" y1="${y}" x2="354" y2="${y}" ${SVG_STROKE}/>${t}<circle cx="${(x0 + k * step).toFixed(1)}" cy="${y}" r="8" fill="var(--fig-fill)"/></svg>`;
}

/** One angle of a group: its size, how far it is turned, and its name. */
export interface AngleInRow { deg: number; turn: number; label: string }
/** Several named angles side by side, up to three in a row. Right angles carry the usual small square. */
export function angleRowSvg(angles: AngleInRow[]): string {
  const cell = 110, L = 54, cols = Math.min(3, angles.length), rows = Math.ceil(angles.length / cols), high = cell + 26;
  const middle = (i: number) => (cols - 1 - i % cols + 0.5) * cell; // the first one is on the right, as in Hebrew
  const at = (r: number, a: number): Point => [r * Math.cos(a * Math.PI / 180), -r * Math.sin(a * Math.PI / 180)];
  const p = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const out = angles.map(({ deg, turn, label }, i) => {
    const a = at(L, turn), b = at(L, turn + deg);
    const xs = [0, a[0], b[0]], ys = [0, a[1], b[1]];
    const dx = middle(i) - (Math.min(...xs) + Math.max(...xs)) / 2;
    const dy = Math.floor(i / cols) * high + cell / 2 - (Math.min(...ys) + Math.max(...ys)) / 2;
    const mark = deg === 90
      ? `M${p(at(14, turn))} L${p(at(14 * Math.SQRT2, turn + 45))} L${p(at(14, turn + 90))}`
      : `M${p(at(18, turn))} A18 18 0 0 0 ${p(at(18, turn + deg))}`;
    return `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})"><path d="M${p(a)} L0 0 L${p(b)}" ${SVG_STROKE}/><path d="${mark}" ${SVG_STROKE}/></g>`
      + `<text x="${middle(i)}" y="${Math.floor(i / cols) * high + cell + 16}" font-size="20" font-family="Rubik,Heebo,sans-serif" font-weight="700" text-anchor="middle" fill="currentColor">${label}</text>`;
  }).join('');
  const names = angles.map((x) => `${x.label}: ${x.deg} מעלות`).join(', ');
  return `<svg viewBox="0 0 ${cols * cell} ${rows * high}" width="${cols * cell}" height="${rows * high}" role="img" aria-label="${names}">${out}</svg>`;
}

/** A clock showing a whole hour. */
export function clockSvg(hour: number): string {
  const c = 60, hand = (len: number, turn: number, w: number) => `<line x1="${c}" y1="${c}" x2="${(c + len * Math.sin(turn)).toFixed(1)}" y2="${(c - len * Math.cos(turn)).toFixed(1)}" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"/>`;
  const nums = Array.from({ length: 12 }, (_, i) => { const t = (i + 1) * Math.PI / 6; return `<text x="${(c + 44 * Math.sin(t)).toFixed(1)}" y="${(c - 44 * Math.cos(t) + 4.5).toFixed(1)}" font-size="13" font-family="Rubik,Heebo,sans-serif" text-anchor="middle" fill="currentColor">${i + 1}</text>`; }).join('');
  return `<svg viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="שעון שמראה ${hour}"><circle cx="${c}" cy="${c}" r="56" fill="var(--fig-empty)" stroke="currentColor" stroke-width="2.5"/>${nums}${hand(20, hour * Math.PI / 6, 5)}${hand(33, 0, 3)}<circle cx="${c}" cy="${c}" r="4" fill="var(--fig-fill)"/></svg>`;
}
