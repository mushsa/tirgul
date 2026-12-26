import type { Kind } from '../../../src/engine/types.ts';
import { enMc } from './common.ts';
import { GAP, en, eo } from '../format.ts';

export const questions: Kind[] = [
/* ---- questions and short answers ---- */
  { id:'eq1', topic:'enq', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['he','Is','your brother?'],['they','Are','at school?'],['she','Is','happy?'],['you','Are','ten?'],['it','Is','a cat?'],['we','Are','late?']]);
      return enMc(r, 'בחרי את המילה שפותחת את השאלה:', `${GAP} ${s} ${rest}`, v, ['Is','Are','Am','Does'],
        ['בשאלה עם to be, המילה am, is או are עוברת לתחילת המשפט.', `איזו מילה הולכת עם ${s}?`, 'Does מתאים רק לשאלות עם have.'], `${v} ${s} ${rest}`);
  }},
{ id:'eq2', topic:'enq', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['you','Do','have a dog?'],['she','Does','have a cat?'],['they','Do','have a ball?'],['he','Does','have a sister?'],['it','Does','have a tail?'],['we','Do','have homework?']]);
      return enMc(r, 'בחרי את המילה שפותחת את השאלה:', `${GAP} ${s} ${rest}`, v, ['Do','Does','Is','Are'],
        ['בשאלה עם have מתחילים ב-Do או ב-Does.', 'Does הולך עם he, she, it. Do הולך עם I, you, we, they.', `מה מתאים ל-${s}?`], `${v} ${s} ${rest}`);
  }},
{ id:'eq3', topic:'enq', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [q, yn, ok, bad] = r.pick([['Is she happy?','Yes','she is.',["she's.",'she does.','she has.']],['Is he your brother?','No',"he isn't.",["he doesn't.","he aren't.",'he not.']],['Are they at school?','Yes','they are.',["they're.",'they do.','they is.']],['Are you ten?','Yes','I am.',["I'm.",'you are.','I do.']],['Is it a cat?','No',"it isn't.",["it doesn't.","it aren't.","it don't."]]]);
      return { say: `${q} ${yn}, ${ok}`, text: `בחרי את התשובה הקצרה הנכונה:${en(`${q} ${yn}, ${GAP}`)}`, options: [ok, ...bad].map(c => ({ html: eo(`${yn}, ${c}`), ok: c === ok })),
        hints: ['בתשובה קצרה חוזרים על אותו פועל שבשאלה: אם השאלה מתחילה ב-Is, עונים עם is או isn\'t.', 'בתשובה עם Yes לא מקצרים: Yes, he is. ולא Yes, he\'s.', 'כששואלים אותך עם you, עונים עם I.'], solution: `${q} ${yn}, ${ok}` };
  }},
{ id:'eq4', topic:'enq', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [q, yn, ok, bad] = r.pick([['Do you have a dog?','No',"I don't.",["I'm not.","I doesn't.","you don't."]],['Does she have a cat?','Yes','she does.',['she has.','she is.','she do.']],['Do they have a ball?','Yes','they do.',['they have.','they are.','they does.']],['Does he have a sister?','No',"he doesn't.",["he don't.","he isn't.",'he not.']]]);
      return { say: `${q} ${yn}, ${ok}`, text: `בחרי את התשובה הקצרה הנכונה:${en(`${q} ${yn}, ${GAP}`)}`, options: [ok, ...bad].map(c => ({ html: eo(`${yn}, ${c}`), ok: c === ok })),
        hints: ['אם השאלה מתחילה ב-Do או Does, התשובה הקצרה היא עם do, does, don\'t או doesn\'t.', 'בתשובה הקצרה לא חוזרים על have.', 'כששואלים אותך עם you, עונים עם I.'], solution: `${q} ${yn}, ${ok}` };
  }},
{ id:'eq5', topic:'enq', level:3, type:'str', small: 'ported as is: a short fixed list', make(r){
      const [st, q] = r.pick([['They are at home.','Are they at home?'],['He is your friend.','Is he your friend?'],['She is ten.','Is she ten?'],['It is a cat.','Is it a cat?'],['You are happy.','Are you happy?']]);
      return { text: `הפכי את המשפט לשאלה:${en(st)}`, accept: [q],
        hints: ['בשאלה, is או are עובר לתחילת המשפט.', 'אחריו בא הנושא, ואחריו שאר המשפט.', 'אל תשכחי אות גדולה בהתחלה וסימן שאלה בסוף.'], solution: q };
  }},
{ id:'eq6', topic:'enq', level:3, type:'str', small: 'ported as is: a short fixed list', make(r){
      const [st, q] = r.pick([['She has a sister.','Does she have a sister?'],['You have a pet.','Do you have a pet?'],['They have a garden.','Do they have a garden?'],['He has a blue pen.','Does he have a blue pen?']]);
      return { text: `הפכי את המשפט לשאלה עם Do או Does:${en(st)}`, accept: [q],
        hints: ['מתחילים ב-Do או ב-Does. Does רק עם he, she, it.', 'אחרי Does הפועל הוא תמיד have, לא has.', 'המבנה: Do / Does + הנושא + have + שאר המשפט + סימן שאלה.'], solution: q };
  }},
{ id:'eq7', topic:'enq', level:3, type:'str', small: 'ported as is: a short fixed list', strict:true, make(r){
      const [q, yn, a, alt] = r.pick([['Does he have a blue pen?','No',"No, he doesn't.",['No, he does not.']],['Is she your sister?','Yes','Yes, she is.',[]],['Do they have a garden?','Yes','Yes, they do.',[]],['Are they at home?','No',"No, they aren't.",['No, they are not.',"No, they're not."]],['Does she have a bike?','No',"No, she doesn't.",['No, she does not.']]]);
      return { say: `${q} ${a}`, text: `כתבי תשובה קצרה לפי המילה בסוגריים:${en(`${q} (${yn})`)}`, accept: [a, ...alt],
        hints: ['תשובה קצרה מתחילה ב-Yes או No, ואחריה פסיק.', 'אחר כך בא הנושא (he, she, they...) ואותו פועל שפתח את השאלה.', 'בתשובה עם No מוסיפים not או מקצרים: isn\'t, aren\'t, don\'t, doesn\'t. בתשובה עם Yes לא מקצרים.'], solution: `${q} ${a}` };
  }},
];
