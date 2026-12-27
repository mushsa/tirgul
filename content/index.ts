import type { TestDef } from '../src/engine/types.ts';
import { g3English } from './g3/english/current/test.ts';
import { g3Math } from './g3/math/current/test.ts';
import { g5English } from './g5/english/current/test.ts';
import { g5Math } from './g5/math/2026-12-midyear/test.ts';

/** Every test the checks run on, oldest first for each grade and subject. A new school test goes last: npm run new-test. An old one is never removed. */
export const allTests: TestDef[] = [g5Math, g5English, g3Math, g3English];
