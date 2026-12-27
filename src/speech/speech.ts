/** Plays English: our recordings first, the browser's own voice when one is missing. Only ever after a tap. */
import { clipName, pieces } from './clips.ts';

const BASE = `${import.meta.env.BASE_URL}voice/`;
/** Its own cache, apart from the app's, so an update does not download the recordings again. */
const CACHE = 'tirgul-voice';
const PAUSE = 350;
/** The shortest silent sound there is: playing it inside the tap allows this player to go on later. */
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';

const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
const ready = new Map<string, string>(), coming = new Map<string, Promise<string | null>>();
let player: HTMLAudioElement | null = null, run = 0, lit: HTMLElement | null = null, recorded = true;

const saved = async () => { try { return await caches.open(CACHE); } catch { return null; } };

/** The address of a recording in memory. Safari cannot play straight from the offline copy. */
function load(name: string): Promise<string | null> {
  const known = ready.get(name);
  if (known) return Promise.resolve(known);
  let p = coming.get(name);
  if (!p) {
    p = (async () => {
      try {
        const cache = await saved();
        let r = await cache?.match(BASE + name);
        if (!r) {
          r = await fetch(BASE + name);
          if (!r.ok || !/audio|mp4|octet/.test(r.headers.get('content-type') ?? '')) return null;
          await cache?.put(BASE + name, r.clone()).catch(() => undefined);
        }
        const url = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mp4' }));
        ready.set(name, url);
        for (const [n, u] of ready) { if (ready.size <= 60) break; if (u !== player?.src) { URL.revokeObjectURL(u); ready.delete(n); } }
        return url;
      } catch { return null; } finally { coming.delete(name); }
    })();
    coming.set(name, p);
  }
  return p;
}
/** Gets the sounds of this screen, so that a tap plays at once. */
export function prepare(list: [text: string, slow: boolean][]): void {
  for (const [text, slow] of list) for (const p of pieces(text)) void load(clipName(p, slow));
}

const voice = () => {
  const all = synth?.getVoices().filter((v) => v.lang.startsWith('en')) ?? [];
  return all.find((v) => /natural|premium|enhanced|siri/i.test(v.name)) ?? all.find((v) => /samantha|google us/i.test(v.name)) ?? all.find((v) => v.lang === 'en-US') ?? all[0] ?? null;
};
/** False when nothing on this device can say it: the question then shows its written version. */
export const canSpeak = (_text: string): boolean => recorded || !!synth;

const byBrowser = (text: string, slow: boolean) => new Promise<void>((done) => {
  if (!synth) { done(); return; }
  const u = new SpeechSynthesisUtterance(text), v = voice();
  u.lang = 'en-US'; u.rate = slow ? 0.6 : 0.9;
  if (v) u.voice = v;
  u.onend = u.onerror = () => { done(); };
  synth.speak(u);
});
const byPlayer = (url: string) => new Promise<boolean>((done) => {
  player!.onended = () => { done(true); };
  player!.onerror = () => { done(false); };
  player!.src = url;
  player!.play().catch(() => { done(false); });
});

/** Stops whatever is playing. */
export function hush(): void {
  run++;
  player?.pause();
  synth?.cancel();
  lit?.classList.remove('playing');
  lit = null;
}

export async function speak(text: string, slow = false, button?: HTMLElement): Promise<void> {
  hush();
  const mine = run, list = pieces(text), names = list.map((p) => clipName(p, slow));
  player ??= new Audio();
  if (!names.every((n) => ready.has(n))) { player.src = SILENCE; player.play().catch(() => undefined); }
  if (button) { lit = button; button.classList.add('playing'); }
  let failed = 0;
  for (const [i, name] of names.entries()) {
    const url = ready.get(name) ?? await load(name);
    if (mine !== run) return;
    if (!url || !(await byPlayer(url))) { if (mine !== run) return; failed++; await byBrowser(list[i]!, slow); }
    if (mine !== run) return;
    if (i + 1 < names.length) await new Promise((r) => setTimeout(r, PAUSE));
    if (mine !== run) return;
  }
  recorded = failed < names.length;
  hush();
}

let keeping = false;
/**
 * Keeps the recordings of a test on the device, for use without a network, and drops those of tests that are over.
 * `inUse` are the current tests of everyone who may use this device. Quiet: a failure only means trying again next time.
 */
export async function keepAll(testId: string, inUse: string[]): Promise<void> {
  if (keeping) return;
  keeping = true;
  try {
    const cache = await saved(), r = await fetch(`${BASE}list.json`);
    if (!cache || !r.ok) return;
    const lists = (await r.json()) as Record<string, string[]>, used = new Set([testId, ...inUse].flatMap((t) => lists[t] ?? [])), have = new Set<string>();
    for (const k of await cache.keys()) { const n = k.url.split('/').pop()!; if (used.has(n)) have.add(n); else await cache.delete(k); }
    const missing = (lists[testId] ?? []).filter((n) => !have.has(n));
    const worker = async () => { for (let n = missing.pop(); n; n = missing.pop()) await cache.add(BASE + n); };
    await Promise.all(Array.from({ length: 4 }, worker));
  } catch { /* no network, or no room */ } finally { keeping = false; }
}
