import { grade } from '../../engine/grade.ts';
import { build } from '../../engine/question.ts';
import { addDay, dayOf } from '../../engine/rewards.ts';
import { canPlay, check, isOver, isReturn, ROUND, startRound, type Round } from '../../engine/round.ts';
import type { Answer } from '../../engine/types.ts';
import { answerHtml, press, rightHtml, type Part } from '../../ui/answer-view.ts';
import { icon, starFriend } from '../../ui/art.ts';
import { questionHtml } from '../../ui/question-view.ts';
import { go, render, type Screen } from '../router.ts';
import { newId, save, subject, testOf, topicName, update } from '../state.ts';
import { topbar } from './parts.ts';

/** The answer being typed. Not stored: after leaving, the same question waits, empty. */
let draft: { key: string; answer: Answer; part: Part; hints: number } = { key: '', answer: null, part: 'n', hints: 0 };

export function practice(): Screen | null {
  const test = testOf();
  if (!test) return null;
  const begin = () => update((s): Round => { const now = Date.now(); return (s.rounds[subject] = startRound(s.history[subject], test, newId(now), now)); });
  const kept = save().rounds[subject];
  const r = kept?.testId === test.id && canPlay(kept, test.kinds) ? kept : begin();
  const change = (f: (round: Round, s: ReturnType<typeof save>) => void) => { update((s) => { const x = s.rounds[subject]; if (x?.id === r.id) f(x, s); }); render(); };

  if (isOver(r)) {
    return {
      html: `<main class="screen finish"><div class="grow"></div>${starFriend('happy', 130)}<h1>סיבוב שלם!</h1><p>${r.right === ROUND ? 'כל החמש נכונות.' : r.right === 0 ? 'התחלה טובה. הרעיונות האלה יחזרו בשאלות חדשות.' : `${r.right} מתוך ${r.items.length} נכונות. כל הכבוד על ההתמדה.`}</p><div class="grow"></div>
        <div class="actions"><button class="btn primary" data-act="again">עוד סיבוב</button><button class="btn quiet" data-act="home">חזרה הביתה</button></div></main>`,
      on: { again: () => { begin(); render(); }, home: () => { update((s) => { delete s.rounds[subject]; }); go(''); } },
    };
  }

  const item = r.items[r.at]!, kind = test.kinds.find((k) => k.id === item.id)!, q = build(kind, item.seed), key = `${r.id}/${r.at}`;
  if (draft.key !== key) draft = { key, answer: null, part: 'n', hints: 0 };
  const d = draft, given = r.checked ? r.answers[r.at] : d.answer, g = grade(q, given);
  const finish = (answer: Answer) => change((x, s) => {
    const now = Date.now(), right = check(x, answer, s.history[subject], test.kinds, now);
    const p = (s.practice[subject][kind.id] ??= { right: 0, wrong: 0, at: now });
    if (right) p.right++; else p.wrong++;
    p.at = now;
  });
  const said = 'options' in q || g.correct ? '' : `<p><b>התשובה:</b> ${rightHtml(q)}</p>`;
  const again = r.checked && !g.correct && r.items.slice(r.at + 1).some((i) => i.id === item.id) ? '<p>עוד מעט ננסה שוב, בשאלה חדשה.</p>' : '';
  return {
    html: `<main class="screen">${topbar(r.items.length, r.at)}
      ${!r.checked && isReturn(r, r.at) ? '<p class="note">עוד ניסיון, בשאלה חדשה</p>' : ''}
      <div class="work-area">${questionHtml(q, topicName(q.topic))}<div>${answerHtml(q, given, { part: d.part, solved: r.checked })}</div></div>
      ${r.checked ? '' : q.hints.slice(0, d.hints).map((h) => `<div class="hint">${icon.bulb}<div>${h}</div></div>`).join('')}<div class="grow"></div>
      <div class="actions ${r.checked ? '' : 'row'}">${r.checked
        ? `<div class="feedback ${g.correct ? '' : 'almost'}" role="status">${starFriend(g.correct ? 'happy' : 'thinking')}<div><strong>${g.correct ? 'נכון!' : g.answered ? 'כמעט!' : 'נלמד את זה יחד'}</strong>${said}${q.solution}${again}</div></div><button class="btn primary" data-act="next">הלאה ${icon.next}</button>`
        : `${d.hints < 3 ? `<button class="btn side" data-act="hint">${icon.bulb} ${d.hints ? 'עוד רמז' : 'רמז'}</button>` : '<button class="btn side" data-act="show">תראו לי</button>'}<button class="btn primary" data-act="check" ${g.answered ? '' : 'disabled'}>בדיקה</button>`}</div></main>`,
    on: {
      key: (b) => { d.answer = press(q, d.answer, b.dataset.v!, d.part); render(); },
      part: (b) => { d.part = b.dataset.v as Part; render(); },
      hint: () => { d.hints++; render(); },
      show: () => { finish(null); },
      check: () => { finish(d.answer); },
      next: () => {
        change((x, s) => { x.at++; x.checked = false; if (isOver(x)) addDay(s.days, dayOf(Date.now())); });
        scrollTo(0, 0);
      },
    },
    typed: { answer: (v) => { d.answer = v || null; } },
  };
}
