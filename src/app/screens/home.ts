import { daysBetween, dayOf, streak, topicKey } from '../../engine/rewards.ts';
import type { Attempt } from '../../engine/attempt.ts';
import type { ExamLevel, Subject, TestDef } from '../../engine/types.ts';
import type { Save } from '../../storage/save.ts';
import { avatar, AVATARS, icon, sticker, stickerName, trail, type AvatarId, type StickerId } from '../../ui/art.ts';
import { escapeHtml } from '../../ui/answer-view.ts';
import { go, render, type Screen } from '../router.ts';
import { beginExam, beginRound, closed, getMe, look, problem, pupil, resultOf, save, setSubject, stickerOf, subject, testOf, update } from '../state.ts';
import { isOver } from '../../engine/round.ts';
import { openAttempt } from '../../engine/attempt.ts';
import { mayReplace, stamp } from './parts.ts';
import { dropDraft, welcome } from './me.ts';

const PROBLEMS = {
  unsaved: 'המכשיר לא מצליח לשמור עכשיו. אפשר לתרגל, אבל ההתקדמות תימחק כשהדף ייסגר.',
  broken: 'לא הצלחנו לקרוא את מה שנשמר כאן, אז מתחילות מחדש. ספרי לאבא או לאמא.',
  newer: 'יש גרסה חדשה של האתר. סגרי את הדף ופתחי אותו שוב.',
} as const;

export const faceOf = (face: string): AvatarId => (AVATARS as string[]).includes(face) ? face as AvatarId : 'fox';

function countdown(test: TestDef, today: string): string {
  const left = test.date ? daysBetween(today, test.date) : -1;
  if (left < 0) return '';
  return `<div class="days">${left === 0 ? '<b>היום</b>' : left === 1 ? '<b>מחר</b>' : `<b>${left}</b>ימים`}</div>`;
}

/** The latest exam, while it still has mistakes to fix. */
function fixRow(sv: Save, s: Subject, today: string): { row: string; last?: Attempt } {
  const [last] = closed(sv, s);
  const n = last ? resultOf(last).toFix : 0;
  if (!last || !n) return { row: '' };
  const ago = daysBetween(dayOf(last.updatedAt), today), when = ago === 0 ? 'מהיום' : ago === 1 ? 'מאתמול' : 'מהפעם הקודמת';
  return { last, row: `<button class="quiet-row" data-go="mistakes/${last.id}/0">${icon.fix}<span>לתקן ${n === 1 ? 'טעות אחת' : `${n} טעויות`} ${when}</span>${icon.next}</button>` };
}

export function home(): Screen {
  if (!getMe()) return welcome();
  dropDraft();
  document.documentElement.style.setProperty('--mine', `var(--${look().color}-soft)`);
  if (subject in save().rounds && isOver(save().rounds[subject]!)) update((s) => { delete s.rounds[subject]; });
  const sv = save(), today = dayOf(Date.now()), test = testOf(), days = streak(sv.days, today), { name, face } = look(), who = faceOf(face), trouble = problem();
  const begin = async (level: ExamLevel) => { if (await mayReplace('להתחיל מבחן חדש')) { beginExam(test!, level); go('exam/0'); } };

  const head = `<header class="hello"><button class="me" data-go="me" aria-label="הדמות שלי">${avatar(who, 54)}</button><div><h1>היי${name ? ` ${escapeHtml(name)}` : ''}!</h1><p>כיף לראות אותך</p></div>${days ? `<span class="streak">${icon.sun} ${days === 1 ? 'יום אחד' : `${days} ימים`}</span>` : ''}</header>
    ${trouble ? `<p class="trouble" role="alert">${PROBLEMS[trouble]}</p>` : ''}
    <nav class="subjects" aria-label="מקצוע">${([['math', '+×', 'מתמטיקה'], ['english', 'Aa', 'אנגלית']] as const).map(([s, sign, n]) => `<button data-act="subject" data-v="${s}" aria-pressed="${s === subject}"><i>${sign}</i>${n}</button>`).join('')}</nav>`;
  const on = { subject: (b: HTMLElement) => { setSubject(b.dataset.v as Subject); render(); }, same: () => { void begin('same'); }, hard: () => { void begin('hard'); },
    mixed: () => { beginRound({ mode: 'mixed' }); go('practice'); }, warmup: () => { beginRound({ mode: 'warmup' }); go('practice'); } };

  if (!test) {
    const site = `${import.meta.env.BASE_URL}../`;
    return { on, html: `<main class="screen home">${head}<section class="card elsewhere">${avatar(who, 96)}<h2>האנגלית עוד באתר הקודם</h2><p>בקרוב היא תעבור גם לכאן.</p></section>
      <a class="btn primary" href="${site}${pupil() === 'g3' ? 'english.html' : 'exams.html'}">לאנגלית ${icon.next}</a>${stamp()}</main>` };
  }

  const topics = Object.keys(test.topics), mine = topics.filter((t) => topicKey(test, t) in sv.earned);
  const running = openAttempt(sv, subject), fix = fixRow(sv, subject, today), done = closed(sv, subject).length;
  const stickers = Object.keys(sv.earned).map(stickerOf).filter((x): x is StickerId => !!x);
  const left = running ? running.answers.filter((a) => a == null).length : 0;
  return {
    on,
    html: `<main class="screen home">${head}
      <section class="next-test">${trail(topics.length, mine.length, who)}<div class="about"><div><h2>${test.title}</h2><p>${mine.length ? `${mine.length} מתוך ${topics.length} נושאים כבר אצלך` : `${topics.length} נושאים בדרך`}</p></div>${countdown(test, today)}</div></section>
      ${running
        ? `<button class="btn primary" data-go="exam">להמשיך ${running.mode === 'redo' ? 'לתקן' : 'את המבחן'} · ${left === 0 ? 'רק למסור' : left === 1 ? 'נשארה שאלה' : `נשארו ${left}`} ${icon.next}</button><button class="btn soft" data-act="mixed">${icon.flash} תרגול מהיר · 2 דקות</button>`
        : `<button class="btn primary" data-act="mixed">${icon.flash} תרגול מהיר · 2 דקות</button>`}
      <div class="tiles"><button class="tile mint" data-act="same">${icon.paper}<span>מבחן חדש<small>באותה רמה</small></span></button><button class="tile amber" data-act="hard">${icon.peak}<span>מבחן קשה יותר<small>למי שבא לה אתגר</small></span></button></div>
      <nav class="rows">${fix.row}<button class="quiet-row" data-go="map">${icon.map}<span>המפה שלי</span>${icon.next}</button><button class="quiet-row" data-act="warmup">${icon.sun}<span>חימום קצר של דקה</span>${icon.next}</button>${done ? `<button class="quiet-row" data-go="past">${icon.list}<span>מבחנים שעשיתי</span>${icon.next}</button>` : ''}</nav>
      ${stickers.length ? `<section class="shelf" aria-label="המדבקות שלי">${stickers.map((s) => `<figure>${sticker(s, 60)}<figcaption>${stickerName(s)}</figcaption></figure>`).join('')}</section>` : ''}
      ${stamp()}</main>`,
  };
}
