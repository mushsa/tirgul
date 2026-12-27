import type { Question } from '../engine/types.ts';
import { canSpeak } from '../speech/speech.ts';
import { icon } from './art.ts';

/** A big button for listening, and one that plays it slowly. `text` is English. */
export const soundHtml = (text: string): string => {
  const button = (slow: boolean) => `<button type="button" class="say ${slow ? 'slow' : ''}" data-act="say" data-v="${slow ? 'slow' : 'normal'}" data-text="${text.replace(/"/g, '&quot;')}">${slow ? 'לאט' : `${icon.sound} להשמיע`}</button>`;
  return `<div class="sound">${button(false)}${button(true)}</div>`;
};

/** The question card: topic, text and figure. Content is written by us, so it is trusted HTML. */
export const questionHtml = (q: Question, topic?: string, notebook = false): string =>
  `<section class="question">${topic ? `<div class="tags"><span class="topic">${topic}</span>${notebook && q.notebook ? `<span class="topic paper">${icon.pencil} כדאי מחברת</span>` : ''}</div>` : ''}<div class="qtext">${q.text}</div>${q.listen ? (canSpeak(q.listen) || !q.fallback ? soundHtml(q.listen) : `<p class="fallback">${q.fallback}</p>`) : ''}${q.svg ? `<div class="figure">${q.svg}</div>` : ''}</section>`;

export const optionsHtml = (q: Question): string =>
  'options' in q
    ? `<ul class="options">${q.options.map((o) => `<li><button class="option" type="button" data-key="${o.key}">${o.html}</button></li>`).join('')}</ul>`
    : '';
