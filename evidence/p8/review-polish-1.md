# D10 polish review: Drover's Debt

Reviewer: a fresh reviewer, working from the brief (`evidence/p8/brief-polish.md`). I read only the files the brief
names and the comment at the top of `build/playtest.mjs`, and I looked at every image cited here myself.

**How I played.** I made 21 harness runs, `node build/playtest.mjs tmp/review/NN.json --out tmp/review/out-NN --port 8763 --profile tmp/review-profile`.
Each one ran in the foreground, and I carried play on through save slots 0 to 2. From the title I did the following:

- got up and walked about;
- greeted Hattie, Amos, Pete and Sid;
- fired the revolver beside the camp (out-06 and out-16);
- found Juniper, brushed her and fed her;
- opened the ledger, mounted, used the T ride, and rode out toward the rope corral.

The game clock ran from 06:12 to 09:08, more than the first two minutes. **I did not reach Tallow Springs.** By hand,
steering the horse with the harness's mouse turns, I kept circling the corral (the distance went 65 → 55 m, 20 → 30 → 20 m,
25 → 35 m; out-17, out-19 to out-21). The T ride stalled against a tree 15 m short of the corral (out-18). So I could
not greet anyone in town.

**Sound.** Nobody can hear the game here. `notes/sound-map.md` says that nobody has listened to the mix, and I could not
either. Item 7 is judged only from the map and the check.

## Scores

