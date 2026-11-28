# G6 blind playtest 4: missions 3 to 5 and the ending

Played blind from the two prepared saves. All I used was the two briefs, the step list at the top of
`build/playtest.mjs`, and what the game showed me: screenshots and the HUD words the harness printed. Step files are in
`tmp/pt4/NN.json` and their output in `tmp/pt4-out/NN/`. Each screenshot below is `NN/name.png` under `tmp/pt4-out/`.
I made 44 harness calls over step files 01 to 43 (run 37 was repeated after a screenshot timeout). The machine was heavily loaded by other
jobs (load average 15 to 19), so a run with a minute or more of game time took 15 to 40 minutes. Two runs died
before they finished: run 25 was killed by my own `timeout` wrapper, and run 39 was stopped by the tool's
background time limit. Neither of them saved.

## Summary

- **Mission 3, "Meat for the Wagon" (slot 1):** the trip back to camp and the greeting with Sid were clear and worked.
  The hunt objective was clear and its marker was easy to follow. **I did not make the kill.** The harness can only
  turn the view left and right. When aiming, the crosshair points at the ground a few metres ahead, while the
  pronghorn stand on the horizon well above it (23/c56.png). A click with the bow never loosed an arrow: the ammo
  count stayed at 1 / 12 in every run. I think this is a limit of my controls, not of the game. A player with a mouse
  can look up, and can hold the button to draw.
- **Mission 4, "Gallows Notch": not played.** It comes after the kill, and I could not get past the hunt.
- **Mission 5, "What's Owed" (slot 2):** the horse drive, the ambush at Bitter Ford (I took the "push on to camp"
  option) and the arrival at camp all worked. The final step, "Decide what becomes of Tom Ferris", is the weakest
  piece of guidance in this stretch, but it is not a dead end: the prompt is there once you stand next to Marshal
  Beck.
- **Ending:** I reached both closing pages: "The Reward" (hand Tom over, E) and "Loose Rope" (cut his ropes, hold
  E). "Ride on in the basin" goes back to free roam with the objective "Ride the Coldwater Basin".
- **"Wrong" things tried:** I took an unrelated bounty before greeting Sid. I rode the wrong way, away from the herd,
  mid-hunt. I saved and loaded mid-hunt. I rode the opposite way at the start of the drive. I took Tom down and
  walked around before deciding. I ate stew in the middle of the camp scene. I died in the Bitter Ford fight. None
  of these broke anything. Dying put me back at a checkpoint at the start of the ford fight, on the horse, with the
  herd and the prisoner.

## The path, objective by objective

### Slot 1: day 1, 11:22, Tallow Springs

1. **"Back at camp: greet Sid (aim at him with Right click, then E) · 540 m"** (01/start.png, 01/map.png)
   - Clear what to do, and the place is shown: the radar goal dot, the distance, and a gold diamond on Three
     Cottonwoods on the map.
   - On loading, the camera faces straight into a plank wall, so the screen is all brown stripes (01/start.png). One
     turn fixes it.
   - The prompt at the start is "E Take the bounty on Cyrus Pell" (a bounty board). I pressed E to mount and took the
     bounty instead (02, "Bounty: Cyrus Pell, a horse thief, at Pike's Windmill"). This was the first "out of order"
     thing, and it did no harm: the main objective stayed on top.
   - After H, Juniper took about 30 s of game time to arrive (02/ride35.png).
   - Mounted, T rode me to camp by itself without a map waypoint (03, 04: 540 m, then 275 m, then 15 m;
     04/ride46.png).
   - On foot, Right click focused Sid at once: "E Greet Sid Vargas / G Antagonize" (05/aim0.png). E greeted him and
     the objective moved on (08/greet.png).
   - Trap: with nobody focused, E while aiming falls through to the context action. In 06 that mounted the horse
     when I meant to greet.

