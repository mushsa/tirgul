import type { Kind } from '../../../src/engine/types.ts';
import { BE_HINTS, enMc } from './common.ts';
import { GAP, en, eo } from '../format.ts';

export const be: Kind[] = [
/* ---- am / is / are ---- */
  { id:'eb1', topic:'enbe', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['I','am','ten years old.'],['She','is','my mother.'],['We','are','friends.'],['They','are','at school.'],['You','are','my best friend.'],['It','is','a big dog.'],['He','is','in my class.'],['I','am','happy today.']]);
      return enMc(r, 'בחרי את המילה הנכונה:', `${s} ${GAP} ${rest}`, v, ['am','is','are'], BE_HINTS(s), `${s} ${v} ${rest} עם ${s} משתמשים ב-${v}.`);
  }},
{ id:'eb2', topic:'enbe', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['My dad','is','tall.'],['The cat','is','black.'],['Dana','is','my friend.'],['My teacher','is','nice.'],['The book','is','on the table.'],['My sister','is','eight years old.']]);
      return enMc(r, 'בחרי את המילה הנכונה:', `${s} ${GAP} ${rest}`, v, ['am','is','are'], BE_HINTS(s), `${s} ${v} ${rest} "${s}" זה אחד (כמו he, she או it), ולכן is.`);
  }},
{ id:'eb4', topic:'enbe', level:1, type:'str', small: 'ported as is: a short fixed list', strict:true, make(r){
      const [long, short] = r.pick([['I am',"I'm"],['she is',"she's"],['he is',"he's"],['it is',"it's"]]);
      return { text: `כתבי את הצורה הקצרה:${en(long)}`, accept: [short],
        hints: ['בצורה הקצרה מחברים את שתי המילים למילה אחת.', 'במקום האות שנעלמת שמים גרש (\').', `מה נעלם מהמילה ${long.split(' ')[1]}? האות הראשונה שלה.`], solution: `${long} = ${short}` };
  }},
{ id:'eb3', topic:'enbe', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['Tom and Ben','are','brothers.'],['My pencils','are','blue.'],['Dana and I','are','in the same class.'],['The dogs','are','in the garden.'],['My mom and dad','are','at work.'],['My friends','are','funny.']]);
      return enMc(r, 'בחרי את המילה הנכונה:', `${s} ${GAP} ${rest}`, v, ['am','is','are'],
        ['ספרי: על כמה אנשים או דברים מדברים במשפט?', 'כשמדברים על שניים או יותר משתמשים ב-are.', 'שימי לב: Dana and I זה כמו we, ולכן are, גם אם המילה האחרונה היא I.'], `${s} ${v} ${rest} מדברים על יותר מאחד, ולכן are.`);
  }},
{ id:'eb5', topic:'enbe', level:2, type:'str', small: 'ported as is: a short fixed list', strict:true, make(r){
      const [long, short] = r.pick([['they are',"they're"],['we are',"we're"],['you are',"you're"]]);
      return { text: `כתבי את הצורה הקצרה:${en(long)}`, accept: [short],
        hints: ['בצורה הקצרה מחברים את שתי המילים למילה אחת.', 'מהמילה are נעלמת האות a, ובמקומה שמים גרש (\').', `כתבי את ${long.split(' ')[0]}, אחריה גרש, ואז re.`], solution: `${long} = ${short}` };
  }},
{ id:'eb6', topic:'enbe', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [he, ok, bad] = r.pick([['היא אחותי.','She is my sister.',['She my sister.','She are my sister.','She am my sister.']],['הם שמחים.','They are happy.',['They happy.','They is happy.','They am happy.']],['אני תלמידה.','I am a student.',['I a student.','I is a student.','I are a student.']],['הכלב שלי חום.','My dog is brown.',['My dog brown.','My dog are brown.','My dog am brown.']],['אנחנו חברות.','We are friends.',['We friends.','We is friends.','We am friends.']]]);
      return { say: ok, text: `איך אומרים באנגלית: "${he}"`, options: [ok, ...bad].map(c => ({ html: eo(c), ok: c === ok })),
        hints: ['בעברית אפשר להגיד משפט בלי פועל. באנגלית תמיד חייבים am, is או are.', 'קודם מחקי את המשפט שאין בו am, is או are בכלל.', 'עכשיו בדקי: מי הנושא, ואיזו מילה הולכת איתו?'], solution: `${ok} באנגלית חייבים להוסיף am, is או are, לפי הנושא.` };
  }},
{ id:'eb7', topic:'enbe', level:3, type:'multi', small: 'ported as is: a short fixed list', make(r){
      const good = r.shuffle(['Dana and I are friends.','My brother is tall.','The cats are black.','I am in the park.','You are my friend.','It is a small dog.']).slice(0, 2);
      const bad = r.shuffle([['Dana and Tom is friends.','Dana and Tom are friends.'],['She are my sister.','She is my sister.'],['I is ten years old.','I am ten years old.'],['They am at home.','They are at home.'],['My dad are tall.','My dad is tall.'],['We is happy.','We are happy.']]).slice(0, 2);
      return { say: good.join(' '), text: 'סמני את <b>כל</b> המשפטים הנכונים.', options: [...good.map(g => ({ html: eo(g), ok: true })), ...bad.map(b => ({ html: eo(b[0]), ok: false }))],
        hints: ['בדקי כל משפט לבד: מי הנושא, ואיזו מילה באה אחריו?', 'I הולך עם am. אחד הולך עם is. שניים ויותר הולכים עם are.', 'יש כאן שני משפטים נכונים ושני משפטים עם טעות.'], solution: `הנכונים: ${good.join(' ')} התיקון לאחרים: ${bad.map(b => b[1]).join(' ')}` };
  }},
];
