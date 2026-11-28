# G3 review, round 2 (fresh reviewer)

**Sources.** I judged from these artifacts:

- `evidence/anim/README.md`.
- Horse sets: walk, trot, canter, gallop, walkfast, trotslow, trotfast, canterfast, gallopslow, speedup, slowdown, skid and turn.
- Rider sets: walk, trot, canter, gallop and ridefire.
- Person sets: walk, jog, sprint, mount, dismount, fire, rifle and shotgun.
- `ride-chase.png` and `ride-cine.png`.
- All four `fight-*.png` strips.
- `evidence/g3/systems-s1-s5.txt`.

I read no game source and no other file under `evidence/g3/`.

**Measurements.** Small pixel scripts (`tmp/review2/*.py`) measured these things on the PNGs:

- Each planted hoof's or foot's movement per frame, compared with the ground texture's own scroll measured at the hoof line.
- Silhouette extents and heights.
- Camera kick, read from Jo's hat-top height.
- Saturated muzzle-glow pixels per frame.

**My own films.** I filmed two lab sets again with `build/filmstrip3d.mjs` at finer steps. The results are `tmp/review2/su_fine.png` (horse/speedup, 16 × 0.08 s from 0.4 s) and `tmp/review2/mount_fine.png` (person/mount, 16 × 0.04 s from 0.5 s). Both runs exited cleanly.

## 1. Rider and horse read as weighty with no foot slide: **1 / 2**

### What holds up

**No foot slide: confirmed by my own measurement, not only by the README's 0.000.** The picture is pixel-doubled, so 2 px is one render pixel. Planted hooves move backwards at the ground's own scroll rate to within one render pixel, in every set I tracked:

| Set | Planted hoof, px per frame | Ground scroll at hoof line, px per frame |
|---|---|---|
| horse-walk | −6 to −8 | 6 to 8 |
| horse-trot | −12 | 12 to 14 |
| horse-canter | −16 | 14 to 18 |
| horse-gallop | −28 | 26 to 34 |

The off-speed sets match to the same precision: walkfast, trotslow, trotfast, canterfast and gallopslow. Person walk, jog and sprint feet track the ground the same way.

**The beats and body motion carry weight:**

- Each gait's footfall order is correct (README).
- The gallop has a real gathered suspension: in horse-gallop frames 8–9, no hoof is within 8 px of the ground (gallopslow frames 5–7 likewise).
- The head nods at the walk.
- The trot bounces twice per stride, and the canter and gallop rock.
- Dust puffs mark the footfalls (ride-chase frames 7–17, ride-cine frames 6–14).
- horse-skid frames 1–5 is a proper sit-down on the haunches.

**Jo rides properly:**

- She posts the trot once per stride. In rider-trot, her hat top is at 62 px while she sits (frames 2–3) and 52 px at the top of the rise (frame 5).
- She follows the canter.
- She rides forward at the gallop.

### What costs the point (most important first)

1. **The pull-up has no weight.**
   - In ride-chase frames 14 → 15 → 16 → 17 (0.3 s apart) the labels read 12.5 → 8.9 → 5.4 → 1.8 m/s. That is about 12 m/s² (about 1.2 g) held for 0.9 s, from gallop to walk.
   - Each gait is on screen for less than one of its own strides (README: a canter stride is about 0.47 s, a trot stride about 0.65 s).
   - Jo stays bolt upright through it (frames 15–17). She does not lean back or brace, and there is no slide.
   - The sliding stop seen in horse-skid never appears in the ride.
2. **A hind leg is flung back and left hanging when the horse speeds up out of the walk.**
   - In horse-speedup frames 2–3 (0.7 s and 0.95 s), a straight stick of a leg trails behind the croup, off the ground. The silhouette reaches 8–16 px further back than in any other frame (left edge at x = 108 and 104, against 116–120).
   - The README footfalls for this set have no left-hind touchdown between 0.2 s and 1.567 s, while the other three legs strike five times.
   - My finer film shows the same thing: in `tmp/review2/su_fine.png` frames 6–9 (0.88–1.12 s) the leg is held straight back for about 0.25 s. The rig reports the left hind's first touchdown at 1.542 s.
3. **Mounting is a pop, and the horse ignores the rider's weight.**
   - In person-mount, frames 5 → 6 (0.65 → 0.74 s), the rider goes from standing on the stirrup to over the saddle in a single 0.09 s step. In my 0.04 s film (`tmp/review2/mount_fine.png`, frames 3 → 5) the whole rise takes about 0.08 s.
   - person-dismount frames 2 → 3 goes from seated to a foot on the ground in one 0.09 s step as well.
   - In both strips the horse never shifts, braces or dips under the rider.
4. **Smaller problems:**
   - Jo is a statue at the walk. In rider-walk her hat top stays within ±1 px for the whole stride, with no pelvis swing.
   - The lower legs are rigid blocks with no give at the fetlock or pastern, so landings never compress (canter and gallop strips).
   - The gathered gallop reads as a tangle of crossed sticks under the belly (horse-gallop frames 8–9, rider-gallop frames 2–4).
   - ride-cine does not match ride-chase: at frames 6 → 7 it reads 6.9 → 11.6 m/s, where ride-chase reads 6.9 → 8.4. Either that is a burst of about 1.6 g, or the cinematic strip is not the same ride. The cinematic strip also never shows the pull-up.
   - ride-cine frame 16 is framed through a large flat terrain face that covers about a third of the shot.

## 2. Gun feedback: **1 / 2**

### What is there

