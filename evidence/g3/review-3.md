# G3 review, round 3 (reviewer 3)

Judged from `evidence/anim/*.png` and its README, the four fight strips, both ride strips and
`evidence/g3/systems-s1-s5.txt`. I did not read the source. I enlarged and cropped every strip I cite, and
measured some of them with small pixel scripts:
- **Foot plants:** I tracked where each hoof or boot touches the ground, frame to frame, and compared that with
  how far the ground scrolls at the same depth.
- **Body bob:** I took the top of the outline at fixed columns.
- **Recoil:** I measured how far the horizon shifts in the fight frames.
- **Repeats:** I diffed consecutive frames.

I also filmed four lab sets myself (`person/fire`, `person/shotgun` from t=0, and `horse/walk`, `trot` and
`gallop` after a 3 s warm-up). The output is in `tmp/review3/fresh-1794418106/`, and none of my processes are
still running.

Frame numbers below are the strips' own labels. Pixel figures are in each strip's own frame size: 360×220 for
the horse sets, 480×300 for the rider, mount and dismount sets, and 720×405 for the fight frames.

---

## 1. Rider and horse read as weighty with no foot slide — **2 / 2** (a low 2)

**No foot slide: confirmed independently, not just taken from the README's 0.000.**
- **Horse gaits.** A planted hoof moves back across the screen at the same speed as the ground at its depth, to
  within one low-res pixel.
  - `horse-walk` f0→f4: one hoof steps −8, −8, −8, −8 px per frame. The ground at that depth scrolls −8.
  - `horse-gallop` f0→f2: −30 and −28 against a ground scroll of −30.
  - `horse-trotslow` f0→f7: one hoof is held for 8 frames, at −10 to −14 per frame against −12.
  - `horse-canterfast` f1→f5: −20 per frame against −20.
  - `walkfast`, `trotfast` and `gallopslow` behave the same way.
- **Jo on foot.** `person-walk`, `-jog` and `-sprint` hold the same way (sprint f1→f4: −16 to −18 against −18).
- **During mount.** The boot Jo stands on stays put through `person-mount` f0–f4.

**Weight reads in the bodies.**
- **Bob grows with speed.** The horse's back rises and falls about 2 px at the walk (with an 8 px head nod),
  4 px at the trot, about 8 px at the canter and 8–12 px at the withers in the gallop.
- **Head and neck pump.** At the canter and gallop the head moves 16 px (`horse-canter`, `horse-gallop`).
- **Suspension phase.** In `horse-gallopslow` f10 every hoof is at least 6 px off the ground.
- **Braking.**
  - `horse-skid` f0–f4: the horse sits down onto its haunches.
  - `horse-slowdown` f1–f3: it braces on straight forelegs with its head up.
- **Landing.** In `horse-jump` f2–f3 the body compresses as it lands.
- **Jo moves on the horse, not welded to it.**
  - In `rider-trot` f4 her hat rises about 8 px relative to the saddle skirt, a slight post.
  - She sits upright at the walk and trot and folds into a forward seat at the gallop (`rider-gallop`).
- **In play.**
  - `ride-chase` f10–f12: the horse banks into the turn.
  - `ride-chase` f7–f14: dust kicks up at each stride.
  - `ride-cine` f17 is a convincing gallop.

It stays a 2 because the riding itself convinces. Each defect below is real, though, and together they come
close to a 1.

## 2. Gun feedback — **1 / 2**

**The shooter's side is good.**
- **Ammo counter.** It ticks down on each shot: revolver 6→5 at f3 and →4 at f14; repeater 12→11 at f3 and →10
  at f23; shotgun 2→1 at f3 and →0 at f14.
- **Muzzle flash.** It shows on every shot.
- **Camera kick scales with the gun.** Peak horizon shift is +13 px for the revolver (f4, settled by f10),
  +9 px for the repeater and +29 px for the double-barrel (f5 and f15).
- **Recoil pose.** Running the lab myself, `person/shotgun` f13–14 shows the gun climbing about 10° and her
  head tipping back.
- **Hit markers.** A white X marks a hit and a red X a kill, and the ring turns white once the target is down.
- **Kills read well.**
  - Revolver f14–f29: he throws his arms up, then folds to the ground.
  - Repeater f23–f29: he flinches, staggers and crumples.
- **The horse reacts.** The horse standing beside Jo turns away from the gunfire (f5 onwards).
- **Buffered press.** A press while the repeater is cycling is held and fires when ready (pressed f14, fired f23).

**Everything that is not a kill is weak, and the double-barrel is the worst.** The defects below cost the point.

---

## Defects, most important first

1. **The double-barrel does not land.** Gun feedback; cost the point.
   - In `fight-shotgun` both blasts hit at 8 m (f3, f14). Each gets a hit marker, a white flash and blood flecks.
   - The man is never knocked back and never staggers: f17–f21 shows at most a slight sag.
   - At f23–f29 he is upright and moving.
   - The game's heaviest close-range gun leaves its target less affected than one revolver kill does.
