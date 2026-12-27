import type { TestDef } from '../../../../src/engine/types.ts';
import { englishG3 } from '../../../shared/english-g3/index.ts';
import { skillsEnglishG3 } from '../../../shared/english-g3/skills.ts';

export const g3English: TestDef = {
  id: 'g3-english', pupil: 'g3', subject: 'english', title: 'מבחן באנגלית', minutes: 30,
  stage: 'ready', oldSite: true,
  topics: { gletters: 'אותיות וצלילים', gwords: 'אוצר מילים', glisten: 'האזנה', gsent: 'משפטים', gwrite: 'כתיבה ומשפטים' },
  quota: { gletters: 2, gwords: 5, glisten: 3, gsent: 5, gwrite: 3 },
  stickers: { gletters: 'cubes', gwords: 'chest', glisten: 'headphones', gsent: 'bubble', gwrite: 'pencil' },
  kinds: englishG3, skills: skillsEnglishG3,
};
