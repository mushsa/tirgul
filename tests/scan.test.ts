import { expect, it } from 'vitest';
import { GENERAL, parseRules, scanText } from '../tools/scan.ts';

const rules = [...GENERAL, ...parseRules('# made-up names\nפלונית\nPlonit\nre:של חן(?! גדול)')];
const hits = (s: string) => scanText('f', s, rules).length;

// The general samples are glued together so that this file passes the scan itself.
it.each(['היי פלונית!', 'הספר של ולפלונית', 'const plonit = 1', "name:'PLONIT'", 'הכדור של חן', `write to someone${'@'}example.com`, `see /${'Users'}/someone/x`, `call 05${'2'}-1234567`])(
  'catches: %s', (s) => expect(hits(s)).toBeGreaterThan(0));
it.each(['אפלוניתית', 'explonite', 'של חן גדול', 'a@users.noreply.github.com', '0.0521234567', '@fontsource/rubik@5.0'])(
  'lets through: %s', (s) => expect(hits(s)).toBe(0));
it('does not print the forbidden word itself', () => expect(scanText('f', 'a\nפלונית', rules)).toEqual(['f:2: private list, entry 1']));
