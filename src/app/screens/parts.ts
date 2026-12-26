import { icon } from '../../ui/art.ts';
import { ltr } from '../../../content/shared/format.ts';
import { ask, go } from '../router.ts';
import { current } from '../state.ts';

export const stamp = () => `<p class="stamp">★ עודכן <span dir="ltr">${document.body.dataset.stamp}</span></p>`;
export const dots = (total: number, now: number, isDone = (i: number) => i < now) =>
  `<div class="dots ${total < 10 ? 'few' : ''}" role="img" aria-label="שאלה ${now + 1} מתוך ${total}">${Array.from({ length: total }, (_, i) => `<i class="${i === now ? 'now' : isDone(i) ? 'done' : ''}"></i>`).join('')}</div>`;
export const topbar = (total: number, now: number, back = '', isDone?: (i: number) => boolean) =>
  `<header class="topbar"><button class="icon-btn" data-go="${back}" aria-label="יציאה">${icon.close}</button>${dots(total, now, isDone)}<span class="count">${ltr(`${now + 1}/${total}`)}</span></header>`;
export const titlebar = (title: string, back = '') =>
  `<header class="topbar"><button class="icon-btn" data-go="${back}" aria-label="חזרה">${icon.back}</button><h1>${title}</h1><span class="count"></span></header>`;

/** Before anything that would close an exam she has not finished. */
export async function mayReplace(what: string): Promise<boolean> {
  if (!current()) return true;
  const goAhead = await ask({ title: 'יש מבחן שלא סיימת', text: 'אם תתחילי חדש, אי אפשר יהיה לחזור אליו.', yes: 'להמשיך את המבחן', no: what });
  if (!goAhead) go('exam');
  return goAhead;
}
