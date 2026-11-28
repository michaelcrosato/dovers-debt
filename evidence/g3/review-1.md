# G3 review 1: core feel (rider/horse weight, gun feedback)

Reviewer: a fresh reviewer working from the brief only. I did not read the game's source.

**What I looked at.** Every horse strip (idle, walk, trot, canter, gallop, turn, back, skid, rear, buck, spook, jump,
fall), every rider strip (walk, trot, canter, gallop, ridefire), the person strips (walk, jog, sprint, crouch, pivot,
vault, aim, fire, rifle, shotgun, reload, hit, die, punch, knife, mount, dismount), all four fight strips, both ride
strips, the anim README and systems-s1-s5.txt. I cut the frames out and enlarged them. I also measured outlines,
saddle and back lines, the horizon and frame brightness pixel by pixel; the scripts and crops are in `tmp/review1/`.

I also ran one extra film with the brief's own command: lab `rider/trot`, 24 frames at 1/30 s (`tmp/review1/x-rider-trot.png`).
That covers a whole trot cycle; the shipped strips cover only 0.35 s.

**Scale.** The picture is rendered at low resolution and doubled, so every measurement below moves in 2 px steps.
In the rider strips one render pixel is about 4 cm; in the horse strips it is a little under 4 cm.

---

## 1. Rider and horse read as weighty with no foot slide: **1 / 2**

### What works

- **Gait patterns and timing.** The footfall order and timing are right (README rows horse/walk to horse/gallop):
  - Walk: four-beat lateral, a hoof every 0.233 s.
  - Trot: diagonal pairs.
  - Canter: LH, then LF+RH, then RF, with a suspension gap.
  - Gallop: transverse, LH RH LF RF, 0.5 s cycle at 12.5 m/s (a stride of about 6 m, which is plausible).
- **Gallop poses.** `horse-gallop.png` frames 1–3 show a real gathered phase and frames 4–7 an extended one.
- **No slide at the lab speeds.** The planted hooves travel backwards on screen at about the body's speed. In
  `horse-trot.png` the lowest hoof's x goes 162 → 152 → 142 → 134 px over frames 0–3. The README gives 0.000 drift
  for the walk, trot, canter and gallop.
- **Some body motion.**
  - The canter rocks a little: the withers line goes 42 → 48 px while the rump stays within 2 px (`horse-canter.png` frames 0–4).
  - The horse leans into the turn (`ride-chase.png` frames 11–12).
  - Dust is kicked up at the gallop (`ride-chase.png` frames 6–12).
  - The skid sits back on the haunches (`horse-skid.png` frames 0–3).

### Defects (most important first)

1. **The trot carries no weight.**
   - Over a whole trot cycle (my 24-frame film, plus `rider-trot.png` frames 0–7), the horse's rump outline and
     Jo's torso do not move by one pixel.
   - Only the top of Jo's hat flickers, by one render pixel (y 42/44).
   - In `horse-trot.png` the saddle top is at y = 46 in all 8 frames, and the withers move one render pixel.
   - The horizon and the hoof line are constant too, so the camera is not hiding the motion.
   - The trot should be the bounciest gait. Here a rigid barrel glides on paddling legs, and the rider neither sits
     the trot, posts nor absorbs it.
2. **The rider is a statue.**
   - `rider-walk.png` frames 0–7: Jo's head and torso are pixel-identical in every frame.
   - `rider-canter.png` and `rider-gallop.png`: her head moves at most one render pixel (44–46 and 42–44). Her
     hips don't follow, and her torso doesn't pitch with the canter's rock.
   - `rider-ridefire.png`: her body is frozen and the gun arm is perfectly level.
3. **The horse never takes the rider's weight.**
   - `person-mount.png` and `person-dismount.png`: Jo gets up in about 0.27 s and down in about 0.36 s.
   - Through both, the horse's back line is pixel-identical in all 8 frames: no dip and no bracing step.
   - On the dismount she lands with straight legs and no knee give (`person-dismount.png` frames 3–4).
4. **The jump has no flight arc and lands wrong.**
   - In `horse-jump.png` frames 1–3 the hooves leave the ground only because the legs fold up. The saddle top
     stays at 42–46 px against 46 px standing; the horse pitches about its middle without rising.
   - At frame 4 the body has sunk about 6 px below its standing height, the front legs are still tucked and no hoof
     is down (lowest pixel y = 121, against the ground at 139).
   - At frame 5 it snaps upright, mid-stride.
   - The rig's own touchdown list starts with a hind hoof (LH at 1.017 s, then LF+RH at 1.1 s). A horse lands on
     its forelegs first.