- **HUD ammo** counts down on the shot frame:
  - Revolver: 6 → 5 at frame 3, then 5 → 4 at frame 14.
  - Repeater: 12 → 11 at frame 3, then 11 → 10 at frame 23.
  - Double-barrel: 2 → 1 at frame 3, then 1 → 0 at frame 14.
- **Fire rate** is enforced: the repeater's second press at frame 14 fires at frame 23.
- **Muzzle flash and tracer:** a bright flash on the shot frame, and a tracer line (fight-revolver frames 14–15, mounted frames 14–15).
- **Camera kick** scales with the weapon, measured as how far Jo's hat top drops:

  | Strip | Kick |
  |---|---|
  | Revolver | 14 px |
  | Repeater | 10 px |
  | Double-barrel | 28 px |
  | Mounted revolver | 16 px |

  It recovers in about 7 frames.
- **Hit confirmation:**
  - The target flashes white for 3 frames (fight-revolver frames 3–5).
  - After the second hit he goes down to his knees (fight-revolver frames 19–23).
  - The double-barrel throws blood.
  - The reticle is red while it is on the target.

### What costs the point (most important first)

1. **The muzzle glow never goes out.**
   - In all four strips, a solid yellow-orange disc stays on the gun from the first shot to the last frame. It does not drift, grow or fade.
   - Counts of saturated warm pixels in the muzzle region, by frame:

     | Strip | Before the first shot | Shot frame | After the shot |
     |---|---|---|---|
     | fight-revolver | 0, 0, 0 | 580 | 296 → 204 through frame 13; second shot 598; then 284 → 236 to frame 29 |
     | fight-shotgun | 0 | 2162 | about 500, held for 26 frames |
     | fight-repeater | 0 | 946 | about 330, held for 20 frames |

   - After the first shot the gun carries a lamp at 40–50 % of the flash's own brightness.
   - The first flash lasts only one frame, so its pop is mostly lost against that glow (crops of fight-revolver frames 4–13 and 17–29).
2. **The kick falls out of sync with follow-up shots.**
   - On the first shot, flash, HUD change and camera kick all land on frame 3.
   - On the second shot, flash, HUD change and tracer land on frame 14 (repeater: 23), but the camera kick starts on frame 16 (repeater: 25). That is 2 frames (67 ms) late in all four strips.
   - The second flash also smears over 3 frames, where the first lasts 1. Follow-up shots feel mushy next to the first.
3. **Hits push nothing.**
   - Apart from the white flash, the target has no flinch, stagger or knockback.
   - A double-barrel shot into his back from 8 m (fight-shotgun frame 3) leaves him standing and facing Jo for 10 frames. That is exactly how he takes a revolver round.
   - With the revolver and the double-barrel, the first hit spins him 180° to face Jo within 2 frames (fight-revolver frames 2 → 4). It reads as a pop.
   - With the repeater he does not turn at all for 16 frames, then turns slowly (frames 19–22). The reaction is not consistent between weapons.
   - The double-barrel's blood is a handful of large red squares that hang motionless in the air for the rest of the second, still floating above the kneeling man (fight-shotgun frames 7–29).
4. **Jo herself does not recoil.**
   - All the kick is camera. Her hat and the target move together, which is a pure camera pitch. Her arm and shoulder do not move relative to her head, even for the double-barrel.
   - The lab strips agree. person-fire has a small revolver muzzle flip (the muzzle tip moves 6 px back and 2 px up for 2 frames) and no reaction in the torso. person-rifle and person-shotgun show no recoil within their windows.
5. **The mounted shot is hard to read.**
   - In fight-revolver-mounted, Jo's head and shoulder hide most of the flash (frame 3), so the shot reads mainly through the camera kick.
   - The same stuck glow follows the first shot.
   - The "E Get down" prompt sits over the horse throughout the fight.
6. **The feedback is hard to read.**
   - The ammo counter is small, pale text on a pale sky.
   - The reticle neither blooms after a shot nor shows the double-barrel's spread, although systems S3 has hip spread at 6.3 times the aimed spread.
   - There is no hit marker beyond the target's flash.
   - The ring's red → white change has no consistent meaning. It turns white on the killing shot (revolver frame 14, shotgun frame 14), but on the repeater it turns white at frame 22, a frame before the shot hits.

## Defects that cost points, ranked

1. A muzzle glow stays on the gun from the first shot to the end of each strip (all four fight strips, frames 4–29).
2. The pull-up from 12.5 to 1.8 m/s takes 0.9 s (about 1.2 g), with no slide and no brace from the rider (ride-chase frames 14–17).
3. Hits have no physical reaction:
   - The target snaps 180° in 2 frames (fight-revolver frames 2–4).
   - Not even a double-barrel shot from 8 m makes him flinch or knocks him back (fight-shotgun frame 3).
   - The blood freezes in mid-air (fight-shotgun frames 7–29).
4. The camera kick on every follow-up shot comes 2 frames after the flash:
   - fight-revolver: 14 → 16.
   - fight-shotgun: 14 → 16.
   - fight-repeater: 23 → 25.
   - fight-revolver-mounted: 14 → 16.
5. As the horse speeds up out of the walk, a hind leg is flung back and held off the ground:
   - horse-speedup frames 2–3.
   - README: no left-hind touchdown between 0.2 s and 1.567 s.
   - My film `su_fine` frames 6–9.
6. The mount pops, and the horse never reacts to the rider:
   - person-mount frames 5 → 6.
   - My film `mount_fine` frames 3 → 5.
   - person-dismount frames 2 → 3.
7. Jo's body does not recoil, the flash is hidden when she is mounted, and the HUD is faint.

G3 FEEL: 2/4 — FAIL
