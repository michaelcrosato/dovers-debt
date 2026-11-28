# D10 polish review: Drover's Debt

A fresh reviewer, 2026-11-12. I read only the files the brief names and the top comment of `build/playtest.mjs`. I
played the Story from the title through the harness on port 8763 with the profile `tmp/review-profile`. Step files
are `tmp/review/NN.json`, and their screenshots and HUD words are in `tmp/review/out-NN/`. There were 17 runs: 16
finished with "no page errors", and run 16 was stopped by my own time limit after its 14th shot. Run 17 is one
continuous stretch from New Game: the clock went from 06:10 to 08:41, about 2 min 6 s of play. In it Jo greets,
whistles, sprints out of camp into a canyon in the rain and waits there. I looked at every image I cite. Nobody can
hear the game here, so item 7 is judged only from the sound map and the check that each action asks for its sound.

The evidence changed while I worked. `evidence/verify/last-only.txt` and `evidence/g6/storybot.txt` were rewritten
three times: an 8-stage run at 12:49Z, a failing story-only run at 13:42Z and a passing story-only run at 14:25Z.
`notes/sound-map.md` was edited at 14:21Z. The scores below use the files as they stood at 14:25Z, and I give times
where it matters.

## Scores

| # | Item | Score | Evidence |
|---|---|---|---|
| 1 | The first minute is clear | 1 | **Good:** the title (`out-01/00-title.png`) puts Story first and marks it "this edition". New Game opens on a key-named objective, "Get up and walk about (W)" (`out-01/01-start.png`). Two seconds of W move it on to "Greet Hattie, Sid and Amos Calder: aim at them with Right click, then E". Focus shows a name tag and keycap prompts, "E Greet Ruth Calder / G Antagonize" (`out-03/01-aim-a.png`, `out-06/03-greet.png`). **Bad:** doing what the objective asks is hard. Six people stand in camp with no names over their heads, and the radar does not say which of them are the three. Focus takes whoever is nearest the reticle, usually Ruth Calder at the fire or Pete Gale. Across 16 runs I reached "1 of 3" or "2 of 3" and never "3 of 3" (`out-04`, `out-05`, `out-07`, `out-09`, `out-17/01-greet.png`). With nobody in the cone, the same right click draws the revolver on the camp instead (`out-14/00-aim.png`, `out-15/00-aim-amos.png`). After an aim is let go the view often tips up to the sky, so the next aim finds nobody (defect 3). The G6 playtest needed 11 step files for this one objective. |
| 2 | Rider and horse weighty, no foot slide | 2 | `evidence/anim/README.md` measures 0.000 planted-foot drift in every set with footfalls: horse, rider, person, pronghorn, wolf, coyote and dog. The only slide is the deliberate one in horse/skid. The strips agree with it. `horse-walk.png` and `rider-trot.png` show diagonal pairs with flexed knees and planted hooves. `horse-gallop.png` has full extension and a suspension phase. `person-mount.png` shows a mount from the horse's near side: foot to the stirrup, swing, sit. `person-dismount.png` reverses it, and `person-walk.png` heel-strikes cleanly. The weaknesses are small. At the gallop (`rider-gallop.png`) the rider sits bolt upright and barely bobs. The mount goes from stirrup to seat in about 0.2 s. Some footfall labels in the README contradict their own numbers (defect 12). |
| 3 | Gun feedback | 2 | **Strips:** `fight-revolver.png` frames 3 and 14–15 show a muzzle flash and a smoke puff that drifts and lingers. The view kicks: the framing jumps between frames 2 and 3. The arm rises in recoil, and a circle-and-cross hit marker sits on the target, who staggers in frames 19–20 and falls in 24–29. `fight-shotgun.png`, `fight-repeater.png` and `fight-revolver-mounted.png` show the same. **Live:** two revolver shots (`out-14/02-fire-0.2.png`, `04-fire2.png`) give a muzzle smoke puff, a dust puff where the round lands and a raised arm. The count goes 6 → 5 → 4 / 24, and Amos calls "Easy with that iron, Jo!". **Sound:** every sound a shot asks for passes in `sounds.txt` (gun_revolver, gun_repeater, gun_shotgun, impact_dirt/wood/water, hit_body, kill_mark, body_fall, dry, reload_round). **Small faults:** at strip distance the target is about 25 px tall, so the hit reaction is hard to read. A left click while a person is in focus, with no gun drawn, does nothing and shows nothing (`out-12/01-fire.png` to `06`). |
| 4 | World composition at three times of day | 1 | **Good:** `landmarks.png` shows eleven places, each with its own silhouette: the camp's cottonwoods and wagon, the false-front street, the trestle over Bitter Ford, the canyon at Gallows Notch, the windmill, the Sentinel tree, Anvil Butte, the Painted Draw, the Bone Flats skeleton and the cairn. Lamps light the town and line camp at night, and the camp fire glows. `play.png`, rain over the camp (`out-16/14-t60.png`) and the canyon in the rain (`out-17/08-ride-20s.png`) read well. **Bad:** Bone Flats in the morning is nearly white and reads as snow (row 10). Night is the same flat blue wash over every place, with little contrast. Golden hour is mostly a pink tint. The canyon walls at Gallows Notch, Anvil Butte, the Painted Draw and `out-17/09` use smeared, stretched stripe textures. The Sentinel and Cairn Hill frames are empty, flat ground under a gradient sky. Live, a hard-edged bright hexagon sits on the horizon (`out-08/03-aim.png`, below the money panel). |
| 5 | Interface in three shapes and three languages | 1 | **Shapes:** `evidence/shapes/` at 390×844, 1200×900, 1600×900 and 2100×900 shows the whole HUD and journal, with the objective wrapping and nothing cut. **Languages:** en-XA (expanded, the title wraps) and zh-XC fit. ar-XB is right to left throughout: the objective and radar move to the right, the money panel to the left, and the journal's columns are mirrored. **But** in `ar-XB-title.png` the eighth menu entry runs to the bottom edge (y 676–720 of 720), and the version line, which en-XA and zh-XC show at y≈682, is off-screen (defect 6). The verify's "none cut off" claim misses this. |
| 6 | People react believably | 1 | **Systems:** the 12:49Z verify checks S6, S7, S8 and S12, and each one is written out. Greetings change Standing and cannot be farmed. Antagonized people square up or run, and they remember it the next day. A robbery sends a witness to report it. Lawmen arrive, take a surrender and hold her to 07:00. The shop closes at 22:00, lamps are lit 19:30–05:00, and townsfolk keep a day plan. **Live, speech:** greetings get varied replies ("Ma'am.", "Need something, Jo?", then "Still here. Still busy." on a repeat; `out-04`). Sid calls out unprompted, "Morning, sleeping beauty. Coffee's for people who are awake." After a greeting Amos adds "Miss Tallis. A word, when you've seen to your horse." (`out-17/02`), and he answers a shot with "Easy with that iron, Jo!". **Live, bodies:** nobody flinches, turns or takes cover at two shots fired about 10 m from camp. Amos stands idle at the wagon through 4 s of a drawn gun (`out-14/05` to `07`). The G6 playtest reports three shots in Tallow Springs with "nobody reacted". Speech is good and the systems are proven, but the bodies do not react on screen. |
| 7 | Every action sounds | 1 | **Nobody has heard any of it:** the sound map says the mix has never been listened to, and I cannot hear it here either. `notes/sound-map.md` maps every event to a synthesized sound. `evidence/p8/sounds.txt` checks 29 actions and all pass (29/29, 0 page errors). Those 29 cover only about half of the map's events (defect 8). The map says a greeting plays `tick` and a voice, but the town greeting check heard no `tick`. |
| 8 | Prompts show the right glyphs | 2 | **Keyboard:** keycaps on every prompt ("E Greet …", "G Antagonize"; `out-03/01-aim-a.png`) and "Esc Close" in the journal. **Pad:** `pad-prompts.png` (a DualSense) shows "△ Mount Juniper (hold: lead her)", and the objective itself changes to "aim at them with L2, then △". **Checks:** S14 (12:49Z verify) shows the prompt reading the player's key, E. Rebound to U it reads "U", and it goes back to "E". A pad press switches it to "△". The satchel, map and journal all work from the pad. The one weak spot is the inline "(W)" in the first objective, which is plain text, not a keycap. |
| 9 | Stability | 2 | **Clean everywhere I looked:** 0 page errors and no hang in the 16 runs that finished, including the 2-minute run 17. The 12:49Z verify (c4614a3+dirty) passed 8 of 8 stages: unit, systems S1–S15, modes with a couch split screen, lines, shapes, ip, catalogue and covers. The current `verify/last-only.txt` (14:25Z, 9f1f34d+dirty) shows the story bot reaching both endings in both runs, with repeating state hashes and 0 page errors (also in `g6/storybot.txt`). The 20.4 game-minute soak (`g4/soak.txt`) had 0 page errors, finite positions and a heap that fell from 81.4 to 72.2 MB. **Against, but not enough to lower the score:** the story stage failed at 13:42Z (a TypeError in the bot's own `hushVolley`, 0 page errors) and was fixed by 14:25Z. The 8-stage run is on an older commit than the story run, and both trees were dirty. The soak is from Nov 11 21:06 and needed 7 "nudges when stuck". |
| 10 | Performance | 2 | `evidence/perf.json` and `g5/perf.txt` show every number inside its budget. The Story's riding step takes 1.38 ms (budget ≤3; the modes 0.17–0.27). Draw calls peak at 157 (≤300) and triangles at 484,840 (≤500,000). Boot takes 3.6 s (≤10). Pipelines hold at 27 after every scene, and a 1-minute soak kept the heap flat at 82.4 MB with 0 errors. The 20-minute soak drew frames in 5.4 ms on software GL. **Caveats (not failures):** the triangle count is at 97 % of its budget. Only one Story scene (riding) is measured, not the town. The numbers are an update step, not a frame time. They date from 00:53Z, before the builds verified at 12:49Z and 14:25Z. |

## Defects (where to see each one again)

1. **The three people to greet are hard to tell apart and to select.** Nobody's name shows until they are in focus, and
   the radar does not mark the three. Focus prefers Ruth Calder at the fire or Pete Gale. To see it, start a New Game,
   hold W for 2 s, turn 0.5 and aim. `tmp/review/03.json` → `out-03/01-aim-a.png` shows "Greet Ruth Calder". In
   `05.json` and `09.json` → `out-05/00-aim-pair.png` and `out-09/04-aim.png`, Ruth is picked again at other headings.
   In 16 runs I never reached 3 of 3.
2. **Aiming where nobody stands draws the revolver on the camp.** The objective's own instruction ("aim at them with
   Right click") then becomes a drawn gun among friends. To see it, run `14.json` → `out-14/00-aim.png` (Revolver
   6/24, no prompt), or `15.json` → `out-15/00-aim-amos.png`.
