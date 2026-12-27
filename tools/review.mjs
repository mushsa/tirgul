/**
 * npm run review -- [test id] [--all]
 * One file for the owner with every question kind that waits for approval, sound included: tools/out/review.html.
 * --all shows the approved kinds of the test as well.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', cacheDir: 'node_modules/.vite-review', optimizeDeps: { noDiscovery: true } });
const args = process.argv.slice(2), SUSPECTS = 'tools/voice/out/listen.json';
const { review } = await server.ssrLoadModule('/design/review.ts');
const { html, clips, count } = review({ only: args.find((a) => !a.startsWith('--')) ?? '', all: args.includes('--all'), listen: existsSync(SUSPECTS) ? JSON.parse(readFileSync(SUSPECTS, 'utf8')) : [] });
await server.close();
if (!count) { console.log('nothing is waiting for approval'); process.exit(0); }
const css = ['tokens', 'base', 'app'].map((f) => readFileSync(`src/ui/${f}.css`, 'utf8').replace(/url\(['"]?([^'")]+\.woff2)['"]?\)/g, (_, u) => `url(data:font/woff2;base64,${readFileSync(resolve('src/ui', u)).toString('base64')})`)).join('\n');
const lost = clips.filter((n) => !existsSync(`public/voice/${n}`));
if (lost.length) throw new Error(`${lost.length} recordings are missing: npm run voice`);
const sound = Object.fromEntries(clips.map((n) => [n, readFileSync(`public/voice/${n}`).toString('base64')]));
mkdirSync('tools/out', { recursive: true });
writeFileSync('tools/out/review.html', `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>שאלות לאישור</title><style>${css}
body{padding:20px;max-width:1500px;margin:auto}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:18px;align-items:start}article{display:grid;gap:12px}h2{margin:28px 0 12px}h3{font-size:1rem;color:var(--muted)}.option{display:grid;place-items:center}.one{display:grid;gap:10px;padding-bottom:12px;border-bottom:2px dashed var(--line)}details{padding:4px 0}summary{min-height:48px;display:flex;align-items:center;cursor:pointer}</style>
<h1>שאלות לאישור</h1><p>שתי דוגמאות מכל סוג. התשובה הנכונה מסומנת בירוק. אם משהו לא מתאים, כתוב לי את הקוד שליד השאלה, למשל <span dir="ltr">hv1</span>.</p>${html}
<script>const S=${JSON.stringify(sound)};let a=new Audio,run=0;document.addEventListener('click',async e=>{const b=e.target.closest('[data-play]');if(!b)return;const me=++run;a.pause();document.querySelectorAll('.playing').forEach(x=>x.classList.remove('playing'));b.classList.add('playing');for(const n of b.dataset.play.split(' ')){a.src='data:audio/mp4;base64,'+S[n];await a.play().catch(()=>{});await new Promise(r=>{a.onended=r;a.onerror=r});if(me!==run)return;await new Promise(r=>setTimeout(r,350));if(me!==run)return}b.classList.remove('playing')})</script></html>`);
console.log(`tools/out/review.html: ${count} kinds, ${clips.length} clips`);
