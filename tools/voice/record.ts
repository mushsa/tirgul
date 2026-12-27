/**
 * npx tsx tools/voice/record.ts [--sample 20] [--part 1/3]
 * Records every English text the questions can say, at both speeds, into public/voice/. A text that already has a file is left alone.
 * --sample writes a few into out/ instead, to judge size and quality before a voice is chosen.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { allTests } from '../../content/index.ts';
import { build } from '../../src/engine/question.ts';
import { clipName, spoken, VOICE } from '../../src/speech/clips.ts';
// @ts-expect-error plain JavaScript, with packages of its own
import { hear, m4a, matches, render } from './lib.mjs';

const SEEDS = 6000, arg = (name: string) => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1]!; };
/** Words the voice says badly, spelled the way they should sound. Changing one means deleting its file and recording again. */
const SAY: Record<string, string> = {};
/** Dana as in Hebrew, not "Dayna": the voice says Donna that way. */
const spelled = (text: string) => SAY[text] ?? text.replaceAll('Dana', 'Donna');

const lists: Record<string, string[]> = {}, texts = new Set<string>();
for (const t of allTests.filter((x) => x.subject === 'english')) {
  const mine = new Set(t.kinds.flatMap((k) => Array.from({ length: SEEDS }, (_, i) => spoken(build(k, `s${i}`))).flat()));
  mine.forEach((x) => texts.add(x));
  lists[t.id] = [...mine].sort().flatMap((x) => [clipName(x, false), clipName(x, true)]);
}
const sample = Number(arg('--sample') ?? 0), [part, of] = (arg('--part') ?? '1/1').split('/').map(Number) as [number, number];
const dir = sample ? join(import.meta.dirname, 'out/sample') : 'public/voice';
mkdirSync(dir, { recursive: true });
const all = [...texts].sort(), todo = (sample ? all.filter((_, i) => i % Math.ceil(all.length / sample) === 0) : all.filter((_, i) => i % of === part - 1))
  .flatMap((text) => [false, true].map((slow) => ({ text, slow, file: join(dir, clipName(text, slow)) }))).filter((x) => sample || !existsSync(x.file));
console.log(`${VOICE}: ${texts.size} texts, ${todo.length} clips to record`);

const bad: string[] = [], started = Date.now();
let bytes = 0;
for (const { text, slow, file } of todo) {
  const clip = await render(spelled(text), VOICE, slow), seconds = clip.samples.length / clip.rate;
  if (clip.rms < 0.05 || seconds < 0.3 || seconds > 2 + text.length * 0.2) bad.push(`${text} | ${slow ? 'slow' : 'normal'} | ${seconds.toFixed(2)}s, loudness ${clip.rms.toFixed(3)}`);
  m4a(clip, file);
  bytes += statSync(file).size;
  const heard = await hear(clip);
  if (!matches(heard, spelled(text))) bad.push(`${text} | ${slow ? 'slow' : 'normal'} | heard: ${heard}`);
}
if (!sample && of === 1) {
  writeFileSync(join(dir, 'list.json'), JSON.stringify(lists));
  const used = new Set(Object.values(lists).flat());
  for (const f of readdirSync(dir)) if (f.endsWith('.m4a') && !used.has(f)) unlinkSync(join(dir, f));
  for (const [p, l] of Object.entries(lists)) console.log(p, l.length, 'clips', (l.reduce((n, f) => n + readFileSync(join(dir, f)).length, 0) / 1e6).toFixed(1), 'MB');
}
console.log(`${todo.length} clips, ${(bytes / 1000 / Math.max(1, todo.length)).toFixed(1)} KB each, ${((Date.now() - started) / 1000 / Math.max(1, todo.length)).toFixed(2)} s each`);
// The approval page puts these first.
if (!sample && of === 1) { mkdirSync(join(import.meta.dirname, 'out'), { recursive: true }); writeFileSync(join(import.meta.dirname, 'out/listen.json'), JSON.stringify([...new Set(bad.map((b) => b.split(' | ')[0]!))])); }
console.log(bad.length ? `listen to these:\n${bad.join('\n')}` : 'nothing suspicious');
