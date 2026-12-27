/** Original drawings for words that no emoji shows clearly: the family, and a few actions. */
const INK = '#4A2E22', LINE = `fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`;
const svg = (label: string, inner: string) => `<svg viewBox="0 0 100 100" role="img" aria-label="${label}">${inner}</svg>`;
const head = (x: number, y: number) => `<path d="M${x - 11} ${y + 9}c-7-26 29-26 22 0" fill="#8A5230"/><circle cx="${x}" cy="${y}" r="10" fill="#F6C9A4"/><circle cx="${x - 3.5}" cy="${y - 1}" r="1.5" fill="${INK}"/><circle cx="${x + 3.5}" cy="${y - 1}" r="1.5" fill="${INK}"/><path d="M${x - 3} ${y + 4}q3 3 6 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
const body = (x1: number, y1: number, x2: number, y2: number) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#E8703A" stroke-width="15" stroke-linecap="round"/>`;
const floor = `<path d="M8 94h84" stroke="#C9A98F" stroke-width="4" stroke-linecap="round"/>`;
const chair = '<path d="M62 48v44M62 70H38v22" fill="none" stroke="#5B86B5" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
const up = (x: number) => `<path d="M${x} 44V18M${x - 8} 27l8-9 8 9" fill="none" stroke="#2F9E83" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
const down = (x: number) => `<path d="M${x} 18v26M${x - 8} 35l8 9 8-9" fill="none" stroke="#2F9E83" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;

export const DRAWN: Record<string, string> = {
  listen: '🎧',
  jump: svg('ילדה קופצת', `${floor}<path d="M36 88h28" stroke="#E3CDBB" stroke-width="6" stroke-linecap="round"/><path ${LINE} d="M50 40L30 22M50 40l20-18M46 58L34 66l2 12M54 58l12 8-2 12"/>${body(50, 40, 50, 54)}${head(50, 20)}<path d="M20 74v10M80 74v10" stroke="#2F9E83" stroke-width="4" stroke-linecap="round"/>`),
  'sit down': svg('ילדה מתיישבת על כיסא', `${floor}${chair}<path ${LINE} d="M52 66H32v26M50 46L36 56"/>${body(52, 44, 53, 60)}${head(51, 24)}${down(82)}`),
  'stand up': svg('ילדה קמה מכיסא', `${floor}<g transform="translate(24 0)">${chair}</g><path ${LINE} d="M37 64v28M45 64v28M41 44L28 58M41 44l12 14"/>${body(41, 42, 41, 60)}${head(41, 22)}${up(14)}`),
  wait: svg('ילדה מחכה ליד שעון', `${floor}<path ${LINE} d="M31 64v28M39 64v28M35 44L23 56l8 6M35 44l12 12-8 6"/>${body(35, 42, 35, 60)}${head(35, 22)}<path d="M74 52v40" stroke="#5B86B5" stroke-width="6" stroke-linecap="round"/><circle cx="74" cy="36" r="17" fill="#fff" stroke="#5B86B5" stroke-width="5"/><path d="M74 26v10l7 5" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`),
  fly: svg('ציפור עפה בין עננים', '<g fill="#CFE3F5"><path d="M6 84c0-9 10-11 14-6 4-8 18-6 18 4 6 0 6 8 0 8H10c-4 0-6-4-4-6zM62 24c0-9 10-11 14-6 4-8 18-6 18 4 6 0 6 8 0 8H66c-4 0-6-4-4-6z"/></g><path d="M50 56C44 34 30 26 16 28c4 16 14 28 30 32zM54 54c2-18 12-30 26-34 2 18-6 32-20 40z" fill="#5B86B5"/><path d="M24 70c14-2 22-14 38-14 10 0 16 6 16 12 0 10-14 16-28 14-10-1-18-6-26-12z" fill="#7FB0E0"/><path d="M77 64l12 3-11 5z" fill="#F2A33A"/><circle cx="69" cy="64" r="2.4" fill="#3A2418"/>'),
  'wake up': svg('ילדה מתעוררת בבוקר', '<circle cx="80" cy="22" r="11" fill="#FFC94D"/><path d="M80 3v5M61 22h5M94 22h4M67 9l3 3M93 9l-3 3" stroke="#FFC94D" stroke-width="4" stroke-linecap="round"/><path d="M10 50v42M10 78h80v14" fill="none" stroke="#5B86B5" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' + `<path ${LINE} d="M34 56L18 34M34 56l18-22"/>${body(34, 56, 34, 70)}${head(34, 36)}<path d="M26 78c0-10 12-12 26-12h30c6 0 8 5 8 12z" fill="#F0B8A0"/>`),
};

