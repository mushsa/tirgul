/** Local text to speech, clean-up, compression, and a check by local speech recognition. Nothing is sent anywhere. */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env, pipeline, StyleTextToSpeech2Model, AutoTokenizer } from '@huggingface/transformers';
import { KokoroTTS } from 'kokoro-js';
import { phonemize } from 'phonemizer';

export const HERE = dirname(fileURLToPath(import.meta.url));
env.allowRemoteModels = false;
env.localModelPath = join(HERE, 'models');

let kokoro, piper, asr;
const loadKokoro = async () => (kokoro ??= new KokoroTTS(
  await StyleTextToSpeech2Model.from_pretrained('kokoro', { dtype: 'fp16', device: 'cpu' }),
  await AutoTokenizer.from_pretrained('kokoro')));
const loadPiper = async () => {
  if (piper) return piper;
  const { default: sherpa } = await import('sherpa-onnx-node'), dir = join(HERE, 'models/vits-piper-en_US-ljspeech-medium');
  return (piper = new sherpa.OfflineTts({ model: { vits: { model: join(dir, 'en_US-ljspeech-medium.onnx'), tokens: join(dir, 'tokens.txt'), dataDir: join(dir, 'espeak-ng-data') }, numThreads: 2, provider: 'cpu' } }));
};

/** voice: a Kokoro voice name, or "piper". */
export async function speak(text, voice, speed = 1) {
  if (voice === 'piper') {
    const ipa = (await phonemize(text, 'en-us')).join(' '), a = (await loadPiper()).generate({ text, generationConfig: { sid: 0, speed, phonemeCodepoints: [Array.from(ipa, (c) => c.codePointAt(0))] } });
    return { samples: a.samples, rate: a.sampleRate };
  }
  // The half-precision model now and then overflows and returns nothing. A hair's change of speed avoids it.
  for (const nudge of [0, 0.01, -0.01, 0.02, -0.02, 0.03, -0.03]) {
    const a = await (await loadKokoro()).generate(text, { voice, speed: speed + nudge });
    if (!a.audio.some(Number.isNaN)) return { samples: a.audio, rate: a.sampling_rate };
  }
  throw new Error(`no sound for "${text}" (${voice}, ${speed})`);
}

/** Slows a clip without changing its pitch (overlapping windows, each placed where it fits the last one best). */
export function stretch({ samples, rate }, speed) {
  const win = Math.round(rate * 0.03) & ~1, half = win / 2, reach = Math.round(rate * 0.008), count = Math.floor((samples.length / speed) / half);
  const out = new Float32Array(count * half + win), w = Float32Array.from({ length: win }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / win));
  const at = (i) => samples[i] ?? 0;
  let prev = 0;
  for (let k = 0; k < count; k++) {
    let pos = Math.round(k * half * speed);
    if (k) {
      let best = -Infinity, found = pos;
      for (let d = -reach; d <= reach; d++) { let s = 0; for (let i = 0; i < half; i += 2) s += at(prev + half + i) * at(pos + d + i); if (s > best) { best = s; found = pos + d; } }
      pos = Math.max(0, found);
    }
    for (let i = 0; i < win; i++) out[k * half + i] += at(pos + i) * (k === 0 && i < half ? 1 : w[i]);
    prev = pos;
  }
  return { samples: out, rate };
}

/** Cuts the silence around the speech, softens the edges, and brings every clip to the same loudness. */
export function clean({ samples, rate }, before = 0.09, after = 0.16) {
  const step = Math.round(rate / 100), loud = [];
  for (let i = 0; i + step <= samples.length; i += step) { let s = 0; for (let j = i; j < i + step; j++) s += samples[j] ** 2; loud.push(Math.sqrt(s / step)); }
  const top = Math.max(...loud, 0), on = (x) => x > top * 0.006;
  const first = loud.findIndex(on), last = loud.findLastIndex(on);
  if (top < 1e-3 || first < 0) return { samples: new Float32Array(0), rate, rms: 0 };
  const from = Math.max(0, first * step - Math.round(before * rate)), to = Math.min(samples.length, (last + 1) * step + Math.round(after * rate));
  const out = Float32Array.from(samples.subarray(from, to));
  const voiced = loud.filter((x) => x > top * 0.15), rms = Math.sqrt(voiced.reduce((a, b) => a + b * b, 0) / voiced.length);
  let peak = 0; for (const x of out) peak = Math.max(peak, Math.abs(x));
  const gain = Math.min(0.13 / rms, 0.89 / peak), fade = Math.round(rate * 0.008);
  for (let i = 0; i < out.length; i++) out[i] *= gain * Math.min(1, i / fade, (out.length - 1 - i) / fade);
  return { samples: out, rate, rms: rms * gain };
}

export function wav({ samples, rate }) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((x, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x)) * 32767), 44 + i * 2));
  return b;
}

/** Writes a small mono m4a with the Mac's own converter. */
export function m4a(clip, file, bitrate = 32000) {
  const dir = mkdtempSync(join(tmpdir(), 'voice-')), w = join(dir, 'a.wav');
  try { writeFileSync(w, wav(clip)); execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', String(bitrate), '-c', '1', w, file]); } finally { rmSync(dir, { recursive: true }); }
}

/** What a speech recogniser hears. Good for sentences; for single short words it is only a hint. */
export async function hear({ samples, rate }) {
  asr ??= await pipeline('automatic-speech-recognition', 'whisper', { dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'cpu' });
  const n = Math.floor(samples.length * 16000 / rate), at16 = new Float32Array(n + 8000);
  for (let i = 0; i < n; i++) { const x = i * rate / 16000, k = Math.floor(x); at16[i + 4000] = samples[k] + ((samples[k + 1] ?? 0) - samples[k]) * (x - k); }
  return (await asr(at16)).text.trim();
}

/** The recogniser writes 10 for "ten" and "they are" for "they're": the same words. */
const SAME = { 10: 'ten', 11: 'eleven', 12: 'twelve', read: 'red', "they're": 'they are' };
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9' ]/g, '').trim().split(/\s+/).map((w) => SAME[w] ?? w).join(' ');
export const matches = (heard, text) => plain(heard) === plain(text);

/**
 * One clip, ready to save: the first of a few tries that is heard as it is written, or else the plain one.
 * Recorded slowly, the voice sometimes adds a stray sound in front ("a swim"), so single words are recorded at
 * normal speed and slowed down, and so is any sentence whose slow recording is not heard right.
 */
export async function render(text, voice, slow = false) {
  let first;
  const tries = [1, 0.94, 0.88, 1.05, 0.82, 0.97, 0.91, 0.78, 1.1].map((speed) => async () => { const a = await speak(text, voice, speed); return clean(slow ? stretch(a, Math.min(1, 0.75 / speed)) : a); });
  if (slow && text.includes(' ')) tries.unshift(async () => clean(await speak(text, voice, 0.75)));
  for (const make of tries) {
    const c = await make();
    if (matches(await hear(c), text)) return c;
    if (!slow || !text.includes(' ') || first !== undefined) first ??= c; else first = null;
  }
  return first;
}
