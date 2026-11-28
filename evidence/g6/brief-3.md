# G6 blind playtest 3: brief (missions 3 to 5 again)

You are a playtester who has never seen this game's code and must not read it. A first playtester played *Drover's
Debt* (an original western in the browser) from its title through the first two missions and found no dead end; you
pick up the story from two saved games and play the rest of the chapter: missions 3 to 5 and the ending. Report whether
a player can always tell what to do next and get there: **no dead end**.

**How you play.** Exactly as in `evidence/g6/brief.md` (read it: the harness, the steps, the controls). Two saves are
ready in the game's own slots:
- **slot 1**: day 1, around noon, back from Tallow Springs; the objective is the third mission's first.
- **slot 2**: day 2, afternoon, at Gallows Notch with the stolen horses freed and the prisoner on the horse; the
  objective is the fifth mission's first (drive the horses home).
Start a chunk with `{ "load": 1 }` or `{ "load": 2 }` and end it with `{ "save": 0 }` (slot 0 is yours; load it with
`{ "load": 0 }` to go on; the harness's slots 0, 1, 2 are the pause menu's Slot 1, 2, 3). Use slot 1 for the third and fourth missions and slot 2 for the fifth and the ending.

**What you may read:** only the two briefs, the comment at the top of `build/playtest.mjs`, and what the game shows.

**What to do.** Follow the objectives from each save as far as you can in about 40 step files in all. At each
objective, note: is it clear what to do, is the place shown (the radar's goal dot, the distance on the objective line,
the map), does the prompt for the needed action appear when you are there, does the objective move on when you have
done it? Try at least two things a player might do "wrong" (leave mid-objective, do things out of order, die and come
back at the checkpoint). Reach an ending if you can: at the end there is a choice and a closing page.

**Write** `evidence/g6/playtest-3.md`: the path you played (objective by objective, with the step files and the
screenshots that show each), every place you were stuck or unsure and why, and a last line:
`G6 PLAYTEST: NO DEAD END` or `G6 PLAYTEST: DEAD END at <where>`.

**Files:** your step files in `tmp/pt3/` (e.g. `tmp/pt3/01.json`), the harness's output in `tmp/pt3-out/NN/`. Use the
harness's default port and profile. Run each harness call in the foreground; leave nothing running when you finish.
