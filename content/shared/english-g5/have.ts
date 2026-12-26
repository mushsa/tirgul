import type { Kind } from '../../../src/engine/types.ts';
import { HAVE_HINTS, enMc } from './common.ts';
import { GAP, eo } from '../format.ts';

export const have: Kind[] = [
/* ---- have / has ---- */
  { id:'eh1', topic:'enhave', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['I','have','a red bag.'],['He','has','two brothers.'],['They','have','new books.'],['You','have','a nice smile.'],['It','has','four legs.'],['She','has','a pink bike.'],['We','have','a big family.']]);
      return enMc(r, 'בחרי את המילה הנכונה:', `${s} ${GAP} ${rest}`, v, ['have','has'], HAVE_HINTS(s), `${s} ${v} ${rest} עם ${s} משתמשים ב-${v}.`);
  }},
{ id:'eh2', topic:'enhave', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['My sister','has','a cat.'],['The dog','has','a ball.'],['Dana','has','green eyes.'],['My grandma','has','a garden.'],['The cat','has','green eyes.'],['My brother','has','a blue bike.']]);
      return enMc(r, 'בחרי את המילה הנכונה:', `${s} ${GAP} ${rest}`, v, ['have','has'], HAVE_HINTS(s), `${s} ${v} ${rest} "${s}" זה אחד (כמו he, she או it), ולכן has.`);
  }},
{ id:'eh3', topic:'enhave', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['My friends and I','have','English today.'],['Dana and Tom','have','a dog.'],['The children','have','new bags.'],['My mom and dad','have','a big car.'],['Tom and I','have','homework today.']]);
      return enMc(r, 'בחרי את המילה הנכונה:', `${s} ${GAP} ${rest}`, v, ['have','has'],
        ['ספרי: על כמה אנשים מדברים במשפט?', 'כשמדברים על שניים או יותר משתמשים ב-have.', `"${s}" זה כמו we או they.`], `${s} ${v} ${rest} מדברים על יותר מאחד, ולכן have.`);
  }},
{ id:'eh4', topic:'enhave', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['She','has','a pink bike.'],['We','are','hungry.'],['My grandma','has','a garden.'],['They','have','a new teacher.'],['The baby','is','sad.'],['My friends','are','at school.'],['I','have','a small dog.']]);
      const isBe = ['am','is','are'].includes(v);
      return enMc(r, 'בחרי את המילה הנכונה:', `${s} ${GAP} ${rest}`, v, ['am','is','are','have','has'],
        ['קודם החליטי: המשפט מספר מה יש למישהו (have / has), או איך או איפה הוא (am / is / are)?', isBe ? 'המשפט מתאר איך מישהו מרגיש או איפה הוא. לכן צריך am, is או are.' : 'המשפט מספר שמשהו שייך למישהו, "יש ל...". לכן צריך have או has.', `עכשיו בדקי את הנושא "${s}": אחד או יותר מאחד?`], `${s} ${v} ${rest} ${isBe ? 'זה תיאור, ולכן הפועל to be.' : 'זה "יש ל...", ולכן have / has.'}`);
  }},
{ id:'eh5', topic:'enhave', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['I','am','eleven years old.'],['My sister','is','eight years old.'],['We','are','ten years old.'],['My brother','is','twelve years old.']]);
      return enMc(r, 'בחרי את המילה הנכונה:', `${s} ${GAP} ${rest}`, v, ['am','is','are','have','has'],
        ['זהירות, זו שאלה על גיל.', 'באנגלית את הגיל אומרים עם am, is, are, ולא עם have.', `מה הולך עם "${s}": am, is או are?`], `${s} ${v} ${rest} את הגיל אומרים עם am / is / are, אף פעם לא עם have.`);
  }},
{ id:'eh6', topic:'enhave', level:3, type:'multi', small: 'ported as is: a short fixed list', make(r){
      const good = r.shuffle(['The baby is sad.','It has four legs.','My friends have a ball.','She has long hair.','We are in the garden.','I am ten years old.']).slice(0, 2);
      const bad = r.shuffle([['He have two brothers.','He has two brothers.'],['I have eleven years old.','I am eleven years old.'],['They has a new teacher.','They have a new teacher.'],['My dog have a toy.','My dog has a toy.'],['She is a blue bike.','She has a blue bike.']]).slice(0, 2);
      return { say: good.join(' '), text: 'סמני את <b>כל</b> המשפטים הנכונים.', options: [...good.map(g => ({ html: eo(g), ok: true })), ...bad.map(b => ({ html: eo(b[0]), ok: false }))],
        hints: ['בדקי כל משפט: האם הוא מספר מה יש למישהו, או מתאר אותו?', 'has רק עם he, she, it או אחד. גיל אומרים עם am, is, are.', 'יש כאן שני משפטים נכונים ושני משפטים עם טעות.'], solution: `הנכונים: ${good.join(' ')} התיקון לאחרים: ${bad.map(b => b[1]).join(' ')}` };
  }},
];
