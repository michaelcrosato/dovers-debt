# D10 polish review: brief

You are a fresh reviewer. You have not seen how this game was made and must not read its code (`drover/`, `my-3d2dge*.js`,
`build/`, `tests/`), its plan or its notes, except the files named below. Score *Drover's Debt*, an original western
that runs in the browser, on the polish rubric from the artifacts and the running page. Be strict: a score is earned by
what you can see in the evidence, not by what the files claim.

**The rubric** (each item 0, 1 or 2; the game passes at 16 of 20 with no item at 0):

1. **The first minute is clear**: from the title, a new player knows what to do and how.
2. **Rider and horse read as weighty, with no foot slide.**
3. **Gun feedback**: a shot feels like a shot (the view's kick, the body's recoil, smoke and flash, the hit's reaction,
   the marker, the sound asked for).
4. **World composition**: the places, the light, the land read well at three times of day.
5. **Interface consistency** in three window shapes and three test languages (no text cut off, right to left where due).
6. **People react believably** (to greetings, to a gun, to a crime, to the clock).
7. **Every action sounds**, judged from the sound map and the check that each action asks for its sound (nobody can
   hear it here: say so).
8. **Prompts show the right glyphs** (the player's own key or the pad's own button).
9. **Stability** (errors, crashes, soaks, the verify run).
10. **Performance** (the measured numbers against the budgets given in the perf evidence).

**What you may read and run**
- `evidence/anim/README.md` and the strips it links (footfalls and the planted-foot drift, the mount and the fights).
- `evidence/g5/landmarks.png` (eleven places at three hours), `evidence/g5/play.png` (play views).
- `evidence/shapes/*.png` (four window shapes: play, and the journal open at each) and `evidence/lines/*.png` (the three
  test languages: en-XA, zh-XC, ar-XB; the title, play, and the journal).
- `notes/sound-map.md` and `evidence/p8/sounds.txt`.
- `evidence/p8/pad-prompts.png` (a DualSense in use) and the `S14` lines of `evidence/verify/last-only.txt` (keys,
  rebinding, pad glyphs: every check is written out).
- the systems' proofs in `evidence/verify/last-only.txt` (S7 focus verbs, S8 the law and S12 the town's day are the
  people's reactions; every check is written out), `evidence/p8/soak.txt` (the 20-minute soak on this build; it may
  still be running when you start, so read it last; `evidence/g4/soak.txt` is yesterday's), `evidence/g6/storybot.txt`
  (the story stage: it may be rewritten while you work, by a run in progress; read it last too), `evidence/g6/playtest.md`.
- `evidence/g5/perf.txt` and `evidence/perf.json` (the measured numbers and the budgets they are held to).
- `evidence/verify/last-only.txt` (the latest verify run of eight stages: unit, systems, modes, lines, shapes, ip,
  catalogue, covers; the story, perf and session stages run on their own).
- The running page: `node build/playtest.mjs steps.json --out tmp/review/01 --port 8763 --profile tmp/review-profile` (always with that port and profile: another tester uses the defaults) plays the Story from the title by key
  presses and returns screenshots and the words on screen (read the comment at the top of `build/playtest.mjs` for the
  step format; use `{ "new": true }` to start). Play at least the first two minutes from the title. Shoot something.
  Greet someone in Tallow Springs if you can get there.

**Write** `evidence/p8/review-polish.md`: a table of the ten items with each score and the evidence for it (file
names, screenshot names), every defect you saw (where and how to see it again), and a last line
`POLISH: <total>/20, lowest <n>`.
