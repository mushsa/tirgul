import type { TestDef } from '../../../../src/engine/types.ts';
import { englishG5 } from '../../../shared/english-g5/index.ts';
import { skillsEnglishG5 } from '../../../shared/english-g5/skills.ts';

export const g5English: TestDef = {
  id: 'g5-english', pupil: 'g5', subject: 'english', title: 'מבחן באנגלית', minutes: 30,
  stage: 'ready', oldSite: true,
  topics: { enbe: 'am / is / are', enhave: 'have / has', enneg: 'שלילה', enq: 'שאלות ותשובות קצרות', enmix: 'תיקון ובניית משפטים' },
  quota: { enbe: 4, enhave: 4, enneg: 4, enq: 4, enmix: 4 },
  stickers: { enbe: 'bee', enhave: 'backpack', enneg: 'umbrella', enq: 'key', enmix: 'puzzle' },
  kinds: englishG5, skills: skillsEnglishG5,
};
