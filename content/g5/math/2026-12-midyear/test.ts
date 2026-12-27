import type { TestDef } from '../../../../src/engine/types.ts';
import { basicsG5, data, fractions, geometry, numbers, skillsG5 } from '../../../shared/math-g5/index.ts';

export const g5Math: TestDef = {
  id: 'g5-math-2026-12-midyear', pupil: 'g5', subject: 'math', title: 'מבחן אמצע שנה', date: '2026-12-27', minutes: 60, stage: 'ready', oldSite: true,
  topics: { numbers: 'פעולות במספרים', fractions: 'שברים פשוטים', geometry: 'גיאומטריה', data: 'חקר נתונים' },
  quota: { numbers: 10, fractions: 9, geometry: 7, data: 1 },
  stickers: { numbers: 'rocket', fractions: 'pizza', geometry: 'kite', data: 'lens' },
  kinds: [...numbers, ...fractions, ...geometry, ...data],
  basics: basicsG5, basicsStage: 'ready', skills: skillsG5,
};
