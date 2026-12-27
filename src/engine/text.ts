/** Text of a question: marks exercises as left-to-right runs, and reduces HTML to its bare content. */

const TAG = /<\/?[a-z][^>]*>/gi;
const VOID = /^<(?:br|img|hr|input)\b/i;
/** Already laid out left to right, or a drawing: never touched. */
const OPAQUE = /^<(?:svg|button)\b|\bclass="(?:ltr|en|frac|pic|words)\b/i;

// A run is flattened first: every finished element becomes one character, so a pattern can run across it.
const MATH = '\uE000', OTHER = '\uE001';
const NUM = `(?:\\d[\\d,]*(?:[./]\\d+)?|[_?☐${MATH}]+)`;
const OPERAND = `\\(*(?:[−-](?=\\d))?${NUM}(?: ?${MATH})?\\)*`;
const SIGN = '(?:&lt;|&gt;|[+−×:=<>≈-])';
const GAP = '(?:&nbsp;| )';
// "ב-4: 12 : 4 = 3": a colon with a space only after it is punctuation, and ends what came before.
const JOIN = `(?:${GAP}*${SIGN.replace('×:', '×')}${GAP}*|${GAP}+:${GAP}*|:(?!${GAP}))`;
const RUN = new RegExp(`${OPERAND}(?:${JOIN}${OPERAND})+(?: =(?![^ .,]))?`, 'g');

const wrap = (s: string) => `<span class="ltr" dir="ltr">${s}</span>`;

/** Cut brackets that open or close outside the run: "(כי 3 + 4 = 7)" keeps its last bracket in the Hebrew. */
function trim(run: string): [before: string, run: string, after: string] {
  let before = '', after = '';
  const count = (c: string) => run.split(c).length - 1;
  while (run.endsWith(')') && count(')') > count('(')) { after = `)${after}`; run = run.slice(0, -1); }
  while (run.startsWith('(') && count('(') > count(')')) { before += '('; run = run.slice(1); }
  const comma = /,+$/.exec(run);
  if (comma) { after = comma[0] + after; run = run.slice(0, -comma[0].length); }
  return [before, run, after];
}

/**
 * Wraps every exercise that is not yet inside a left-to-right run. Authors cannot forget one:
 * build() calls this for each piece of text. A run never contains Hebrew.
 */
export function autoLtr(html: string): string {
  if (!/\d|class="(?:ltr|frac)/.test(html)) return html;
  interface Frame { open: string; flat: string; kept: string[] }
  const stack: Frame[] = [{ open: '', flat: '', kept: [] }];
  const top = () => stack[stack.length - 1]!;
  const keep = (s: string, as: string) => { top().flat += as; top().kept.push(s); };
  const finish = (f: Frame): string => {
    const marked = f.flat.replace(RUN, (found: string, at: number) => {
      // The hyphen of a Hebrew prefix is not a minus: "ל-3 + 4".
      const prefix = found.startsWith('-') && /[\u05D0-\u05EA]/.test(f.flat[at - 1] ?? '') ? '-' : '', [before, run, b] = trim(found.slice(prefix.length)), a = prefix + before;
      return a + (new RegExp(SIGN).test(run) ? `\uE002${run}\uE003` : run) + b;
    });
    let i = 0;
    return marked.replace(/[\uE000\uE001]/g, () => f.kept[i++]!)
      .replace(/\uE002([^\uE003]*)\uE003/g, (_, run: string) => wrap(run));
  };
  const isMath = (s: string) => /[\d?_☐]/.test(s.replace(TAG, '')) && !/[\u05D0-\u05EAA-Za-z]/.test(s.replace(TAG, '').replace(/&\w+;/g, ''));

  let at = 0, opaque = 0, opaqueFrom = 0;
  for (const m of html.matchAll(TAG)) {
    const tag = m[0], closing = tag[1] === '/', single = VOID.test(tag) || tag.endsWith('/>');
    if (opaque) {
      if (!single) opaque += closing ? -1 : 1;
      if (!opaque) { const s = html.slice(opaqueFrom, m.index + tag.length); keep(s, isMath(s) ? MATH : OTHER); at = m.index + tag.length; }
      continue;
    }
    top().flat += html.slice(at, m.index);
    at = m.index + tag.length;
    if (single) keep(tag, OTHER);
    else if (!closing && OPAQUE.test(tag)) { opaque = 1; opaqueFrom = m.index; }
    else if (!closing) stack.push({ open: tag, flat: '', kept: [] });
    else {
      const f = stack.pop()!;
      if (!stack.length) throw new Error(`closing tag without an opening one: ${html}`);
      const inner = finish(f), s = f.open + inner + tag;
      // Emphasis around a bare number is part of the exercise around it.
      keep(s, /^<(?:b|strong)\b/i.test(f.open) && isMath(s) ? MATH : OTHER);
    }
  }
  if (opaque || stack.length !== 1) throw new Error(`element left open: ${html}`);
  top().flat += html.slice(at);
  return finish(top());
}

const ENTITIES: Record<string, string> = { '&lt;': '<', '&gt;': '>', '&nbsp;': ' ', '&amp;': '&', '&quot;': '"' };

/** Drawings keep their shapes and words only; colours, sizes and fonts may change freely. */
const bareSvg = (svg: string) => svg.replace(/\s(?:fill|stroke|font|opacity|class|width|height|role|text-anchor|direction)[\w-]*="[^"]*"/g, '');

/** What the child sees, without wrappers, isolates or styling. Signatures and the port check rely on it. */
export function plainText(html: string): string {
  return html
    .replace(/<svg[\s\S]*?<\/svg>/g, (s) => ` [${bareSvg(s).replace(/[<>]/g, '|')}] `)
    .replace(/<span class="frac"[^>]*><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, ' $1/$2 ')
    // Wrapping or unwrapping a run must not change the text, so inline tags leave no trace.
    .replace(/<\/?(?:span|b|strong|i|em)\b[^>]*>/gi, '').replace(TAG, ' ')
    .replace(/&(?:lt|gt|nbsp|amp|quot);/g, (e) => ENTITIES[e]!)
    .replace(/[\u2066-\u2069\u200E\u200F]/g, '')
    .replaceAll('÷', ':')
    .replace(/\s+/g, ' ').trim();
}
