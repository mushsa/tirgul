/** The question kinds the owner has approved, in content/approved.json: { "g5-math": ["a1", …] }. Everything else may not be published. */
import { readFileSync, writeFileSync } from 'node:fs';
import type { Kind, TestDef } from '../src/engine/types.ts';

const FILE = 'content/approved.json';
type Approved = Record<string, string[]>;
const bankName = (t: TestDef) => `${t.pupil}-${t.subject}`;
const kindsOf = (t: TestDef): Kind[] => [...t.kinds, ...(t.basics ?? [])];

export const readApproved = (): Approved => JSON.parse(readFileSync(FILE, 'utf8')) as Approved;
/** Kinds of this test that still wait for the owner. */
export const waitingKinds = (t: TestDef, approved = readApproved()): Kind[] => kindsOf(t).filter((k) => !approved[bankName(t)]?.includes(k.id));
/** Approved kinds that no test has any more. Exams already taken are rebuilt from them, so there must be none. */
export const lostKinds = (tests: TestDef[], approved = readApproved()): string[] =>
  Object.entries(approved).flatMap(([bank, ids]) => {
    const have = new Set(tests.filter((t) => bankName(t) === bank).flatMap(kindsOf).map((k) => k.id));
    return ids.filter((id) => !have.has(id)).map((id) => `${bank}: ${id}`);
  });
/** What keeps the site from being published. */
export const notApproved = (tests: TestDef[], approved = readApproved()): string[] => tests.flatMap((t) => {
  const kinds = waitingKinds(t, approved).map((k) => k.id);
  return [...(t.stage === 'review' ? [`${t.id}: the test itself`] : []), ...(kinds.length ? [`${t.id}: ${kinds.join(' ')}`] : [])];
});
export function approve(t: TestDef, ids: string[]): void {
  const all = readApproved(), bank = bankName(t);
  all[bank] = [...new Set([...(all[bank] ?? []), ...ids])].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  writeFileSync(FILE, `{\n${Object.entries(all).map(([b, list]) => `  ${JSON.stringify(b)}: ${JSON.stringify(list)}`).join(',\n')}\n}\n`);
}
