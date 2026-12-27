/** Exams she handed in, and moving the progress to another device. */
import { merge, type Save } from '../../storage/save.ts';
import { exportText, importText } from '../../storage/transfer.ts';
import { icon } from '../../ui/art.ts';
import { go, toast, type Screen } from '../router.ts';
import { closed, GRADES, pupil, save, subject, testFor, update } from '../state.ts';
import { stamp, titlebar } from './parts.ts';

const SHOWN = 30;
const date = new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'long' });

export function past(): Screen {
  const list = closed(save(), subject).slice(0, SHOWN);
  return {
    html: `<main class="screen">${titlebar('מבחנים שעשיתי')}${list.length
      ? `<ul class="past">${list.map((a) => `<li><button data-go="end/${a.id}"><b>${a.percent ?? '?'}</b><span>${a.mode === 'redo' ? 'תיקון טעויות' : a.level === 'hard' ? 'מבחן קשה יותר' : 'מבחן'}<small>${testFor(a) ? `${testFor(a)!.title} · ` : ''}${a.updatedAt > 1e12 ? date.format(a.updatedAt) : 'מהאתר הקודם'} · ${a.items.length === 1 ? 'שאלה אחת' : `${a.items.length} שאלות`}</small></span>${icon.next}</button></li>`).join('')}</ul>`
      : '<p class="note">עוד אין כאן מבחנים.</p>'}<div class="grow"></div>${stamp()}</main>`,
  };
}

let pasted = '';
async function take(text: string): Promise<void> {
  let from: Save;
  try { from = importText(text); } catch { toast('זה לא נראה כמו התקדמות שלמה. נסי להעתיק שוב את הכול.'); return; }
  if (from.pupil !== pupil()) { toast(`זאת התקדמות של ${GRADES[from.pupil]}. עברי קודם לכיתה הזאת.`); return; }
  update((s) => { merge(s, from); });
  pasted = '';
  toast('ההתקדמות נוספה!');
  go('');
}
async function send(): Promise<void> {
  const file = new File([exportText(save())], `tirgul-${pupil()}.txt`, { type: 'text/plain' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

export function move(): Screen {
  return {
    html: `<main class="screen">${titlebar('להעביר התקדמות', 'me')}
      <section class="card step"><h2>1. במכשיר הזה</h2><p>שמרי קובץ, או העתיקי טקסט, ושלחי למכשיר השני.</p><button class="btn soft" data-act="send">${icon.share} קובץ</button><button class="btn soft" data-act="copy">להעתיק טקסט</button></section>
      <section class="card step"><h2>2. במכשיר השני</h2><p>פתחי שם את הדף הזה, ובחרי את הקובץ או הדביקי את הטקסט. מה שכבר יש שם לא נמחק.</p>
        <label class="btn soft file">לבחור קובץ<input type="file" accept=".txt,text/plain" data-file></label>
        <label class="write"><span>או להדביק כאן</span><textarea data-input="pasted" rows="3" dir="ltr">${pasted.replace(/[^\w.+/=\s]/g, '')}</textarea></label>
        <button class="btn primary" data-act="take">להוסיף את ההתקדמות</button></section>${stamp()}</main>`,
    on: {
      send: () => { void send(); },
      copy: () => { void navigator.clipboard.writeText(exportText(save())).then(() => { toast('הועתק. עכשיו אפשר להדביק במכשיר השני.'); }, () => { toast('ההעתקה לא עובדת כאן. נסי עם קובץ.'); }); },
      take: () => { void take(pasted); },
    },
    typed: { pasted: (v) => { pasted = v; } },
  };
}
/** Files do not go through the router: their content is read first. */
export function listenForFiles(): void {
  document.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement, file = input.matches('[data-file]') ? input.files?.[0] : undefined;
    if (file) void file.text().then(take);
  });
}
