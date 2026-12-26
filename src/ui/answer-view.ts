/** Every way to answer a question, and what a tap does to the answer. No state of its own. */
import type { Answer, Question } from '../engine/types.ts';
import { ltr } from '../../content/shared/format.ts';
import { icon } from './art.ts';

export type Part = 'n' | 'd';
const LONGEST = 7;

export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const isFrac = (a: Answer): a is { n: string; d: string } => typeof a === 'object' && a !== null && !Array.isArray(a);
export const usesKeypad = (q: Question) => q.type === 'num' || q.type === 'frac';

/** The digit keys, 'del', or an option. Returns the new answer; null when nothing is left of it. */
export function press(q: Question, a: Answer, key: string, part: Part): Answer {
  if (q.type === 'mc') return key;
  if (q.type === 'multi') {
    const now = Array.isArray(a) ? a : [], next = now.includes(key) ? now.filter((k) => k !== key) : [...now, key];
    return next.length ? next : null;
  }
  const edit = (s: string) => (key === 'del' ? s.slice(0, -1) : (s + key).slice(0, LONGEST));
  if (q.type === 'frac') {
    const next = { n: '', d: '', ...(isFrac(a) ? a : {}) };
    next[part] = edit(next[part]);
    return next.n || next.d ? next : null;
  }
  return edit(typeof a === 'string' ? a : '') || null;
}

const keypad = `<div class="keypad" role="group" aria-label="מקלדת מספרים">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button type="button" data-act="key" data-v="${n}">${n}</button>`).join('')}</div>`;
const erase = `<button type="button" class="icon-btn erase" data-act="key" data-v="del" aria-label="מחיקה">${icon.erase}</button>`;

export interface AnswerView { part: Part; /** Show what was right and lock it. */ solved?: boolean }

export function answerHtml(q: Question, a: Answer, { part, solved = false }: AnswerView): string {
  if ('options' in q) {
    const short = q.options.every((o) => o.html.replace(/<[^>]+>/g, '').length < 9);
    return `<ul class="options ${short && q.options.length % 2 === 0 ? 'two' : ''}">${q.options.map((o) => {
      const picked = Array.isArray(a) ? a.includes(o.key) : a === o.key;
      const mark = !solved ? '' : o.ok ? 'right' : picked ? 'missed' : '';
      return `<li><button class="option ${mark}" type="button" data-act="key" data-v="${o.key}" aria-pressed="${picked}" ${solved ? 'disabled' : ''}>${o.html}${solved && picked ? '<small class="yours">סימנת</small>' : ''}</button></li>`;
    }).join('')}</ul>`;
  }
  const typed = typeof a === 'string' ? a : '';
  if (q.type === 'text') {
    return solved ? '' : `<label class="write"><span>התשובה שלך</span><textarea data-input="answer" rows="4" maxlength="600">${escapeHtml(typed)}</textarea></label>`;
  }
  if (q.type === 'str') {
    return `<label class="write"><span>התשובה שלך</span><input data-input="answer" dir="ltr" lang="en" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="80" value="${escapeHtml(typed)}" ${solved ? 'disabled' : ''}></label>`;
  }
  if (q.type === 'frac') {
    const v = isFrac(a) ? a : { n: '', d: '' };
    const slot = (p: Part, label: string) => `<button class="slot ${part === p && !solved ? 'on' : ''}" type="button" dir="ltr" data-act="part" data-v="${p}" aria-label="${label}: ${escapeHtml(v[p]) || 'ריק'}" ${solved ? 'disabled' : ''}>${escapeHtml(v[p])}</button>`;
    return `<div class="entry"><div class="frac-entry">${slot('n', 'מונה')}<hr>${slot('d', 'מכנה')}</div>${solved ? '' : erase}</div>${solved ? '' : keypad}`;
  }
  return `<div class="entry"><output class="slot ${solved ? '' : 'on'}" dir="ltr">${escapeHtml(typed)}</output>${solved ? '' : erase}</div>${solved ? '' : keypad}`;
}

/** An answer in words, for the list of mistakes. Options are marked on the options themselves. */
export function saidHtml(q: Question, a: Answer): string {
  if (isFrac(a)) return `<span class="frac" dir="ltr"><span>${escapeHtml(a.n) || '?'}</span><span>${escapeHtml(a.d) || '?'}</span></span>`;
  if (typeof a !== 'string' || !a) return '';
  return q.type === 'text' ? escapeHtml(a) : ltr(escapeHtml(a));
}
export function rightHtml(q: Question): string {
  switch (q.type) {
    case 'num': return ltr(q.answer.toLocaleString('en-US'));
    case 'frac': return `<span class="frac" dir="ltr"><span>${q.answer[0]}</span><span>${q.answer[1]}</span></span>`;
    case 'str': return ltr(escapeHtml(q.accept[0] ?? ''));
    case 'text': return escapeHtml(q.model);
    default: return '';
  }
}
