import type { TestDef } from '../../../../src/engine/types.ts';
import { basicsG3, mathG3, skillsG3 } from '../../../shared/math-g3/index.ts';

export const g3Math: TestDef = {
  id: 'g3-math', pupil: 'g3', subject: 'math', title: 'מבחן במתמטיקה', minutes: 35, stage: 'ready', oldSite: true,
  topics: { tens: 'מספרים עד רבבה', compare: 'השוואת מספרים', calc: 'חיבור וחיסור', add: 'חיבור וחיסור במאונך', muldiv: 'כפל וחילוק', angles: 'זוויות' },
  quota: { tens: 3, compare: 2, calc: 4, add: 4, muldiv: 3, angles: 2 },
  stickers: { tens: 'tower', compare: 'scales', calc: 'balloon', add: 'ladder', muldiv: 'crown', angles: 'fan' },
  kinds: mathG3, basics: basicsG3, basicsStage: 'ready', skills: skillsG3,
};
