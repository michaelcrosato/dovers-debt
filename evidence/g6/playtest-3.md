# G6 blind playtest 3: missions 3 to 5 and the ending

Tester: a blind playtester (no game code, notes or other reports read). I played only through
`node build/playtest.mjs tmp/pt3/NN.json --out tmp/pt3-out/NN` from `/home/user`, with the default port and profile.
I used slot 1 for mission 3 and slot 2 for mission 5, and saved my own progress in slot 0. I used 43 step files
(`tmp/pt3/01.json` to `tmp/pt3/43.json`); each one's screenshots and `words.json` are in `tmp/pt3-out/NN/`.
I went slightly over the ~40 budget to try to reach the ending, and did not reach it.

Disclosure: when I printed the top comment of `build/playtest.mjs` with `awk`, the command also printed the rest of
that file (the harness itself, about 40 lines). The harness is not game code, and I used only its step format.

## Summary

| Mission (journal name) | Objective as shown | Reached? |
|---|---|---|
| 3 (Meat for the Wagon) | "Back at camp: greet Sid (aim at him with Right click, then E) · 540 m" | yes |
| 3 | "Find pronghorn north of camp with V and make a clean kill · 220 m" | **stuck**: reached the marker, never found a pronghorn |
| 4 (Gallows Notch) | not seen | not played: slot 1 could not get past the hunt |
| 5 | "Drive the horses home: they follow Juniper · 770 m" | yes, after two wrong turns of my own |
| 5 | "Bitter Ford: drive off Rook's riders (6 still fighting), or push the horses on to camp · 20 m" | **stuck**: the 20 m never went down |
| Ending (choice and closing page) | not seen | no |

## Path played

### Slot 1: mission 3, "Meat for the Wagon" (day 1, 11:22)

1. **Load and look around** (01 to 04). The objective is "Back at camp: greet Sid (aim at him with Right click, then E) ·
   540 m". The journal (`01/02-journal.png`) and the map (`01/03-map.png`, camp = Three Cottonwoods) agree with it.
   - Problem: on load the camera is pressed against the wall of a building in Tallow Springs, so the screen is all
     planks (`01/01-start.png`). Only after turning (`04/04-right.png`, `04/06-left.png`) could I see that I was on a
     porch with the horse nearby.
   - My mistake, not the game's: Enter on the map sets the waypoint *and* closes the map, so an extra Escape opened the
     pause menu (`03/02-out.png`). The harness's panel words do not include the pause menu.
2. **Mount and ride** (05 to 08).
   - Problem: next to the bounty board, E is taken by "Take the bounty on Cyrus Pell". Aiming at Juniper offers
     Pat/Brush/Feed/Follow me, but not Mount (`06`). "Mount Juniper (hold: lead her)" appears only after walking a few
     steps away from the board (`07`).
   - T (the riding camera) rode to the Three Cottonwoods waypoint by itself (`08/05-T105.png`: camp, 15 m).
   - Problem (minor): in the first seconds the riding camera sits inside the rider's leg (`07/04-T8.png`).
   - Side effect: during the ride out of town (riding camera, plus 10 s of my own spurring) someone shouted "Watch that
     horse!", then "You have lost the law" appeared, and from then on the money line read **Bounty $5** (`09`). Nothing
     says what caused it.
3. **Greet Sid** (09 to 12). The goal dot sits on the player once you are in camp, and nothing on screen marks which
   of the six people is Sid. Aiming picks whoever is nearest the centre, and the person is named only in the prompt.
   - "Wrong" thing 1: my first aim greeted **Pete Gale** (`10/02-aim`, "Hey, Jo."). The objective correctly stayed on
     "greet Sid".
   - Sweeping the aim found "Greet Sid Vargas" (`11/01-aimR.png`). E moved the objective on at once (`12`).
4. **"Find pronghorn north of camp with V and make a clean kill · 220 m"** (12 to 30). Sid asks for meat. Hattie says
   "Take my bow. Quieter than that repeater…" and "Hush again, but slower. Mark each one yourself with Left click. Then
   let go." The map shows the goal diamond north of camp, but it is not a named place, so T cannot ride there
   (`13/02-map.png`). I followed the radar dot on foot:
   - The marker is down in a creek gully north of camp (`15/02-run24.png`, `17/02-w12.png`). Inside the gully the banks
     could not be climbed at most points: 4 to 8 s of running uphill went nowhere in `18`, `19`, `20/01-climb.png`,
     `21` and `30`. Space (jump/vault) did not help. At one spot the bank could be climbed (`22/03-bankR.png`), and from
     there I stood on the flat at the marker (`23/01-goal.png`).
   - **No pronghorn at or around the marker.** Full sweeps from the gully (`18`, `19`, `20`) and from the flat at the
     marker (`23`) showed only grass, trees and the creek. Two small reddish shapes far down the creek
     (`23/04-rr.png`) may have been animals, but I could not reach them before dusk (`24`, `29`).
   - V ("read sign") shows nothing in the screenshots, because the harness lets go of held keys before it takes a shot
     (`16/01-afterV.png`, `19/02-v.png`). Only some glowing specks are left, which look like dusk motes
     (`21/02-angleL.png`). So I could not see whatever V is meant to show.
   - Aiming shows "Revolver 1 / 24", not the bow (`24/03-aim`). The game's own Controls screen (`25/01-controls.png`,
     `26`) lists **Weapon wheel = Tab**, plus Jump/vault = Space, Walk = B and Fists = F, which the brief's control
     list leaves out. Tapping Tab shows no wheel (`27`), and holding Tab with W, A, S, D or a mouse turn (`28`) never
     changed the weapon. The harness cannot hold a key while it screenshots or clicks, so the wheel and Hush marking
     (hold Q, click, let go) could not be tested.
   - I stopped mission 3 here, at file 30, so that the rest of the budget could go to mission 5. Slot 0 is still in the
     creek gully at day 1, 17:55. Mission 4 (Gallows Notch) was not played from slot 1.

