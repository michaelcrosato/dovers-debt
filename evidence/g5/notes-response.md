# G5 look review 1: every note fixed or answered

Review: `evidence/g5/review-1.md` (World composition 1/2; 59 notes: 4 blocker, 28 major, 27 minor). The sheets were
made again after the fixes: `evidence/g5/landmarks.png` (the same eleven places and three hours; the Notch and Anvil
Butte cameras moved, see L28 and L42) and `evidence/g5/play.png` (the same eight play views; the captions now sit in a
band under each shot instead of over the HUD's bottom 20 pixels).

**Status:** F = fixed (what changed, where), P = partly fixed (what is left and when), A = answered (why it stays).
Engine changes are logged in `ENGINE-CHANGES.md` §4 and §5.

## Across the sheets

| Note | Sev. | Status | What was done |
|---|---|---|---|
| L01 | major | F | The root was in the engine: the inverted hull was pushed one pixel *times the cards' sprite scale* (`cv.thick`, 2–3 when the camera's target stands a few metres off, as it does behind Jo), so near things had 2–3 px ink and a man 30 m off was all ink. The hull is now one pixel of the internal picture, always (ENGINE-CHANGES §5). Night ink: the outline takes the fog (§4), so it no longer glows blue-violet against the night fog |
| L02 | major | F | The same fix: rails, ropes and the windmill's legs now have a 1 px outline |
| L03 | major | F | Far outlines thin out from 90 m to nothing at 170 m (§5) and take the fog (§4): distant junipers, cottonwoods and horses keep their own fill colour (autumn yellow, juniper green, a horse's coat). The horizon blobs are gone in every row |
| L04 | major | P | The sky keys were redone (`world/sky.js`): golden hour has a low sun (power 3.4, `#ffac5c`), a cool blue fill (`#8c98c4` from the sky, warm ground bounce), a dusk band at the horizon (`#f4b070`, then `#e07848` at 19.4 h); lit sides are warm and shaded sides cool (see Tallow Springs and the camp at golden hour). The sun disc shows where the camera faces west (Anvil Butte). Dust motes are not in: they are a P8 particle-pass item (Known issues) |
| L05 | major | F | The sun's shadow area doubled (`build.js`, 1100 → 2200: about ±70 m round the view), so the long morning and evening shadows of trees, buildings, fences and riders reach the subject (the camp's cottonwood shadow at golden hour runs across the camp; the town's fronts cast on the street) |
| L06 | major | F | Night: the moon is lower (elevation 0.5, so it models the land from one side), its key `#9fb6e8` at 0.95, the ambient up to 0.55 with a blue sky term (`#34466e`), blue fog (`#1c2a44`). Lamps and fires make pools (L21, L31, L37). The landmarks hold at night: the Sentinel, the cairn and the buttes are silhouettes against the moonlit sky |
| L07 | minor | F | Day keys: a deeper top (`#4682d4` at noon, `#4f86d0` at 08:00) and less haze (0.2 by day); the blue now starts lower |
| L08 | major | F | Cottonwoods are autumn yellow (`#c4962e`; one in three still turning, `#a8a03a`), willows olive-yellow, bark grey-brown |
| L09 | major | P | The rim is far steeper (`basin.js`: `sstep(52, 26, e) × 60`), so it stands as a wall above the grass with the strata on its faces (the Notch, the windmill, the ford's backdrop). The bands still follow the land's noise where the slope eases; separate cliff meshes with level strata are not planned (they would need their own collision against the terrain's heightfield), so the steeper rim is the answer |
| L10 | major | F | The ground round the camera carries swaying grass and sage tufts in 32 m tiles (`dress.js`), herbs to pick (`world/plants.js`), the bones and stones at their places; the smeared blotches are toned down by the tufts' cover |

## Places

| Note | Sev. | Status | What was done |
|---|---|---|---|
| L11 | major | F | The camp's camera was turned so the wagon and the tents are in frame (and `--only wagon` gives a close look at the wagon and a tent) |
| L12 | major | F | Nobody stands on the fire (Calder at (3.5, −3.5), Hattie at (−5, 1.5): `story/camp.js`); flames are drawn on the fire with its light; the stew pot hangs on its tripod in the merged mesh |
| L13 | minor | A | The camp sits on the creek's south-east bank with the creek behind the camera in this framing; the landmark's job is the fire, the wagon and the outfit. The creek shows from the camp in play (`play.png` "by the creek at night") |
| L14 | minor | F | The tree that cast it is in frame and the shadow is now a long, crisp shadow of a cottonwood (the doubled shadow area keeps its resolution where the camera looks) |
| L15 | minor | F | The outfit was moved off the line (by the fire, the wagon and the remuda) |
| L16 | minor | A | The cottonwoods are the engine's own `tree` shape (straight trunk, its bark now grey-brown `#8a7e70`); a tapered trunk would mean a new shape in the engine's library. Left as is |
| L17 | blocker | F | The town's buildings moved into the merged, lit mesh (`dress.js buildTown`): every face is lit by the sun and the sky; no face is ink. `world/town.js` now draws only what changes by night |
| L18 | major | F | Painted sign boards on every front, the depot, the water tower and the spur's rails at the street's east end; hitching rails and troughs before the saloon, the store and the livery; townsfolk walk the street by day (noon play view) |
| L19 | minor | F | Each front is painted from the art bible (`PAINT`: faded red `#a0523c`, blue-grey `#5a7a8a`, cream `#c8b48a`, ochre), with stepped or square tops, a cornice and a sign board |
| L20 | minor | F | The lamp posts are slim (0.09 m iron posts with a small cap); the post that was in the foreground is still beside the camera but now reads as a thin post |
| L21 | major | F | The window panes are full panes (1.3 × 1.2 m) lit with a glow where someone is in; the lamps are small globes; the three lamps nearest the camera throw world light (11 m reach) on the boardwalk and street (see the night row) |
| L22 | major | F | The creek's water is the art bible's blue (darker after review: 0.22, 0.40, 0.50) with glints that move, and it draws on both faces (it had been culled from below the bank's angle) |
| L23 | major | F | The ford is 0.8 m deep (`basin.js`): Juniper's legs go into the water to the knee |
| L24 | major | F | The trestle has bents every two metres, down to the creek bed (three per span) |
| L25 | minor | A | The bed is cut and filled to a smoothed grade (`basin.js` `railW`); what remains is the approach to the trestle across the low bank, a grade the eye takes for an embankment |
| L26 | minor | F | The road's rutted dirt (`roadDirt`) runs down both banks into the water |
| L27 | minor | A | It is one of the circling birds over the ford (wildlife, S9); in play it moves. A still catches it as a 2 px mark |
| L28 | major | F | The Notch's walls are steeper and closer (`sstep(wn + 5, wn, dn)`), and the camera stands in the mouth looking up the canyon to its back wall: walls left and right, the corral fence across the floor |
| L29 | major | P | The corral's rails show across the floor (and read at 1 px); the remuda is placed in the canyon by the chapter (P6, the rustled horses), with coloured coats (L03's fix keeps them from going black) |
| L30 | minor | F | The shacks are the `cabin()` kit: a pitched roof, a plank door and a window (out of this framing; seen from the rim path and in the mission) |
| L31 | minor | F | A fire in the ring by the shacks lights the hideout at night (`dressFrame`: the Notch fire's world light and flames) |
| L32 | major | A | Not a shadow-map edge: the view was rendered with shadows on and off and is identical. It is the canyon floor in deep dusk shade meeting the lit foot of the west-facing wall, where the slope breaks. With the 1 px outline the rider now stands apart from the wall |
| L33 | major | F | Two root causes. (1) A real game bug: every gunman fought Jo on sight, so the guards were crouched in combat in every shot; company guards and road agents are now *peaceful* until a hit, a broken strongbox or the call (`play/ai.js`; proof S13b "a peaceful visit… states patrol", S13 "ambush · seen from afar"). (2) The fat ink (L01). They stand and read as men |
| L34 | minor | F | An iron-banded strongbox by the shack's door |
| L35 | minor | F | The rails sit on the posts at two heights; the "broken ladder" was rails seen edge-on in 2–3 px ink (L01). The right run is the yard's far side seen end-on |
| L36 | minor | A | Not reproduced in the new sheet (it was a guard's face pixel in a crouch; L33) |
| L37 | minor | F | A lantern hangs at the shack's door and lights the yard at night |
| L38 | major | P | The legs are 0.24 m (no longer dropping out), the wheel has its blades and the tail vane, and it turns. It stands against the rim from this road; from the north road it is against the sky |
| L39 | minor | F | The homestead is a ruin of full-height walls (2.8 m) with a broken roof and gaps for the door and windows |
| L40 | minor | F | The ruin moved off the tower (14 m west of the windmill) |
| L41 | major | F | The Sentinel is 1.7 times larger (11 m), gnarled, on its own rise (+13 m), against the sky at all three hours |
| L42 | major | F | Anvil Butte has vertical walls and a flat cap (`sstep(66, 61, ab) × 40`), seen from farther back: two flat-topped buttes with the trail between them |
| L43 | major | F | The dashed line was the rail spur running on past the west rim; rails are drawn only where the eye can follow them (m ≥ 520) |
| L44 | minor | A | The new framing looks up at the buttes from farther back and leaves Jo below the frame; the junipers at the butte's foot give the scale |
| L45 | minor | F | Not in the new framing (it was a terrain tile seen past the shoulder at the old camera) |
| L46 | minor | P | The walls are vertical now, so the sun's angle lights one face and leaves the other darker (golden hour); the strata still do much of the modelling (L09) |
| L47 | blocker | F | The Painted Draw is cut deep (`sstep(wd + 7, wd, dd)`, its floor 9 m below the land) with banded red and pale walls on both sides |
| L48 | major | P | The draw's floor is the creek-bottom olive (it carries water in spring); the autumn grass `#c6a462` covers the banks. The green is kept where water runs |
| L49 | minor | F | The tufts come in clusters from the tiles' noise and thin on roads and pads |
| L50 | blocker | F | Four skeletons, bleached `#ece6d4` and half again life size, one near the camera |
| L51 | major | F | The pan is a near-white alkali crust cracked into polygons, with a hard edge to the grass |
| L52 | minor | F | The red smear (the road's old dirt colour on the pan) is gone; the track crosses the pan as ruts |
| L53 | blocker | F | Cairn Hill rises 44 m (`pow(1 − sstep(0, 175, d), 1.3) × 44`) and the camera stands on its summit with the basin below |
| L54 | major | F | The cairn is pale stone (`#d0c4ae`), larger, against the sky at all three hours |
| L55 | minor | F | The sage clumps are rounder (ten blades, a softer lean) in the art bible's sage `#8a9a6e` |

## The HUD

| Note | Sev. | Status | What was done |
|---|---|---|---|
| L56 | major | F | The money and time line and the debt line sit on a dark backing panel, on one line (`page.css .dd-tr`) |
| L57 | minor | P | The lowest disc was hidden by the sheet's caption strip, not by the game (the captions now sit under each shot: the cluster is whole). Inked icons for the vitals are the P8 interface pass |
| L58 | minor | F | The reticle's centre dot shows only while aiming |
| L59 | minor | F | The objective line has a backing panel; the chapter's objectives (P6) replace "Ride the Coldwater Basin" mission by mission |

**Counts:** 59 notes: 45 fixed, 7 partly fixed (L04 motes in P8, L09, L29 remuda in P6, L38, L46, L48, L57 icons in
P8), 7 answered (L13, L16, L25, L27, L32, L36, L44). The four blockers (L17, L47, L50, L53) are fixed.
