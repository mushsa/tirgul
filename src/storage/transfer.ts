/** Moving progress between devices, as a file or as text to paste. */
import { hashSeed } from '../engine/rng.ts';
import { fromStored, toStored, type Save } from './save.ts';

const HEAD = 'TIRGUL1';

export function exportText(save: Save): string {
  const bytes = new TextEncoder().encode(JSON.stringify(toStored(save)));
  let raw = '';
  for (const b of bytes) raw += String.fromCharCode(b);
  const body = btoa(raw);
  return `${HEAD}.${hashSeed(body).toString(36)}.${body}`;
}

/** Throws when the text is cut, changed or not ours. Mail and chat apps may add line breaks; those are fine. */
export function importText(text: string): Save {
  const [head, check, body] = text.replace(/\s/g, '').split('.');
  if (head !== HEAD || !body) throw new Error('not an export of this site');
  if (hashSeed(body).toString(36) !== check) throw new Error('the text is damaged or incomplete');
  return fromStored(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body), (c) => c.charCodeAt(0)))));
}
