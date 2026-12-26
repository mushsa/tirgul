import type { Pupil } from '../engine/types.ts';
import { fromStored, newSave, NewerVersion, toStored, type Save } from './save.ts';

export type Backend = Pick<Storage, 'getItem' | 'setItem'>;
/**
 * broken: the saved text could not be read; it was set aside and a new start was made.
 * newer: another tab runs a newer version of the site. Nothing is written until this page is reloaded.
 * unsaved: the device refuses to store. Progress lives only as long as the page.
 */
export type Problem = 'broken' | 'newer' | 'unsaved';

export const keyOf = (pupil: Pupil) => `tirgul:${pupil}`;

export class Store {
  problem: Problem | null = null;
  /** Used when the device cannot store. */
  private memory: Save | null = null;
  private readonly key: string;
  constructor(private readonly pupil: Pupil, private readonly backend: Backend) { this.key = keyOf(pupil); }

  read(): Save {
    if (this.memory) return structuredClone(this.memory);
    let text: string | null = null;
    try { text = this.backend.getItem(this.key); } catch { this.problem = 'unsaved'; }
    if (!text) return newSave(this.pupil);
    try {
      const save = fromStored(JSON.parse(text));
      if (save.pupil !== this.pupil) throw new Error('progress of the other pupil');
      return save;
    } catch (e) {
      if (e instanceof NewerVersion) { this.problem = 'newer'; return newSave(this.pupil); }
      this.problem = 'broken';
      try { this.backend.setItem(`${this.key}:broken`, text); } catch { /* no room for a copy */ }
      return newSave(this.pupil);
    }
  }

  /**
   * Reads what is stored now, changes it and writes it back in one step, so a second open tab does not
   * wipe questions this one marked as seen.
   */
  update<T>(change: (save: Save) => T): T {
    const save = this.read(), result = change(save);
    if (this.problem === 'newer' || !this.write(save)) this.memory = save;
    return result;
  }

  private write(save: Save): boolean {
    if (this.memory) return false;
    const all = save.attempts;
    for (;;) {
      try { this.backend.setItem(this.key, JSON.stringify(toStored(save))); return true; } catch {
        // Out of room: old exams go, a tenth at a time. The history of seen questions stays.
        const closed = save.attempts.filter((a) => a.status !== 'open');
        if (!closed.length) { save.attempts = all; this.problem = 'unsaved'; return false; }
        const drop = new Set(closed.slice(0, Math.ceil(closed.length / 10)));
        save.attempts = save.attempts.filter((a) => !drop.has(a));
      }
    }
  }
}
