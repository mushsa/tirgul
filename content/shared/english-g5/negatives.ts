import type { Kind } from '../../../src/engine/types.ts';
import { enMc } from './common.ts';
import { GAP, en } from '../format.ts';

export const negatives: Kind[] = [
/* ---- negatives ---- */
  { id:'en1', topic:'enneg', level:1, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['She',"isn't",'at home.'],['They',"aren't",'in the park.'],['He',"isn't",'my cousin.'],['We',"aren't",'late.'],['The book',"isn't",'red.'],['My friends',"aren't",'sad.']]);
      return enMc(r, 'בחרי את המילה הנכונה למשפט שלילה:', `${s} ${GAP} ${rest}`, v, ["isn't","aren't","am not","don't"],
        ['בשלילה עם to be מוסיפים not אחרי am, is או are.', "isn't = is not, aren't = are not.", `איזו מילה הולכת עם "${s}": is או are?`], `${s} ${v} ${rest}`);
  }},
{ id:'en2', topic:'enneg', level:2, type:'mc', small: 'ported as is: a short fixed list', make(r){
      const [s, v, rest] = r.pick([['I',"don't have",'a pet.'],['She',"doesn't have",'a bike.'],['We',"don't have",'a big car.'],['My cat',"doesn't have",'a toy.'],['They',"don't have",'homework today.'],['He',"doesn't have",'a sister.']]);
      return enMc(r, 'בחרי את המילים הנכונות למשפט שלילה:', `${s} ${GAP} ${rest}`, v, ["don't have","doesn't have","doesn't has","isn't have"],
        ["בשלילה עם have / has מוסיפים don't או doesn't לפני have.", "doesn't הולך עם he, she, it. don't הולך עם I, you, we, they.", "אחרי doesn't תמיד כותבים have, אף פעם לא has."], `${s} ${v} ${rest}`);
  }},
{ id:'en3', topic:'enneg', level:2, type:'str', small: 'ported as is: a short fixed list', make(r){
      const [pos, neg] = r.pick([['He is my cousin.',"He isn't my cousin."],['They are in the garden.',"They aren't in the garden."],['The book is red.',"The book isn't red."],['We are late.',"We aren't late."],['She is sad.',"She isn't sad."]]);
      return { text: `כתבי את המשפט בשלילה:${en(pos)}`, accept: [neg],
        hints: ['מוסיפים not אחרי is או are.', "אפשר לקצר: is not = isn't, are not = aren't.", 'כל שאר המילים במשפט נשארות בדיוק אותו דבר.'], solution: neg };
  }},
{ id:'en4', topic:'enneg', level:2, type:'str', small: 'ported as is: a short fixed list', make(r){
      const [pos, neg] = r.pick([['I am tired.',"I'm not tired."],['I am sad.',"I'm not sad."],['I am late.',"I'm not late."],['I am hungry.',"I'm not hungry."]]);
      return { text: `כתבי את המשפט בשלילה:${en(pos)}`, accept: [neg],
        hints: ['מוסיפים not אחרי am.', "שימי לב: אין באנגלית amn't.", "כותבים I am not או I'm not."], solution: `${neg} (וגם I am not... נכון)` };
  }},
{ id:'en5', topic:'enneg', level:3, type:'str', small: 'ported as is: a short fixed list', make(r){
      const [pos, neg] = r.pick([['She has a dog.',"She doesn't have a dog."],['My cat has a toy.',"My cat doesn't have a toy."],['He has a ball.',"He doesn't have a ball."],['Dana has a brother.',"Dana doesn't have a brother."]]);
      return { text: `כתבי את המשפט בשלילה:${en(pos)}`, accept: [neg],
        hints: ["עם he, she, it מוסיפים doesn't לפני הפועל.", "אחרי doesn't המילה has חוזרת להיות have.", "המבנה: הנושא + doesn't have + שאר המשפט."], solution: neg };
  }},
{ id:'en6', topic:'enneg', level:3, type:'str', small: 'ported as is: a short fixed list', make(r){
      const [pos, neg] = r.pick([['I have a brother.',"I don't have a brother."],['We have a big car.',"We don't have a big car."],['They have homework today.',"They don't have homework today."],['You have a pet.',"You don't have a pet."]]);
      return { text: `כתבי את המשפט בשלילה:${en(pos)}`, accept: [neg],
        hints: ["עם I, you, we, they מוסיפים don't לפני have.", "don't = do not.", "המבנה: הנושא + don't have + שאר המשפט."], solution: neg };
  }},
];