type Who = 'grandpa' | 'grandma' | 'dad' | 'mom' | 'uncle' | 'aunt' | 'brother' | 'sister' | 'baby' | 'me';
const AT: Record<Who, [x: number, y: number]> = { grandpa: [115, 34], grandma: [185, 34], dad: [55, 112], mom: [120, 112], aunt: [200, 112], uncle: [262, 112], brother: [30, 192], me: [88, 192], sister: [146, 192], baby: [200, 196] };
const HAIR: Record<Who, string> = { grandpa: '#C9C4C0', grandma: '#C9C4C0', dad: '#4A2E22', mom: '#8A5230', uncle: '#B5622B', aunt: '#3A2418', brother: '#6B3F24', sister: '#C98A3A', baby: '#C98A3A', me: '#6B3F24' };
const LONG = new Set<Who>(['grandma', 'mom', 'aunt', 'sister', 'me']);

function face(w: Who, on: boolean): string {
  const [x, y] = AT[w], r = w === 'baby' ? 13 : ['brother', 'sister', 'me'].includes(w) ? 17 : 20, k = r / 20, h = HAIR[w];
  const hair = w === 'baby' ? `<path d="M${x - 3} ${y - 12}q4-8 8-2" fill="none" stroke="${h}" stroke-width="3" stroke-linecap="round"/>`
    : LONG.has(w) ? `<path d="M${x - 21 * k} ${y + 19 * k}C${x - 30 * k} ${y - 32 * k} ${x + 30 * k} ${y - 32 * k} ${x + 21 * k} ${y + 19 * k}z" fill="${h}"/>` : '';
  const top = w === 'baby' ? '' : LONG.has(w) ? `<path d="M${x - 17 * k} ${y - 5 * k}C${x - 12 * k} ${y - 24 * k} ${x + 12 * k} ${y - 24 * k} ${x + 17 * k} ${y - 5 * k}Q${x} ${y - 15 * k} ${x - 17 * k} ${y - 5 * k}z" fill="${h}"/>`
    : `<path d="M${x - 20 * k} ${y - 2 * k}C${x - 20 * k} ${y - 28 * k} ${x + 20 * k} ${y - 28 * k} ${x + 20 * k} ${y - 2 * k}Q${x} ${y - 14 * k} ${x - 20 * k} ${y - 2 * k}z" fill="${h}"/>`;
  const old = w === 'grandpa' || w === 'grandma' ? `<g fill="none" stroke="${INK}" stroke-width="1.8"><circle cx="${x - 7}" cy="${y}" r="5"/><circle cx="${x + 7}" cy="${y}" r="5"/><path d="M${x - 2} ${y}h4"/></g>` : '';
  const beard = w === 'grandpa' ? `<path d="M${x - 9} ${y + 8}q9-5 18 0" fill="none" stroke="#C9C4C0" stroke-width="5" stroke-linecap="round"/>` : '';
  const ring = on ? `<circle cx="${x}" cy="${y}" r="${r + 10}" fill="#FFD9C9" stroke="#D2502A" stroke-width="5"/>` : `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="var(--card)"/>`;
  return `${ring}<g${on ? '' : ' opacity=".55"'}>${hair}<circle cx="${x}" cy="${y}" r="${r * 0.84}" fill="#F6C9A4"/>${top}<circle cx="${x - 6 * k}" cy="${y}" r="${2.2 * k}" fill="${INK}"/><circle cx="${x + 6 * k}" cy="${y}" r="${2.2 * k}" fill="${INK}"/>${old}${beard}<path d="M${x - 5 * k} ${y + 7 * k}q${5 * k} ${5 * k} ${10 * k} 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>`;
}
/** The family of the girl marked "אני", with one person circled. */
export function familyTree(who: string): string {
  const people = Object.keys(AT) as Who[];
  const lines = '<path d="M115 34h70M150 34v44M120 78h80M120 78v34M200 78v34M55 112h65M200 112h62M88 112v44M30 156h170M30 156v36M88 156v36M146 156v36M200 156v40" fill="none" stroke="#C9A98F" stroke-width="3"/>';
  return `<div class="figure"><svg viewBox="0 0 294 236" width="294" role="img" aria-label="ציור של משפחה, ואחד מבני המשפחה מוקף בעיגול">${lines}${people.map((p) => face(p, p === who)).join('')}<text x="88" y="230" text-anchor="middle" font-size="17" font-weight="600" fill="currentColor">אני</text></svg></div><i hidden>${people.indexOf(who as Who)}</i>`;
}