| # | Item | Score | Evidence |
|---|---|---|---|
| 1 | The first minute is clear | 1 | **Works:** the title is clean (out-01/00-title). The first objectives name their keys: "Get up and walk about (W)" (out-01/01-start) and "Greet Hattie, Sid and Amos Calder: aim at them with Right click, then E (0 of 3)" (out-01/04-walk4s). The counter went 1, 2, 3 of 3 (out-07/01, 03, 07), and the prompts name the person (`E Greet Amos Calder`, out-05/05-aim). **Fails:** nobody's name shows over their head, and no person is highlighted when in focus. Focus picked Hattie while I aimed at the man on the log (out-04/04-aim-seated). Juniper is out of sight behind the wagon (out-07/08). G means Brush on the horse but Antagonize on a person, so when focus slipped to Sid I antagonized him (out-10/03-brushed). Brushing shows nothing (out-11/02). The G6 report says the same about getting down (tap E does nothing; holding E takes the reins). |
| 2 | Rider and horse read as weighty, with no foot slide | 1 | **No foot slide (measured):** the planted-foot drift is 0.000 in every set (`evidence/anim/README.md`). The walk reads well, with bent hocks and planted hooves (horse-walk.png). **Not weighty:** the gallop has stiff, straight stick legs that do not bend. Frames 0, 7 and 8 show a "rocking-horse" full stretch, and frame 5 crosses all four legs in an X under the belly; the barrel height and the head stay fixed (horse-gallop.png, and rider-gallop.png frame 0). The mount ends with Jo standing straight in the stirrups, her head out of frame, not sitting (person-mount.png frames 6–7). After the whistle, Juniper sits half-reared against the side of the wagon (out-08/03-whistled). The README's footfall labels do not match its own times (see the defects). |
| 3 | Gun feedback | 2 | Every element shows in fight-revolver.png frames 2–5: the aim ring, the muzzle flash, the view kicking up (the horizon drops by about 20 px), Jo's arm in recoil, the target flashing white, a hit "X" in the ring (red on a kill, frames 14–16) and a smoke puff. In my own shot (out-06/06-fire, 07-fire-0.3) the recoil pose, smoke at the muzzle and dust at the reticle all show, and the ammo went 6 → 5. sounds.txt asks for gun_revolver and impact_dirt and hears both. **Weak spots:** the hit reaction is a rigid, plank-like lean with a white flash (person-hit.png frames 4–6), and at range the target is a tiny figure. |
| 4 | World composition at three times of day | 1 | **Works:** morning, golden hour and night read clearly in all 11 places (evidence/g5/landmarks.png). Night is readable, with lamp glow in Tallow Springs and at the line camp. The places differ: the trestle at Bitter Ford, the windmill, the cairn, the bones. **Fails:** every cliff and butte uses the same regular wavy-stripe texture, so Anvil Butte looks like a striped drum. Tallow Springs' street is empty at all three hours. Gallows Notch, the hideout, is two tiny sheds far off. Bone Flats at morning is washed out nearly white. Jo and Juniper sit at the right edge, and the horse is cut off in most frames. The Gallows Notch dusk play view (play.png, row 3, left) has smeared ground with a diagonal seam. |
| 5 | Interface consistency (shapes, languages, RTL) | 1 | **Works:** no text is cut off at 1200x900, 1600x900, 2100x900 or 390x844 (evidence/shapes). The en-XA pseudo strings keep both brackets and fit (lines/en-XA-story). zh-XC fits (lines/zh-XC-story). In ar-XB the title and menu mirror to the right, the text runs right to left, and the radar cluster flips (lines/ar-XB-title, ar-XB-story). The ledger panel wraps cleanly (out-14/01-ledger). **Fails:** in ar-XB the objective box stays at the top left and the money panel at the top right, so the HUD is only half mirrored. The Arabic two-line title runs into the menu button at the top right. On the phone shape Jo is pushed against the left edge and cut off (shapes/390x844). All the language and shape shots show only the title and the opening frame (no panel, prompt or speech), so consistency elsewhere cannot be seen. |
| 6 | People react believably | 1 | **Greetings work:** each person answers with a line ("Keep your hand steady.", "Jo.", "Hey, Jo.", "Stew's on."; out-07/01, 03, 07 and out-05/09), and Antagonize brings "What's the matter with you?" (out-10/03). **A gun gets nothing:** I fired twice within a few metres of the outfit at camp, and nobody flinched, turned or spoke (out-06/06 to 10, out-16/02 to 05). Bystanders in fight-revolver.png keep their idle poses too, and the G6 playtest saw the same in town. **Crime and the clock are not shown:** S7, S8 and S12 are bare pass counts ("PASS S8: 10 checks"). Hattie gives the same line on every greeting. |
| 7 | Every action sounds | 1 | The sound map covers about 75 events (moving, fighting, chores, animals, interface, modes). The check (`evidence/p8/sounds.txt`) passes 11 of 11, but it covers only 11 actions, so the rest is only the map's claim. For a greeting the map wants `tick` and a voice, but the check asks only for `voice`. Nobody has listened to the mix (sound-map.md), and I cannot hear it here. |
| 8 | Prompts show the right glyphs | 1 | **Keyboard:** the prompts draw the keys as key caps (`E Greet …`, `G Brush`, `R Feed`, `H Follow me`, `Enter`, `Esc`; out-11/01-aim-horse, out-08/01-map). **DualSense:** they show the pad's own buttons, "aim at them with L2, then △" and `△ Mount Juniper` (evidence/p8/pad-prompts.png). **Rebinding unproven:** that a prompt follows *the player's own* key is not shown anywhere. The S14 line is only "PASS S14: 6 checks", with no keys, rebinding or glyphs listed. |
| 9 | Stability | 1 | **Clean runs:** in the soak (`evidence/g4/soak.txt`) 20.4 min of game time had 0 page errors and 0 errand exceptions, the heap went 81.4 → 72.2 MB and the counts stayed bounded. The storybot (`evidence/g6/storybot.txt`) finished two full runs to both endings with 0 page errors and the same state hash. `evidence/verify/last-only.txt` passes 7 of 7 steps, but it is a *partial* run. My 21 runs logged no page errors. **One stall:** on my first try of 03.json the page stopped answering right after a greeting, and the screenshot timed out after 30 s. That is the same place where the G6 playtest logged five stalls. A retry passed, and the machine was shared, so I cannot say for certain the game caused it. |
| 10 | Performance | 2 | Against the budgets in `evidence/perf.json` and `evidence/g5/perf.txt`: the worst update step is 1.38 ms (budget 3), with 157 draw calls (300), 484,840 triangles (500,000), boot in 3.6 s (10), no new pipelines after boot (27 → 27), and a heap flat at 82.4 MB over a 1 min soak. The 20 min soak drew frames in a mean 5.4 ms in software GL. All are within budget, but the triangle count leaves only 3 % headroom. |

**Total: 12 of 20.** No item is at 0, but the total is below the pass mark of 16.

## Defects (where and how to see each again)

1. **G does two things.** On the horse it is Brush; on a person it is Antagonize. Aiming at Juniper beside Sid and holding G
   antagonized Sid ("What's the matter with you?"). See `tmp/review/10.json` → `out-10/03-brushed.png`.
2. **No sign of who is in focus.** No outline and no name appear on the person, and focus can pick someone other than the
   person at the reticle. Aiming at the man on the log gave `E Greet Hattie Lund` (`tmp/review/04.json` → `out-04/04-aim-seated.png`).
   At about 5 m from Sid, aiming gave no prompt at all (`out-02/06-aim-wagon.png`, `out-06/02-aim`).
3. **The horse is hidden.** Juniper, needed for "Brush Juniper and feed her", stands out of sight behind the wagon, and the
   objective does not say where (`out-07/08-next-objective.png`).
