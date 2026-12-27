import { hashSeed, makeRng } from './rng.ts';
import { autoLtr, plainText } from './text.ts';
import type { Hints, Item, Kind, Level, Question } from './types.ts';

export const LEVEL_POINTS: Record<Level, number> = { 1: 3, 2: 4, 3: 5 };

/** Build the concrete question for a kind and a seed. Deterministic. */
export function build(kind: Kind, seed: string): Question {
  const raw = kind.make(makeRng(`${seed}:${kind.id}`));
  const made = {
    ...raw, text: autoLtr(raw.text), hints: raw.hints.map(autoLtr) as unknown as Hints, solution: autoLtr(raw.solution),
    ...(raw.fallback ? { fallback: autoLtr(raw.fallback) } : {}),
    ...('options' in raw ? { options: raw.options.map((o) => ({ ...o, html: autoLtr(o.html) })) } : {}),
  };
  const meta = {
    id: kind.id, seed, topic: kind.topic, level: kind.level, type: kind.type,
    points: LEVEL_POINTS[kind.level], notebook: !!kind.notebook, strict: !!kind.strict,
  };
  if ('options' in made && made.options) {
    const keyed = made.options.map((o, i) => ({ ...o, key: `o${i}` }));
    return { ...meta, ...made, options: makeRng(`${seed}:shuffle:${kind.id}`).shuffle(keyed) } as Question;
  }
  if ('tiles' in made) {
    const all = [...made.tiles, ...(made.extra ?? [])].map((html, i) => ({ html, key: `t${i}` })), rng = makeRng(`${seed}:shuffle:${kind.id}`);
    let bank = rng.shuffle(all);
    // Never handed over already in order.
    for (let i = 0; i < 20 && made.tiles.every((t, k) => bank[k]!.html === t); i++) bank = rng.shuffle(all);
    return { ...meta, ...made, bank } as Question;
  }
  return { ...meta, ...made } as Question;
}

function rightAnswer(q: Question): string {
  switch (q.type) {
    case 'mc':
    case 'multi': return q.options.filter((o) => o.ok).map((o) => plainText(o.html)).sort().join('~');
    case 'num': return String(q.answer);
    case 'frac': return q.answer.join('/');
    case 'str': return JSON.stringify(q.accept);
    case 'order': return plainText(q.tiles.join('~'));
    case 'text': return '';
  }
}

/**
 * Two versions are the same question when the child sees or hears the same thing
 * and the right answer is the same. Styling does not count, so a new look keeps the history. Stored for years, so kept short: 64 bits of hash.
 */
export function signature(q: Question): string {
  const s = [q.id, plainText(q.text), q.listen ?? '', plainText(q.svg ?? ''), rightAnswer(q)].join('|');
  return `${q.id}.${hashSeed(s).toString(36)}${hashSeed(s, 0x9e3779b9).toString(36).padStart(7, '0')}`;
}

/** What a skill's `only` is matched against. */
export const subjectOf = (q: Question): string => `${plainText(q.text)}${q.tag ? ` #${q.tag}` : ''}`;

export function buildAll(kinds: Kind[], items: Item[]): Question[] {
  const byId = new Map(kinds.map((k) => [k.id, k]));
  return items.flatMap((it) => {
    const kind = byId.get(it.id);
    return kind ? [build(kind, it.seed)] : [];
  });
}
