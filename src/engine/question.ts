import { hashSeed, makeRng } from './rng.ts';
import type { Item, Kind, Level, Question } from './types.ts';

export const LEVEL_POINTS: Record<Level, number> = { 1: 3, 2: 4, 3: 5 };

/** Build the concrete question for a kind and a seed. Deterministic. */
export function build(kind: Kind, seed: string): Question {
  const made = kind.make(makeRng(`${seed}:${kind.id}`));
  const meta = {
    id: kind.id, seed, topic: kind.topic, level: kind.level, type: kind.type,
    points: LEVEL_POINTS[kind.level], notebook: !!kind.notebook,
  };
  if ('options' in made) {
    const keyed = made.options.map((o, i) => ({ ...o, key: `o${i}` }));
    return { ...meta, ...made, options: makeRng(`${seed}:shuffle:${kind.id}`).shuffle(keyed) } as Question;
  }
  return { ...meta, ...made } as Question;
}

function rightAnswer(q: Question): string {
  switch (q.type) {
    case 'mc':
    case 'multi': return q.options.filter((o) => o.ok).map((o) => o.html).sort().join('~');
    case 'num': return String(q.answer);
    case 'frac': return q.answer.join('/');
    case 'str': return JSON.stringify(q.accept);
    case 'text': return '';
  }
}

/**
 * Two versions are the same question when the child sees or hears the same thing
 * and the right answer is the same. Stored for years, so kept short: 64 bits of hash.
 */
export function signature(q: Question): string {
  const s = [q.id, q.text, q.listen ?? '', q.svg ?? '', rightAnswer(q)].join('|');
  return `${q.id}.${hashSeed(s).toString(36)}${hashSeed(s, 0x9e3779b9).toString(36).padStart(7, '0')}`;
}

export function buildAll(kinds: Kind[], items: Item[]): Question[] {
  const byId = new Map(kinds.map((k) => [k.id, k]));
  return items.flatMap((it) => {
    const kind = byId.get(it.id);
    return kind ? [build(kind, it.seed)] : [];
  });
}