4. **Brushing gives no feedback.** Holding G for 3 s on Juniper changes nothing on screen. The objective moves on only
   after R (Feed) (`tmp/review/11.json` → `out-11/02-brushed.png`, `03-fed.png`).
5. **Nobody reacts to a revolver shot at camp.** The outfit within 5–10 m keep their idle poses and say nothing
   (`tmp/review/06.json` → `out-06/06-fire.png` to `10-camp-after-3s.png`; `tmp/review/16.json` → `out-16/02` to `05`). The
   bystanders in `evidence/anim/fight-revolver.png` frames 2–16 do not react either.
6. **The gallop is stiff.**
   - The legs are rigid sticks with no flex at the knee or hock.
   - The full stretch is "rocking-horse" style (`evidence/anim/horse-gallop.png` frames 0, 7, 8; `rider-gallop.png` frame 0).
   - All four legs cross in an X under the belly (horse-gallop frame 5).
   - The barrel and the head do not rise or fall.
7. **The mount does not finish seated.** It ends with Jo standing straight-legged in the stirrups, her head above the
   frame (`evidence/anim/person-mount.png` frames 6–7).
8. **The horse takes an odd pose after the whistle.** After H, Juniper is half-reared and pressed against the side of the
   wagon (`tmp/review/08.json` → `out-08/03-whistled.png`, right side).
9. **The footfall labels in `evidence/anim/README.md` contradict their own times.**
   - horse/gallop: both fores land at 0.367 s, yet the label says "4-beat transverse".
   - horse/walk: the first cycle is RF, LF, LH, RH, against the label LH LF RH RF.
   - horse/trot: the diagonal pairs land 0.1 s and then 0.33 s apart, not evenly.
10. **The T ride camera filled the frame with a blank brown and grey surface.** The camera was inside some object, with
    the HUD hidden (`tmp/review/14.json` → `out-14/05-ride14.png`). In that 14 s ride from the wagon, the distance to the
    corral stayed at 30 m (`03-mounted`, `06-T-off`).
11. **The T auto-ride stalls against a cottonwood trunk 15 m short of the corral.** It was still stuck after 18 s
    (`tmp/review/18.json` → `out-18/01-T8`, `02-T18.png`, `03-Toff.png`; all three read "· 15 m").
12. **The page stalled right after a greeting.** The screenshot timed out after 30 s on the first try of
    `tmp/review/03.json` (after "tap E, wait 2"). That is where `evidence/g6/playtest.md` logged its stalls. The retry
    passed, and the machine was shared.
13. **The right-to-left HUD is only half mirrored.** The radar cluster flips, but the objective stays at the top left and
    the money panel at the top right (`evidence/lines/ar-XB-story.png`). The Arabic two-line title touches the menu
    button (`evidence/lines/ar-XB-title.png`).
14. **The language and shape evidence shows only the title and the opening frame.** No panel, prompt or speech is shown in
    en-XA, zh-XC or ar-XB, or at any shape (`evidence/lines/*`, `evidence/shapes/*`). On the phone shape Jo is pushed
    against the left edge and cut off (`evidence/shapes/390x844.png`).
15. **World composition** (`evidence/g5/landmarks.png`):
    - The same regular wavy-stripe texture covers every cliff, and Anvil Butte reads as a striped drum.
    - Tallow Springs' street is empty at all three hours.
    - Gallows Notch is two small sheds far off.
    - Bone Flats at morning is nearly white.
    - The horse is cut off at the right edge in most frames.
    - The ground is smeared with a diagonal seam in `evidence/g5/play.png` (row 3, left: Gallows Notch at dusk).
16. **The HUD in `evidence/g5/play.png` is not the current HUD.** It shows its status icons as blank circles, while the
    live game draws a heart, lungs, a horseshoe and an eye (compare `out-01/01-start.png`).
17. **Sound check coverage.** `evidence/p8/sounds.txt` checks 11 actions out of about 75 mapped events. Its greeting row
    wants only `voice`, while the map says `tick` and voice. Nobody has listened to the mix.
18. **Rebinding is not evidenced.** S14 in `evidence/g6/systems-s1-s15.txt` is a bare "PASS S14: 6 checks".
19. **Hattie repeats her line.** She says "Keep your hand steady." on every greeting (`out-02/02-greet1`, `05-greet2`;
    `out-03/03`, `06`).
20. **Minor visual glitches:**
    - Ember and dust sprites near the camera draw as big flat hexagons: at the left edge in `out-06/06-fire.png`, and under
      the hooves in `out-15/03-faster.png`.
    - Around the camp the camera often sits under a tree canopy that covers the top third of the frame
      (`out-06/01-near-wagon.png`, `out-19/05-w.png`).

POLISH: 12/20, lowest 1
