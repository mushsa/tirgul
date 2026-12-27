# Working on this repo

- Answer the owner in Hebrew. Code, comments, commits and docs are in English. All text the children see is Hebrew, plain spelling, no nikud, feminine address.
- This repo is public. Never commit names or details of the children, family, school or teachers. Pupils are `g5` and `g3`. `inbox/`, `private/` and `PROJECT_BRIEF.md` stay local; read the brief when it is there.
- Never bypass the push guard (`--no-verify`). A push to `main` deploys the live site: ask the owner first.
- Plan each milestone and get the owner's go before building.
- A question that already appeared must not come back. Do not weaken this rule or its check.
- Every math run goes through `ltr()` / `frac()`. One exercise is one run: `ltr(\`${frac(1, 2)} ? ${frac(3, 4)}\`)`, not three runs in a row. Do not put `:` between two numbers as punctuation, it reads as division.
- Never change the id of a published kind, or the order of its random calls: saved exams and the no-repeat history rebuild questions from them. New ideas get a new kind.
- `basics` are for quick practice only and never enter an exam. No basic kind may give an exercise that another kind already gives (`tests/kinds.test.ts` checks): share the kind between skills with `only` instead. Never change the id of a published skill.
- English sound comes from recordings in `public/voice/`, made by `npm run voice` on the owner's Mac. After any change to an English sentence run it again. Nothing plays before a tap.
- Two English runs side by side are one run: `eo(\`${a} ${b}\`)`, not two. Hebrew order would flip them.
- Ported English kinds keep their ids; the new ones start with `h` (g3) and `n` (g5) and are built from the word lists in `common.ts` / `data.ts`.
- Stars once earned stay on the map. The rules are in `src/engine/skills.ts`.
- The nickname lives only in `tirgul:me` (`src/storage/me.ts`). It must never reach the saved progress, an export or the share text.
- One main button (`.btn.primary`) per screen, everything tappable at least 48 px.
- Division is written `:`. No timers, no pressure language.
- `legacy/` is published unchanged at the site root; the girls have those links. Edits there come only from the old project's build.
- Run `npm test` before saying something is done.
