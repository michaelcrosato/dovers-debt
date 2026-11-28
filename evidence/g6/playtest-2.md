# G6 blind playtest 2: missions 3 to 5 and the ending

Played blind through `node build/playtest.mjs`, from the two prepared saves. Step files are in `tmp/pt2/01.json` to
`tmp/pt2/38.json` (38 files). Screenshots and the HUD's words are in `tmp/pt2-out/<NN>/` (each folder has
`words.json`). I read only the two briefs, the top comment of `build/playtest.mjs`, and what the game showed.
One slip: my first command printed the whole of `build/playtest.mjs` (about 50 lines of harness code, no game code)
and not only its top comment. That is how I first suspected the slot-0 problem below; I then confirmed it by playing.

**Result: I did not reach the ending, and did not reach mission 4.** I got through the first objective of
mission 3 and the first objective of mission 5. After that, every step needs the mouse: aiming at Sid to talk,
and shooting at the ford. In this harness, any press of a mouse button makes the game page's memory climb until the
page stops responding or crashes (finding 1).

## How I saved (slot 0)

- `{ "save": 0 }` and `{ "load": 0 }` do nothing in the harness. After 03 ended with `{ "save": 0 }`, 04's
  `{ "load": 0 }` stayed on the title screen (`04/04a-load0.png`), and the title's Load screen still showed
  "Slot 1 — Empty" (`05/05b-load-screen.png`).
- The game's menus number the slots 1 to 3. Harness slot *k* is the menu's "Slot *k*+1": harness 1 is the menu's
  "Slot 2 — Tallow Springs · Level 1", and harness 2 is "Slot 3 — Gallows Notch · Level 2". Harness slot 0 is
  therefore the menu's "Slot 1".
- I used the menu's Slot 1 as "slot 0", as a player would:
  - Save: Esc → Save → Slot 1 → Save here; if the slot is in use, also "Save over it" (`14/14c-saved.png`,
    `16/16d-saved.png` shows the "Keep it / Save over it" question).
  - Load: on the title, Load a game → Slot 1 → Load (`13/13b-autosave.png` shows the slot's own Load / Copy to… /
    Erase / Back menu).
- I made two menu mistakes while learning this: 12 stopped one press short of saving (`12/12b-saved.png`), and 13
  stopped one press short of loading.
- Because I had only that one slot, I saved over the mission 3 camp save with mission 5 progress (24).

## Path played

### Mission 3 (slot 1)

**"Back at camp: talk to Sid · 540 m"** (01–22)
- Loading slot 1 puts the camera flat against a wall: brown planks fill the screen (`01/01a-loaded.png`,
  `03/03a-whistled.png`).
- The prompt reads "E Take the bounty on Cyrus Pell". Turning the view shows a porch in Tallow Springs
  (`02/02b-turned.png`, `02/02c-turned2.png`).
- The journal says "Now: Back at camp: talk to Sid" (`01/01b-journal.png`). The map marks Three Cottonwoods
  (`02/02a-map.png`).
- H (whistle) did not bring Juniper after 6 s or 10 s (`07/07a-whistle.png`, `08/08c-back.png`, where she stands
  by the next porch). I walked about 15 m to her: "E Mount Juniper (hold: lead her)" (`09/09b-closer.png`).
- M → Enter set the waypoint ("Waypoint: Three Cottonwoods", `03/03b-after-enter.png`), but the map stays open
  until Esc.
- T then rode the whole 545 m by itself and stopped 15 m from Sid:
  - `10/10d-riding40.png`, `12/12a-riding30.png`, `14/14b-riding35.png`, `15/15c-arrive2.png`;
  - 545 → 430 → 295 → 90 → 15 m.
- Getting down and walking to the fire (`16/16a-down.png`, `18/18b-walk2.png`): the distance on the objective line
  goes away, and the only prompt is "E Eat a bowl of stew".
- Standing face to face with Sid (the cook in the apron) shows no prompt, and E does nothing
  (`19/19a-near-sid.png` → `19e`, `21/21a-close-noaim.png`).