2. **"Hunt a pronghorn and make a clean kill: the marker follows the nearest herd; hold V to read their trail · 315 m"**
   (08/talk1–talk4.png)
   - Clear what to do. Sid asks for meat. Hattie gives the bow and says "Hush again, but slower. Mark each one
     yourself with Left click. Then let go." The bow is on the weapon wheel (09/wheel.png); Tab with D twice selects
     it (19/wheel2.png).
   - Marker: the radar dot and the distance follow the herd. The map shows only the gold diamond near Painted Draw
     (10/map.png).
   - V reads sign: "Jackrabbit ★★★" near camp (10/sign.png), "Pronghorn ★☆☆" near the herd (18/sign.png).
   - **Stuck 1 (camp):** after greeting, the horse was boxed in between the wagon, the barrels and the people. T did
     nothing (09/ride20.png, 09/ride50.png), and holding W got nowhere (11/r24.png). There was no message. I had to
     turn round and ride out (12).
   - **"Wrong" 1:** I rode off the wrong way (13, 260 m to 450 m, with the dot behind me in 13/f34.png). The
     marker kept pointing at the herd, and I came back (14).
   - The map: Enter sets the waypoint and closes the map, so the Esc I added opened the Pause menu (15/t45.png).
     This is minor, but the "Esc Close" hint stays on the map panel.
   - T rides toward the herd marker even without a waypoint (16 to 18). It stops about 70 m short of the herd. If I
     got down there, the herd ran (21: 175 m to 235 m). If I stopped at about 110 m, got down, crouched (C) and
     crept in, the herd stayed (22, 23: 110 m, then 75 m, 60 m, 40 m; 23/c56.png).
   - **"Wrong" 2 (save/load mid-hunt):** after every load the herd is somewhere else. The objective first shows an
     old distance (220, 135, 380, 505, 600, 770 m), then within a second jumps to about 300 m (10, 14, 16 to 19, 24).
     A saved approach is lost. It is confusing, but the marker still leads to a herd.
   - Night falls at about 20:00 on day 1 while you hunt. The pronghorn become dark specks on the horizon (21/aim1.png,
     23/c56.png).
   - **Not finished:** Q (Hush) turns the screen sepia (19/hushmark.png), but clicking during Hush marked nothing.
     The crosshair sits well below the animals, and the harness cannot raise it. Plain clicks with the bow never
     fired (22/fired.png: "Bow 1 / 12" before and after). I stopped the hunt here so that I had budget left for
     slot 2.

   **Mission 4 (Gallows Notch) was never reached, so it is untested.**

### Slot 2: day 2, 14:53, Gallows Notch

3. **"Drive the horses home across Bitter Ford: they follow Juniper · 770 m"** (26/start.png, 26/map.png)
   - Clear. The journal lists Done: First Light, Tallow Springs, Meat for the Wagon, Gallows Notch, and the map
     puts the gold diamond on Bitter Ford.
   - The prompt "E Mount Juniper (hold: take down what she carries)" is there at once. E mounted, with Tom across
     the saddle.
   - T rode, and all the horses followed (27/t60.png): 770 m, then 480 m, then 205 m (27, 28).
   - **"Wrong" 3 (leave mid-objective):** in 39 I turned round and rode the other way for 20 s. The horses followed
     Juniper and the objective and distance stayed (39/away20.png, 770 m to 775 m). T then took us straight back on
     course (39: 615 m, 480 m, 345 m, 200 m).

4. **"Bitter Ford: drive off Rook's riders (6 still fighting), or push the horses on to camp · 555 m"** (28/t80.png)
   - Hattie: "Hold the crossing! Keep them moving!" Silas Rook: "The wages of sin, Tallis! I come to collect!"
   - Two ways to finish are named, which is clear. I pushed on: T carried me from 555 m to 180 m (29).
   - The riding camera stayed on Jo and the herd, so I never saw a rider or a shot.

5. **"Bring the horses into camp (5 of 8) · 45 m"** (29/t80.png)
   - Clear. T brought me in to 15 m, and Amos said: "You brought them home. All of them that could be brought."
     (30/loaded.png).
   - Three horses were lost at the ford and nothing told me so. The count simply reads 5 of 8.

6. **"Decide what becomes of Tom Ferris · 15 m"** (30/w14.png): **the place where I was unsure for longest (31 to 37).**
   - The objective says neither how nor with whom.
   - The camp lines loop, and they repeat after every load:
     - Amos: "You brought them home…"
     - Ida Beck: "That the Ferris boy? He's wanted, and the reward stands."
     - Amos: "Let's see where we stand, then. Sid, read it out."
     - Abel Strand: "The note falls due at sundown, as written."

     Sid never reads anything out, so it looks as if the scene is waiting.
   - About 10 m into camp the distance disappears and the radar dot sits on top of Jo's arrow (36/idle30.png), so
     you know you are "there" but not at what.
   - What I tried that did nothing:
     - At Juniper, hold E took Tom down: "E Put on Juniper" (31/after4.png).
     - At the fire, "E Eat a bowl of stew" (32/w5.png).
     - Aiming at Ida Beck, Amos Calder or Pete Gale shows only their name tag, with no verbs, whether or not I was
       carrying Tom (34, 35/ida2.png).
     - The journal and the satchel give no hint (36).
   - What worked (37/noaim.png): I walked past the horses toward Ida Beck's spot by the big tree and let go of aim.
     The prompt then read **"E Hand Tom Ferris to Marshal Beck ($100) · hold: cut his ropes"**.
   - So it is reachable, but you find it by wandering. The tag says "Ida Beck" while the prompt says "Marshal Beck",
     so you have to put the two together yourself. Near the fire, the stew pot's prompt takes the E slot.
   - **Trap:** my next E was meant for Amos (I was aiming at him, and he has no verbs). It fell through to that
     prompt and handed Tom over at once. Both choices are irreversible and there is no confirmation.

