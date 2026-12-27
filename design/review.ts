/** The body of the approval page: kinds that wait for the owner, with answers, and the names of the clips they play. Built by tools/review.mjs. */
import { allTests } from '../content/index.ts';
import { build } from '../src/engine/question.ts';
import type { Kind, TestDef } from '../src/engine/types.ts';
import { clipName, pieces } from '../src/speech/clips.ts';
import { answerHtml, rightHtml } from '../src/ui/answer-view.ts';
import { questionHtml, soundHtml } from '../src/ui/question-view.ts';
import { waitingKinds } from '../tools/approvals.ts';

const GRADE = { g5: "כיתה ה'", g3: "כיתה ג'" }, SUBJECT = { math: 'מתמטיקה', english: 'אנגלית' };

function card(t: TestDef, k: Kind, versions: number): string {
  const list = Array.from({ length: versions }, (_, i) => {
    const q = build(k, `review${i}`), inside = 'options' in q
      ? `<ul class="options">${q.options.map((o) => `<li><div class="option ${o.ok ? 'right' : ''}">${o.html}</div></li>`).join('')}</ul>`
      : `${q.type === 'order' ? answerHtml(q, null, { part: 'n' }).replace(/<div class="line.*?<\/div>/, '') : ''}<p class="answer"><b>${q.type === 'text' ? 'תשובה לדוגמה, בלי ציון' : 'תשובה'}:</b> ${rightHtml(q)}</p>`;
    return `<div class="one">${questionHtml(q)}${inside}<details><summary>רמזים ופתרון</summary><ol>${q.hints.map((h) => `<li>${h}</li>`).join('')}</ol><p>${q.solution}</p>${q.say ? soundHtml(q.say) : ''}</details></div>`;
  }).join('');
  const notes = [t.topics[k.topic], `רמה ${k.level}`, ...(k.notebook ? ['עם מחברת'] : []), ...(t.basics?.includes(k) ? ['תרגול בלבד'] : [])];
  return `<article><h3><span dir="ltr">${k.id}</span> · ${notes.join(' · ')}</h3>${list}</article>`;
}

/** `only` is a test id; `all` shows approved kinds too. `listen` are texts whose recording may have gone wrong. */
export function review({ only = '', all = false, versions = 2, listen = [] as string[] } = {}): { html: string; clips: string[]; count: number } {
  const clips = new Set<string>();
  let count = 0;
  const tests = allTests.filter((t) => !only || t.id === only).map((t) => ({ t, kinds: all ? [...t.kinds, ...(t.basics ?? [])] : waitingKinds(t) })).filter((x) => x.kinds.length);
  if (only && !allTests.some((t) => t.id === only)) throw new Error(`no test ${only}`);
  const ears = listen.length && tests.some((x) => x.t.subject === 'english')
    ? `<h2>להאזין קודם לאלה</h2><div class="grid">${listen.map((w) => `<div class="one"><p dir="ltr"><b>${w}</b></p>${soundHtml(w)}</div>`).join('')}</div>` : '';
  const body = ears + tests.map(({ t, kinds }) => {
    count += kinds.length;
    const size = Object.values(t.quota).reduce((a, b) => a + b, 0);
    return `<h2>${GRADE[t.pupil]}, ${SUBJECT[t.subject]}: ${t.title}</h2><p>${size} שאלות במבחן: ${Object.entries(t.quota).map(([topic, n]) => `${t.topics[topic]} (${n})`).join(', ')}. ${kinds.length} סוגים ${all ? 'בסך הכול' : 'מחכים לאישור'}.</p><div class="grid">${kinds.map((k) => card(t, k, versions)).join('')}</div>`;
  }).join('');
  const html = body.replace(/data-act="say"([^>]*?)data-text="([^"]*)"/g, (_, mid: string, text: string) => {
    const names = pieces(text).map((p) => clipName(p, mid.includes('"slow"')));
    names.forEach((n) => clips.add(n));
    return `data-play="${names.join(' ')}"`;
  });
  return { html, clips: [...clips], count };
}