- Only aiming at him (right mouse) shows "E Greet Sid Vargas · G Antagonize" (`20/20c-aim-focus.png`,
  `21/21b-aim.png`).
- Greeting him moves the objective on: Sid says "Stew's on." / "Can't feed an outfit on beans and good intentions.
  Bring me meat, Jo." (`21/21c-greet.png`, `21/21d-greet2.png`).

**"Find pronghorn north of camp with V and make a clean kill · 220 m"** (21, 22)
- The radar shows the goal dot (`21/21d-greet2.png`).
- A few seconds after the greeting, the page stopped answering: 21's next screenshot timed out.
- 22 replayed the greeting and timed out at its first screenshot, three times. While it ran, the browser's memory
  went from 380 MB to 7 GB, and the kernel killed it for lack of memory (finding 1).
- I could not play this objective, so I never reached the end of mission 3 or mission 4.

### Mission 5 (slot 2)

**"Drive the horses home: they follow Juniper · 770 m"** (23–26)
- The objective is clear:
  - the herd stands round Juniper, with "E Mount Juniper (hold: take down what she carries)" (`23/23a-loaded.png`);
  - the journal lists "Done: Meat for the Wagon", "Done: Gallows Notch" (`23/23b-journal.png`);
  - the map's yellow mark is at Bitter Ford (`23/23c-map.png`).
- E mounts, and T rides on its own with the herd following (`24/24c-ride40.png`, `26/26a-ride40.png`). The
  prisoner is slung behind Jo (`25/25c-ride55.png`).
- The distance goes 770 → 585 → 440 → 335 m.
- About 110 m short of the ford, the objective moves on. Silas Rook: "The wages of sin, Tallis! I come to collect!"
  Red dots appear on the radar (`26/26a-ride40.png`, `26/26b-lookback.png`).

**"Hold Bitter Ford: keep the horses moving · 110 m"** (26–38). This is where I was stuck.
- T carries you to 15–20 m of the goal and stops (`27/27b-t20.png`, `28/28a-t17.png`, `33/33a-t19.png`).
- Hattie Lund: "Hold the crossing! Keep them moving!" (`36/36c-right.png`, `37/37a-w5.png`).
- Rook's riders come from behind the herd (`30/30a-aim.png`, `35/35a-aim.png`).
- Waiting at the ford, mounted, for 30 s (18:39 → 19:11): nothing changes, there is no herd in sight, and one red
  dot remains (`37/37e-w31.png`).
- Shooting (28, 30, 32, 35, 36): after the first shot, the view tips up to the sky and stays there
  (`28/28d-fired.png`, `30/30c-fired8.png`, `36/36b-left.png`, `36/36c-right.png`). Then the page's memory climbs
  and it stops answering (28e, 30d and 32b timed out).
- Firing from the hip, without aiming, does the same (32).
- Saving in the middle of the fight works (`35/35c-saved.png`, `36/36d-saved.png`), but each fresh load allows
  only a few seconds of shooting.
- I did not see the objective move on, so I never reached the drive's end, the choice or the closing page.

## The "wrong" things I tried

1. **Out of order** (34): I took the Cyrus Pell bounty before talking to Sid.
   - A note appears under the objective, "Bounty: Cyrus Pell, a horse thief, at Pike's Windmill"
     (`34/34a-took-bounty.png`), and is gone 5 s later (`34/34b-w5.png`).
   - The journal does not list it (`34/34c-journal.png`), and Pike's Windmill is not among the map's places
     (`34/34d-map.png`).
   - The main objective is unharmed ("Back at camp: talk to Sid · 515 m").
2. **Die and come back** (27): I let the riding camera sit at the ford during the fight. Between 20 s and 35 s, Jo
   died, and the game put her back about 105 m before the ford.
   - The clock went back from 18:07 to 17:52.
   - The objective was still "Hold Bitter Ford", with the herd and the prisoner (`27/27b-t20.png` →
     `27/27c-t35.png`).
   - The checkpoint works. No death screen was caught between the shots.
   - In 33, dismounted at the ford, Jo was down on the ground within 16 s (`33/33d-w16.png`).
