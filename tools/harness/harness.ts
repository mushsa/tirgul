/** Dev-only page: shows every kind so the browser checks can measure it. Never part of the site. */
import '../../src/ui/tokens.css';
import '../../src/ui/base.css';
import { allTests } from '../../content/index.ts';
import { build } from '../../src/engine/question.ts';
import { optionsHtml, questionHtml } from '../../src/ui/question-view.ts';

const versions = Number(new URLSearchParams(location.search).get('versions') ?? 12);
document.querySelector('#root')!.innerHTML = allTests.flatMap((t) => [...t.kinds, ...(t.basics ?? [])]).flatMap((kind) =>
  Array.from({ length: versions }, (_, i) => {
    const q = build(kind, `h${i}`);
    return `<article data-kind="${kind.id}" data-seed="h${i}">${questionHtml(q)}${optionsHtml(q)}${[...q.hints, q.solution, ...(q.fallback ? [q.fallback] : [])].map((h) => `<p>${h}</p>`).join('')}</article>`;
  })).join('');
await document.fonts.ready;
document.body.dataset.ready = 'yes';
