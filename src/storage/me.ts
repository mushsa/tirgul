/** Who uses this device and how she likes it. Kept apart from the progress, so a nickname is never exported or shared. */
import type { Pupil } from '../engine/types.ts';
import type { Backend } from './store.ts';

export const ME_KEY = 'tirgul:me';
export interface Look { name: string; face: string; color: string }
export interface Me { pupil: Pupil; looks: Partial<Record<Pupil, Look>> }

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const isPupil = (x: unknown): x is Pupil => x === 'g5' || x === 'g3';
const text = (x: unknown) => (typeof x === 'string' ? x.slice(0, 20) : '');

/** Null on a new device, or when the saved text makes no sense: she just chooses again. */
export function readMe(backend: Backend): Me | null {
  try {
    const raw: unknown = JSON.parse(backend.getItem(ME_KEY) ?? 'null');
    if (!isObject(raw) || !isPupil(raw.pupil) || !isObject(raw.looks)) return null;
    const me: Me = { pupil: raw.pupil, looks: {} };
    for (const p of ['g5', 'g3'] as const) {
      const l = raw.looks[p];
      if (isObject(l)) me.looks[p] = { name: text(l.name), face: text(l.face), color: text(l.color) };
    }
    return me.looks[me.pupil] ? me : null;
  } catch { return null; }
}

export function writeMe(backend: Backend, me: Me): void {
  try { backend.setItem(ME_KEY, JSON.stringify(me)); } catch { /* the page still works; she chooses again next time */ }
}
