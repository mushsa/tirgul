import type { Question } from '../engine/types.ts';

/** The question card: text and figure. Content is written by us, so it is trusted HTML. */
export const questionHtml = (q: Question): string =>
  `<section class="question"><div class="qtext">${q.text}</div>${q.svg ? `<div class="figure">${q.svg}</div>` : ''}</section>`;

export const optionsHtml = (q: Question): string =>
  'options' in q
    ? `<ul class="options">${q.options.map((o) => `<li><button class="option" type="button" data-key="${o.key}">${o.html}</button></li>`).join('')}</ul>`
    : '';