2. **A hit that does not kill gets no body reaction.** Gun feedback; cost the point.
   - Revolver f3 (`fight-revolver`): three frames of all-white silhouette (f3–f5) and a red fleck. His stance
     is unchanged from f3 to f13.
   - The repeater's first hit (f3–f7) is the same.
   - The hit reads as a colour swap, not an impact. The hit-marker X also sits exactly over his head and torso
     (f3–f9), which hides what little reaction there is.
3. **The repeater's buffered press gets no acknowledgement for 0.3 s.** Gun feedback.
   - In `fight-repeater` Jo's head and hands settle by about f12. That region then does not change from f12 to
     f22 (frame-to-frame difference 1.5 or less).
   - The f14 press shows no lever motion and no HUD cue until the shot at f23.
   - Meanwhile the target starts running and the reticle slides off him at f22, yet the f23 shot still scores
     a hit.
4. **Mount and dismount stretch Jo's leg and are nearly weightless.** Item 1; did not cost the point.
   - **Mount.** In `person-mount` f4 her belt is at saddle height (y≈52) while one boot is still on the ground
     (y≈167). That makes her leg about 115 px from hip to sole, against about 80 px standing in f0, roughly 40%
     too long.
   - **Dismount.** `person-dismount` f4 has the same stretch (belt y≈72, sole y≈187). In f3 a boot hangs below
     the horse's belly.
   - **Speed.** She goes from foot in the stirrup (mount f1, 0.29 s) to standing over the saddle (f5, 0.65 s)
     in about 0.36 s. In `ride-chase` she is beside the horse at t=0.3 s and seated at t=0.9 s.
   - **Not measured.** The README marks both sets "n/a: no foot moves" (and `person-pivot` too, where a knee
     visibly lifts at f1), so the drift metric never checks the one place where a planted foot carries the body.
5. **The mounted muzzle flash is barely visible.** Gun feedback.
   - In `fight-revolver-mounted` f3 and f14–f16 the flash is a sliver of a few pixels behind Jo's back.
   - The horse under her does not react to the shot.
6. **On killing shots the kick lands late.** Gun feedback.
   - Two consecutive frames are pixel-identical on every killing shot: f14 and f15 in `fight-revolver` and
     `fight-revolver-mounted`, and f23 and f24 in `fight-repeater`.
   - The camera kick then arrives two frames (about 67 ms) after the flash, at f16 and f25. Shots that do not
     kill kick on the flash frame (f3).
   - Tracer dots appear only in those frozen frames; there are none on the f3 shots.
   - At one frame long, the freeze reads more like a hitch than a deliberate hit-stop.
7. **Jo's own body barely recoils.** Gun feedback.
   - In my `person/fire` run the revolver flashes at f14 and only the wrist flips at f15. Torso and shoulders
     do not move.
   - In the over-the-shoulder fight view the revolver and shotgun are hidden behind her, so only the camera
     kick sells the shot.
8. **The horse's legs are rigid posts.** Item 1.
   - From knee to hoof each leg is a straight dark rod with a block of a hoof.
   - The fetlock does not drop under load at mid-stance (`horse-gallop` f2 and f8, `horse-walk`), so weight
     reads only through the body's bob, never at the ground.
   - The forelegs land almost together in the gallop (`horse-gallop` README: LF and RF both at 0.367 s). The
     strip shows them parallel (f0, f7; `horse-speedup` f9, f11; `rider-gallop` f0, f5, f6), which looks
     slightly rocking-horse.
9. **The gait rhythm is uneven at times.** Item 1.
   - **Published walk.** In the walk's filmed window the README footfalls are RF 1.5, LH 1.567, LF 1.667,
     RH 1.9, with the next RF about 2.33. The gaps are 0.07, 0.10, 0.23 and 0.43 s, where an even four-beat
     walk would be about 0.21 s each.
   - **Walk in my run.** The front feet land 33 ms apart (1.617/1.65 s and 2.55/2.583 s), and the beat only
     evens out after about 3.8 s.
   - **Trot.** It holds 0.333 s until 2.95 s, then runs 0.20, 0.15, 0.27, 0.23 and 0.18 s up to 3.98 s.
   - **Gallop.** Two strides around 3.1–3.6 s shorten to about 0.25–0.28 s from the usual 0.47 s.
   - I cannot tell from the outside whether something in the lab set prompts these changes.
10. **The play cameras hide most of the weight.** Item 1.
    - The chase camera shows horse and rider small and from behind (`ride-chase`).
    - The cinematic camera loses them behind a ridge, with only the hat showing (`ride-cine` f16, t=14.1 s).
11. **Sound is not covered.** Gun feedback. No artifact includes it, so half of what makes gun feedback work
    could not be judged.

G3 FEEL: 3/4 — PASS