### Slot 2: mission 5 and the ending (day 2, 14:53)

5. **"Drive the horses home: they follow Juniper · 770 m"** (31 to 39). The prisoner is slung over Juniper, the freed
   horses mill around, and "E Mount Juniper (hold: take down what she carries)" shows straight away (`31`). The journal
   shows missions 3 and 4 done: "Meat for the Wagon ✓", "Gallows Notch ✓" (`35/05-journal`).
   - Unclear: "home". I set the waypoint to Three Cottonwoods, day 1's camp. The herd followed well (`32/03-t50.png`),
     but the distance on the objective *rose* from 770 to 1,100 m. The map's goal diamond is actually at
     **Bitter Ford** (`31/02-map.png`). The radar and map were right, but the word "home" pointed me to the wrong place.
     With the waypoint on Bitter Ford the distance fell steadily (`38`: 410 → 335 → 230 m).
   - "Wrong" thing 2, leaving mid-objective (`33`): I got down and ran 15 s away from the herd. Nothing said "go back".
     The distance just rose (530 → 605 m) and the herd waited where Juniper stood (`33/03-lookback.png`).
   - "Wrong" thing 3 (`34`): I pressed T while on foot with a waypoint set. Juniper and the whole herd **galloped off
     without me**, and the objective distance jumped 605 → 1,080 m while I stood still (`34/04-t35.png`). There was no
     message. Whistling (H) brought Juniper back with the herd, the distance returned to 605 m, and Mount reappeared
     (`35/01-h10`). This also showed that the objective's distance is measured from Juniper and the herd, not from
     the rider. It can be recovered, but it is confusing.
   - Harness note: run 36 hit my time cap mid-ride and saved nothing. Its orphaned headless browser was found and
     stopped right away.
6. **"Bitter Ford: drive off Rook's riders (6 still fighting), or push the horses on to camp"** (39 to 43). The riding
   camera arrived at the ford at night. Silas Rook shouts "The wages of sin, Tallis! I come to collect!" and Hattie
   shouts "Hold the crossing! Keep them moving!". Blood splashes and three hearts show on the HUD (`39/03-t43.png`).
   - The riding camera stops at the Bitter Ford waypoint, 20 m short of the camp goal. The camp is not a map place, so
     T cannot finish the push.
   - Riding by hand toward the radar's goal dot overshot once (`41`: 20 → 25 m, goal now behind). After that, every
     try left the line at **"· 20 m"**: walking toward it, waiting 12 s for the herd (`42`), turning round, and riding
     at it (`43`: bearing −38° → −21°, still 20 m). The herd stood bunched at the bridge next to Juniper
     (`43/00-turned.png`, `43/02-ww.png`). "6 still fighting" never went down, apart from a brief "5" during the
     first arrival (`39`). Rook's line replays after every load.
   - I stopped here (file 43, over budget) without reaching the choice or the closing page. Slot 0 holds this state
     (day 2, about 20:40 at the ford). The note falls due on day 3 at 18:30.

## Places I was stuck or unsure, and why

1. **Mission 3 hunt, at the marker in the creek gully north of camp. Stuck.** The objective and marker are clear, but
   there were no pronghorn at the marker or within sight of it (15:00 to 18:00, day 1). Most of the gully's banks
   cannot be climbed. The two tools the game points to cannot be seen or used through this harness: V's view, and the
   bow through the Tab weapon wheel. It is not proven that a sighted player with a real keyboard is stuck. The game
   gives no other hint, though: no herd on the radar, and no text after reading sign.
2. **Mission 5 ford, "push the horses on to camp · 20 m". Stuck within budget.** The riding camera stops 20 m short
   of the camp, and riding by hand never moved the 20 m. I did not try the other branch (shoot six riders at night).
3. **Unsure:** "home" in "Drive the horses home" means Bitter Ford, not Three Cottonwoods; only the map's diamond
   says so.
4. **Unsure:** T on foot sends Juniper and the herd away on their own, with no message (whistling recovers them).
5. **Unsure:** "greet Sid" in a crowd: nothing on screen marks which person is Sid. You have to sweep the aim and read
   the prompt.
6. **Minor:** load camera facing a wall; the bounty board takes the E prompt over Mount; the riding camera clips into
   the rider's leg; an unexplained $5 bounty after the riding-camera ride out of Tallow Springs; the brief's control
   list lacks Tab, Space, B and F, though the game's Controls screen has them.

Not tested: dying and coming back at a checkpoint (I never died), mission 4, the final choice and closing page.

G6 PLAYTEST: DEAD END at mission 3 (Meat for the Wagon), the pronghorn hunt at the creek-gully marker north of camp
