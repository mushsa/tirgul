import type { Question } from '../engine/types.ts';
import { icon } from './art.ts';

/** The question card: topic, text and figure. Content is written by us, so it is trusted HTML. */
export const questionHtml = (q: Question, topic?: string, notebook = false): string =>
  `<section class="question">${topic ? `<div class="tags"><span class="topic">${topic}</span>${notebook && q.notebook ? `<span class="topic paper">${icon.pencil} כדאי מחברת</span>` : ''}</div>` : ''}<div class="qtext">${q.text}</div>${q.svg ? `<div class="figure">${q.svg}</div>` : ''}</section>`;

export const optionsHtml = (q: Question): string =>
  'options' in q
    ? `<ul class="options">${q.options.map((o) => `<li><button class="option" type="button" data-key="${o.key}">${o.html}</button></li>`).join('')}</ul>`
    : '';
