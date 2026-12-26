# tirgul

A static home-study site: exams and short practice rounds for upcoming school tests. Hebrew UI, no server, no accounts, works offline. Live at https://mushsa.github.io/tirgul/.

- `src/engine/` question model, grading, no-repeat exam building
- `src/ui/` design tokens and rendering
- `content/` question kinds, one folder per school test; `content/index.ts` lists what the checks cover
- `legacy/` the previous pages, published unchanged at the site root
- `tools/` build steps, privacy scan, dev harness
- `design/` screen designs, dev only

The new app is published under `/tirgul/next/` until it replaces the old pages.

## Commands

| Command | What it does |
|---|---|
| `npm ci` then `npx playwright install chromium-headless-shell webkit` | Setup. Also turns on the push guard |
| `npm run dev` | Dev server |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves `dist/` at http://localhost:4310/tirgul/next/ |
| `npm test` | Build and all five gates |

## The five gates

1. `gate:kinds`: every kind over 3,000 seeds; at least 30 versions each.
2. `gate:exams`: 40 exams in a row per level with zero repeats, quotas and order.
3. `gate:browser`: math runs left to right, measured by glyph position in Chromium and WebKit.
4. `gate:browser`: no overflow at 375 px; also contrast, offline use and the old addresses.
5. `gate:privacy`: no personal details in the site, the source or outgoing commits.

Gate 5 reads names from `private/forbidden.txt`, which is git-ignored and exists only on the owner's computer. The push guard runs it before every push. CI has no list, so there it checks general patterns only.

Fonts: Rubik and Fredoka, SIL Open Font License (`public/licenses/`).