3. **The view tips up to the sky after an aim is let go.** The next aim then finds nobody. See `out-05/04-aim-sid.png`,
   `out-05/06-end.png`, `out-11/00-facing.png`, `out-11/01-aim.png` and `out-15/02-aim-sid.png`. The G6 playtest
   (point 9) saw the same. The harness moves the mouse to the centre on each aim, so I cannot fully rule it out as the
   cause.
4. **Loading a save resets the camera heading.** Jo comes back at the same spot, but the view faces away from where it
   was when saved. Compare `out-07/06-end.png` (06:31, facing the camp fire, saved to slot 1) with
   `out-08/00-loaded.png` (06:32, facing the tent and the open grass). Compare also `out-09/06-after.png` with
   `out-10/00-loaded.png`.
5. **A hard-edged bright hexagon sits on the horizon** at dawn, right of centre under the money panel. Run `08.json` →
   `out-08/03-aim.png`.
6. **The ar-XB title is cut at the bottom.** The eighth menu entry touches the window's bottom edge and the version
   line is off-screen. In en-XA and zh-XC the version line shows. See `evidence/lines/ar-XB-title.png` against
   `en-XA-title.png` and `zh-XC-title.png`, bottom-left.
7. **No body reacts to gunfire.** I fired two revolver shots about 10 m from camp. Amos speaks one line, and nobody
   turns, flinches or moves. See `14.json` → `out-14/02` to `07`. The G6 playtest reports the same in town.
