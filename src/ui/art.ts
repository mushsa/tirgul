/** Original illustrations. All drawn here as SVG, so nothing is borrowed and everything works offline. */
const INK = '#3A2418';
const eyes = (x1: number, x2: number, y: number, r = 4.6) =>
  [x1, x2].map((x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + 1.6}" cy="${y - 1.7}" r="${r * 0.33}" fill="#fff"/>`).join('');
const blush = (x1: number, x2: number, y: number, c = '#FF8E78') =>
  [x1, x2].map((x) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.8" fill="${c}" opacity=".55"/>`).join('');
const smile = (y: number, w = 7) => `<path d="M${50 - w} ${y}q${w} ${w} ${w * 2} 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;

const AVATAR_ART = {
  fox: ['שועלה', `<path d="M17 18c10 1 20 8 25 16L22 52C16 42 14 28 17 18zM83 18c-10 1-20 8-25 16l20 18c6-10 8-24 5-34z" fill="#E8703A"/><path d="M23 26c5 2 9 5 12 9l-9 9c-3-6-4-12-3-18zM77 26c-5 2-9 5-12 9l9 9c3-6 4-12 3-18z" fill="#5B3324"/><path d="M50 29c21 0 34 13 34 28 0 9-18 31-34 31S16 66 16 57c0-15 13-28 34-28z" fill="#F0834A"/><path d="M16 58c10-4 24 1 34 15 10-14 24-19 34-15-2 11-18 30-34 30S18 69 16 58z" fill="#FFF3E4"/>${eyes(34, 66, 54)}<path d="M44 73h12l-6 7z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`],
  cat: ['חתולה', `<path d="M20 20l22 15-20 20zM80 20L58 35l20 20z" fill="#8E7BB5" stroke="#8E7BB5" stroke-width="7" stroke-linejoin="round"/><path d="M25 28l10 8-9 9zM75 28l-10 8 9 9z" fill="#F7B7C0"/><ellipse cx="50" cy="58" rx="35" ry="29" fill="#A491CC"/><path d="M44 30h12l-6 14z" fill="#8E7BB5" stroke="#8E7BB5" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="70" rx="15" ry="10" fill="#EFE7FA"/>${eyes(35, 65, 56)}${blush(25, 75, 66)}<path d="M46 64h8l-4 4z" fill="#D9667B" stroke="#D9667B" stroke-width="2.5" stroke-linejoin="round"/>${smile(71, 5)}<path d="M8 60l14 3M8 71l14-2M92 60l-14 3M92 71l-14-2" stroke="#6B5894" stroke-width="2.4" stroke-linecap="round"/>`],
  owl: ['ינשופה', `<path d="M20 22c8 0 14 4 18 9h24c4-5 10-9 18-9 1 10 3 20 3 34 0 20-14 33-33 33S17 76 17 56c0-14 2-24 3-34z" fill="#B7794B"/><path d="M50 60c13 0 21 9 21 17-6 8-13 12-21 12s-15-4-21-12c0-8 8-17 21-17z" fill="#F7DDB8"/><circle cx="35" cy="48" r="15.5" fill="#FFF6E6"/><circle cx="65" cy="48" r="15.5" fill="#FFF6E6"/>${eyes(37, 63, 48, 7)}<path d="M45 57h10l-5 9z" fill="#F5A623" stroke="#F5A623" stroke-width="3" stroke-linejoin="round"/><path d="M42 77q4 4 8 0q4 4 8 0" fill="none" stroke="#B7794B" stroke-width="2.6" stroke-linecap="round"/>`],
  panda: ['פנדה', `<circle cx="22" cy="28" r="13" fill="#46343A"/><circle cx="78" cy="28" r="13" fill="#46343A"/><ellipse cx="50" cy="56" rx="36" ry="32" fill="#FFFDF8" stroke="#E9DCCD" stroke-width="2"/><ellipse cx="34" cy="53" rx="10" ry="12.5" transform="rotate(24 34 53)" fill="#46343A"/><ellipse cx="66" cy="53" rx="10" ry="12.5" transform="rotate(-24 66 53)" fill="#46343A"/><circle cx="35" cy="52" r="5" fill="#fff"/><circle cx="65" cy="52" r="5" fill="#fff"/><circle cx="36" cy="53" r="3" fill="${INK}"/><circle cx="64" cy="53" r="3" fill="${INK}"/>${blush(23, 77, 69)}<ellipse cx="50" cy="66" rx="5.5" ry="4" fill="${INK}"/>${smile(74, 6)}`],
  bunny: ['ארנבת', `<path d="M36 44C24 34 20 8 30 6s16 20 15 34zM64 44c12-10 16-36 6-38S54 26 55 40z" fill="#FFF3E4" stroke="#EBCDB4" stroke-width="2.4"/><path d="M36 36c-6-8-8-22-4-23s8 12 8 22zM64 36c6-8 8-22 4-23s-8 12-8 22z" fill="#F9B4AC"/><ellipse cx="50" cy="63" rx="31" ry="27" fill="#FFF3E4" stroke="#EBCDB4" stroke-width="2.4"/>${eyes(37, 63, 60)}${blush(28, 72, 71)}<path d="M46 67h8l-4 4.5z" fill="#E9798A" stroke="#E9798A" stroke-width="2.6" stroke-linejoin="round"/><path d="M46 77h8v6a4 4 0 0 1-8 0z" fill="#fff" stroke="#D9BBA4" stroke-width="1.8"/>${smile(75, 6)}`],
  frog: ['צפרדעה', `<circle cx="29" cy="31" r="15" fill="#58B368"/><circle cx="71" cy="31" r="15" fill="#58B368"/><path d="M50 32c24 0 38 13 38 29 0 15-16 26-38 26S12 76 12 61c0-16 14-29 38-29z" fill="#6CC77B"/><path d="M50 60c17 0 28 6 28 11 0 8-12 14-28 14s-28-6-28-14c0-5 11-11 28-11z" fill="#D9F3C8"/><circle cx="29" cy="30" r="10" fill="#fff"/><circle cx="71" cy="30" r="10" fill="#fff"/>${eyes(30, 70, 31, 5.6)}${blush(21, 79, 57)}<path d="M33 61q17 14 34 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`],
} as const;
export type AvatarId = keyof typeof AVATAR_ART;
export const AVATARS = Object.keys(AVATAR_ART) as AvatarId[];
export const avatarName = (id: AvatarId) => AVATAR_ART[id][0];
export const avatar = (id: AvatarId, size = 56) =>
  `<svg class="avatar" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${AVATAR_ART[id][1]}</svg>`;

const STAR = 'M50 8c3 0 6 2 7.5 5l10 20 22 3.2c7 1 9.5 9 4.5 14L78 65.5l3.8 22c1.2 6.5-6 11.5-11.8 8.5L50 85.5 30 96c-5.8 3-13-2-11.8-8.5l3.8-22L6 50.2c-5-5-2.5-13 4.5-14l22-3.2 10-20C44 10 47 8 50 8z';
/** The star friend who reacts to answers. */
export const starFriend = (mood: 'happy' | 'thinking', size = 64) => `<svg class="friend" viewBox="0 0 100 104" width="${size}" height="${size}" aria-hidden="true"><path d="${STAR}" fill="#FFC94D" stroke="#E39A1B" stroke-width="4" stroke-linejoin="round"/>${eyes(39, 61, 52)}${blush(30, 70, 61)}${mood === 'happy' ? '<path d="M41 61q9 12 18 0z" fill="#8C2F1B" stroke="#3A2418" stroke-width="2.6" stroke-linejoin="round"/>' : smile(63, 5)}</svg>`;
export const star = (on: boolean, size = 64) => `<svg viewBox="0 0 100 104" width="${size}" height="${size}" aria-hidden="true"><path d="${STAR}" ${on ? 'fill="#FFC94D" stroke="#E39A1B"' : 'fill="var(--line)" stroke="var(--line)"'} stroke-width="4" stroke-linejoin="round"/></svg>`;

const STICKER_ART = {
  pizza: ['אלופת השברים', '#FFD9C9', '<path d="M50 80L25 35c15-10 35-10 50 0z" fill="#FFD166" stroke="#C9782B" stroke-width="3" stroke-linejoin="round"/><path d="M22 36c17-13 39-13 56 0" fill="none" stroke="#C9782B" stroke-width="8" stroke-linecap="round"/><circle cx="42" cy="46" r="5.5" fill="#D9472B"/><circle cx="58" cy="47" r="5.5" fill="#D9472B"/><circle cx="50" cy="62" r="5" fill="#D9472B"/>'],
  rocket: ['טסה על פעולות', '#D5E8FB', '<path d="M38 66l-9 13 14-4zM62 66l9 13-14-4z" fill="#E2663B"/><path d="M50 18c13 10 16 28 12 50H38c-4-22-1-40 12-50z" fill="#FFFDF8" stroke="#4A6A8C" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="42" r="7.5" fill="#7CC4F0" stroke="#4A6A8C" stroke-width="3"/><path d="M43 71h14l-7 14z" fill="#FFB83D"/>'],
  kite: ['חוקרת צורות', '#D3F2E7', '<path d="M50 18l22 26-22 32-22-32z" fill="#F28B63" stroke="#A34321" stroke-width="3" stroke-linejoin="round"/><path d="M50 18v58M28 44h44" stroke="#A34321" stroke-width="2.5"/><path d="M50 76c-6 6 8 8 0 14" fill="none" stroke="#A34321" stroke-width="3" stroke-linecap="round"/>'],
  crown: ['מלכת הכפל', '#FFEBC2', '<path d="M24 70l-5-36 17 13 14-22 14 22 17-13-5 36z" fill="#FFC94D" stroke="#C98612" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="58" r="4.5" fill="#D9472B"/><circle cx="35" cy="60" r="3.5" fill="#2F9E83"/><circle cx="65" cy="60" r="3.5" fill="#2F9E83"/>'],
  lens: ['בלשית הנתונים', '#F0E3F8', '<path d="M61 62l16 17" stroke="#5A3178" stroke-width="9" stroke-linecap="round"/><circle cx="46" cy="44" r="23" fill="#FFFDF8" stroke="#7A4A9E" stroke-width="5"/><path d="M46 44V27a17 17 0 0 1 17 17z" fill="#F28B63"/><path d="M46 44h17a17 17 0 0 1-29 12z" fill="#FFC94D"/><path d="M46 44L34 56a17 17 0 0 1 12-29z" fill="#7CCFB6"/>'],
  tower: ['בונה מספרים', '#D5E8FB', '<g stroke="#4A6A8C" stroke-width="3" stroke-linejoin="round"><path d="M24 62h52v16H24z" fill="#7CC4F0"/><path d="M31 46h38v16H31z" fill="#FFC94D"/><path d="M38 30h24v16H38z" fill="#F28B63"/></g><path d="M50 30V15" stroke="#4A6A8C" stroke-width="3" stroke-linecap="round"/><path d="M50 15l15 5-15 6z" fill="#D9472B"/>'],
  scales: ['שוקלת מספרים', '#FFEBC2', '<path d="M50 22v52M35 77h30M24 36l52-8" fill="none" stroke="#8A5A1C" stroke-width="4.5" stroke-linecap="round"/><path d="M24 36l-9 20M24 36l9 20M76 28l-9 20M76 28l9 20" stroke="#8A5A1C" stroke-width="2.4"/><path d="M12 56h24a12 11 0 0 1-24 0z" fill="#F28B63"/><path d="M64 48h24a12 11 0 0 1-24 0z" fill="#5FBFA0"/><circle cx="50" cy="22" r="5" fill="#FFC94D" stroke="#8A5A1C" stroke-width="2.5"/>'],
  balloon: ['מרחפת בחישובים', '#D3F2E7', '<path d="M50 16c16 0 25 11 25 24 0 12-10 19-17 26H42c-7-7-17-14-17-26 0-13 9-24 25-24z" fill="#F28B63"/><path d="M50 16c8 0 11 11 11 24 0 12-4 19-6 26H45c-2-7-6-14-6-26 0-13 3-24 11-24z" fill="#FFD166"/><path d="M43 66l2 8M57 66l-2 8" stroke="#8A5A1C" stroke-width="2.4"/><path d="M42 74h16l-2 11H44z" fill="#B9773A"/>'],
  ladder: ['מטפסת במאונך', '#FFD9C9', '<path d="M36 82l5-60M64 82l-5-60M37 70h26M38 57h24M39 44h22M40 31h20" fill="none" stroke="#A9622B" stroke-width="5" stroke-linecap="round"/><path d="M72 20l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#FFC94D" stroke="#C98612" stroke-width="2" stroke-linejoin="round"/>'],
  fan: ['מניפת הזוויות', '#F0E3F8', '<g stroke="#5A3178" stroke-width="2.6" stroke-linejoin="round"><path d="M50 76L15 47a45 45 0 0 1 17-18z" fill="#F28B63"/><path d="M50 76L32 29a45 45 0 0 1 18-5z" fill="#FFC94D"/><path d="M50 76V24a45 45 0 0 1 18 5z" fill="#7CCFB6"/><path d="M50 76l18-47a45 45 0 0 1 17 18z" fill="#A491CC"/></g><circle cx="50" cy="76" r="5" fill="#5A3178"/>'],
  cubes: ['בונה מאותיות', '#FFD9C9', '<g stroke="#8A5A1C" stroke-width="3" stroke-linejoin="round"><path d="M22 50h27v27H22z" fill="#7CC4F0"/><path d="M51 50h27v27H51z" fill="#FFC94D"/><path d="M36 22h28v28H36z" fill="#F28B63"/></g><g fill="none" stroke="#43291C" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M44 44l6-16 6 16M46.5 38h7"/><path d="M31 56v15M31 56h5a3.6 3.6 0 0 1 0 7h-5h6a4 4 0 0 1 0 8h-6"/><path d="M58 57h13M64.5 57v14"/></g>'],
  chest: ['תיבת אוצר של מילים', '#D5E8FB', '<g stroke="#6B3F1C" stroke-width="3" stroke-linejoin="round"><path d="M22 48h56v28H22z" fill="#B9773A"/><path d="M22 48c0-28 56-28 56 0z" fill="#D9954F"/><path d="M44 43h12v14H44z" fill="#FFC94D"/></g><circle cx="50" cy="49" r="2.6" fill="#6B3F1C"/><path d="M30 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM71 18l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#FFC94D"/>'],
  headphones: ['אוזן קשבת', '#F0E3F8', '<path d="M24 58V50a26 26 0 0 1 52 0v8" fill="none" stroke="#5A3178" stroke-width="7" stroke-linecap="round"/><g fill="#F28B63" stroke="#5A3178" stroke-width="3"><rect x="17" y="52" width="16" height="25" rx="7"/><rect x="67" y="52" width="16" height="25" rx="7"/></g><path d="M47 70V48l13-3v21" fill="none" stroke="#2F9E83" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="43.5" cy="70" r="4.5" fill="#2F9E83"/><circle cx="56.5" cy="66" r="4.5" fill="#2F9E83"/>'],
  bubble: ['מדברת במשפטים', '#D3F2E7', '<path d="M24 26h52a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8H50L36 80V66H24a8 8 0 0 1-8-8V34a8 8 0 0 1 8-8z" fill="#FFFDF8" stroke="#2F7A66" stroke-width="3.5" stroke-linejoin="round"/><g stroke-width="6" stroke-linecap="round"><path d="M27 40h14" stroke="#F28B63"/><path d="M51 40h22" stroke="#7CC4F0"/><path d="M27 53h26" stroke="#FFC94D"/><path d="M63 53h10" stroke="#A491CC"/></g>'],
  pencil: ['כותבת באנגלית', '#FFEBC2', '<g stroke="#8A5A1C" stroke-width="3" stroke-linejoin="round"><path d="M66 18l14 14-42 42-19 5 5-19z" fill="#FFC94D"/><path d="M66 18l14 14-8 8-14-14z" fill="#F28B63"/><path d="M24 60l14 14-19 5z" fill="#FFF3E4"/></g><path d="M19 79l7-2-5-5z" fill="#43291C"/><path d="M52 80q7-7 13 0t14 0" fill="none" stroke="#5B86B5" stroke-width="4" stroke-linecap="round"/>'],
  bee: ['דבורת ה-be', '#FFEBC2', '<g fill="#DDF0FB" stroke="#5B86B5" stroke-width="2.5"><ellipse cx="40" cy="33" rx="10" ry="16" transform="rotate(-24 40 33)"/><ellipse cx="59" cy="32" rx="10" ry="16" transform="rotate(18 59 32)"/></g><ellipse cx="49" cy="57" rx="27" ry="18" fill="#FFC94D" stroke="#43291C" stroke-width="3"/><path d="M45 40v34M58 41v32" stroke="#43291C" stroke-width="7"/><path d="M76 57l9 1-9 5z" fill="#43291C"/><circle cx="32" cy="53" r="3" fill="#43291C"/><path d="M29 62q4 4 8 1M28 41l-6-9M34 39l-2-10" fill="none" stroke="#43291C" stroke-width="2.8" stroke-linecap="round"/>'],
  backpack: ['יש לי, יש לה', '#D5E8FB', '<path d="M39 28v-4a11 9 0 0 1 22 0v4" fill="none" stroke="#7A2C10" stroke-width="5"/><g stroke="#7A2C10" stroke-width="3" stroke-linejoin="round"><path d="M26 46c0-26 48-26 48 0v28a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6z" fill="#F28B63"/><path d="M34 56h32v18H34z" fill="#FFC94D"/><path d="M36 42h28" stroke-linecap="round"/></g><path d="M50 56v8" stroke="#7A2C10" stroke-width="4" stroke-linecap="round"/>'],
  umbrella: ['אומרת לא באנגלית', '#D3F2E7', '<path d="M50 44v28a7 7 0 0 1-14 0" fill="none" stroke="#5A3178" stroke-width="4.5" stroke-linecap="round"/><g stroke="#5A3178" stroke-width="3" stroke-linejoin="round"><path d="M18 50a32 30 0 0 1 64 0q-8-8-16 0-8-8-16 0-8-8-16 0-8-8-16 0z" fill="#A491CC"/><path d="M34 50q2-22 16-30 14 8 16 30-8-8-16 0-8-8-16 0z" fill="#F28B63"/></g><path d="M50 20v-5" stroke="#5A3178" stroke-width="4" stroke-linecap="round"/><g fill="#7CC4F0"><path d="M70 62q6 8 0 11-6-3 0-11zM80 70q5 7 0 9-5-2 0-9z"/></g>'],
  key: ['מפתח השאלות', '#FFD9C9', '<g fill="none" stroke="#8A5A1C" stroke-width="13" stroke-linecap="round"><path d="M52 56l22 22M66 70l7-7"/><circle cx="40" cy="42" r="16"/></g><g fill="none" stroke="#FFC94D" stroke-width="7.5" stroke-linecap="round"><path d="M52 56l22 22M66 70l7-7"/><circle cx="40" cy="42" r="16"/></g><path d="M36 38a4.5 4.5 0 1 1 6 4.500q-2 1-2 3" fill="none" stroke="#8A5A1C" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="50" r="1.9" fill="#8A5A1C"/>'],
  puzzle: ['מרכיבת משפטים', '#F0E3F8', '<g stroke="#43291C" stroke-width="3" stroke-linejoin="round"><path d="M18 36h28v9a6 6 0 1 1 0 12v11H18z" fill="#7CCFB6"/><path d="M54 36h28v32H54V57a6 6 0 1 0 0-12z" fill="#F28B63"/></g><path d="M26 28l-3-7M50 26v-8M74 28l3-7" stroke="#FFC94D" stroke-width="4.5" stroke-linecap="round"/>'],
} as const;
export type StickerId = keyof typeof STICKER_ART;
export const STICKERS = Object.keys(STICKER_ART) as StickerId[];
export const stickerName = (id: StickerId) => STICKER_ART[id][0];
export function sticker(id: StickerId, size = 72): string {
  const edge = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    return `<circle cx="${(50 + 38 * Math.cos(a)).toFixed(1)}" cy="${(50 + 38 * Math.sin(a)).toFixed(1)}" r="11"/>`;
  }).join('');
  return `<svg class="sticker" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><g fill="#FFFDF8">${edge}<circle cx="50" cy="50" r="42"/></g><circle cx="50" cy="50" r="39" fill="${STICKER_ART[id][1]}"/>${STICKER_ART[id][2]}</svg>`;
}

