import type { TestDef } from '../../../../src/engine/types.ts';
import { data, fractions, geometry, numbers } from '../../../shared/math-g5/index.ts';

export const g5Math: TestDef = {
  id: 'g5-math-2027-01-midyear', pupil: 'g5', subject: 'math', title: 'מבחן אמצע שנה', minutes: 60, stage: 'ready',
  topics: { numbers: 'פעולות במספרים', fractions: 'שברים פשוטים', geometry: 'גיאומטריה', data: 'חקר נתונים' },
  quota: { numbers: 10, fractions: 9, geometry: 7, data: 1 },
  kinds: [...numbers, ...fractions, ...geometry, ...data],
};
