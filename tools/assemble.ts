/** After `vite build`: put the old pages at the site root, unchanged, and write the service worker. */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { allTests } from '../content/index.ts';
import { listFiles } from './files.ts';

const DIST = 'dist', APP = join(DIST, 'next'), LEGACY = 'legacy';
// The app shows questions that wait for approval, so they must not leave this computer.
const waiting = allTests.filter((t) => t.stage === 'review' || t.basicsStage === 'review').map((t) => t.id);
if (process.env.CI && waiting.length) throw new Error(`not approved yet: ${waiting.join(', ')}`);
if (process.env.CI && !existsSync(join(APP, 'voice/list.json'))) throw new Error('the English recordings are missing: npm run voice');
if (!existsSync(join(APP, 'index.html'))) throw new Error('run vite build first');

for (const f of listFiles(LEGACY)) copyFileSync(join(LEGACY, f), join(DIST, f));
writeFileSync(join(DIST, '.nojekyll'), '');

const files = listFiles(APP).filter((f) => f !== 'sw.js' && !/^(?:licenses|voice)\//.test(f));
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(join(APP, f)));
const urls = files.map((f) => (f === 'index.html' ? './' : f));
writeFileSync(join(APP, 'sw.js'), readFileSync('tools/sw.js', 'utf8')
  .replace('__VERSION__', hash.digest('hex').slice(0, 12))
  .replace('__FILES__', JSON.stringify(urls)));

for (const f of listFiles(DIST).filter((x) => x.endsWith('.html'))) {
  if (!readFileSync(join(DIST, f), 'utf8').includes('<meta name="robots" content="noindex">')) throw new Error(`${f} has no noindex`);
}
console.log(`site: ${listFiles(DIST).length} files, ${files.length} saved for offline use`);
