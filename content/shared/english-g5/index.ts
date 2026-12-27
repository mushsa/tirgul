import { be } from './be.ts';
import { have } from './have.ts';
import { mixed } from './mixed.ts';
import { moreBe, moreHave, moreMixed, moreNegatives, moreQuestions } from './more.ts';
import { negatives } from './negatives.ts';
import { questions } from './questions.ts';

export const englishG5 = [...be, ...have, ...mixed, ...negatives, ...questions, ...moreBe, ...moreHave, ...moreMixed, ...moreNegatives, ...moreQuestions];
