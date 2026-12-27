# tirgul

A static home-study site: exams and short practice rounds for upcoming school tests. Hebrew UI, no server, no accounts, works offline. Live at https://mushsa.github.io/tirgul/.

- `src/engine/` question model, grading, no-repeat exam building
- `src/storage/` saved progress per pupil, export and import, reading what the old site left on the device
- `src/app/` the screens, the address after `#` that picks one, and what they share
- `src/ui/` design tokens and rendering
- `content/` question kinds, one folder per school test, `shared/` for the question bank; `content/index.ts` lists them, oldest first; `content/approved.json` lists the kinds the owner approved
- `legacy/` the previous pages, published unchanged at the site root
- `tools/` build steps, privacy scan, dev harness
- `content/shared/*/basics.ts` questions for quick practice and the skills on the map
- `design/bank.html` dev only: shows every question kind with its answer; `?only=new` shows only the kinds made for quick practice

A new school test starts with the `new-test` skill in Claude Code: `/new-test`. The site shows the nearest test that is still ahead.

The new app is published under `/tirgul/next/` until it replaces the old pages.

## Commands

| Command | What it does |
|---|---|
| `npm ci` then `npx playwright install chromium-headless-shell webkit` | Setup. Also turns on the push guard |
| `npm run dev` | Dev server |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves `dist/` at http://localhost:4310/tirgul/next/ |
| `npm run intake -- inbox/<folder>` | Turns scans and photos into upright pages in order, on this Mac only |
| `npm run new-test -- <grade> <subject> <name> --title "…"` | An empty school test, last in the list |
| `npm run review -- [test id]` | One page with every question kind that waits for the owner: `tools/out/review.html` |
| `npm run approve -- <test id> all` | Writes down that the owner approved them |
| `npm run voice` | Records the English sentences with a local voice, on the owner's Mac only. See `tools/voice/README.md` |
| `npm run capacity` | How many full exams each test holds before its questions run out |
| `npm run legacy-data` | Rebuilds the list that converts progress saved by the old site. Only needed if `legacy/` changes |
| `npx tsx tools/shots.ts <folder>` | Pictures of every screen with example progress. Needs `npm run preview` |
| `npm test` | Build and all five gates |

## The five gates

1. `gate:kinds`: every kind over 3,000 seeds; at least 30 versions each, unless marked `small` with a reason. `parity.test.ts` proves that every ported kind equals the old site's.
2. `gate:exams`: 40 exams in a row per level: a question returns only when nothing new is left. A test that is not `short` must give 15 full exams. Also scoring and storage.
3. `gate:browser`: math runs left to right, measured by glyph position in Chromium and WebKit.
4. `gate:browser`: no overflow at 375 px; also whole exams and practice rounds on the built site, moving progress, contrast, offline use and the old addresses.
5. `gate:privacy`: no personal details in the site, the source or outgoing commits.

Gate 5 reads names from `private/forbidden.txt`, which is git-ignored and exists only on the owner's computer. The push guard runs it before every push. CI has no list, so there it checks general patterns only.

Fonts: Rubik and Fredoka, SIL Open Font License (`public/licenses/`).