7. **The ending**
   - **"The Reward"** (37/amosE.png), from E:
     - "Marshal Beck counted out a hundred dollars and took the boy away…"
     - Ledger: "honest money $16.5 … the price of a boy $100".
     - "The tin was short. Calder sold Strand 4 horses at twenty-five dollars a head…"
     - The objective became "Ride the Coldwater Basin / What's Owed: done". The tin read $217, Owed $200, Short $0.
   - **"Loose Rope"** (38/holdE.png), from hold E:
     - "Jo cut the ropes. Tom Ferris rode west…"
     - "Calder sold Strand 8 horses…"
     - The tin read $217.
   - Both pages offer "Ride on in the basin" and "Back to the title". The highlight starts on the first line of the
     story text, not on a choice, so I pressed Down six times. Enter on "Ride on in the basin" closed the page and
     left me in free roam with the objective "Ride the Coldwater Basin" (38/rideon.png). After that, Ida Beck has
     "Greet / Antagonize" (38/firetest.png).
   - Small continuity points:
     - In "Loose Rope", 8 horses are sold although the HUD said only 5 of 8 came home.
     - The ledger's honest money of $16.5 does not match the HUD's "Honest $17".
     - After the ending, the camp lines keep looping, including Ida's "That the Ferris boy? … the reward stands",
       with Tom gone.

### "Wrong" 4: die at Bitter Ford and come back at the checkpoint (40 to 43)

- I rode the drive again from slot 2 and saved on the way (40).
- In 41 and 42 I got down short of the ford, at 230 m and then 145 m, and stood for 38 s each time. The riders do not
  come out until you reach the crossing itself (41/d38.png, 42/d38.png).
- In 43 I rode into the fight ("6 still fighting"), got down and stood in the open. A rider on a black horse came at
  me (43/d20.png; "4 still fighting": the outfit was firing back).
- About 25 s later the game put me back with **"Back to the last checkpoint"** under the objective (43/d30.png):
  - mounted on Juniper, with Tom across the saddle and the herd around me;
  - at the start of the ford fight: "6 still fighting · 540 m", with Rook's line playing again;
  - clock rolled back from 18:16 to 17:51.
- There was no death screen and no word of what happened. The words just appear and you are back in the saddle. The
  objective and the way on (push to camp) were intact, so this is not a dead end.

## Every place I was stuck or unsure, and why

1. **Mission 3, the kill (not done; probably my controls).** The pronghorn sit above the crosshair and the harness
   has no vertical look. A bow click does not fire, and a Hush click marks nothing. I cannot say whether a player
   with a mouse would find the clean kill hard, only that the guidance up to that point is clear. Because of this,
   **mission 4 is untested.**
2. **Mission 3, the horse boxed in at camp** (09, 11): T and W do nothing, with no message. You have to back out by
   hand.
3. **Mission 3, the herd re-placed on every load** (10, 14, 16 to 19, 24): the objective shows a stale distance for a
   moment, then about 300 m. Any approach saved mid-hunt is lost.
4. **Mission 3, night** falls during the hunt, and the pronghorn become almost invisible.
5. **Mission 5, "Decide what becomes of Tom Ferris"** (31 to 37): the objective has no who or how. The distance
   vanishes about 10 m out. The person you need is tagged "Ida Beck" when aimed at, has no verbs, and is called
   "Marshal Beck" in the prompt. The prompt appears only when you stand next to her without aiming. The camp
   dialogue loops and suggests that something else must happen first.
6. **E is overloaded, and irreversible choices have no confirmation** (02, 06, 37): E took the bounty when I meant
   to mount. With no verbs on the focused person, E falls through to the context action, which mounted the horse and,
   at the end, handed Tom over.
7. Minor:
   - Slot 1 loads with the camera against a wall.
   - Enter closes the map, so an extra Esc opens Pause.
   - The ending page's highlight starts on story text.
   - Three horses are lost at the ford without a word.
   - The horse count and money in the ending text do not match the HUD.
   - Death gives no screen or reason: just "Back to the last checkpoint" under the objective (43/d30.png).

## Verdict

From the slot 2 save on, every objective named its place: the radar dot, the distance and the map diamond. The way
on was always reachable, through the wrong turns, a death and both ending choices. The one weak point is finding
who decides Tom's fate, and it can be solved by walking up to the marshal. In slot 1 the guidance stayed clear as far
as I got. I could not make the clean kill with this harness's controls, so the rest of mission 3 and all of
mission 4 are untested. I did not find a place where a player is left with nothing to do and nowhere to go.

G6 PLAYTEST: NO DEAD END
