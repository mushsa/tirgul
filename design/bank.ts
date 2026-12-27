/** Dev only: every question kind with its answer, hints and solution, for the owner to browse. */
import '../src/ui/tokens.css';
import '../src/ui/base.css';
import { allTests } from '../content/index.ts';
import { build } from '../src/engine/question.ts';
import type { Question } from '../src/engine/types.ts';
import { rightHtml } from '../src/ui/answer-view.ts';
import '../src/ui/app.css';
import { speak } from '../src/speech/speech.ts';
import { questionHtml, soundHtml } from '../src/ui/question-view.ts';

const params = new URLSearchParams(location.search);
const state = { test: params.get('test') ?? allTests[0]!.id, topic: params.get('topic') ?? '', id: params.get('id') ?? '', seed: Number(params.get('seed') ?? 1), skill: params.get('skill') ?? '', only: params.get('only') ?? '' };
const GRADE = { g5: 'כיתה ה', g3: 'כיתה ג' }, SUBJECT = { math: 'מתמטיקה', english: 'אנגלית' };
const STAGE = { ready: 'מוכן', review: 'מחכה לאישור', short: 'חסרות שאלות' };

function answerHtml(q: Question): string {
  const line = (s: string) => `<p class="answer"><b>תשובה:</b> <span class="ltr" dir="auto">${s}</span></p>`;
  switch (q.type) {
    case 'mc': case 'multi': return `<ul class="options">${q.options.map((o) => `<li><div class="option${o.ok ? ' ok' : ''}">${o.html}</div></li>`).join('')}</ul>`;
    case 'num': return line(q.answer.toLocaleString('en-US'));
    case 'frac': return line(q.answer.join('/'));
    case 'str': return line(q.accept.join(' / '));
    case 'order': return `${line(rightHtml(q))}<p>אריחים: ${q.bank.map((t) => `<span class="chip" dir="ltr">${t.html}</span>`).join(' ')}</p>`;
    case 'text': return line(`${q.model} (כתיבה חופשית, לא נכנסת לציון)`);
  }
}

function render(): void {
  const test = allTests.find((t) => t.id === state.test) ?? allTests[0]!;
  const option = (value: string, label: string, now: string) => `<option value="${value}"${value === now ? ' selected' : ''}>${label}</option>`;
  const inSkill = test.skills?.find((s) => s.id === state.skill)?.kinds, basics = test.basics ?? [];
  const kinds = [...basics, ...(state.only ? [] : test.kinds)].filter((k) => (!inSkill || inSkill.includes(k.id)) && (!state.topic || k.topic === state.topic) && k.id.startsWith(state.id));
  document.querySelector('#bar')!.innerHTML = `
    <label>מבחן<select data-set="test">${allTests.map((t) => option(t.id, `${GRADE[t.pupil]}, ${SUBJECT[t.subject]} (${STAGE[t.stage]})`, test.id)).join('')}</select></label>
    <label>נושא<select data-set="topic">${option('', 'הכול', state.topic)}${Object.entries(test.topics).map(([id, name]) => option(id, name, state.topic)).join('')}</select></label>
    ${test.skills ? `<label>מיומנות<select data-set="skill">${option('', 'הכול', state.skill)}${test.skills.map((s) => option(s.id, s.title, state.skill)).join('')}</select></label>
    <label>סוגים<select data-set="only">${option('', 'הכול', state.only)}${option('new', 'רק חדשים לתרגול', state.only)}</select></label>` : ''}
    <label>קוד שאלה<input data-set="id" dir="ltr" size="6" value="${state.id.replace(/[^\w]/g, '')}"></label>
    <button type="button" id="again">גרסה אחרת</button><span>${kinds.length} סוגים</span>`;
  document.querySelector('#list')!.innerHTML = kinds.map((k) => {
    const q = build(k, `view${state.seed}`);
    return `<article data-kind="${k.id}"><div class="meta"><b dir="ltr">${k.id}</b><span>${test.topics[k.topic]}</span><span>רמה ${k.level}</span>${k.notebook ? '<span>מחברת</span>' : ''}${basics.includes(k) ? `<span>תרגול בלבד${test.basicsStage === 'review' ? ', מחכה לאישור' : ''}</span>` : ''}${q.listen ? '<span>האזנה</span>' : ''}</div>
      ${questionHtml(q)}${answerHtml(q)}<details><summary>רמזים ופתרון</summary><ol>${q.hints.map((h) => `<li>${h}</li>`).join('')}</ol><p>${q.solution}</p>${q.say ? soundHtml(q.say) : ''}</details></article>`;
  }).join('');
  history.replaceState(null, '', `?${new URLSearchParams({ test: test.id, topic: state.topic, id: state.id, seed: String(state.seed), skill: state.skill, only: state.only })}`);
}

document.addEventListener('change', (e) => {
  const el = e.target as HTMLInputElement, key = el.dataset.set;
  if (key === 'test') { state.test = el.value; state.topic = state.skill = ''; } else if (key === 'topic' || key === 'id' || key === 'skill' || key === 'only') state[key] = el.value; else return;
  render();
});
document.addEventListener('click', (e) => { const say = (e.target as HTMLElement).closest<HTMLElement>('[data-act=say]'); if (say) void speak(say.dataset.text ?? '', say.dataset.v === 'slow', say); if ((e.target as HTMLElement).id === 'again') { state.seed++; render(); } });
render();
document.body.dataset.ready = 'yes';
