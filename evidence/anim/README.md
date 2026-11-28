# Animation filmstrips (build/filmstrips.mjs)

Each strip: frames from the lab (`drover/index.html#lab/<subject>/<set>`), stepped in exact fixed steps (`game.advance`),
left to right, at the spacing in the Frames column after the warm-up shown; the footfall times are seconds of the set.
The planted-foot drift is how far any foot moved while it was on the ground (0: no foot slide).

| Set | Strip | Frames | Footfalls (leg: 0 LF, 1 RF, 2 LH, 3 RH, at s) | Largest planted-foot drift (units; 16 = 1 m) |
|---|---|---|---|---|
| horse/idle | [horse-idle.png](horse-idle.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| horse/walk | [horse-walk.png](horse-walk.png) | 12 × 0.08 s from 1.2 s | 1@0.667 0@0.867 2@0.9 3@1.033 1@1.5 2@1.567 0@1.667 3@1.9 (LH LF RH RF (4-beat lateral)) | 0.000 |
| horse/trot | [horse-trot.png](horse-trot.png) | 12 × 0.06 s from 1.2 s | 1@0.55 2@0.55 0@0.65 3@0.65 1@0.983 2@0.983 0@1.283 3@1.283 (LF+RH, RF+LH (2-beat diagonal)) | 0.000 |
| horse/canter | [horse-canter.png](horse-canter.png) | 12 × 0.045 s from 1.2 s | 0@0.417 3@0.417 1@0.45 2@0.483 0@0.75 3@0.75 1@0.783 2@0.95 (LH, LF+RH, RF (3-beat, right lead)) | 0.000 |
| horse/gallop | [horse-gallop.png](horse-gallop.png) | 12 × 0.045 s from 1.2 s | 0@0.317 1@0.383 2@0.45 3@0.517 0@0.65 1@0.717 2@0.95 3@0.983 (LH RH LF RF (4-beat transverse)) | 0.000 |
| horse/walkfast | [horse-walkfast.png](horse-walkfast.png) | 12 × 0.06 s from 1.2 s | 1@0.45 0@0.517 2@0.583 3@0.917 0@1.05 1@1.05 2@1.217 3@1.367 (LH LF RH RF (4-beat lateral)) | 0.000 |
| horse/trotslow | [horse-trotslow.png](horse-trotslow.png) | 12 × 0.07 s from 1.2 s | 1@0.7 2@0.7 0@0.867 3@0.867 1@1.333 2@1.333 0@1.433 3@1.433 (LF+RH, RF+LH (2-beat diagonal)) | 0.000 |
| horse/trotfast | [horse-trotfast.png](horse-trotfast.png) | 12 × 0.05 s from 1.2 s | 1@0.45 2@0.45 0@0.483 3@0.483 1@0.783 2@0.783 0@0.95 3@0.95 (LF+RH, RF+LH (2-beat diagonal)) | 0.000 |
| horse/canterfast | [horse-canterfast.png](horse-canterfast.png) | 12 × 0.04 s from 1.2 s | 0@0.317 3@0.317 1@0.35 2@0.35 0@0.583 1@0.583 3@0.583 2@0.717 (LH, LF+RH, RF (3-beat, right lead)) | 0.000 |
| horse/gallopslow | [horse-gallopslow.png](horse-gallopslow.png) | 12 × 0.05 s from 1.2 s | 2@0.6 3@0.633 0@0.767 1@0.833 2@1.2 3@1.233 0@1.3 1@1.317 (LH RH LF RF (4-beat transverse)) | 0.000 |
| horse/speedup | [horse-speedup.png](horse-speedup.png) | 12 × 0.25 s from 0.2 s | 0@0.417 3@0.917 1@1.033 2@1.117 0@1.283 3@1.35 1@1.567 2@1.583 0@1.7 3@1.7 1@1.883 2@1.983 0@2.033 3@2.033 1@2.217 2@2.317 (the gait changes with the speed) | 0.000 |
| horse/slowdown | [horse-slowdown.png](horse-slowdown.png) | 12 × 0.15 s from 0.2 s | 2@0.333 3@0.333 0@0.367 1@0.433 2@0.633 3@0.7 0@0.75 1@0.767 2@0.95 3@1.083 0@1.1 1@1.217 2@1.317 3@1.533 0@1.55 1@1.633 (the gait changes with the speed) | 0.000 |
| horse/turn | [horse-turn.png](horse-turn.png) | 8 × 0.05 s from 1.2 s | 1@0.583 2@0.583 0@0.65 3@0.65 1@1.017 2@1.017 0@1.283 3@1.283 (LF+RH, RF+LH (2-beat diagonal)) | 0.000 |
| horse/back | [horse-back.png](horse-back.png) | 8 × 0.05 s from 1.2 s | 0@1.467 3@1.467 (LF+RH, RF+LH (2-beat diagonal: a rein-back)) | 0.000 |
| horse/graze | [horse-graze.png](horse-graze.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| horse/alert | [horse-alert.png](horse-alert.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| horse/rear | [horse-rear.png](horse-rear.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| horse/skid | [horse-skid.png](horse-skid.png) | 8 × 0.15 s from 0.2 s | — | n/a: the hind feet slide on purpose |
| horse/spook | [horse-spook.png](horse-spook.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| horse/buck | [horse-buck.png](horse-buck.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| horse/jump | [horse-jump.png](horse-jump.png) | 8 × 0.15 s from 0.2 s | 1@0.867 2@1.017 0@1.1 3@1.1 1@1.217 2@1.433 (LH, LF+RH, RF (3-beat, right lead)) | 0.000 |
| horse/fall | [horse-fall.png](horse-fall.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| horse/rise | [horse-rise.png](horse-rise.png) | 12 × 0.3 s from 1.2 s | — | n/a: no foot moves |
| rider/walk | [rider-walk.png](rider-walk.png) | 12 × 0.08 s from 1.2 s | 3@0.467 1@0.667 2@0.9 0@1.133 3@1.283 1@1.333 2@1.575 0@1.817 (LH LF RH RF (4-beat lateral)) | 0.000 |
| rider/trot | [rider-trot.png](rider-trot.png) | 12 × 0.06 s from 1.2 s | 1@0.6 2@0.6 0@0.633 3@0.633 1@1.033 2@1.033 0@1.3 3@1.3 (LF+RH, RF+LH (2-beat diagonal)) | 0.000 |
| rider/canter | [rider-canter.png](rider-canter.png) | 12 × 0.045 s from 1.2 s | 0@0.417 3@0.417 1@0.45 2@0.483 0@0.75 3@0.75 1@0.783 2@0.95 (LH, LF+RH, RF (3-beat, right lead)) | 0.000 |
| rider/gallop | [rider-gallop.png](rider-gallop.png) | 12 × 0.045 s from 1.2 s | 0@0.317 1@0.383 2@0.45 3@0.517 0@0.65 1@0.717 2@0.95 3@0.983 (LH RH LF RF (4-beat transverse)) | 0.000 |
| rider/ridefire | [rider-ridefire.png](rider-ridefire.png) | 12 × 0.045 s from 1.2 s | 0@0.433 3@0.433 1@0.467 2@0.467 0@0.733 3@0.733 1@0.767 2@0.933 (LH, LF+RH, RF (3-beat, right lead)) | 0.000 |
| person/stand | [person-stand.png](person-stand.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| person/walk | [person-walk.png](person-walk.png) | 8 × 0.05 s from 1.2 s | 1@0.308 0@0.708 1@1.142 0@1.542 (left, right in turn (0 L, 1 R)) | 0.000 |
| person/jog | [person-jog.png](person-jog.png) | 8 × 0.05 s from 1.2 s | 0@0.45 1@0.75 0@1.017 1@1.317 0@1.583 (left, right in turn (0 L, 1 R)) | 0.000 |
| person/sprint | [person-sprint.png](person-sprint.png) | 8 × 0.05 s from 1.2 s | 0@0.342 1@0.575 0@0.808 1@1.042 0@1.275 1@1.492 0@1.725 (left, right in turn (0 L, 1 R)) | 0.000 |
| person/crouch | [person-crouch.png](person-crouch.png) | 8 × 0.05 s from 1.2 s | 1@0.442 0@0.975 1@1.475 (left, right in turn (0 L, 1 R)) | 0.000 |
| person/pivot | [person-pivot.png](person-pivot.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/vault | [person-vault.png](person-vault.png) | 8 × 0.15 s from 0.2 s | 0@0.567 1@0.917 0@1.267 (left, right in turn (0 L, 1 R)) | 0.000 |
| person/aim | [person-aim.png](person-aim.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| person/fire | [person-fire.png](person-fire.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| person/rifle | [person-rifle.png](person-rifle.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| person/shotgun | [person-shotgun.png](person-shotgun.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| person/bow | [person-bow.png](person-bow.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| person/reload | [person-reload.png](person-reload.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/holster | [person-holster.png](person-holster.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/punch | [person-punch.png](person-punch.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| person/knife | [person-knife.png](person-knife.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| person/hit | [person-hit.png](person-hit.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/hands | [person-hands.png](person-hands.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/die | [person-die.png](person-die.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/diehead | [person-diehead.png](person-diehead.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/thrown | [person-thrown.png](person-thrown.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/mount | [person-mount.png](person-mount.png) | 12 × 0.1 s from 0.2 s | — | n/a: no foot moves |
| person/dismount | [person-dismount.png](person-dismount.png) | 12 × 0.1 s from 0.2 s | — | n/a: no foot moves |
| person/pat | [person-pat.png](person-pat.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/brush | [person-brush.png](person-brush.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/feed | [person-feed.png](person-feed.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/loot | [person-loot.png](person-loot.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/stow | [person-stow.png](person-stow.png) | 8 × 0.15 s from 0.2 s | — | n/a: no foot moves |
| person/lead | [person-lead.png](person-lead.png) | 8 × 0.05 s from 1.2 s | 1@0.317 0@0.717 1@1.15 0@1.55 (left, right in turn (0 L, 1 R)) | 0.000 |
| pronghorn/walk | [pronghorn-walk.png](pronghorn-walk.png) | 12 × 0.08 s from 1.2 s | 1@0.317 2@0.417 0@0.45 3@0.65 0@0.75 1@0.75 2@0.85 0@1.083 (LH LF RH RF (4-beat lateral)) | 0.000 |
| pronghorn/trot | [pronghorn-trot.png](pronghorn-trot.png) | 12 × 0.06 s from 1.2 s | 0@0.317 1@0.317 2@0.317 3@0.317 1@0.55 2@0.55 0@0.65 3@0.65 (LF+RH, RF+LH (2-beat diagonal)) | 0.000 |
| pronghorn/gallop | [pronghorn-gallop.png](pronghorn-gallop.png) | 12 × 0.045 s from 1.2 s | 0@0.317 1@0.45 2@0.483 3@0.517 0@0.583 1@0.65 2@0.75 3@0.783 (LH RH LF RF (4-beat transverse)) | 0.000 |
| pronghorn/graze | [pronghorn-graze.png](pronghorn-graze.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| pronghorn/alert | [pronghorn-alert.png](pronghorn-alert.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| wolf/walk | [wolf-walk.png](wolf-walk.png) | 8 × 0.05 s from 1.2 s | 0@0.417 2@0.417 3@0.517 0@0.717 1@0.717 2@0.817 3@0.817 0@1.017 (LH LF RH RF (4-beat lateral)) | 0.000 |
| wolf/trot | [wolf-trot.png](wolf-trot.png) | 8 × 0.05 s from 1.2 s | 1@0.367 2@0.367 1@0.567 2@0.567 0@0.633 3@0.633 1@0.833 2@0.833 (LF+RH, RF+LH (2-beat diagonal)) | 0.000 |
| wolf/gallop | [wolf-gallop.png](wolf-gallop.png) | 8 × 0.05 s from 1.2 s | 2@0.383 3@0.383 1@0.417 0@0.45 2@0.55 3@0.55 0@0.617 1@0.617 (LH RH LF RF (4-beat transverse)) | 0.000 |
| wolf/alert | [wolf-alert.png](wolf-alert.png) | 8 × 0.05 s from 1.2 s | — | n/a: no foot moves |
| coyote/trot | [coyote-trot.png](coyote-trot.png) | 8 × 0.05 s from 1.2 s | 1@0.333 2@0.333 0@0.433 3@0.433 1@0.5 2@0.5 0@0.633 3@0.633 (LF+RH, RF+LH (2-beat diagonal)) | 0.000 |
| coyote/gallop | [coyote-gallop.png](coyote-gallop.png) | 8 × 0.05 s from 1.2 s | 2@0.383 3@0.417 0@0.45 1@0.483 2@0.583 3@0.617 0@0.65 1@0.683 (LH RH LF RF (4-beat transverse)) | 0.000 |
| dog/walk | [dog-walk.png](dog-walk.png) | 8 × 0.05 s from 1.2 s | 0@0.333 3@0.4 1@0.467 2@0.533 0@0.6 3@0.667 1@0.733 2@0.8 (LH LF RH RF (4-beat lateral)) | 0.000 |
| dog/trot | [dog-trot.png](dog-trot.png) | 8 × 0.05 s from 1.2 s | 0@0.4 3@0.4 1@0.5 2@0.5 0@0.633 3@0.633 1@0.733 2@0.733 (LF+RH, RF+LH (2-beat diagonal)) | 0.000 |