3. **Leave mid-objective** (29, 38): I rode away from the ford during the hold, upstream in 29 and downstream with
   the herd following in 38.
   - The objective stays, and the distance grows to 70–90 m with no warning. The radar's goal dot points back, so
     you can return (`38/38d-lookback.png`).
   - In 29, Jo was thrown from Juniper and the horse ran off (`29/29c-cross18.png`). That is recoverable with H, but
     nothing on screen says what happened.

## Every place I was stuck or unsure, and why

1. **Blocker (this harness): any mouse button makes the page run out of memory.**
   - Reproduced on its own in 31: load slot 2, hold the right mouse for 1 s, let go, wait. The browser's renderer
     went from 350 MB to 6.8 GB, and the page crashed ("Target crashed").
   - The same happened after greeting Sid (21, 22: killed by the kernel at 7 GB) and after shooting at the ford
     (28, 30, 32: 6.3 GB in 30).
   - Runs without a mouse press stayed near 380–390 MB, even galloping through the fight (29).
   - Because talking to Sid needs the aim, and holding the ford needs shooting, this stops mission 3 at its first
     objective and mission 5 at "Hold Bitter Ford".
   - Caveats:
     - Headless Chromium cannot take the pointer lock, so this may not happen in a real browser.
     - During my session, other work was changing the game: `git status` showed `drover/actors/quad.js`,
       `drover/play/wildlife.js` and `drover/play/interact.js` modified and uncommitted.
   - Either way, it needs checking by someone who can read the code.
2. **"Talk to Sid" gives no prompt at Sid.** Face to face there is none, and E does nothing (19, 21a).
   - The way in is to aim at him, and the prompt then says "Greet Sid Vargas", not "Talk".
   - The only prompt near him is the stew pot's.
   - A player who does not know to aim at people would be stuck here.
3. **"Hold Bitter Ford: keep the horses moving": what to do is unclear.**
   - Hold the place (stay within 15–20 m) or keep moving (lead the herd on)? The two halves pull against each other.
   - Waiting does nothing (37), riding on does nothing (38), and only fighting is left, which I could not do.
   - Mounted at the ford, the E prompt reads "Take down". Pressing it just puts Jo on the ground beside Juniper
     (`33/33b-takedown.png`), which reads like an attack on someone.
4. **Aiming tips the view up.** After a shot, the camera looks at the sky (28d, 30c, 36b, 36c), so you cannot see
   what you shoot at. This is probably the same missing pointer lock, or recoil that never settles back.
5. **Slot 1 loads with the camera inside a wall** (01a, 03a). You have to turn round to see the street.
6. **Whistle with no visible answer** (07, 08). Juniper did not come in 10 s and there was no message; I found her
   by looking.
7. **Map Enter does not ride.** It sets the waypoint and the map stays open, although its legend says "Ride there".
   T does the riding after Esc (and does it well).
8. **The journal and map key toggles.** J does not close the journal (only Esc does), and M does nothing while it is
   open (01c, 01d).
9. **A bounty taken is easy to lose** (34): its note shows for a few seconds and is in neither the journal nor the
   map.

## Not findings (the environment)

- The machine was shared with other heavy jobs, so a run took 1–9 minutes for up to 60 s of play. 11 overran my
  10-minute limit.
- 18 failed to reach the title three times between 07:45 and 07:53 UTC and worked on the fourth try. The developer
  said the game page failed to start around 07:55–07:58 because of an error they introduced and then fixed.
- At the end of my session, another harness run (`tmp/review/06.json`) was using the same browser profile, so the
  menu's save slots may have changed since.

G6 PLAYTEST: DEAD END at Bitter Ford, mission 5 "Hold Bitter Ford: keep the horses moving" (and mission 3 right after greeting Sid): any aim or shot runs the game page out of memory
