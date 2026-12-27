/** node samples.mjs: the listening page for choosing a voice, in out/samples.html. One file, sound included. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { HERE, hear, m4a, render } from './lib.mjs';

const VOICES = [['af_heart', 'קול 1', 'אמריקאי, אישה (Kokoro, Heart)'], ['af_bella', 'קול 2', 'אמריקאי, אישה (Kokoro, Bella)'], ['bf_emma', 'קול 3', 'בריטי, אישה (Kokoro, Emma)'], ['am_michael', 'קול 4', 'אמריקאי, גבר (Kokoro, Michael)'], ['piper', 'קול 5', 'אמריקאי, אישה (Piper, LJSpeech)']];
const TEXTS = [['מילים', ['tap', 'pan', 'bat', 'gorilla', 'brother']], ['משפטים', ['Grandma can ride a bike.', 'My brother has a dog.', "She doesn't have a cat."]],
  ['קטעים', ['This is my family. My mom can sing, and my dad can dance. We have a big dog.', "Hi, I'm Dana. I am ten years old. I have two brothers, but I don't have a sister. Are you ten too?"]]];
const SPEEDS = [['רגיל', 1], ['לאט', 0.75]];

mkdirSync(join(HERE, 'out'), { recursive: true });
const cards = [];
for (const [id, name, about] of VOICES) {
  const groups = [];
  for (const [title, texts] of TEXTS) {
    const rows = [];
    for (const text of texts) {
      const buttons = [];
      for (const [label, speed] of SPEEDS) {
        const clip = await render(text, id, speed < 1), file = join(HERE, 'out', `one-${id}.m4a`);
        m4a(clip, file);
        const data = readFileSync(file);
        console.log(id, speed, `${(clip.samples.length / clip.rate).toFixed(2)}s`, `${(data.length / 1000).toFixed(1)}KB`, JSON.stringify(text), '->', await hear(clip));
        buttons.push(`<button data-a="data:audio/mp4;base64,${data.toString('base64')}">${label}</button>`);
      }
      rows.push(`<li><span dir="ltr">${text}</span><div>${buttons.join('')}</div></li>`);
    }
    groups.push(`<h3>${title}</h3><ul>${rows.join('')}</ul>`);
  }
  cards.push(`<section><h2>${name}</h2><p>${about}</p>${groups.join('')}</section>`);
}
writeFileSync(join(HERE, 'out', 'samples.html'), `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>איזה קול לבחור?</title>
<style>body{font:17px/1.5 system-ui;background:#fff8ee;color:#40261b;margin:0 auto;padding:20px;max-width:1500px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:16px}section{background:#fff;border-radius:18px;padding:16px 18px}h1,h2,h3,p{margin:0 0 6px}h3{margin-top:14px;font-size:15px;color:#8a5a44}ul{list-style:none;margin:0;padding:0}li{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:6px 0;border-top:1px solid #f1e2d2}li span{flex:1;text-align:left}li div{display:flex;gap:6px}button{font:inherit;min-height:48px;padding:0 14px;border:0;border-radius:24px;background:#fde3d8;color:#7a2c10;cursor:pointer}button.on{background:#c64a20;color:#fff}</style>
<h1>איזה קול לבחור?</h1><p>כדאי להקשיב קודם למילים הקצרות: tap, pan, bat. שם קול חלש נופל.</p><main>${cards.join('')}</main>
<script>let a,b;document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;a&&a.pause();b&&b.classList.remove('on');b=t;t.classList.add('on');a=new Audio(t.dataset.a);a.onended=()=>t.classList.remove('on');a.play()})</script></html>`);