8. **The sound check covers about half the map.** Events with no check include the punch and whoosh, the bow, the hit
   `tick`, `grunt`, `paint`, `retry`, `sleep`, `chop`, `creak`, `standing_down`, `witness`, `wanted`, `mission`,
   `horse_down`, `snort`, the wildlife calls (`alarm`, `squeal`, `howl`, `caw`) and the title's select and confirm. The
   map says a greeting plays `tick` and a voice, but the town greeting check heard none. See `notes/sound-map.md`
   ("Greeting someone") and `evidence/p8/sounds.txt` line 10. Nobody has listened to the mix.
9. **The story check went red for a while.** At 13:42Z its stage failed: a TypeError in the bot's `hushVolley` at
   m4.take, and no ending reached. It passed again at 14:25Z. That shows how close the check sits to breaking, not a
   fault in the game: the page logged 0 errors. The 8-stage verify (12:49Z) is on c4614a3, not the current 9f1f34d,
   and both trees were dirty.
10. **The soak and the perf numbers are older than the build.** The soak dates from Nov 11 21:06 and needed 7 "nudges
    when stuck". The perf numbers date from Nov 12 00:53. See `evidence/g4/soak.txt` and `evidence/perf.json`.
11. **Performance is thinly measured.** The triangle count is 484,840 of 500,000 (97 %). Only one Story scene is
    measured, riding in the open; the town, with 17 townsfolk, is not. There is no render frame time, and the soak
    lasts 1 minute. See `evidence/perf.json`.
