# G5 look review: reviewer 1

Judged only from `landmarks.png` (11 places × morning, golden hour, night) and `play.png` (8 play views with the HUD),
against `notes/design.md` §2 and §10 and `plan.md` §8.

## 1. World composition: **1 / 2**

It reads as the design's world, with clear problems. The red-rock rim and grassland basin, the camp, Strand's line camp,
the windmill and (in play) the town street and the Notch all read. But three of the six landmarks don't read as what
§2 describes: Painted Draw has no strata gully, Bone Flats has no white pan and no readable bones, and Cairn Hill is
not a hilltop view. The town's landmark shot is broken by ink-black facades in daylight. And the whole world is pulled
down by an outline that swallows near and distant figures, plus golden-hour and night lighting that is a flat colour
grade rather than light.

## 2. Look notes

Format: `ID · where — what is wrong — severity — fix`. "All times" means morning, golden hour and night.

### Across the world

- L01 · Jo and Juniper in every landmark row where they stand near the camera (Tallow Springs, Bitter Ford, Gallows Notch, Strand's line camp, Pike's Windmill, The Sentinel, Painted Draw, Cairn Hill; all times) and in every play view — the ink outline gets thicker as they get nearer: 3–6 px instead of the art bible's 1 px. Juniper's head and neck and Jo's hat and shoulders fill solid black; ridden from behind, the horse is a black mass with a tan stripe; at night the ink turns blue-violet and reads as a glow around them. At Bone Flats, where they stand farther back, the same models read cleanly, which shows the target — **major** — Fix: a constant 1 px outline at the game's resolution whatever the distance, kept near-black at night.
- L02 · Thin long props near the camera: Tallow Springs on foot (the rail along the right-hand boardwalk), on the grass (a bar from the left edge to Jo's waist), Pike's Windmill play view (a wedge from Juniper's flank to the bottom-right corner) — each is drawn as a fat black slab with a 1 px brown core, so it reads as a floating black beam, or a beam through the horse — **major** — Fix: the L01 outline fix, and no outline (or 1 px) on ropes and rails.
- L03 · Small distant things everywhere: horizon sage and trees (Strand's line camp, Bone Flats, Gallows Notch, Painted Draw, Bitter Ford; play: riding out of camp, on the grass, Strand's line camp, Pike's Windmill), the remuda at Gallows Notch, and the herd in "on the grass, a herd ahead" — they collapse to pure-black blobs (sometimes with one green pixel) that ignore the warm distance fog. Bush, horse and cow can't be told apart, and they look like holes punched in the horizon; nothing in the herd view says "herd" — **major** — Fix: below a few pixels of screen size, drop or thin the outline and fog the fill like the terrain so the colour carries.
- L04 · Golden hour, all eleven places — a pink-orange grade laid over the whole frame, not a low sun: no warm lit side against a cool shaded side, no dust motes, and the sun shows only at Anvil Butte; the sky is a flat lilac-pink — **major** — Fix: a low directional sun (`#ffcf8a`) with a warm key and cool fill, a dusk band (`#e07a4a`) at the horizon, and motes as the art bible asks.
- L05 · Morning and golden hour, landmark shots — no long shadows anywhere except the camp's morning tree shadow; buildings, fences, the windmill, the Sentinel and Jo and Juniper show at most a thin contact line, so props look pasted on and every frame is flat (the art bible asks for a low sun with long shadows) — **major** — Fix: shadow casting on props, trees and figures, with the sun low enough to stretch the shadows.
- L06 · Night, every place but the camp, and "by the creek at night" — murky olive-grey ground under a flat navy sky, with no moonlight direction or rim and hardly any blue fog. Landmarks shrink to dim shapes or vanish (Painted Draw, Bone Flats, The Sentinel, Gallows Notch, the cairn), the moon shows only at Anvil Butte, and by the creek Jo and Juniper barely separate from the ground — **major** — Fix: a cool moon key (`#9fb4d8`) with rim light on skylines, ground pushed toward blue rather than olive, and a little more value in the middle distance.
- L07 · Morning sky, most rows — washed-out lilac-grey from the horizon to the top of the frame; the day blue (`#6d93c4`) appears only at Anvil Butte, where the camera tilts up — **minor** — Fix: start the blue lower in the sky gradient.
- L08 · Cottonwoods (Three Cottonwoods, all times; crossing Bitter Ford; by the creek at night) — full summer green; the art bible's autumn `#c99a2e` is missing, so nothing in the trees says autumn 1886 — **major** — Fix: autumn-yellow canopies, with a few branches bare.
- L09 · The red-rock rim (the walls at Gallows Notch, the backdrops at The Sentinel, Pike's Windmill and Cairn Hill, the right side of Bitter Ford) — soft rounded hills with smeared, stretched strata and green streaks, not cliffs; the bands wobble and stretch on the slopes — **major** — Fix: vertical rock faces with level strata as their own meshes, keeping the smooth terrain for the grass below.
- L10 · Flat ground near the camera (Strand's line camp, Pike's Windmill, Tallow Springs street, Bone Flats; play: riding out of camp, Strand's line camp) — 40–60 % of the frame is blurry, smeared tan with nothing on it: no tufts, stones, ruts or hoof tracks. The frames feel empty, and the pixel-crisp look is lost in the smear — **major** — Fix: scatter tufts, stones and ruts near the camera, and tone down the blurry blotches in the ground colour.

### Three Cottonwoods

- L11 · Three Cottonwoods, all times — no tents in frame (the design asks for three) — **major** — Fix: pitch the three tents where the camera sees them.
- L12 · Three Cottonwoods, all times — the campfire doesn't read: a crew member stands right on it, so the light seems to come from a man's shins; there are no flames, logs, smoke or stew-pot tripod, and in the morning nothing marks the fire at all — **major** — Fix: move him off the fire; add flames or embers, a smoke column and the pot on a tripod.
- L13 · Three Cottonwoods, all times — no creek in frame, so nothing shows that the camp is on a creek bank — **minor** — Fix: turn the camera, or move the camp, so the creek shows behind the wagon.
- L14 · Three Cottonwoods, morning — a large soft dark shadow from a tree canopy out of frame lies across the middle of camp like a wet stain — **minor** — Fix: bring the tree into frame, or make the shadow crisper and lighter.
- L15 · Three Cottonwoods, all times — the crew stand evenly spaced in a loose row facing the camera, like mannequins; nobody is at the fire, the wagon or the bedroll — **minor** — Fix: group them around the fire and wagon and vary their poses (sitting, eating).
- L16 · Three Cottonwoods, all times — the cottonwood trunks are straight grey columns with no taper (the right one is as thick as Juniper is long) — **minor** — Fix: taper and a root flare, with grey-brown bark.

### Tallow Springs

- L17 · Tallow Springs, landmark morning and golden hour, and the noon play view — shaded facades and side walls render solid ink-black, the same colour as the outline, in full daylight. The left side of the street becomes black cut-outs with no windows, doors or paint — **blocker** — Fix: floor the toon shading at the dark wood tone (`#5a4a3a`), never ink.
- L18 · Tallow Springs, landmark (all times) and noon play view — nothing marks it as a railhead: no depot, water tower or rail spur, no signs (Hollis Mercantile, the Lucky Spur, the Marshal's office, Wade's Livery…), and nobody in the street, even at noon — **major** — Fix: frame the water tower and depot, put painted signboards on the fronts, and add people and horses at the rails.
- L19 · Tallow Springs, all views — the fronts are plain grey-brown boxes; the art bible's faded paint (`#a0523c`, `#5a7a8a`, `#c8b48a`) shows on one building only, and the false-front tops barely read — **minor** — Fix: paint each front, with distinct stepped or square tops.
- L20 · Tallow Springs, landmark, all times — a thick black lamppost in the foreground, right of centre, cuts the street in two — **minor** — Fix: move the camera or the post, and slim the post.
- L21 · Tallow Springs, night — window lights are 1 px dots and the street lamp is a flat orange disc bigger than a head; no lantern light falls on the boardwalk or street (the art bible asks for lantern pools in town at night), and the street and fronts are a flat grey-navy — **major** — Fix: world lights that throw pools at doors and lamps, and a smaller lamp with a glass.

### Bitter Ford

- L22 · Bitter Ford, all times, and crossing Bitter Ford (play) — the creek doesn't read as water: a flat olive-grey band the value of the grass in shadow, with no `#5f8a8f` blue and no highlights, ripples or bank. In play it reads as a concrete road, and at night as a pale track — **major** — Fix: the art bible's creek colour, sky reflection or sparkle, and a wet strip along the bank.
- L23 · crossing Bitter Ford (play) — Juniper walks on top of the water: her legs show in full, with no wading depth, splash or ripple ring — **major** — Fix: deepen the water over the ford bed, or sink her legs into it, and add a splash and ripples.
- L24 · crossing Bitter Ford (play) — the trestle deck runs the full width of the frame at eye level as one long plank with a single bent visible, cutting across the cottonwood canopies, so it reads as a floating beam — **major** — Fix: bents every few metres down to the creek bed and banks.
- L25 · Bitter Ford, landmark, all times — the rail climbs from the trestle up a steep slope to the hilltop on the left, a grade no railway would take — **minor** — Fix: cut or build up the ground so the line stays level.
- L26 · Bitter Ford, landmark, all times — the ford road doesn't show as a road: no ruts down to the water's edge or up the far bank — **minor** — Fix: a rutted track down both banks.
- L27 · Bitter Ford, landmark, all times — a single black pixel hangs in the sky right of centre in all three times (a bird?) and reads as a dead pixel — **minor** — Fix: make the bird bigger and moving, or remove it.

### Gallows Notch

- L28 · Gallows Notch, all times — it doesn't read as a box canyon: a wide, shallow gap between two rounded, grass-smeared slopes, with no end wall closing it and no rim path in view — **major** — Fix: steep walls, a narrow mouth and a visible back wall; show the rim path.
- L29 · Gallows Notch, all times — the corral and remuda don't read: no corral rails can be seen, and the horses are black blobs among black bushes — **major** — Fix: a corral fence in the canyon mouth, and coloured horses (see L03).
- L30 · Gallows Notch, all times — the rustlers' shacks are plain brown boxes with no roof pitch, door or window — **minor** — Fix: a pitched roof, a door and a stovepipe.
- L31 · Gallows Notch, night — one lantern of a single pixel and no light pool; the hideout is dark — **minor** — Fix: a campfire or lantern pool by the shacks.
- L32 · the mouth of Gallows Notch, dusk (play) — the left half of the canyon floor is a flat dark area that ends in a hard straight edge across the floor (it looks like the shadow map's cut-off), and the whole frame is one red-brown value, so rider and walls merge — **major** — Fix: extend the shadow bounds (or cascades), and light the walls with a sky-lit rim to separate the values.

### Strand's line camp

- L33 · Strand's line camp, all times, and the play view — the three guards are solid black hooded shapes (one shows a single white pixel at golden hour); they read as tombstones, not men — **major** — Fix: check the guards' material and normals, and render them like the camp crew.
- L34 · Strand's line camp, all times — the strongbox doesn't read; there is only a small table-like box beside the shack — **minor** — Fix: a larger iron-banded box by the door.
- L35 · Strand's line camp, all times — the left fence's rails sit at mismatched heights and overlap the posts like a broken ladder, and the right run is posts with no rails — **minor** — Fix: snap the rails to the posts, two rails evenly spaced.
- L36 · Strand's line camp, golden hour — a stray 3 px light-grey mark on the ground right of centre — **minor** — Fix: find and remove the stray mesh.
- L37 · Strand's line camp, night — a guarded post with no light at all — **minor** — Fix: a lantern pool at the shack door.

### Pike's Windmill

- L38 · Pike's Windmill, all times, and the play view — the windmill, the place's landmark, breaks up: the lattice legs drop out into dashes, and the wheel is a dark scribble with no blades or tail vane. It stands against the red rim instead of the sky, and at night the wheel becomes a blue blob — **major** — Fix: legs at least 1 px wide at this range, a wheel with clear blades and a tail vane, framed against the sky.
- L39 · Pike's Windmill, all times — the homestead is a low, roofless box about waist high; it reads as a trough or a wall, not a house — **minor** — Fix: full-height walls, a broken roof, and holes for the door and windows.
- L40 · Pike's Windmill, all times — the windmill's grey base block pokes up through the house walls — **minor** — Fix: move the tower off the house's footprint.

### The Sentinel

- L41 · The Sentinel, all times — the dead cottonwood is small and spindly (a few twigs, about a rider's height in frame), stands on the flat rather than on a rise, and is set against the busy red rim, so it never shows as a silhouette; at night it vanishes — **major** — Fix: a bigger, gnarled tree on a clear rise, framed against the sky.

### Anvil Butte

- L42 · Anvil Butte, all times — it reads as a rounded loaf with sloping sides and wavy zigzag bands like a layer cake: no flat cap, no vertical walls, no anvil lip — **major** — Fix: vertical walls, a flat caprock that overhangs, and level strata.
- L43 · Anvil Butte, all times — a dashed black line floats across the sky to the right of the butte (a distant rail or wire broken into dashes) — **major** — Fix: hide distant thin lines at range, or keep them continuous.
- L44 · Anvil Butte, all times — Jo and Juniper are missing and nothing else gives a size, so the butte's scale can't be judged — **minor** — Fix: put them, or a tree or fence, in frame.
- L45 · Anvil Butte, all times — a flat grey box with no strata shows behind the butte's right shoulder — **minor** — Fix: give it rock colour and strata, or remove it.
- L46 · Anvil Butte, morning and golden hour — lit flat: there is no lit face against a shaded one, and the stripes do all the modelling — **minor** — Fix: let the sun direction shade the faces, with a darker face in shadow.

### Painted Draw

- L47 · Painted Draw, all times — it doesn't read: a shallow grassy swale with a faint pink smear on the left bank, and no gully or walls of red and pale strata — **blocker** — Fix: cut the draw deep, with banded walls (`#a8644a` and `#d6b48a`) on both sides.
- L48 · Painted Draw, morning and golden hour (also the foreground at Bitter Ford) — the right bank is bright green, off the autumn palette (grass `#c6a462`) — **major** — Fix: the autumn grass colours, with sage green only in patches.
- L49 · Painted Draw, all times — the ground is evenly peppered with dark tuft dots and reads as noise — **minor** — Fix: fewer tufts, in clusters.

### Bone Flats

- L50 · Bone Flats, all times — the bones can't be read: a few tiny grey-brown marks, darker than the ground rather than bleached, with nothing near the camera — **blocker** — Fix: large white skulls, ribcages and horns, some close to the camera.
- L51 · Bone Flats, all times — the pan is the same tan as the dust of the grassland, not a white alkali pan — **major** — Fix: a near-white crust cracked into polygons, with a hard edge where it meets the grass.
- L52 · Bone Flats, all times — a blurry red-brown smear across the middle (the track?) reads as a stain — **minor** — Fix: a crisp track with ruts, or remove it.

### Cairn Hill

- L53 · Cairn Hill, all times — it doesn't read as the basin's highest grass hill with a view over the basin: the camera stands on flat ground at the foot of the rim, and the rim wall fills the frame — **blocker** — Fix: put the cairn on a summit and frame the basin below it.
- L54 · Cairn Hill, golden hour and night — the cairn is the same value as the cliff behind it, so it melts into the rim (barely visible at golden hour, gone at night) — **major** — Fix: show it against the sky, in lighter stone.
- L55 · Cairn Hill, all times — the "sage" plants are pale blue-grey star shapes that look like agave — **minor** — Fix: rounded sage bushes in `#8a9a6e`.

### Play views and HUD

- L56 · all play views — the money line ("In the tin $12 · Owed $200 · Short $188") is thin light-grey sans with no panel or shadow. Over pale sky (riding out of camp, crossing Bitter Ford, on the grass, Strand's line camp) and over the town's beige wall it nearly vanishes, and the ochre "$4 · time" line above it is weak too — **major** — Fix: a paper panel (`#f1e6cf`) with ink text as the art bible asks, or a dark backing strip.
- L57 · all play views — the vitals are five plain flat discs (white, green, orange) with no icons or labels, outside the art bible's paper-and-ink interface, and they look like placeholder dots. The lowest disc and the hearts sit flush with the bottom edge (cut off here by the caption strip) — **minor** — Fix: inked icons on paper, with the cluster moved up.
- L58 · all play views — a white reticle dot sits at screen centre, on Jo's hat or Juniper's head, even when nobody is aiming — **minor** — Fix: show it only while aiming.
- L59 · all play views — "Ride the Coldwater Basin" stays at the top left, low in contrast on pale sky and drawn over the scenery (over the structure at the mouth of Gallows Notch) — **minor** — Fix: show it on arrival, then fade it out.

Count: 4 blocker, 28 major, 27 minor.

## 3. What already works

The core look is right and holds together: low resolution, crisp pixels, toon shading and ink lines make a coherent
"PS1 western". Where the outline behaves (Jo and Juniper at Bone Flats), the characters are charming and correctly
proportioned in the art bible's colours: tan stetson, oxblood shirt, blue jeans, a dun horse with a red blanket. The
red-rock rim and the mesas give the basin a strong regional identity and a sense of enclosure on almost every horizon,
and in daylight the ground palette sits in the art bible's ochres and tans, with warm distance fog that gives real
depth. The camp at night is the best frame on the sheet: a firelit pool, a warm-lit wagon and the cottonwoods'
silhouettes against a navy sky are exactly the lantern-pool idea, and they should be the model for the town and the
line camp. Strand's line camp reads at a glance (shack, fences, signpost), both as a landmark and in play. The noon
play view of Tallow Springs shows that the false fronts, windows, doors and boardwalk work when they are lit, and the
dusk ride into Gallows Notch has a fine sunlit band of strata along the rim. The "E" prompt panels and the serif
"Saved" are tidy and in keeping, and because the times of day are captured the same way across the rows, the
problems above are easy to compare and fix one by one.
