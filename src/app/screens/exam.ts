import { grade } from '../../engine/grade.ts';
import { answerHtml, press, usesKeypad, type Part } from '../../ui/answer-view.ts';
import { icon } from '../../ui/art.ts';
import { questionHtml } from '../../ui/question-view.ts';
import { go, render, type Screen } from '../router.ts';
import { answer, current, handIn, resultOf, topicName } from '../state.ts';
import { titlebar, topbar } from './parts.ts';

/** Which box of a fraction gets the digits, for one question. */
let part: Part = 'n', partOf = '';

export function exam(at?: string): Screen | null {
  const a = current();
  if (!a) return null;
  const { questions } = resultOf(a), empty = questions.findIndex((q, i) => !grade(q, a.answers[i]).answered);
  const i = at === undefined ? empty : Number(at);
  // The place goes into the address, so that answering does not move her to the next empty question.
  if (at === undefined) history.replaceState(null, '', i === -1 ? '#/handin' : `#/exam/${i}`);
  if (i === -1) return handin();
  const q = questions[i];
  if (!q) return exam();
  if (partOf !== `${a.id}/${i}`) { partOf = `${a.id}/${i}`; part = 'n'; }
  const next = i + 1 < questions.length ? `exam/${i + 1}` : 'handin';
  return {
    html: `<main class="screen">${topbar(questions.length, i, '', (n) => grade(questions[n]!, a.answers[n]).answered)}
      <div class="work-area">${questionHtml(q, topicName(q.topic, a), true)}<div>${answerHtml(q, a.answers[i], { part })}</div></div><div class="grow"></div>
      <div class="actions row">${i ? `<button class="btn side" data-go="exam/${i - 1}" aria-label="לשאלה הקודמת">${icon.back}</button>` : ''}<button class="btn primary" data-go="${next}">${i + 1 < questions.length ? 'הלאה' : 'לסיום'} ${icon.next}</button></div></main>`,
    on: {
      key: (b) => { answer(a.id, i, press(q, a.answers[i], b.dataset.v!, part)); render(); },
      part: (b) => { part = b.dataset.v as Part; render(); },
    },
    typed: usesKeypad(q) ? {} : { answer: (v) => { answer(a.id, i, v || null); } },
  };
}

export function handin(): Screen | null {
  const a = current();
  if (!a) return null;
  const { questions } = resultOf(a), blank = questions.map((q, i) => !grade(q, a.answers[i]).answered), n = blank.filter(Boolean).length;
  return {
    html: `<main class="screen">${titlebar('רגע לפני שמוסרים', `exam/${questions.length - 1}`)}
      <section class="card check"><p>${n === 0 ? 'ענית על כל השאלות. כל הכבוד!' : n === 1 ? 'נשארה שאלה אחת ריקה. אפשר לחזור אליה.' : `נשארו ${n} שאלות ריקות. אפשר לחזור אליהן.`}</p>
      <div class="numbers">${blank.map((b, i) => `<button class="${b ? 'blank' : ''}" data-go="exam/${i}" aria-label="שאלה ${i + 1}, ${b ? 'ריקה' : 'עם תשובה'}">${i + 1}</button>`).join('')}</div></section><div class="grow"></div>
      <div class="actions"><button class="btn primary" data-act="done">למסור ולראות ציון</button><button class="btn quiet" data-go="exam/${n ? blank.indexOf(true) : 0}">${n ? 'להשלים את מה שחסר' : 'לעבור שוב על התשובות'}</button></div></main>`,
    on: { done: () => { handIn(a.id); go(`end/${a.id}`, { replace: true }); } },
  };
}