5. **The ride's speed changes have no inertia.**
   - Speeding up, `ride-chase.png` reads 0 → 2.6 → 5.3 → 7.9 → 10.5 → 12.5 m/s at 0.3 s steps. That is a
     straight ramp of about 8.8 m/s², with no easing as it nears top speed.
   - Pulling up (frames 14–17), it reads 12.5 → 7.6 → 2.8 → 0.9 m/s. That is about 16 m/s², or 1.6 g: the horse
     stops from a full gallop in roughly one stride (about 5 m).
   - Nothing in these speed curves suggests a horse of 500 kg.
6. **"No foot slide" is shown only at the lab speeds.**
   - The README's drift column is measured in the lab, at each gait's own speed. In the actual ride the horse walks
     at 2.6 and 2.8 m/s (`ride-chase.png` frames 3 and 16; S2 gives the walk as 29 units/s, about 1.8 m/s). It
     trots at 5.3 m/s (frame 4, native 4.0) and gallops at 10.5 m/s (frame 6, native 12.5).
   - None of these off-speed states or transitions is measured. The chase strips (one frame every 0.3 s, from
     behind) cannot show slide.
   - The column is 0.000 everywhere, even where that tells us little: `person/lead` lists no footfalls and still
     reports 0.000, and `horse/skid`, a sliding stop, reports 0.000.
7. **The player's view undersells the horse.**
   - In `ride-chase.png` horse and rider are about 110 px tall when standing (frame 0) and about 70 px at the gallop
     (frames 6–12), out of 315 px, seen from directly behind. The gait is hard to read.
   - The dust is flat, opaque cream hexagons that cover the hooves (`ride-cine.png` frames 9, 16 and 17), which
     also hides ground contact.
8. Minor: the README labels `horse/back` "4-beat lateral" and lists only 3 footfalls. A rein-back is a two-beat
   diagonal gait.

**Why 1.** The legs and the footfalls at the lab speeds are good. But the things that make an animal feel heavy are
missing or barely there:

- the body answering its own footfalls;
- the rider answering the horse;
- the horse answering the rider;
- landings;
- speeding up and slowing down.

---

## 2. Gun feedback: **1 / 2**

### What works

- **Muzzle flash.** On the shot frame, one frame (1/30 s) of orange light floods Jo and the ground:
  - `fight-revolver.png` frames 2 and 15;
  - `fight-repeater.png` frame 2;
  - `fight-shotgun.png` frame 2;
  - `fight-revolver-mounted.png` frames 2 and 15.

  The mean frame brightness rises by about 11 on foot and about 3 mounted. The mounted strip also shows a flash
  sprite.
- **Tracer.** A dotted orange streak runs to the gunman (`fight-revolver.png` frames 2 and 15).
- **HUD.** The ammunition count drops on the shot frame:
  - revolver 6/24 → 5/24 → 4/24;
  - repeater 12/24 → 11/24;
  - shotgun 2/12 → 1/12;
  - mounted revolver 6 → 5 → 4.
- **Hit and target confirmation.** The gunman turns white for 3 frames (`fight-revolver.png` frames 2–4 and
  15–17). The reticle turns red over a live target (`fight-revolver.png` from frame 4).
- **Kills read.**
  - Shotgun: the gunman folds to the ground with a grey puff (`fight-shotgun.png` frames 4–8).
  - Mounted revolver: one round drops him (`fight-revolver-mounted.png` frames 2–5).

### Defects (most important first)

1. **Two of the four strips never fire the second shot.**
   - `fight-repeater.png` stays at 11/24 and `fight-shotgun.png` at 1/12 from frame 2 to frame 23.
   - Neither shows a flash at frame 15: the frame brightness is flat there, against a jump of 10 at frame 2.
   - The press at frame 15 produced no shot and no feedback at all: no dry click, no lever or hammer motion, no HUD
     cue. The shotgun still had one barrel loaded.
   - Either the input was swallowed by a cooldown the player cannot see, or the gun failed. Both are failures of
     feedback.