const line = (d: string, size = 24) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icon = {
  close: line('<path d="M6 6l12 12M18 6L6 18"/>'),
  /** Forward is to the left in Hebrew. */
  next: line('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  back: line('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  erase: line('<path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7zM12 9.5l5 5M17 9.5l-5 5"/>'),
  bulb: line('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5.9 1.2.9 2h5.4c0-.8.3-1.5.9-2A6 6 0 0 0 12 3z"/>'),
  sound: line('<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
  share: line('<path d="M12 15V4M8 7.5L12 3.5l4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/>'),
  fix: line('<path d="M4 20l1-4L16 5a2.1 2.1 0 0 1 3 3L8 19zM14 7l3 3"/>'),
  pencil: line('<path d="M4 20l1-4L16 5a2.1 2.1 0 0 1 3 3L8 19z"/>', 18),
  list: line('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'),
  map: line('<path d="M3.5 6.5L9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20zM9 4v13.5M15 6.5V20"/>'),
  move: line('<path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/>'),
  flash: line('<path d="M13 3L5 13.5h6L10 21l9-11h-6z"/>'),
  paper: line('<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>', 30),
  peak: line('<path d="M2.5 19.5L9.5 7l4 7 2-3 6 8.5zM9.5 7V3l4 1.5-4 1.5"/>', 30),
  sun: line('<circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>', 20),
};

/** The way to the test: one stop per skill, filled when mastered. Runs right to left. */
export function trail(total: number, done: number, who: AvatarId): string {
  const P = [[318, 128], [235, 172], [175, 46], [48, 62]] as const;
  const at = (t: number) => [0, 1].map((k) => (1 - t) ** 3 * P[0][k as 0 | 1] + 3 * (1 - t) ** 2 * t * P[1][k as 0 | 1] + 3 * (1 - t) * t * t * P[2][k as 0 | 1] + t ** 3 * P[3][k as 0 | 1]) as [number, number];
  const d = `M${P[0].join(' ')}C${P.slice(1).map((p) => p.join(' ')).join(' ')}`;
  const stops = Array.from({ length: total }, (_, i) => {
    const [x, y] = at(0.04 + (0.88 * i) / Math.max(1, total - 1)), on = i < done;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="${on ? '#FFC94D' : 'var(--post)'}" stroke="${on ? '#C98612' : 'var(--muted)'}" stroke-width="2"/>`;
  }).join('');
  const [ax, ay] = at(0.04 + (0.88 * Math.min(done, total - 1)) / Math.max(1, total - 1));
  const [fx, fy] = at(1);
  return `<svg class="trail" viewBox="0 0 340 160" role="img" aria-label="הדרך למבחן: ${done} מתוך ${total} נושאים" preserveAspectRatio="xMidYMax slice">
    <rect width="340" height="160" fill="var(--sky)"/><circle cx="276" cy="36" r="17" fill="var(--sun)"/>
    <path d="M0 92c40-44 84-44 128-12s86 20 128-8 62-20 84-4v92H0z" fill="var(--hill-far)"/>
    <path d="M0 74c36-26 84-20 118 12s78 40 122 22 74-14 100-2v54H0z" fill="var(--hill-mid)"/>
    <path d="M0 132c60-20 116 12 176 8s110-26 164-10v30H0z" fill="var(--hill-near)"/>
    <path d="${d}" fill="none" stroke="var(--trail)" stroke-width="17" stroke-linecap="round"/>${stops}
    <path d="M${fx} ${fy - 2}v-34" stroke="#7A4A2A" stroke-width="3.5" stroke-linecap="round"/><path d="M${fx} ${fy - 36}l-25 8 25 9z" fill="#E2663B" stroke="#E2663B" stroke-width="2" stroke-linejoin="round"/>
    <g transform="translate(${(ax - 19).toFixed(1)} ${(ay - 45).toFixed(1)})"><g class="walker"><circle cx="19" cy="19" r="20" fill="var(--card)"/><path d="M13 37l6 7 6-7z" fill="var(--card)"/><svg x="2" y="2" width="34" height="34" viewBox="0 0 100 100">${AVATAR_ART[who][1]}</svg></g></g></svg>`;
}
