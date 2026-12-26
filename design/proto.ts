/**
 * M1 screen designs, clickable. Dev only: never part of the published site.
 * #home #question #fraction #right #wrong #end #practice, and ?theme=dark
 * The practice round runs on the real engine; the numbers on the other screens are examples.
 */
import '../src/ui/tokens.css';
import '../src/ui/base.css';
import '../src/ui/app.css';
import { sampleTest } from '../tests/fixtures/sample/test.ts';
import { frac, ltr } from '../content/shared/format.ts';
import { grade } from '../src/engine/grade.ts';
import { build } from '../src/engine/question.ts';
import type { Answer, Question } from '../src/engine/types.ts';
import { AVATARS, avatar, avatarName, icon, star, starFriend, sticker, stickerName, trail, type AvatarId } from '../src/ui/art.ts';
import { questionHtml } from '../src/ui/question-view.ts';

const theme = new URLSearchParams(location.search).get('theme');
if (theme) document.documentElement.dataset.theme = theme;
const app = document.querySelector<HTMLElement>('#app')!;
const go = (id: string) => { location.hash = id; };

const COLORS = { coral: 'אלמוג', mint: 'מנטה', amber: 'ענבר', berry: 'סגול' } as const;
const me: { face: AvatarId; color: keyof typeof COLORS } = { face: 'fox', color: 'coral' };
let subject = 'math';

const dots = (total: number, now: number) =>
  `<div class="dots ${total < 10 ? 'few' : ''}" role="img" aria-label="שאלה ${now + 1} מתוך ${total}">${Array.from({ length: total }, (_, i) => `<i class="${i < now ? 'done' : i === now ? 'now' : ''}"></i>`).join('')}</div>`;
const topbar = (total: number, now: number) =>
  `<header class="topbar"><button class="icon-btn" data-go="home" aria-label="יציאה">${icon.close}</button>${dots(total, now)}<span class="count">${ltr(`${now + 1}/${total}`)}</span></header>`;
