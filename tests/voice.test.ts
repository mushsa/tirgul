/** The recordings: every English text a question can say has a file at both speeds, and none is empty. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allTests } from '../content/index.ts';
import { build } from '../src/engine/question.ts';
import { clipName, pieces, spoken } from '../src/speech/clips.ts';

const DIR = 'public/voice', LIST = `${DIR}/list.json`;

it('a text is cut into sentences, and a single word is the same word with a capital or a full stop', () => {
  expect(pieces('run. Stop. drink.')).toEqual(['run', 'stop', 'drink']);
  expect(pieces('Grandma can eat. Dad has a dog.')).toEqual(['Grandma can eat.', 'Dad has a dog.']);
  expect(pieces('Is she happy? Yes, she is.')).toEqual(['Is she happy?', 'Yes, she is.']);
  expect(clipName('tap', false)).not.toBe(clipName('tap', true));
});

// Before the first recording there is nothing to check here; tools/assemble.ts does not let such a build be published.
describe.skipIf(!existsSync(LIST))('recordings', () => {
  const list = existsSync(LIST) ? JSON.parse(readFileSync(LIST, 'utf8')) as Record<string, string[]> : {};
  for (const t of allTests.filter((x) => x.subject === 'english')) {
    it(`${t.id}: every text has both recordings`, () => {
      const have = new Set(list[t.pupil]), missing = new Set<string>();
      for (const k of t.kinds) for (let i = 0; i < 3000; i++) for (const p of spoken(build(k, `v${i}`))) if (!have.has(clipName(p, false)) || !have.has(clipName(p, true))) missing.add(p);
      expect([...missing]).toEqual([]);
    });
    it(`${t.id}: up to 15 MB, and no empty file`, () => {
      const sizes = list[t.pupil]!.map((f) => statSync(`${DIR}/${f}`).size);
      expect(Math.min(...sizes)).toBeGreaterThan(1500);
      expect(sizes.reduce((a, b) => a + b, 0)).toBeLessThan(15e6);
    });
  }
  it('no file is left over', () => {
    const used = new Set(Object.values(list).flat());
    expect(readdirSync(DIR).filter((f) => f.endsWith('.m4a') && !used.has(f))).toEqual([]);
  });
});
