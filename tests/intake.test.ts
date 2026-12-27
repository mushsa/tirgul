/** From scans to a pile of pages in order. The reading of the pictures itself needs a Mac and is tried by hand. */
import { describe, expect, it } from 'vitest';
import { scaffold } from '../tools/new-test.ts';
import { missing, numberPages, readingOrder, type Page } from '../tools/intake.ts';

const pile = (edges: number[][], source = 'a.pdf'): Page[] => edges.map((e, i) => ({ file: `p${i + 1}`, source, page: i + 1, turned: 0, edge: e.map((n) => ({ n, x: 0.1, y: 0.04 })) }));
const numbers = (edges: number[][]) => numberPages(pile(edges)).map((p) => p.printed);

describe('page numbers', () => {
  it('are the ones that follow each other, not the other numbers near the edge', () => {
    expect(numbers([[92, 32], [93], [8, 16, 94], [95]])).toEqual([92, 93, 94, 95]);
  });
  it('work for a book scanned from its end, and fill in one that was not read', () => {
    const list = numberPages(pile([[127], [126], [], [124]]));
    expect(list.map((p) => [p.printed, p.guessed])).toEqual([[127, false], [126, false], [125, true], [124, false]]);
    expect(readingOrder(list).map((p) => p.file)).toEqual(['p4', 'p3', 'p2', 'p1']);
    expect(missing(list)).toEqual([]);
  });
  it('show which pages are missing', () => {
    const list = numberPages(pile([[96], [97], [98], [101], [102]]));
    expect(missing(list)).toEqual([99, 100]);
  });
  it('are not made up when there are none', () => {
    const list = numberPages(pile([[], [7], []]));
    expect(list.map((p) => p.printed)).toEqual([null, null, null]);
    expect(readingOrder(list).map((p) => p.file)).toEqual(['p1', 'p2', 'p3']);
  });
  it('put mixed pages in order and leave the ones without a number where they are', () => {
    expect(readingOrder(numberPages(pile([[], [2], [1], [], [], [3], [4]]))).map((p) => p.file)).toEqual(['p1', 'p3', 'p2', 'p4', 'p5', 'p6', 'p7']);
  });
  it('of photos are looked at together', () => {
    const list = numberPages([...pile([[50]], '1.heic'), ...pile([[51]], '2.heic')]);
    expect(list.map((p) => p.printed)).toEqual([50, 51]);
  });
});

describe('a new test', () => {
  const index = "import type { TestDef } from '../src/engine/types.ts';\nimport { g3Math } from './g3/math/current/test.ts';\n\n/** … */\nexport const allTests: TestDef[] = [g3Math];\n";
  it('gets a folder, an id with its month, and the last place in the list', () => {
    const s = scaffold({ pupil: 'g3', subject: 'math', name: 'multiplication', month: '2027-02', date: '2027-02-10', title: 'מבחן בכפל' }, index);
    expect([s.id, s.file]).toEqual(['g3-math-2027-02-multiplication', 'content/g3/math/2027-02-multiplication/test.ts']);
    expect(s.source).toContain("stage: 'short'");
    expect(s.source).toContain("date: '2027-02-10'");
    expect(s.index).toContain("import { g3Math202702Multiplication } from './g3/math/2027-02-multiplication/test.ts';");
    expect(s.index).toContain('= [g3Math, g3Math202702Multiplication];');
  });
  it('without a known day has no date', () => {
    expect(scaffold({ pupil: 'g5', subject: 'english', name: 'unit-3', month: '2027-03', title: "מבחן ג'" }, index).source).not.toContain('date:');
    expect(scaffold({ pupil: 'g5', subject: 'english', name: 'unit-3', month: '2027-03', title: "מבחן ג'" }, index).source).toContain("title: 'מבחן ג\\'',");
  });
});
