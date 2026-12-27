/** The body of the approval page: the new English kinds with their answers, and the names of the clips they play. Built by tools/voice/review.mjs. */
import { allTests } from '../content/index.ts';
import { build } from '../src/engine/question.ts';
import { clipName, pieces } from '../src/speech/clips.ts';
import { answerHtml, rightHtml } from '../src/ui/answer-view.ts';
import { questionHtml, soundHtml } from '../src/ui/question-view.ts';

/** Clips the recogniser was not sure about, and the three words that are written. */
const LISTEN = ['fish', 'gorilla', 'aunt', 'ride', 'tap', 'pan', 'bat', "My uncle isn't at school.", 'Are Dana and Tom late?'];
const GRADE = { g5: 'כיתה ה', g3: 'כיתה ג' };
export function review(versions = 2): { html: string; clips: string[] } {
  const clips = new Set<string>();
  const ears = `<h2>להאזין קודם לאלה</h2><div class="grid">${LISTEN.map((w) => `<div class="one"><p dir="ltr"><b>${w}</b></p>${soundHtml(w)}</div>`).join('')}</div>`;
  const html = (ears + allTests.filter((t) => t.subject === 'english').map((t) => {
    const cards = t.kinds.filter((k) => /^[hn]/.test(k.id)).map((k) => {
      const list = Array.from({ length: versions }, (_, i) => {
        const q = build(k, `review${i}`), inside = 'options' in q
          ? `<ul class="options">${q.options.map((o) => `<li><div class="option ${o.ok ? 'right' : ''}">${o.html}</div></li>`).join('')}</ul>`
          : `${q.type === 'order' ? answerHtml(q, null, { part: 'n' }).replace(/<div class="line.*?<\/div>/, '') : ''}<p class="answer"><b>תשובה:</b> ${rightHtml(q)}</p>`;
        return `<div class="one">${questionHtml(q)}${inside}<details><summary>רמזים ופתרון</summary><ol>${q.hints.map((h) => `<li>${h}</li>`).join('')}</ol><p>${q.solution}</p>${q.say ? soundHtml(q.say) : ''}</details></div>`;
      }).join('');
      return `<article><h3><span dir="ltr">${k.id}</span> · ${t.topics[k.topic]} · רמה ${k.level}</h3>${list}</article>`;
    });
    return `<h2>${GRADE[t.pupil]}: ${cards.length} סוגים חדשים</h2><div class="grid">${cards.join('')}</div>`;
  }).join('')).replace(/data-act="say"([^>]*?)data-text="([^"]*)"/g, (_, mid: string, text: string) => {
    const names = pieces(text).map((p) => clipName(p, mid.includes('"slow"')));
    names.forEach((n) => clips.add(n));
    return `data-play="${names.join(' ')}"`;
  });
  return { html, clips: [...clips] };
}
