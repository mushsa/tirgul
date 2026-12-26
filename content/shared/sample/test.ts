import type { TestDef } from '../../../src/engine/types.ts';
import { sampleKinds } from './kinds.ts';

export const sampleTest: TestDef = {
  id: 'sample',
  topics: { numbers: 'מספרים', fractions: 'שברים', geometry: 'גיאומטריה', english: 'אנגלית' },
  quota: { numbers: 4, fractions: 3, geometry: 3, english: 2 },
  kinds: sampleKinds,
};