2. **There is no recoil anywhere.**
   - The camera does not kick. The horizon sits on the same rows through the shot:
     - `fight-revolver.png` frames 14, 15 and 16 all read 94/106/108 px at three columns;
     - `fight-revolver-mounted.png` is identical across all 24 frames;
     - `fight-shotgun.png` is identical across frames 4–23.
   - Jo's gun hand does not move from frame 14 to frame 16 (`fight-revolver.png`).
   - In the lab, `person-fire.png` changes at most 32 pixels between frames, a one-pixel shift of the hand.
     `person-rifle.png` and `person-shotgun.png` show only a 1–2 render-pixel stock shift at frame 2.
   - A double-barrel shotgun kicks no more than a revolver.
   - Caveat: the fight driver re-aims the camera's yaw at the target every frame, so a horizontal kick could be
     masked. Pitch is not reset, and it shows no kick.
3. **Hits don't land on the body.**
   - The struck gunman does not flinch or stagger, and his pose is unchanged under the white flash:
     - `fight-revolver.png` frames 2–5 and 15–18;
     - `fight-repeater.png` frames 2–5;
     - lab `person-hit.png` frame 5.
   - A non-lethal hit makes no puff where it lands, so the player cannot tell a head, chest or limb hit apart, even
     though S3 scores them 100/48/24.
   - The fight strips' own description promises "the recoil, the hit's flinch and dust". None of the three is
     visible.
4. **The reticle does not predict the shot.**
   - On foot, the first shot fires at frame 2 with the reticle about 85 px (15% of the screen width, roughly three
     body-widths) to the gunman's left: `fight-revolver.png`, `fight-repeater.png` and `fight-shotgun.png`, frame 2.
     It still hits (white flash, tracer to his chest).
   - Mounted, the reticle sits on his waist at frame 1, and one revolver round kills him (frames 2–5). By S3's zone
     values only a head hit kills in one round.
   - What the reticle shows and what happens do not agree.
5. **The weapons feel the same.**
   - Revolver, repeater and shotgun have the same flash: the same brightness jump (+10/+11) and the same single frame.
   - The shotgun shows no pellet spread, and the kill has no knockback: the gunman folds where he stands
     (`fight-shotgun.png` frames 4–6).
6. **The flash reads as a light change on Jo, not as a shot from a gun.**
   - On foot, Jo's whole figure turns orange and grey (frames 2 and 15).
   - From behind, the gun is a lasting yellow blob at her hand (`fight-revolver.png` frames 3–23), not a readable
     weapon.
   - Mounted, her arm stays bent by her face, and the flash sprite floats above her hat (frames 2 and 15).
7. Noise: before any shot, the gunman and the ground at his feet glow orange (all four strips, frames 0–1). It
   looks as if he fired.

Not judged: sound (the artifacts are silent) and slow-motion targeting (S4 proves it exists, but no strip shows it).

**Why 1.** The basics are there and work: a flash, a tracer, the ammunition count, a hit flash and kills. The parts
that make a gun feel good are missing:

- recoil;
- a target that reacts to being hit;
- hit locations the player can read;
- weapons that differ;
- a reticle you can trust;
- a trigger that always answers.

---

## Defects that cost points, most important first

1. **The second shot is swallowed** on the repeater and the shotgun (frame 15 of each strip: no flash, no ammunition
   change, no feedback).
2. **No recoil and no hit reaction.** The camera, Jo and the target never move on a shot or a hit; the only feedback
   is a full-body white flash (all four fight strips, and `person-hit.png` frame 5).
3. **The trot and the rider are rigid.** The horse's barrel and Jo's torso stay still to the pixel across a full trot
   cycle, and Jo is frozen at the walk (`rider-trot.png`, `horse-trot.png`, `rider-walk.png`, my 24-frame film).
4. **The reticle and the result disagree.** Shots fired about 85 px off target still hit; a waist-aimed revolver
   round kills in one (frame 2 of the fight strips, mounted frames 1–5).
5. **The horse ignores the rider's weight** when she mounts or dismounts, and **the jump** has no arc and lands
   hind-first (`person-mount.png`, `person-dismount.png`, `horse-jump.png` frames 1–5).
6. **The ride has arcade inertia:** about 8.8 m/s² speeding up and about 16 m/s² stopping
   (`ride-chase.png` frames 3–7 and 14–17).
7. **"No foot slide" is shown only at the five lab speeds.** The ride walks at 2.6–2.8 m/s and trots at 5.3 m/s,
   which nothing measures.
8. **The guns are not differentiated:** the same flash, no shotgun kick, spread or knockback.

G3 FEEL: 2/4 — FAIL
