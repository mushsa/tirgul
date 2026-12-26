/** First visit, and later: her look, and the way to the other grade. */
import type { Pupil } from '../../engine/types.ts';
import { AVATARS, avatar, avatarName, icon, starFriend, type AvatarId } from '../../ui/art.ts';
import { escapeHtml } from '../../ui/answer-view.ts';
import { go, render, type Screen } from '../router.ts';
import { COLORS, getMe, GRADES, other, setMe, switchTo } from '../state.ts';
import { stamp, titlebar } from './parts.ts';

interface Draft { pupil: Pupil; name: string; face: string; color: string }
let draft: Draft | null = null;

export function welcome(): Screen {
  const card = (p: Pupil, n: string) => `<button class="tile grade ${p === 'g5' ? 'mint' : 'amber'}" data-act="grade" data-v="${p}"><b>${n}'</b><span>כיתה</span></button>`;
  return {
    html: `<main class="screen finish"><div class="grow"></div>${starFriend('happy', 130)}<h1>היי! באיזו כיתה את?</h1><div class="tiles">${card('g3', 'ג')}${card('g5', 'ה')}</div><div class="grow"></div>${stamp()}</main>`,
    on: { grade: (b) => { choose(b.dataset.v as Pupil); } },
  };
}
function choose(p: Pupil): void {
  if (switchTo(p)) { draft = null; go(''); return; }
  draft = { pupil: p, name: '', face: 'fox', color: 'coral' };
  go('me');
}

export function meScreen(): Screen | null {
  const me = getMe();
  if (!me && !draft) return null;
  const isNew = !me?.looks[draft?.pupil ?? me.pupil];
  const d = (draft ??= { pupil: me!.pupil, ...me!.looks[me!.pupil]! });
  document.documentElement.style.setProperty('--mine', `var(--${d.color}-soft)`);
  return {
    html: `<main class="screen">${titlebar('מי את היום?')}
      <div class="faces">${AVATARS.map((a: AvatarId) => `<button type="button" data-act="face" data-v="${a}" aria-label="${avatarName(a)}" aria-pressed="${a === d.face}">${avatar(a, 72)}</button>`).join('')}</div>
      <div class="colors">${Object.entries(COLORS).map(([c, n]) => `<button type="button" data-act="color" data-v="${c}" aria-label="${n}" aria-pressed="${c === d.color}" style="background:var(--${c}-soft)"></button>`).join('')}</div>
      <label class="write"><span>איך לקרוא לך? אפשר גם בלי</span><input data-input="name" maxlength="14" autocomplete="off" value="${escapeHtml(d.name)}"></label>
      <button class="btn primary" data-act="done">${isNew ? 'מתחילות' : 'זאת אני'}</button>
      ${isNew ? '' : `<nav class="rows"><button class="quiet-row" data-go="move">${icon.move}<span>להעביר התקדמות למכשיר אחר</span>${icon.next}</button><button class="quiet-row" data-act="switch">${icon.fix}<span>לעבור ל${GRADES[other(d.pupil)]}</span>${icon.next}</button></nav>`}
      <p class="note">השם נשמר רק במכשיר הזה.</p>${stamp()}</main>`,
    on: {
      face: (b) => { d.face = b.dataset.v!; render(); },
      color: (b) => { d.color = b.dataset.v!; render(); },
      done: () => { setMe(d.pupil, { name: d.name.trim(), face: d.face, color: d.color }); draft = null; go(''); },
      switch: () => { draft = null; choose(other(d.pupil)); render(); },
    },
    typed: { name: (v) => { d.name = v; } },
  };
}
/** Leaving without the button leaves everything as it was. */
export const dropDraft = () => { draft = null; };
