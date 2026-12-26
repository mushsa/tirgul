import type { TestDef } from '../../../../src/engine/types.ts';
import { englishG5 } from '../../../shared/english-g5/index.ts';

export const g5English: TestDef = {
  id: 'g5-english', pupil: 'g5', subject: 'english', title: 'מבחן באנגלית', minutes: 30,
  // Ported as is. Most kinds have a handful of versions, so questions run out after about five exams.
  stage: 'short',
  topics: { enbe: 'am / is / are', enhave: 'have / has', enneg: 'שלילה', enq: 'שאלות ותשובות קצרות', enmix: 'תיקון ובניית משפטים' },
  quota: { enbe: 4, enhave: 4, enneg: 4, enq: 4, enmix: 4 },
  kinds: englishG5,
};
