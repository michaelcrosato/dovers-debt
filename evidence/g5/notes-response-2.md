# G5 look review 2: the open and new notes, fixed or answered

Review: `evidence/g5/review-2.md` (World composition 1/2; of review 1's 59 notes 23 cleared, 14 answered, 22 open, 13
of them major; 9 new notes, 3 major; `G5 LOOK: FAIL`). Review 2 was right on several counts where my first response
claimed fixes that the pictures did not show (the creek, the tents, the railhead, the lantern, the pan); each is traced
to its cause below and fixed there.

## A cause behind many notes: the sheets' size

Both sheets were made in a 480 × 270 (landmarks) and 640 × 360 (play) window. The game draws its 3D picture at half the
window ("balanced"), so the landmark shots were drawn at **240 × 135** and the play shots at 320 × 180: a man 40 m off
was three pixels wide, and a one-pixel outline on each side left no fill (N03, L33, L15, L03), the windmill's lattice
and wheel fell below a pixel (L38), and the cracks of the pan were thinner than a pixel. No player sees the game that
small: the plan's own checks run at 1280 × 800 and larger. **Both sheets are now made at 960 × 540 per shot** (the game
drawing at 480 × 270, which is still half of what a 1920-wide window shows). Each landmark sheet is 2880 × 5940, the
play sheet 1920 × 2240; the captions sit outside the picture.

## Review 1's notes still open

| Note | Sev. | Now | Cause and fix |
|---|---|---|---|
| L03 | major | F | At 960 × 540 the far junipers and trees keep their fill (the outline thins away from 90 m, ENGINE-CHANGES §5). The "herd" shot had no herd in it: the wildlife keeps herds 180–340 m off and they run at 70 m, so the shot showed none. The shot is now Jo stalking crouched (a crouched hunter on foot is let within 38 m) with the herd grazing on the rise ahead: "on the grass, stalking a herd" |
| L05 | major | F | The sun's shadows reach ±94 m round the view; with the outline at one pixel the long golden-hour shadows of the cottonwoods, the buildings, the fences, the windmill and the riders show (see the camp, the town, the line camp at golden hour) |
| L06 | major | F | The night keys were redone (`sky.js`): the moon `#a4bcf0` at 1.15, a blue sky light `#40588e` and a blue ground bounce `#1c2436` at 0.85 (it was olive `#141410` at 0.55), so the ground goes to blue-grey and faces turned from the moon keep a blue fill (N02). By the creek at night Jo stands against the moonlit water |
| L07 | minor | F | The morning and noon horizons are a pale blue (`#c8d6e6`, `#cad8e8`), not cream, so the blue reaches down the sky in level shots |
| L10 | major | F | Where no grass grows (a yard, a road, the white pan) the ground now carries pebbles and dry stubs from the same tiles (`dress.js buildGrass`); the yards of the line camp and the windmill and the pan are no longer bare smear |
| L11 | major | F | The camp's camera was in fact not turned (my first response was wrong). It now stands south of the fire: the three tents, the wagon, the fire and the outfit are in frame |
| L15 | minor | F | Pete and Ruth sit on logs by the fire, Mose splits wood at the block (the chop loops), Sid stands at the wagon, Calder and Hattie stand (`story/camp.js DOING`) |
| L18 | major | F | The town's camera now stands at the depot end: the water tower and the depot on the right, the spur's rails, the street beyond (my first response claimed this without the shot showing it) |
| L21 | major | F | The lamps' pools show on the street at night at 960 × 540; the window glows are a third the size (panes, not head-sized discs) |
| L22 | major | F | The creek's water was wound facing down, so it was lit only from below (ambient): it read as olive. It is wound facing up now (`dress.js waterMesh`): blue water with moving glints at the ford, by the camp at night and under Juniper in play |
| L32 | major | F | It *was* the water: the creek's sheet of water began at the Notch's mouth and lay flat over the canyon floor, with a straight edge and a square corner. The water now rises from a spring 80 m below the mouth; the canyon floor at dusk is earth |
| L33 | major | F | The guards stand (they no longer fight Jo on sight: decision 063) and at 960 × 540 read as men with hats, coats and arms |
| L34 | minor | F | The strongbox is on the porch by the door: a wooden chest with three iron bands and a brass lock plate (the line camp's camera now faces the porch) |
| L35 | minor | F | The rails were one 32 m box per side with the ground rising and falling under it, so they dipped in and out of the ground ("stubs"); they now run post to post. The bare side was the "gate" (the whole side left open); a gate is now a 6 m opening |
| L37 | minor | F | The line camp's camera faced the shack's back; it now faces the porch, where the lantern hangs at the porch's edge with its light on the yard |
| L38 | major | F | Twelve weathered pale vanes with sky between them (they were eighteen dark ones touching), a ring at their tips, a painted tail vane twice the size; at 960 × 540 the legs are whole |
| L39 | minor | F | The ruin has a broken roof: rafters still leaning on its north wall and a sagging run of boards |
| L40 | minor | A | The ruin stands 14 m west of the tower; the grey block is the ruin's own stone chimney. From the play view's road the two overlap in depth |
| L42 | major | F | A road ran to the butte's middle and cut a pass through it, so it read as two buttes: the track now ends at its foot. A darker caprock lip stands out past the sheer walls round the flat top. The strata stay the terrain's own bands |
| L44 | minor | F | The butte's camera looks lower; Jo and Juniper stand in frame for the scale |
| L51 | major | F | The pan was white, but the place's flat pad and the road were painted over it in trodden-earth brown. Neither is painted on the pan now: it is white round the skeletons to the hard edge with the grass; the cracks are wider |
| L52 | minor | F | The same cause: the road's brown no longer crosses the pan |

## The new notes

| Note | Sev. | Now | Cause and fix |
|---|---|---|---|
| N01 | major | F | Golden hour's fill was 0.85 with a dark ground bounce: shaded faces fell near black. It is 1.2 (`#8c9ccc` sky, `#7a5a3e` bounce) |
| N02 | major | F | Night faces turned from the moon had only `#141410` × 0.55 of fill; now a blue fill (L06) |
| N03 | major | F | The sheets' size (above): at 960 × 540 figures 30–90 m off have their colours inside the line |
| N04 | minor | A | The cottonwood's moon shadow at camp is the moon's own shadow (soft at the shadow map's resolution); kept |
| N05 | minor | A | The cliffs' blotches are the terrain's mottle and its strata on uneven faces; kept |
| N06 | minor | F | The sheet tool now stands Jo idle (nothing in her hands, no gun drawn) |
| N07 | minor | F | The Notch's camera stands in its mouth looking up the canyon at the two shacks and the fire ring (lit at night) |
| N08 | minor | F | The bents were only within 24 m of the creek; they now stand wherever the bed is clear of the ground |
| N09 | minor | F | Cairn Hill's camera stands above the summit's north side looking south over the cairn: the basin spreads below to the creek |
