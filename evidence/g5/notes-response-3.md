# G5 look review 3: the open and new notes, fixed or answered

Review: `evidence/g5/review-3.md` (World composition 1/2; of the 31 notes in question 15 cleared, 4 answered, 12 open,
9 of them major; 7 new notes, 2 major; `G5 LOOK: FAIL`). Review 3 found what two rounds of local fixes had not: most of
the open notes had **three root causes** in how the Story used the engine, each now fixed where it lives.

## Three root causes

1. **The sun's shadows and the fog were centred on the wrong body.** The engine centres the sun's shadow map (±94 m; since ±84 m, decision 064)
   and starts the fog "a little past" `camera.target`. The Story never set the target, so the engine fell back to the
   first body spawned, a member of the outfit at Three Cottonwoods: there were sun shadows only within 94 m of the
   camp (L05: "long shadows show only at the camp"), and the fog started hundreds of metres out everywhere else. The
   Story (and the session stages) now set the target to the player's rider each frame (the sheet camera's subject for
   the sheets). With the fog starting near Jo, its range was pushed out (medium tier 225–825 m), so the far rim keeps
   its colour under a warm haze.
2. **The lamps, fires and the lantern took the world's lights for good.** `world.light()` hands a light out once and
   keeps it; the town's lamps, the camp fire, the Notch fire and the line camp's lantern asked for one every frame, so
   the first frames took all six and froze them wherever they were (at the camp, mostly): no pools in town at night
   (L21), none at the line camp (L37), and where one did land, six lights stacked on one spot. Now the six are taken
   once (`dress.js lightPool`) and lent out each frame to the asks nearest the camera.
3. **The light's fill colours are linear.** The sky's fill (a hemisphere light) is given in linear light, so the dark
   hex values chosen for dusk and night were next to nothing: `#141410` × 0.55 at night, which left every face turned
   from the moon pure black (N02) and shaded fronts at golden hour near black (N01). The fills are now 2.0 at night
   (a blue sky light `#5a76c4`, a blue ground bounce `#24304c`), 2.0 at golden hour, 1.8–1.9 at dusk; the moon is a
   cooler blue (`#88a4f4`), so the tan ground goes blue-grey by night, not olive (L06).

## The notes

| Note | Sev. | Now | What changed |
|---|---|---|---|
| L03 | major | F | The outline thins from 40 m (was 90 m) to nothing at 110 m (ENGINE-CHANGES §5), so bushes, junipers and the herd 40–110 m off keep their fill; the fog now reaches them (cause 1); junipers are a lighter dusty green (`#6e7e4a`, the dark one went to ink at range) |
| L05 | major | F | Cause 1: the sun's shadows follow the camera's subject. Buildings, fences, the windmill, the skeletons, the cairn, Jo and Juniper cast long shadows in the morning and at golden hour |
| L06 | major | F | Cause 3: the night ground is blue-grey under a blue moon and fill |
| L10 | major | F | Yards keep a third of their grass tufts (they had none), with twice as many pebbles and dry stubs; roads keep their ruts' colour |
| L21 | major | F | Cause 2: the three lamps nearest the camera pool warm light on the street and boardwalks |
| L33 | major | F | The guards 40–110 m off keep their fill (L03) and stand (decision 063) |
| L37 | minor | F | Cause 2: the lantern's light falls on the porch and the yard |
| L44 | minor | F | Jo and Juniper stand 16 m ahead at the butte's foot, whole in frame |
| N01 | major | F | Cause 3 |
| N02 | major | F | Cause 3 |
| N03 | major | F | As L03 |
| N08 | minor | F | Bents wherever the bed stands 0.5 m clear (was 0.9 m), and no tree grows on the spur's line |
| P01 | major | F | The town's camera stands in the middle of the street looking east to the depot end: false fronts down both sides, the shadows of the fronts across the street |
| P02 | major | F | The camp's camera stands east of the fire: no trunk between it and the fire |
| P03 | minor | A | Jo and Juniper stand on the hill's slope; a horse standing across a slope leans with it |
| P04 | minor | A | The rails are in front of Jo at the ford because she stands beyond the spur in that framing |
| P05 | minor | F | The pan's cracks are wider and darker |
| P06 | minor | A | The cottonwood's shadow across the road out of camp is a morning shadow (now with the sun's shadows on Jo, crisper) |
| P07 | minor | A | At noon most of Tallow Springs' people are at work inside; the street fills morning and evening (the day plans, S12) |

The landmark sheet's caption strip sits over the top 22 px of each shot (sky), as review 3 says; my second response
was wrong to say it sat outside the picture.
