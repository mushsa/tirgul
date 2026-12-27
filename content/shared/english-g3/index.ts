import { letters } from './letters.ts';
import { listening } from './listening.ts';
import { moreLetters, moreListening, moreSentences, moreWords, moreWriting } from './more.ts';
import { sentences } from './sentences.ts';
import { words } from './words.ts';
import { writing } from './writing.ts';

export const englishG3 = [...letters, ...listening, ...sentences, ...words, ...writing, ...moreLetters, ...moreListening, ...moreSentences, ...moreWords, ...moreWriting];
