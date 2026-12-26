import type { TestDef } from '../src/engine/types.ts';
import { sampleTest } from './shared/sample/test.ts';

/** Every test the checks run on. A new school test is added here. */
export const allTests: TestDef[] = [sampleTest];
