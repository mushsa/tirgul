/** English sound: which recordings a text needs. Shared by the player and by the recording tool, so they always agree. */
import { hashSeed } from '../engine/rng.ts';
import type { Question } from '../engine/types.ts';

/** A name from tools/voice. Changing it gives every recording a new file name. */
export const VOICE = 'af_heart';

/** One recording per sentence. A longer text plays several, so "run. swim. sing." needs three words, not every combination. */
export const pieces = (text: string): string[] => text.split(/(?<=[.?!])\s+/).map(piece).filter(Boolean);
/** A single word is the same word with a capital letter or a full stop. */
function piece(s: string): string {
  const t = s.trim(), word = t.replace(/[.,?!]+$/, '');
  return /\s/.test(t) ? t : /^(?:I|Dana|Tom|Ben)\b/.test(word) ? word : word.toLowerCase();
}
export const clipName = (text: string, slow: boolean, voice = VOICE): string => {
  const s = `${voice}|${slow ? 'slow' : 'normal'}|${text}`;
  return `${hashSeed(s).toString(36).padStart(7, '0')}${hashSeed(s, 0x9e3779b9).toString(36).padStart(7, '0')}.m4a`;
};

/** Every text a question can say aloud: the listening text, the one after the answer, and words to tap. */
export function spoken(q: Question): string[] {
  const html = [q.text, q.solution, ...('options' in q ? q.options.map((o) => o.html) : [])].join('');
  return [q.listen, q.say, ...[...html.matchAll(/data-text="([^"]*)"/g)].map((m) => m[1])].flatMap((t) => (t ? pieces(t) : []));
}
