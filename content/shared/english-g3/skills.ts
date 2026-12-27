import type { Skill } from '../../../src/engine/types.ts';

const group = (tag: string, kinds: string[]) => ({ kinds, only: Object.fromEntries(kinds.map((k) => [k, new RegExp(`#${tag}\\b`)])) });
const own = (tag: string, kinds: string[], shared: string[]) => ({ kinds: [...kinds, ...shared], only: group(tag, shared).only });

export const skillsEnglishG3: Skill[] = [
  { id: 'letters', topic: 'gletters', title: 'אותיות גדולות וקטנות', kinds: ['ga1', 'hp5'], quick: ['ga1', 'hp5'] },
  { id: 'opening', topic: 'gletters', title: 'הצליל הראשון', kinds: ['ga2', 'ga4', 'hp1', 'hp3'], quick: ['hp1', 'ga4'] },
  { id: 'place', topic: 'gletters', title: 'איפה הצליל?', kinds: ['ga3', 'hp2', 'hp4', 'hp6'], quick: ['ga3', 'hp2'] },
  { id: 'family', topic: 'gwords', title: 'המשפחה', ...own('family', ['gv2', 'hv3', 'hv4'], ['gx3', 'hv1', 'hv5', 'hv6']), quick: ['hv3', 'hv1'] },
  { id: 'actions', topic: 'gwords', title: 'פעולות', ...own('actions', ['gv3', 'gx6'], ['gx3', 'hv1', 'hv2', 'hv5', 'hv6', 'hv7', 'hv8']), quick: ['hv1', 'hv2'] },
  { id: 'food', topic: 'gwords', title: 'אוכל ושתייה', ...group('food', ['gx1', 'gx2', 'gx3', 'hv1', 'hv2', 'hv5', 'hv6', 'hv7', 'hv8']), quick: ['hv1', 'hv2'] },
  { id: 'things', topic: 'gwords', title: 'חיות ודברים', ...group('things', ['gx1', 'gx2', 'gx3', 'hv1', 'hv2', 'hv5', 'hv6', 'hv7', 'hv8']), quick: ['hv1', 'hv2'] },
  { id: 'hear', topic: 'glisten', title: 'לזהות מילה ששומעים', kinds: ['gl1', 'gl2', 'hl2', 'hl3'], quick: ['gl1', 'hl2'] },
  { id: 'sequence', topic: 'glisten', title: 'לסדר לפי מה ששומעים', kinds: ['gl5', 'hl1', 'hl5'] },
  { id: 'picture', topic: 'glisten', title: 'משפט ותמונה', kinds: ['gl3', 'gl4', 'hl4'], quick: ['gl3', 'hl4'] },
  { id: 'can', topic: 'gsent', title: 'משפטים עם can', ...group('can', ['gs3', 'gs4', 'gs6', 'hs1', 'hs3']) },
  { id: 'has', topic: 'gsent', title: 'משפטים עם has', ...own('has', ['gs8'], ['gs3', 'gs4', 'gs6', 'hs1', 'hs3']) },
  { id: 'meaning', topic: 'gsent', title: 'להבין משפט', kinds: ['gs1', 'gs2', 'gs5', 'gs7', 'hs2'], quick: ['hs2'] },
  { id: 'write', topic: 'gwrite', title: 'לכתוב tap, pan, bat', kinds: ['gw1', 'gw2', 'gw5', 'hw1'] },
  { id: 'complete', topic: 'gwrite', title: 'להשלים ולבנות משפט', kinds: ['gw3', 'gw4', 'hw2', 'hw3', 'hw4'], quick: ['hw2', 'gw3'] },
];
