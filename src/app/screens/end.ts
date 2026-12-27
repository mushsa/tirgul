import { strong } from '../../engine/rewards.ts';
import { answerHtml, rightHtml, saidHtml } from '../../ui/answer-view.ts';
import { icon, star, sticker, stickerName, type StickerId } from '../../ui/art.ts';
import { questionHtml, soundHtml } from '../../ui/question-view.ts';
import { go, toast, type Screen } from '../router.ts';
import { beginRedo, GRADES, pupil, resultOf, save, setSubject, stickerOf, SUBJECT_NAMES, topicName, type Result } from '../state.ts';
import { mayReplace, topbar } from './parts.ts';

function find(id?: string): Result | null {
  const a = save().attempts.find((x) => x.id === id && x.status === 'done');
  return a ? resultOf(a) : null;
}

/** What goes to a parent. No name, and nothing is sent unless she picks someone. */
export function summary(r: Result): string {
  const topics = Object.entries(r.score.topics), weak = topics.filter(([, t]) => !strong(t)).map(([t]) => topicName(t, r.attempt));
  return [
    `${r.attempt.mode === 'redo' ? 'תיקון טעויות' : 'מבחן'} ב${SUBJECT_NAMES[r.attempt.subject]}, ${GRADES[pupil()]}`,
    `ציון: ${r.score.percent ?? 'לקריאה'}`,
    ...topics.map(([t, s]) => `${topicName(t, r.attempt)}: ${s.right} מתוך ${s.count}`),
    ...(weak.length ? [`כדאי לחזק: ${weak.join(', ')}`] : []),
  ].join('\n');
}
async function share(text: string): Promise<void> {
  if (typeof navigator.share === 'function') {
    try { await navigator.share({ text }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(text); toast('הסיכום הועתק. אפשר להדביק אותו בהודעה.'); } catch { toast('השיתוף לא עובד במכשיר הזה.'); }
}

export function end(id?: string): Screen | null {
  const r = find(id);
  if (!r) return null;
  const { attempt: a, score: s, toFix, mistakes } = r, p = s.percent ?? 100, stars = p >= 85 ? 3 : p >= 60 ? 2 : 1;
  const fresh = Object.entries(save().earned).filter(([, at]) => at === a.updatedAt).map(([k]) => stickerOf(k)).filter((x): x is StickerId => !!x);
  const redo = a.mode === 'redo';
  return {
    html: `<main class="screen finish"><div class="stars" role="img" aria-label="${['כוכב אחד', 'שני כוכבים', 'שלושה כוכבים'][stars - 1]}">${[2, 1, 3].map((n) => star(n <= stars, n === 1 ? 80 : 62)).join('')}</div>
      <h1>${!redo ? 'סיימת את המבחן!' : toFix ? 'סיבוב תיקונים הסתיים!' : 'תיקנת את כל הטעויות!'}</h1><div><div class="score">${s.percent ?? ''}</div><p>הציון שלך</p></div>
      <section class="card bars end">${Object.entries(s.topics).map(([t, v]) => `<div class="${strong(v) ? '' : 'work'}">${topicName(t, a)}<span><i style="width:${(100 * v.right) / v.count}%"></i></span><em>${v.right} מתוך ${v.count}</em></div>`).join('')}</section>
      ${fresh.map((x) => `<section class="card reward">${sticker(x, 76)}<div><b>מדבקה חדשה!</b>${stickerName(x)}</div></section>`).join('')}<div class="grow"></div>
      <div class="after">${mistakes.length
        ? `<button class="btn primary" data-go="mistakes/${a.id}/0">${!toFix ? 'לראות את השאלה הפתוחה' : toFix === 1 ? 'לראות את הטעות' : `לראות את ${toFix} הטעויות`}</button>`
        : '<button class="btn primary" data-go="">חזרה הביתה</button>'}
      <button class="btn quiet" data-act="share">${icon.share} לשלוח לאבא</button>${mistakes.length ? '<button class="btn quiet" data-go="">חזרה הביתה</button>' : ''}</div></main>`,
    on: { share: () => { void share(summary(r)); } },
  };
}

export function mistakes(id?: string, at = '0'): Screen | null {
  const r = find(id), i = Number(at), place = r?.mistakes[i];
  if (!r || place === undefined) return null;
  const q = r.questions[place]!, a = r.attempt.answers[place], mark = r.score.marks[place]!, last = i + 1 === r.mistakes.length, free = q.type === 'text';
  const options = 'options' in q, said = saidHtml(q, a);
  const lines = options
    ? (mark === 'blank' ? '<p>לא ענית על השאלה הזאת.</p>' : '')
    : `<p>${said ? `<b>התשובה שלך:</b> ${said}` : 'לא ענית על השאלה הזאת.'}</p><p><b>${free ? 'תשובה לדוגמה' : 'התשובה הנכונה'}:</b> ${rightHtml(q)}</p>${free ? '<p class="note">תשובה כתובה לא מקבלת ציון. כדאי לקרוא אותה יחד עם אבא או אמא.</p>' : ''}`;
  return {
    html: `<main class="screen">${topbar(r.mistakes.length, i, `end/${r.attempt.id}`)}
      <div class="work-area">${questionHtml(q, topicName(q.topic, r.attempt))}<div>${options ? answerHtml(q, a, { part: 'n', solved: true }) : ''}${lines ? `<section class="card said">${lines}</section>` : ''}</div></div>
      <section class="feedback almost still"><div><strong>איך פותרים?</strong>${q.solution}${q.say ? soundHtml(q.say) : ''}</div></section>
      <details class="hints"><summary>${icon.bulb} רמזים לפעם הבאה</summary><ol>${q.hints.map((h) => `<li>${h}</li>`).join('')}</ol></details><div class="grow"></div>
      <div class="actions row">${i ? `<button class="btn side" data-go="mistakes/${r.attempt.id}/${i - 1}" aria-label="לטעות הקודמת">${icon.back}</button>` : ''}${!last
        ? `<button class="btn primary" data-go="mistakes/${r.attempt.id}/${i + 1}">הלאה ${icon.next}</button>`
        : r.toFix ? '<button class="btn primary" data-act="redo">לפתור שוב רק את הטעויות</button>' : '<button class="btn primary" data-go="">חזרה הביתה</button>'}</div></main>`,
    on: { redo: () => { void (async () => {
      setSubject(r.attempt.subject);
      if (await mayReplace('לפתור את הטעויות') && beginRedo(r.attempt)) go('exam/0');
    })(); } },
  };
}
