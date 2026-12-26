import type { Kind } from '../../../src/engine/types.ts';
import { en, eo } from '../format.ts';

export const mixed: Kind[] = [
/* ---- fix and build ---- */
  { id:'em1', topic:'enmix', level:2, type:'str', small: 'ported as is: a short fixed list', make(r){
      const [bad, good] = r.pick([['They is my friends.','They are my friends.'],['I is happy.','I am happy.'],['We is in the park.','We are in the park.'],['He are my friend.','He is my friend.'],['Is they at school?','Are they at school?']]);
      return { text: `במשפט יש טעות אחת. כתבי את המשפט הנכון:${en(bad)}`, accept: [good],
        hints: ['מצאי את הנושא של המשפט.', 'I הולך עם am. אחד הולך עם is. שניים ויותר הולכים עם are.', 'משנים רק מילה אחת. כל השאר נשאר.'], solution: good };
  }},
{ id:'em4', topic:'enmix', level:2, type:'str', small: 'ported as is: a short fixed list', make(r){
      const [words, good] = r.pick([['a cat / has / She','She has a cat.'],['happy / are / They','They are happy.'],['eleven / am / I','I am eleven.'],['dog / have / a / We','We have a dog.'],["sad / He / isn't","He isn't sad."]]);
      return { text: `סדרי את המילים למשפט. המילה עם האות הגדולה באה ראשונה.${en(words)}`, accept: [good],
        hints: ['המשפט מתחיל במילה עם האות הגדולה. זה הנושא.', 'אחרי הנושא בא הפועל: am, is, are, have או has.', 'בסוף בא שאר המשפט, ונקודה.'], solution: good };
  }},
{ id:'em2', topic:'enmix', level:3, type:'str', small: 'ported as is: a short fixed list', make(r){
      const [bad, good] = r.pick([['She have a cat.','She has a cat.'],["He don't have a bike.","He doesn't have a bike."],['Does she has a brother?','Does she have a brother?'],['My mom have a new car.','My mom has a new car.'],["She doesn't has a bike.","She doesn't have a bike."]]);
      return { text: `במשפט יש טעות אחת. כתבי את המשפט הנכון:${en(bad)}`, accept: [good],
        hints: ['בדקי את הנושא: he, she, it או אחד, או משהו אחר?', "has ו-doesn't ו-Does הולכים עם he, she, it.", "אחרי Does ואחרי doesn't כותבים תמיד have."], solution: good };
  }},
{ id:'em3', topic:'enmix', level:3, type:'str', small: 'ported as is: a short fixed list', make(r){
      const [bad, good] = r.pick([['Dana and I am friends.','Dana and I are friends.'],["I amn't sad.","I'm not sad."],['I have ten years old.','I am ten years old.'],['Tom and Ben is brothers.','Tom and Ben are brothers.']]);
      return { text: `במשפט יש טעות אחת. כתבי את המשפט הנכון:${en(bad)}`, accept: [good],
        hints: ['קראי את המשפט לאט. על מי מדברים, ועל כמה?', "זכרי את הכללים המיוחדים: Dana and I זה כמו we. אין amn't. גיל אומרים עם am, is, are.", 'משנים רק את המילה עם הטעות.'], solution: good };
  }},
{ id:'em5', topic:'enmix', level:3, type:'str', small: 'ported as is: a short fixed list', make(r){
      const [words, good] = r.pick([["have / bike / don't / a / I","I don't have a bike."],['your / she / sister / Is / ?','Is she your sister?'],['have / Does / a / he / pet / ?','Does he have a pet?'],["a / doesn't / She / have / dog","She doesn't have a dog."]]);
      return { text: `סדרי את המילים למשפט. המילה עם האות הגדולה באה ראשונה.${en(words)}`, accept: [good],
        hints: ['התחילי במילה עם האות הגדולה.', "בשאלה: Is / Does + הנושא + שאר המשפט. בשלילה: הנושא + don't / doesn't + have.", 'בדקי שהשתמשת בכל המילים, פעם אחת כל אחת.'], solution: good };
  }},
{ id:'em6', topic:'enmix', level:3, type:'text', small: 'ported as is: a short fixed list', make(r){
      return { text: `כתבי שלושה משפטים על עצמך באנגלית:<br>אחד עם <b>${eo('I am')}</b>, אחד עם <b>${eo('I have')}</b>, ואחד עם <b>${eo("I don't have")}</b>.`, model: "I am ten years old. I have a sister. I don't have a dog.",
        hints: ['אפשר לכתוב על הגיל שלך, איך את מרגישה, או איך את נראית: I am...', 'אפשר לכתוב מה יש לך: a brother, a sister, a dog, a bike, brown eyes: I have...', "ומה אין לך: I don't have..."], solution: "לדוגמה: I am ten years old. I have a sister. I don't have a dog." };
  }},
];
