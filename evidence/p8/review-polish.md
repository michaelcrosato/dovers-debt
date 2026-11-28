# D10 polish review (fresh reviewer, 2026-11-12, build 496c22c)

I read only what the brief names, and played the Story through the harness 9 times (`--port 8763 --profile
tmp/review-profile`). The step files are `tmp/review/01.json` to `09.json`, and each one's screenshots and words are
in `tmp/review/out-01` to `out-09`.
- Run 01 starts a new game on its own.
- Runs 02 to 05, 07 and 08 carry one game on through slot 1: a new game, greet the outfit, tend Juniper, shoot, the
  ledger, the corral. Runs 06 and 09 branch off it into slot 2.
- In all, that is about two minutes of play from the title, game clock 06:12 to 08:25.

I did not get as far as Tallow Springs. Each run took 3 to 10 minutes on the shared machine (load average about 20),
and I was still at the corral. So I did not greet anyone in town myself. Town behaviour below rests on S7, S8 and S12.

One disclosure: a `head` command printed all of `build/playtest.mjs` (the harness), not just its top comment block.
None of the game's code, plan or notes was read.

| # | Item | Score | Evidence |
|---|---|---|---|
| 1 | The first minute is clear | 2 | **Title** (`out-01/00-title`): a clean menu (Story, Load a game, Couch co-op, the modes, Settings, Credits). Settings opens and explains each row (`out-03/b01-settings`).<br>**Each step names its key and its people:**<br>- "Get up and walk about (W)" (`out-01/01-start`).<br>- "Greet Hattie, Sid and Amos Calder: aim at them with Right click, then E (0 of 3)", with a name tag over whoever is in focus (`out-03/b11` "Ruth Calder") and prompts "E Greet Hattie Lund / G Antagonize" (`out-02/a02`). The count goes up (1, then 2 of 3) and Sid's greeting moves it on (`out-03/b06`).<br>- "Brush Juniper and feed her … · 15 m", then the prompts E Pat / G Brush / R Feed / H Follow me (`out-04/c07`).<br>- "Juniper is brushed: now feed her (… then R)" with "Juniper's coat shines" under it (`c08`), then "See Sid about the ledger" (`c10`).<br>**Stumbles after the first minute** (defects 3, 4, 6): the ledger is not where the objective sends you, and the corral does not register on arrival. |
| 2 | Rider and horse weighty, no foot slide | 1 | **No slide:** `evidence/anim/README.md` gives 0.000 planted-foot drift for every set.<br>**Weight shows in places:** the gallop strip has the body rising and falling and full extension (`rider-gallop.png` frames 0–3), and Juniper grazing in play stands square and solid (`out-09/h08-T-8s`).<br>**But the walk is not a steady four-beat walk** (defect 8): its beats bunch and change order from one stride to the next, and the horse's head does not nod at the walk (`horse-walk.png` frames 8–11).<br>I could not get mounted in play to see it there: the horse was not beside Jo when I pressed E (`out-09/h03`–`h07`). |
| 3 | Gun feedback | 2 | **A shot in play** (`out-05/d03`→`d04`→`d06`):<br>- the view kicks (the frame jumps between `d03` and `d04`);<br>- Jo's arm comes up;<br>- a large flash and a smoke ball at the muzzle, which grows into a cloud;<br>- dust where the round lands;<br>- the ammo count drops (6/24 → 5/24 → 2/24);<br>- Amos calls out "Lord! Warn a body first." and Pete Gale ducks.<br>**`fight-revolver.png`** frames 3–6: the kick, the flash, the reticle turning to a red ring with an X, the target's pose breaking, then a smoke puff.<br>**Sound asked for** (`sounds.txt`): gun_revolver, impact_dirt, hit_body, kill_mark, body_fall.<br>**Defect 2:** a left click with a person in focus does nothing at all. |
| 4 | World composition | 2 | **`evidence/g5/landmarks.png`**, 11 places at morning, golden hour and night. Each place has its own silhouette:<br>- the town's red and blue fronts;<br>- the trestle at Bitter Ford;<br>- the red canyon at Gallows Notch;<br>- the banded mesa of Anvil Butte;<br>- the white Bone Flats.<br>The light changes clearly with the hour, and night stays readable (lamps lit in town, the moon over the butte).<br>**In play:** dawn at camp is pink with the sun low (`out-03/b09`), and the morning rain greys and flattens the plain (`out-05/d12`, `out-08/g03`), as weather should.<br>**Weaker points:** several landmarks are one prop on an empty field (the Sentinel's tree, the windmill, Cairn Hill), and Anvil Butte's bands repeat as a zigzag. |
| 5 | Interface consistency (shapes, languages) | 1 | **Shapes:** all four (`evidence/shapes/*`) fit, play and journal, including 390×844 with the journal whole.<br>**Right to left:** `ar-XB-story.png` mirrors the HUD (the objective top right, the purse top left, the radar bottom right).<br>**But text is cut off in two of the three test languages** (defect 1). The lines stage of the verify run says "none cut off", so its check misses this.<br>**Smaller slip:** the ledger panel shows the shop's hint "Enter Buy or sell" (defect 5). |
| 6 | People react believably | 2 | **Greetings get their own lines, and a repeat greeting gets a different one:**<br>- Hattie: "Keep your hand steady.", then "Need something, Jo?"<br>- Amos: "Jo."<br>- Sid: "Stew's on.", then "Morning, sleeping beauty…" (`out-02/a03`, `a06`, `a08`, `out-03/b06`, `b10`).<br>**A shot near camp:** Amos speaks and Pete ducks (`out-05/d04`, `d06`).<br>**Town, crime and clock** (S7, S8, S12 in `verify/last-only.txt`, every check written out):<br>- S7, focus verbs: Rob only with a gun drawn; Wade squares up and is talked down; Fen runs; Nell remembers.<br>- S8, the law: a witness runs to report, the lawmen ride out, hands up, a masked crime; a punch costs $5.<br>- S12, the town's day: Martha keeps her day plan; the store closes at 22:00; the lamps light at 19:30.<br>I did not see the town in play. |
| 7 | Every action sounds | 2 | **Nobody can hear the mix here, and the map itself says nobody has listened.** Judged on paper:<br>- `notes/sound-map.md` gives every event in moving, fighting, doing things, animals, the interface and the modes a named sound.<br>- `evidence/p8/sounds.txt` passes 36 of 36 actions, between them 53 different sounds. That covers every verb I used in play: steps, greet, brush, feed, ledger, shot, impact, empty gun and reload, whistle.<br>**Not checked:** the music cues and beds, the gate, the strongbox, chopping, a door, and the rabbit, pronghorn and dog calls.<br>**Two unexplained extras to look at:** dying also asked for `standing_up`, and sleeping also asked for `coins_out` and `standing_down`. |
| 8 | Prompts show the right glyphs | 2 | **Keyboard:** the prompts are key caps of the bound key (E, G, R, H in `out-04/c07`), and the objectives name them ("Right click, then E").<br>**DualSense:** `evidence/p8/pad-prompts.png` shows "△ Mount Juniper", and the objective reads "aim at them with L2, then △".<br>**S14:** a rebind E → U → E shows in the prompt; the pad's △; the satchel, map and journal all work by pad.<br>**Defect 7:** the controls list puts two actions on the pad's B. |
| 9 | Stability | 1 | **Good:**<br>- 9 harness runs, every one "no page errors", no hang and no crash.<br>- `verify/last-only.txt` on this build: 8 of 8 stages PASS (partial: story, perf and session not in it).<br>- `g4/soak.txt` (yesterday's build): 20.4 min, 0 errors, heap flat.<br>- `g6/storybot.txt`: both endings twice, state hash repeating, 0 page errors.<br>**Missing for this build** (defect 10): the brief's soak, `evidence/p8/soak.txt`, does not exist, and nothing was running it when I finished. The storybot file (14:25) is older than this build (496c22c, 16:44). |
| 10 | Performance | 1 | **Within budget:** `g5/perf.txt` and `perf.json` give 1.38 ms/step (budget ≤ 3), 157 draw calls (≤ 300), 484,840 triangles (≤ 500,000), boot 3.6 s (≤ 10), pipelines 27 → 27, and a 1-minute heap flat at 82.4 MB.<br>**But they were measured at G5** (00:53 and 01:05), before the chapter, the people's reactions, the name tags and the rest were added. Triangles leave only 3 % headroom, so nothing shows that this build is still inside budget (defect 9). I could not judge speed from the harness on the shared machine. |

## Defects (where to see each again)

1. **Journal text cut off in en-XA and ar-XB.** Ruth Calder's row ("Calder's sister; keeps the medicine") runs past
   the journal panel in two of the three test languages:
   - `evidence/lines/en-XA-journal.png`: it runs past the panel's right edge (about x 1018), and the closing "]" is lost.
   - `evidence/lines/ar-XB-journal.png`: it runs past the left edge (about x 260), and the start of the last word is
     clipped.

   The lines stage reports "none cut off". To see it: open the journal (J) in either test language at 1280×720.
2. **A left click with a person in focus does nothing.** There is no shot, no flash, no ammo count and no message. To
   see it: aim (Right click) at anyone in camp and left-click.
   - `tmp/review/out-02/a10-aim-empty` → `a11-fire` → `a12-fire-later`: "Greet Pete Gale" in focus.
   - `out-03/b11-aim-away` → `b12-fire` → `b14-fire2`: Ruth Calder, the frames identical.
3. **"Go and look at the rope corral" does not complete beside the rope corral.** In `out-08/g03` and `g04` the
   objective drops its distance (as it does on arrival), with Jo beside the rope fence and posts. Nothing happens. Four
   seconds later it reads "· 15 m" again (`g05`, `g06`). Steps: `tmp/review/08.json` from the slot-1 save of run 05.
4. **The ledger is not where the objective sends you.** "See Sid about the ledger at the wagon": Sid is at the fire
   ("Stew's on."), and the "Open the ledger" prompt is only at the wagon's tail. Near camp the objective shows no
   distance and the radar shows no goal mark (radar in `out-05/d09-near-wagon`, `out-04/c11-next`). I found it only
   by looking round (`out-06/e01` to `e03`).
5. **The ledger panel's footer reads "Enter Buy or sell"** (`out-07/f02-ledger`). That is the shop's hint, but the
   ledger puts money into the tin.
6. **The whistle gives no sign.** H brought no horse in 6 s, and nothing on screen says she heard
   (`out-09/h00` → `h01-whistled`). She was beside Jo about 19 s later (`h08-T-8s`).
7. **Reload and Fists share the pad's B.** The Controls list shows both on B (`out-04/c05-controls-4`). Its movement
   rows show "—" for the pad, not the stick. To see it: pause, then Controls.
8. **The walk's footfalls are uneven, and the horse's head does not nod** (`evidence/anim/README.md`). Each of these
   is labelled "LH LF RH RF (4-beat lateral)":
   - horse/walk: the order is RF, LF, LH, RH in the first stride and RF, LH, LF, RH in the next, with beats 0.03 to
     0.47 s apart.
   - horse/walkfast: both front feet land together at 1.05 s.
   - rider/walk: RH and RF land 0.05 s apart (1.283 and 1.333 s).

   In `horse-walk.png` frames 8–11 the head and neck stay level.
9. **The perf evidence predates the build** (`g5/perf.txt`, `perf.json`). It is from G5, about 01:00, before about ten
   commits including the whole chapter. Re-run the perf stage on 496c22c.
10. **No soak on this build.** `evidence/p8/soak.txt` is missing. The newest story stage result (`g6/storybot.txt`,
    14:25) is from the build before 496c22c.
11. **Engine jargon on the Settings screen.** It reads "Characters: Cards are drawn exactly as in the 2D games…"
    (`out-03/b01-settings`), which means nothing to a player of this game.

POLISH: 16/20, lowest 1