12. **Some footfall labels in the animation README contradict their numbers.** In `evidence/anim/README.md`:
    - wolf/walk is called "4-beat lateral" but lands LF+LH together (0@0.417 2@0.417) and then LF+RF (0@0.717
      1@0.717);
    - pronghorn/trot lands all four feet at 0.317;
    - horse/canterfast lands three feet at 0.583;
    - pronghorn/walk lands both front feet at 0.75.
13. **The rider at the gallop is stiff.** She sits bolt upright with almost no bob. See `evidence/anim/rider-gallop.png`.
14. **Bone Flats and the night scenes read poorly.** In the morning Bone Flats reads as snow. Every night scene is the
    same flat blue wash. The canyon textures are smeared. See `evidence/g5/landmarks.png`, rows 10 (Bone Flats), 4, 8
    and 9 (canyon walls), and the third column (night).
15. **The whistle is slow to answer.** The note "Juniper is coming" shares the objective's line (`out-17/02-whistle.png`).
    Eight seconds later she still stands at the wagon (`03-whistle-8s.png`), so E beside Jo mounts nothing (`04-mount`).
    She reaches Jo only about 14 s after the whistle (`05-ride-walk.png`, her head at the bottom right). Run `17.json`.
16. **The journal lists no people at the start.** It reads "People: Nothing here" while six people stand in camp and
    the objective names three. See `out-01/09-journal.png` and `evidence/shapes/*-journal.png`.

I did not reach Tallow Springs. The town is several objectives past the greetings (the G6 playtest needed about 46
step files to get there), and I never got the greetings to 3 of 3. So no greeting in town was possible. Reactions in
town are judged only from the verify's S6–S8 and S12 checks and the G6 playtest.

POLISH: 15/20, lowest 1