const card = (topic: string, body: string) => `<section class="question"><span class="topic">${topic}</span><div class="qtext">${body}</div></section>`;
const keypad = () => `<div class="keypad" aria-label="מקלדת מספרים">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button type="button" data-digit="${n}">${n}</button>`).join('')}</div>`;
const erase = `<button type="button" class="icon-btn erase" data-digit="del" aria-label="מחיקה">${icon.erase}</button>`;

function home(): string {
  const english = subject === 'english';
  const [name, done, total, days] = english ? ['מבחן באנגלית', 3, 8, 20] : ['מבחן אמצע שנה', 5, 9, 12];
  return `<main class="screen home">
    <header class="hello"><button class="me" data-act="avatar" aria-label="החלפת דמות">${avatar(me.face, 54)}</button><div><h1>היי!</h1><p>כיף לראות אותך</p></div><span class="streak">${icon.sun} 4 ימים</span></header>
    <nav class="subjects" aria-label="מקצוע"><button data-subject="math" aria-pressed="${!english}"><i>+×</i>מתמטיקה</button><button data-subject="english" aria-pressed="${english}"><i>Aa</i>אנגלית</button></nav>
    <section class="next-test">${trail(total, done, me.face)}<div class="about"><div><h2>${name}</h2><p>${done} מתוך ${total} נושאים כבר אצלך</p></div><div class="days"><b>${days}</b>ימים</div></div></section>
    <button class="btn primary" data-go="practice">${icon.flash} תרגול מהיר · 2 דקות</button>
    <div class="tiles"><button class="tile mint" data-go="question">${icon.paper}<span>מבחן חדש<small>באותה רמה</small></span></button><button class="tile amber" data-go="fraction">${icon.peak}<span>מבחן קשה יותר<small>למי שבא לה אתגר</small></span></button></div>
    <button class="quiet-row" data-go="wrong">${icon.fix}<span>לתקן 3 טעויות מאתמול</span>${icon.next}</button>
  </main>`;
}

const exam = (now: number, topic: string, body: string, entry: string, next: string) => `<main class="screen">${topbar(27, now)}
  <div class="work-area">${card(topic, body)}<div>${entry}${keypad()}</div></div><div class="grow"></div>
  <div class="actions row"><button class="btn side" data-go="home" aria-label="לשאלה הקודמת">${icon.back}</button><button class="btn primary" data-go="${next}">הלאה ${icon.next}</button></div></main>`;
const question = () => exam(7, 'סדר פעולות', `פתרי את התרגיל<span class="big">${ltr('36 : 4 + 5 × 3')}</span>`,
  `<div class="entry"><output class="slot on" dir="ltr">24</output>${erase}</div>`, 'fraction');
const fraction = () => exam(13, 'שברים', `צמצמי את השבר<span class="big">${frac(12, 18)}</span>`,
  `<div class="entry"><div class="frac-entry"><button class="slot" dir="ltr" aria-label="מונה">2</button><hr><button class="slot on" dir="ltr" aria-label="מכנה"></button></div>${erase}</div>`, 'end');

const feedbackBox = (ok: boolean, title: string, why: string) =>
  `<div class="feedback ${ok ? '' : 'almost'}" role="status">${starFriend(ok ? 'happy' : 'thinking')}<div><strong>${title}</strong>${why}</div></div>`;
const option = (html: string, cls = '') => `<li><button class="option ${cls}" type="button">${html}</button></li>`;
const feedback = (ok: boolean) => `<main class="screen">${topbar(5, 2)}
  <div class="work-area">${card('שברים', `איזה שבר שווה לחצי?<span class="big">${frac(1, 2)}</span>`)}
  <ul class="options two">${option(frac(2, 3), ok ? '' : 'missed')}${option(frac(4, 8), 'right')}${option(frac(3, 5))}${option(frac(5, 8))}</ul></div><div class="grow"></div>
  <div class="actions">${ok ? feedbackBox(true, 'נכון!', `${ltr(4)} הוא בדיוק חצי מ-${ltr(8)}.`) : feedbackBox(false, 'כמעט!', `${ltr(4)} הוא חצי מ-${ltr(8)}, ולכן ${frac(4, 8)} שווה לחצי.`)}
  <button class="btn primary" data-go="practice">הלאה ${icon.next}</button></div></main>`;

function end(): string {
  const bars = [['מספרים', 8, 8], ['שברים', 5, 8], ['גיאומטריה', 6, 7], ['חקר נתונים', 4, 4]] as const;
  return `<main class="screen finish"><div class="stars" role="img" aria-label="שלושה כוכבים">${star(true, 62)}${star(true, 80)}${star(true, 62)}</div>
    <h1>סיימת את המבחן!</h1><div><div class="score">86</div><p>הציון שלך</p></div>
    <section class="card bars">${bars.map(([t, n, of]) => `<div class="${n / of < 0.75 ? 'work' : ''}">${t}<span><i style="width:${(100 * n) / of}%"></i></span><em>${n} מתוך ${of}</em></div>`).join('')}</section>
    <section class="card reward">${sticker('rocket', 76)}<div><b>מדבקה חדשה!</b>${stickerName('rocket')}</div></section><div class="grow"></div>
    <div class="actions"><button class="btn primary" data-go="wrong">לראות את 4 הטעויות</button><button class="btn quiet" data-go="home">${icon.share} לשלוח לאבא</button></div></main>`;
}

/* ---- practice round, playable ---- */
interface Round { list: Question[]; at: number; hints: number; answer: Answer; part: 'n' | 'd'; checked: boolean; right: number }
let round: Round | null = null;
const PRACTICE = ['sf-pie', 'sn-table', 'sg-angle', 'sf-bar', 'se-listen', 'sf-compare', 'sg-obtuse'];
function newRound(): Round {
  const list = PRACTICE.map((id) => ({ id, x: Math.random() })).sort((a, b) => a.x - b.x).slice(0, 5)
    .map(({ id }) => build(sampleTest.kinds.find((k) => k.id === id)!, Math.random().toString(36)));
  return { list, at: 0, hints: 0, answer: null, part: 'n', checked: false, right: 0 };
}

function answerHtml(q: Question, r: Round): string {
  if ('options' in q) {
    const short = q.options.every((o) => o.html.replace(/<[^>]+>/g, '').length < 9);
    return `<ul class="options ${short && q.options.length % 2 === 0 ? 'two' : ''}">${q.options.map((o) => {
      const picked = Array.isArray(r.answer) ? r.answer.includes(o.key) : r.answer === o.key;
      return `<li><button class="option ${r.checked ? (o.ok ? 'right' : picked ? 'missed' : '') : ''}" type="button" data-option="${o.key}" aria-pressed="${picked && !r.checked}" ${r.checked ? 'disabled' : ''}>${o.html}</button></li>`;
    }).join('')}</ul>`;
  }
  if (q.type === 'frac') {
    const a = (r.answer ?? { n: '', d: '' }) as { n: string; d: string };
    const slot = (p: 'n' | 'd', label: string) => `<button class="slot ${r.part === p && !r.checked ? 'on' : ''}" type="button" dir="ltr" data-part="${p}" aria-label="${label}: ${a[p] || 'ריק'}">${a[p]}</button>`;
    return `<div class="entry"><div class="frac-entry">${slot('n', 'מונה')}<hr>${slot('d', 'מכנה')}</div>${r.checked ? '' : erase}</div>${r.checked ? '' : keypad()}`;
  }
  return `<div class="entry"><output class="slot ${r.checked ? '' : 'on'}" dir="ltr">${(r.answer as string) ?? ''}</output>${r.checked ? '' : erase}</div>${r.checked ? '' : keypad()}`;
}

function practice(): string {
  const r = (round ??= newRound()), q = r.list[r.at];
  if (!q) {
    return `<main class="screen finish"><div class="grow"></div>${starFriend('happy', 130).replace('class="friend"', 'class="friend" style="margin:auto"')}<h1>סיבוב שלם!</h1><p>${r.right === 5 ? 'כל החמש נכונות.' : `${r.right} מתוך 5 נכונות, והשאר יחזרו בפעם הבאה.`}</p><div class="grow"></div>
      <div class="actions"><button class="btn primary" data-act="again">עוד סיבוב</button><button class="btn quiet" data-go="home">חזרה הביתה</button></div></main>`;
  }
  const g = grade(q, r.answer);
  const body = questionHtml(q).replace('<div class="qtext">', `<span class="topic">${sampleTest.topics[q.topic]}</span><div class="qtext">`)
    .replace('</section>', q.listen ? `<button class="say" type="button" data-act="say">${icon.sound} להקשיב</button></section>` : '</section>');
  return `<main class="screen">${topbar(5, r.at)}<div class="work-area">${body}<div>${answerHtml(q, r)}</div></div>
    ${!r.checked ? q.hints.slice(0, r.hints).map((h) => `<div class="hint">${icon.bulb}<div>${h}</div></div>`).join('') : ''}<div class="grow"></div>
    <div class="actions ${r.checked ? '' : 'row'}">${r.checked
      ? `${feedbackBox(g.correct, g.correct ? 'נכון!' : 'כמעט!', q.solution)}<button class="btn primary" data-act="next">הלאה ${icon.next}</button>`
      : `${r.hints > 2 ? '' : `<button class="btn side" data-act="hint">${icon.bulb} ${r.hints ? 'עוד רמז' : 'רמז'}</button>`}<button class="btn primary" data-act="check" ${g.answered ? '' : 'disabled'}>בדיקה</button>`}</div></main>`;
}

const SCREENS: Record<string, () => string> = { home, question, fraction, right: () => feedback(true), wrong: () => feedback(false), end, practice };
function render(): void {
  app.style.setProperty('--mine', `var(--${me.color}-soft)`);
  app.innerHTML = (SCREENS[location.hash.slice(1)] ?? home)();
}

function chooseAvatar(): void {
  const d = document.createElement('dialog');
  d.className = 'sheet';
  const draw = () => {
    d.style.setProperty('--mine', `var(--${me.color}-soft)`);
    d.innerHTML = `<h2>מי את היום?</h2><div class="faces">${AVATARS.map((a) => `<button type="button" data-face="${a}" aria-label="${avatarName(a)}" aria-pressed="${a === me.face}">${avatar(a, 72)}</button>`).join('')}</div>
      <div class="colors">${Object.entries(COLORS).map(([c, n]) => `<button type="button" data-color="${c}" aria-label="${n}" aria-pressed="${c === me.color}" style="background:var(--${c}-soft)"></button>`).join('')}</div><button class="btn primary" data-close>זאת אני</button>`;
  };
  draw();
  d.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    if ('close' in b.dataset) { d.close(); return; }
    if (b.dataset.face) me.face = b.dataset.face as AvatarId;
    if (b.dataset.color) me.color = b.dataset.color as keyof typeof COLORS;
    draw();
  });
  d.addEventListener('close', () => { d.remove(); render(); });
  d.tabIndex = -1;
  d.autofocus = true; // otherwise the first face gets a focus ring
  document.body.append(d);
  d.showModal();
}

function press(digit: string): void {
  const r = round, q = r?.list[r.at];
  if (location.hash !== '#practice' || !r || !q || r.checked) return;
  const edit = (s: string) => (digit === 'del' ? s.slice(0, -1) : (s + digit).slice(0, 7));
  if (q.type === 'frac') {
    const a = { n: '', d: '', ...(r.answer as object) };
    a[r.part] = edit(a[r.part]);
    r.answer = a;
  } else r.answer = edit((r.answer as string) ?? '');
  render();
}

app.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button');
  if (!b) return;
  const { go: to, act, digit, option: key, part, subject: s } = b.dataset;
  if (to) { if (to === 'practice') round = newRound(); if (location.hash === `#${to}`) render(); else go(to); scrollTo(0, 0); return; }
  if (s) { subject = s; render(); return; }
  if (act === 'avatar') { chooseAvatar(); return; }
  if (digit) { press(digit); return; }
  const r = round, q = r?.list[r.at];
  if (!r) return;
  if (act === 'again') round = newRound();
  if (!q) { render(); return; }
  if (key) r.answer = q.type === 'multi' ? (() => { const now = (r.answer as string[]) ?? []; return now.includes(key) ? now.filter((k) => k !== key) : [...now, key]; })() : key;
  if (part) r.part = part as 'n' | 'd';
  if (act === 'hint') r.hints++;
  if (act === 'check') { r.checked = true; if (grade(q, r.answer).correct) r.right++; }
  if (act === 'next') Object.assign(r, { at: r.at + 1, hints: 0, answer: null, part: 'n', checked: false });
  if (act === 'say' && q.listen) { const u = new SpeechSynthesisUtterance(q.listen); u.lang = 'en-US'; speechSynthesis.speak(u); }
  render();
});
addEventListener('hashchange', render);
render();
