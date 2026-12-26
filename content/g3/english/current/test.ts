import type { TestDef } from '../../../../src/engine/types.ts';
import { englishG3 } from '../../../shared/english-g3/index.ts';

export const g3English: TestDef = {
  id: 'g3-english', pupil: 'g3', subject: 'english', title: 'מבחן באנגלית', minutes: 30,
  // Ported as is. Full exams run out after nine or more; the word bank grows later.
  stage: 'short',
  topics: { gletters: 'אותיות וצלילים', gwords: 'אוצר מילים', glisten: 'האזנה', gsent: 'משפטים', gwrite: 'כתיבה ומשפטים' },
  quota: { gletters: 2, gwords: 5, glisten: 3, gsent: 5, gwrite: 3 },
  kinds: englishG3,
};
