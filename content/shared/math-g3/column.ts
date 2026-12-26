import type { Kind } from '../../../src/engine/types.ts';
import { eq, fmt, ltr } from '../format.ts';
import { ADD_HINTS, SUB_HINTS, addPair, addSteps, subPair, subSteps } from './common.ts';

export const column: Kind[] = [
/* ---- חיבור במאונך ---- */
  { id:'p1', topic:'add', level:1, type:'num', notebook:true, make(r){
      const [a, b] = addPair(r, 4, 3, 0);
      return { text: `פתרי במחברת בחיבור במאונך:<br>${ltr(`${fmt(a)} + ${fmt(b)} =`)}`, answer: a + b,
        hints: [ADD_HINTS[0], ADD_HINTS[1], `בתרגיל הזה אין העברות. חברי כל טור בנפרד: יחידות, עשרות, מאות, ובסוף האלפים.`],
        solution: `${addSteps(a, b)} התוצאה: ${fmt(a + b)}.` };
  }},
{ id:'p2', topic:'add', level:2, type:'num', notebook:true, make(r){
      const [a, b] = addPair(r, 4, 4, 1);
      return { text: `פתרי במחברת בחיבור במאונך:<br>${ltr(`${fmt(a)} + ${fmt(b)} =`)}`, answer: a + b,
        hints: ADD_HINTS, solution: `${addSteps(a, b)} התוצאה: ${fmt(a + b)}.` };
  }},
{ id:'p3', topic:'add', level:2, type:'num', notebook:true, make(r){
      const [a, b] = addPair(r, 4, 3, 2);
      return { text: `פתרי במחברת בחיבור במאונך:<br>${ltr(`${fmt(a)} + ${fmt(b)} =`)}`, answer: a + b,
        hints: [ADD_HINTS[0] + ' שימי לב: המספר השני קצר יותר, אז מתחילים לכתוב אותו מימין.', ADD_HINTS[1], ADD_HINTS[2] + ' כאן זה קורה פעמיים.'],
        solution: `${addSteps(a, b)} התוצאה: ${fmt(a + b)}.` };
  }},
{ id:'p4', topic:'add', level:3, type:'num', notebook:true, make(r){
      const [a, b] = addPair(r, 4, 4, 2); const [who, what, t1, t2] = r.pick([['בספריית בית הספר', 'ספרים', 'ספרי קריאה', 'ספרי לימוד'], ['בחנות הצעצועים', 'כדורים', 'כדורים אדומים', 'כדורים כחולים'], ['במשתלה', 'פרחים', 'פרחים צהובים', 'פרחים לבנים'], ['באלבום של נועה', 'מדבקות', 'מדבקות של חיות', 'מדבקות של לבבות']]);
      return { text: `${who} יש ${ltr(fmt(a))} ${t1} ו-${ltr(fmt(b))} ${t2}.<br>כמה ${what} יש שם בסך הכול?<br>חשבי במחברת בחיבור במאונך.`, answer: a + b,
        hints: ['"בסך הכול" אומר שמחברים את שני המספרים.', `התרגיל הוא ${eq(`${fmt(a)} + ${fmt(b)}`)}. כתבי אותו במאונך, יחידות מתחת ליחידות.`, ADD_HINTS[2]],
        solution: `מחברים: ${eq(`${fmt(a)} + ${fmt(b)}`)}. ${addSteps(a, b)} בסך הכול ${fmt(a + b)} ${what}.` };
  }},
/* ---- חיסור במאונך ---- */
  { id:'v1', topic:'add', level:1, type:'num', notebook:true, make(r){
      const [a, b] = subPair(r, 4, 3, 0);
      return { text: `פתרי במחברת בחיסור במאונך:<br>${ltr(`${fmt(a)} − ${fmt(b)} =`)}`, answer: a - b,
        hints: [SUB_HINTS[0], SUB_HINTS[1], 'בתרגיל הזה אין פריטה. חסרי כל טור בנפרד: יחידות, עשרות, מאות, ובסוף האלפים.'],
        solution: `${subSteps(a, b)} התוצאה: ${fmt(a - b)}.` };
  }},
{ id:'v2', topic:'add', level:2, type:'num', notebook:true, make(r){
      const [a, b] = subPair(r, 4, 4, 1);
      return { text: `פתרי במחברת בחיסור במאונך:<br>${ltr(`${fmt(a)} − ${fmt(b)} =`)}`, answer: a - b,
        hints: SUB_HINTS, solution: `${subSteps(a, b)} התוצאה: ${fmt(a - b)}.` };
  }},
{ id:'v3', topic:'add', level:3, type:'num', notebook:true, make(r){
      const [a, b] = subPair(r, 4, 4, 2); const A = ltr(fmt(a)), B = ltr(fmt(b));
      const [story, ask, what] = r.pick([[`בספריית בית הספר היו ${A} ספרים. התלמידים שאלו ${B} ספרים.`, 'כמה ספרים נשארו בספרייה?', 'ספרים'], [`בחנות היו ${A} בלונים. לקראת החג מכרו ${B} בלונים.`, 'כמה בלונים נשארו בחנות?', 'בלונים'], [`במאפייה אפו ${A} לחמניות. עד הצהריים מכרו ${B} לחמניות.`, 'כמה לחמניות נשארו במאפייה?', 'לחמניות'], [`במשתלה היו ${A} שתילים. שתלו בגינות העיר ${B} שתילים.`, 'כמה שתילים נשארו במשתלה?', 'שתילים']]);
      return { text: `${story}<br>${ask}<br>חשבי במחברת בחיסור במאונך.`, answer: a - b,
        hints: ['"נשארו" אומר שמורידים מהמספר הגדול את המספר הקטן. זה תרגיל חיסור.', `התרגיל הוא ${eq(`${fmt(a)} − ${fmt(b)}`)}. כתבי אותו במאונך, המספר הגדול למעלה.`, SUB_HINTS[2]],
        solution: `מחסרים: ${eq(`${fmt(a)} − ${fmt(b)}`)}. ${subSteps(a, b)} נשארו ${fmt(a - b)} ${what}.` };
  }},
{ id:'v4', topic:'add', level:2, type:'num', notebook:true, make(r){
      const [a, b] = subPair(r, 4, 3, 2);
      return { text: `פתרי במחברת בחיסור במאונך:<br>${ltr(`${fmt(a)} − ${fmt(b)} =`)}`, answer: a - b,
        hints: [SUB_HINTS[0] + ' שימי לב: המספר השני קצר יותר, אז מתחילים לכתוב אותו מימין.', SUB_HINTS[1], SUB_HINTS[2] + ' כאן זה קורה פעמיים.'],
        solution: `${subSteps(a, b)} התוצאה: ${fmt(a - b)}.` };
  }},
];
