# G6 blind playtest: brief

You are a playtester who has never seen this game's code and must not read it. Play *Drover's Debt* (an original
western in the browser) from its title screen as a player would, and report whether a player can always tell what to
do next and get there: **no dead end**.

**How you play.** The game runs in a headless browser, driven by `node build/playtest.mjs steps.json`. You write the
steps: keys held for some seconds of play, single key presses, turning the view, waits, screenshots, and saves (see
the comment at the top of `build/playtest.mjs` for the step list). Each screenshot comes back with the words on screen
(the objective at the top left, the prompts at the bottom, who is speaking and what they say, the money line, any open
panel). Play in chunks: end a chunk with `{ "save": 1 }` and start the next with `{ "load": 1 }`.

**The controls** (the game's own controls screen lists them too): W A S D move, Shift run (in the saddle: spur), E use
(talk, mount, get down, the prompt's action; hold for held actions), right mouse aim (`{"aim": true}` / `{"aim": false}`; aimed at a person or a horse: focus and their verbs),
left mouse fire (`{"fire": true}`), turn the view with `{"turn": 0.5}`, Q Hush, R reload (focused on the horse: feed), G the second verb (on the horse:
brush), V hold to read sign (a step `{"hold": ["KeyV"], "for": 2, "shot": "name"}` takes its picture while held), H whistle for the horse, C crouch, Tab hold for the weapon wheel (A or D step round it while held; let go to take that weapon), Space jump, F a blow (fists or the knife), B walk, T the riding camera (with a waypoint it rides there by
itself), M the map (pick a place: the waypoint), J the journal, I the satchel, Esc pause.

**What you may read:** only what the game shows. Not the repository's code, notes, tests or evidence.

**What to do.** Start a new game and follow the objectives through as much of the chapter as you can in about 40
steps files. At each objective, note: is it clear what to do, is the place shown (the waypoint on the radar and the
map), does the prompt for the needed action appear when you are there, and does the objective move on when you have
done it? Try at least two things a player might do "wrong": leave the area mid-objective, do a later step first, ride
off somewhere else and come back, die (the game should put you back at a checkpoint).

**Write** `evidence/g6/playtest.md`: the path you played (objective by objective, with the step files' names and the
screenshots that show each), every place you were stuck or unsure and why, and a last line: `G6 PLAYTEST: NO DEAD END`
or `G6 PLAYTEST: DEAD END at <where>`.
