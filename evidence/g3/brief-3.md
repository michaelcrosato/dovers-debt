# G3 review brief, round 3 (given to a fresh reviewer with no other context)

You are reviewing the core feel of a 3D western action game built entirely in code: low-poly figures drawn from
primitive shapes, a deliberately low-resolution (PS1-like) picture with toon shading and outlines, running in a
browser. A woman (Jo) rides a horse (Juniper), walks, fights with guns, a knife and fists. Judge only from the
artifacts below and, if you want, from running the game yourself. Do not read the game's source code to form your
judgement and do not change any file in the project; write only your review and any scratch files under `tmp/`.

## The two rubric items you score (each 0, 1 or 2)

1. **Rider and horse read as weighty with no foot slide.**
2. **Gun feedback.**

0 = absent or broken, 1 = present but weak or flawed, 2 = convincing. The gate passes at 3 of 4 or better.

## Artifacts (all under the project root, `/home/user`)

- `evidence/anim/*.png`: animation filmstrips from the game's animation lab, one body seen from the side playing one
  set, frames left to right (frame numbers top left). Subjects: `horse-*`, `rider-*` (Jo on the horse), `person-*`
  (on foot), `pronghorn-*`, `wolf-*`, `coyote-*`, `dog-*`.
- `evidence/anim/README.md`: for each set, the frame timing and the rig's own measurements: each foot's touchdowns in
  order (the gait's beat) and the largest distance any planted foot moved while it was on the ground (0 = no slide),
  including sets off each gait's own speed and through speed changes (`horse-walkfast`, `-trotslow`, `-trotfast`,
  `-canterfast`, `-gallopslow`, `-speedup`, `-slowdown`).
- `evidence/anim/ride-chase.png`: the player's view while riding (Jo mounts, spurs through the gaits to a gallop,
  turns, pulls up), a frame every 0.3 s, gait and speed labelled. `evidence/anim/ride-cine.png`: the same ride
  switching to the cinematic camera (each frame is labelled with its time: after the switch the frames are 1.2 s apart).
- `evidence/anim/fight-revolver.png`, `fight-repeater.png`, `fight-shotgun.png`, `fight-revolver-mounted.png`: gun
  feedback frame by frame (a frame every 1/30 s, 30 frames): Jo aims at a gunman 15 m away (the double-barrel: 8 m) who
  has his back to her, and presses fire twice (frames 3 and 14); a press while the gun is still cycling fires when the
  gun is ready. The camera follows him as a player's hand would. The HUD's weapon and ammunition and the reticle are visible.
- `evidence/g3/systems-s1-s5.txt`: in-game proofs of the systems behind this (speeds, gaits, turn rates, hit zones,
  fire rate, reloads, spread, slow-motion targeting, health rings).

## Running the game yourself (optional)

`node build/filmstrip3d.mjs "drover/index.html#lab/<subject>/<set>" --frames 8 --every 0.05 --warm 1.2 --out tmp/x.png`
films any lab set (subjects and sets as in the README). `tests/browser/lib.mjs` exports `session(root, fn)` (a local
server and a headless browser), `open(browser, url, { width, height })`, `scene(tab, name)` and `presented(tab)`;
`build/fightstrip.mjs` and `build/ridestrip.mjs` are examples of driving the real game with its own input actions.

## What to write

Write `evidence/g3/review-3.md`: a score for each item with the specific evidence (file and frame) behind it, the
defects that cost points (most important first, each with where you saw it), and a final line
`G3 FEEL: <total>/4 — PASS` or `— FAIL`.
