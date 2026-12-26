import { dataMidyear } from './data-midyear.ts';
import { fractionsMidyear } from './fractions-midyear.ts';
import { fractionsWorkbook } from './fractions-workbook.ts';
import { fractions as fractionsBase } from './fractions.ts';
import { geometryMidyear } from './geometry-midyear.ts';
import { geometry as geometryBase } from './geometry.ts';
import { numbersMidyear } from './numbers-midyear.ts';
import { numbersWorkbook } from './numbers-workbook.ts';
import { numbers as numbersBase } from './numbers.ts';

export const numbers = [...numbersWorkbook, ...numbersMidyear, ...numbersBase];
export const fractions = [...fractionsWorkbook, ...fractionsMidyear, ...fractionsBase];
export const geometry = [...geometryMidyear, ...geometryBase];
export const data = dataMidyear;
export { basicsG5, skillsG5 } from './basics.ts';
