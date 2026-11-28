# G5 look review: reviewer 2

I judged this only from the new sheets: `landmarks.png` (11 places × morning, golden hour, night) and `play.png` (8 play
views with the HUD). I checked them against `notes/design.md` §2 and §10, `plan.md` §8, `review-1.md` and
`notes-response.md`. Each shot was cropped and enlarged 2–8× (nearest neighbour), and I read pixel values off the
sheets where a colour or a light was in question. When the developer says something is fixed but I cannot see it,
I count it as not fixed unless the response explains why it is out of view.

## 1. World composition: **1 / 2**

The world now reads as the design's basin in more places than before:
- Painted Draw is a real banded gully.
- Bone Flats has skeletons you can read.
- The Sentinel and the cairn stand against the sky.
- The town is a painted street.
- The camp has autumn cottonwoods and a fire.

It still has clear problems that keep it from holding together:
- The creek at the ford is olive mud, not water.
- Bone Flats has no white pan.
- Nothing marks the town as a railhead.
- Every figure 30–90 m away (guards, crew, junipers, the herd) is still an ink capsule.
- The windmill and Anvil Butte break up.
- Half the foregrounds are empty smeared tan.
- Long shadows show only at the camp.
- Most nights are flat olive-grey.

## 2. The notes

**cleared** = the new sheets show it fixed. **answered** = not fixed or only partly, but the developer's reason is
acceptable for this gate. **open** = not fixed, and the answer does not hold.

| Note | Sev. | Verdict | Why |
|---|---|---|---|
| L01 | major | cleared | Jo and Juniper have a 1 px ink line in every landmark row and play view. Hat, shirt, jeans, coat and tack all read, and the ink no longer glows blue-violet at night |
| L02 | major | cleared | The hitching rails (town on foot) and the Pike's Windmill play view are 1 px lines. No black beams or wedges are left |
| L03 | major | open | Small distant things are still black blobs: the "junipers" at Anvil Butte's foot and on the line camp's right horizon (play) are ink blobs with one green pixel. Black specks still mark the horizon at Bone Flats, Pike's Windmill and riding out of camp. "On the grass, a herd ahead" still shows no herd, only four 2 px specks |
| L04 | major | answered | The low sun now gives direction in most rows: the camp's long tree shadow, a lit face against a shaded face at the ford, the Notch, the draw and Anvil, and a peach dusk band under the lilac. Line camp, windmill, Sentinel and Bone Flats are still a flat orange cast. Leaving the motes to P8 is acceptable. The near-black shaded faces are filed as N01 |
| L05 | major | open | Long shadows show only at the camp, plus a little from the town's boardwalks. The cairn, the Sentinel, the shack and fences, the windmill, the skeletons, and Jo and Juniper cast no visible shadow in the morning or at golden hour, though all of them are within the claimed ±70 m. The props still look pasted on |
| L06 | major | open | Better: the landmarks now hold at night (the Sentinel, the cairn and the buttes as silhouettes, and a moonlit wall in the draw). Not fixed: the ground is still neutral olive-grey (≈ `#2d2d29`, R ≥ G > B) in 10 of 11 rows, and the town, line camp and windmill nights are flat. By the creek, Jo and Juniper still sink into near-black ground (`#090b0a`) |
| L07 | minor | open | The top of the morning sky is still a washed `#a3b1cc` in seven rows, and Cairn Hill's is nearly white (`#bfc5cd`). The day blue `#6d93c4` appears only where the camera tilts up (Anvil Butte, the Sentinel) |
| L08 | major | cleared | The canopies are autumn yellow at the camp, the ford and the creek |
| L09 | major | answered | The rim now stands as a wall with strata on its faces (ford, Notch, windmill, line camp). The bands still wobble where the slope eases; the worst case, Anvil Butte, is kept open under L42. Not building separate cliff meshes is acceptable at this gate |
| L10 | major | open | Still empty smeared tan, with no tufts, stones or ruts, in the foregrounds at Strand's line camp, Pike's Windmill and Bone Flats (all times) and in three play views: riding out of camp, the line camp and Pike's Windmill. The 32 m tuft tiles show only at the Notch, the Sentinel, the draw, the cairn, the ford and "on the grass" |
| L11 | major | open | The wagon is in frame, but no tent reads. There is one flat pale slab right of the wagon with no ridge or pitch (cream by day, a dark slab at night), and nothing else. The three tents are not visible |
| L12 | major | cleared | Nobody stands on the fire. A small flame under a tripod shows at all times, with a warm pool at golden hour and at night. There is no smoke, which is polish |
| L13 | minor | answered | The creek is behind the camera, and the frame's job is the outfit. Acceptable for a minor |
| L14 | minor | cleared | The morning stain is gone, and the tree's shadow is crisp at golden hour. A similar blur now appears at night (N04) |
| L15 | minor | open | One crewman (green shirt) stands by the fire. The rest still stand in a loose row along the back between the trunks, and they read as ink capsules (N03). Nobody sits, eats or works |
| L16 | minor | answered | The trunk is the engine's tree shape. Acceptable for a minor |
| L17 | blocker | cleared | By day every face is lit. The left side shows planks, windows, doors and paint in the morning landmark and in the noon play view. No facade is a black cut-out. The golden-hour front that is still very dark is filed as N01 |
| L18 | major | open | Sign boards, hitching rails and troughs are in. But no water tower, depot or spur rail shows in the landmark (any time) or in the noon play view. The street holds one or two figures you can't make out and a few ink lumps at the far end. Nothing in frame says "railhead" |
| L19 | minor | cleared | The fronts are painted faded red, blue-grey and cream, with stepped tops, a cornice and a sign board |
| L20 | minor | cleared | The post is slimmer and stands left of the street; it no longer cuts it in two |
| L21 | major | open | There are no lantern pools. The street and boardwalk under the lamps are a flat `#2d2d29`, with no warm pixel on the ground anywhere. The lit windows render as two round orange discs about head-size, like headlamps, not panes |
| L22 | major | open | The creek is olive, not blue: `#60583f` in the landmark and `#58523f` under Juniper in play, with no glints. It reads as a mud flat or concrete, not water |
| L23 | major | cleared | Juniper's legs fade into the water below the knee, so she is in the water, not on it. There is no splash or ripple, which is polish |
| L24 | major | cleared | Bents every few metres carry the deck over the water, so it reads as a trestle. The left span is filed as N08 |
| L25 | minor | answered | The approach reads as an embankment. Acceptable for a minor |
| L26 | minor | cleared | A pale cut of road runs down the far bank into the water. No ruts show, but at this resolution that is acceptable |
| L27 | minor | answered | The same 2 px mark sits in the same place at all three times, which fits a seeded circling bird. Acceptable for a minor |
| L28 | major | cleared | There are walls left and right and a slope closing the back, so it reads as a canyon head. The floor is still wide and the rim path still isn't shown |
| L29 | major | answered | The corral fence reads at 1 px across the floor. The remuda is placed by P6, which is acceptable |
| L30 | minor | answered | The shacks are out of the new framing, which is credible since the camera moved (see N07) |
| L31 | minor | answered | The fire ring is by the shacks, which are out of frame (L30). As a result the night frame now has no light at all (N07) |
| L32 | major | open | The play view is unchanged. The left floor is a flat dark area ending in a ruler-straight horizontal edge with a square corner across the canyon. Whatever causes it, it still reads as a render cut-off, and no sky-lit rim was added to the walls. The rider now stands apart thanks to the outline, but the frame is still one red-brown value |
| L33 | major | open | In the landmark (all times) and the play view, the three guards are solid ink capsules (`#0c0818`) with at most one pixel of fill. There is no hat, face or arm, so they are still tombstones |
| L34 | minor | open | No strongbox reads. The same small table-like box still stands beside the shack |
| L35 | minor | open | The left run still reads as a jumble of short rail stubs. The right run is a row of bare posts crossing the view on a diagonal, not seen end-on, and it still has no rails |
| L36 | minor | cleared | The stray mark is gone |
| L37 | minor | open | There is no warm pixel anywhere in the night frame (checked by value), and the shack front is pure black (N02) |
| L38 | major | open | Landmark: the right leg still breaks into dashes at all three times, and the wheel is still a dark checker scribble with no blades. It still stands against the rim. The play view's legs are whole, but the wheel is still a scribble |
| L39 | minor | open | The ruin is now a taller plain box with one slit. No roof and no door or window holes show in the landmark or the play view. It reads as a block, not a house |
| L40 | minor | open | In the play view the tower's legs straddle a grey block rising from the ruin's corner, and the ruin's wall runs past the tower. The "14 m west" separation does not show |
| L41 | major | cleared | A larger dead tree stands on the crest, against the sky at all three times |
| L42 | major | open | The walls are steeper and the tops flatter, but the shoulders are still rounded, with no caprock and no anvil lip. The strata are steep zigzag chevrons, stronger than before, and the single butte is now two |
| L43 | major | cleared | No dashed line crosses the sky |
| L44 | minor | open | Jo and Juniper are still absent. The "junipers" offered for scale are ink specks (L03) that give no scale |
| L45 | minor | answered | Out of the new framing |
| L46 | minor | answered | At golden hour one face is shaded; the morning is still flat, and the strata do the rest. Acceptable for a minor |
| L47 | blocker | cleared | A deep draw with red and pale banded walls on both sides, at all times |
| L48 | major | answered | The floor's green is now a muted olive (`#9a9959`, close to sage), not bright green. The reason (water runs there) is acceptable |
| L49 | minor | cleared | The tufts gather along the foot of the walls and the floor is clean |
| L50 | blocker | cleared | Bleached skeletons (spine, ribs, skull) read at all three times. The skulls are plain boxes, which is polish |
| L51 | major | open | The ground round the bones is beige-tan (`#b9a07d`), next to grass at `#b29254`. Near-white shows only in a thin strip at the far horizon. No polygon cracks and no hard edge to the grass are in frame |
| L52 | minor | open | A soft brown smear still runs diagonally behind the skeletons, and no ruts show |
| L53 | blocker | cleared | The cairn stands on the summit against the sky, and the rim no longer fills the frame. The view of the basin is still weak (N09) |
| L54 | major | cleared | A pale stone cairn against the sky at all three times |
| L55 | minor | cleared | Rounded sage clumps in about `#8b986a` |
| L56 | major | cleared | The money and time lines sit on a dark backing panel and read over pale sky and walls |
| L57 | minor | answered | The cluster is now whole above the caption band. Inked icons wait for P8, which is acceptable for a minor |
| L58 | minor | cleared | No centre dot in any of the eight views (checked by value) |
| L59 | minor | answered | The backing panel fixes the contrast. It still covers the rim structure in the Notch view, but the P6 objectives replace it. Acceptable for a minor |

**Totals:** 23 cleared, 14 answered, 22 open.
- **Open at major (13):** L03, L05, L06, L10, L11, L18, L21, L22, L32, L33, L38, L42, L51.
- **Open at minor (9):** L07, L15, L34, L35, L37, L39, L40, L44, L52.

## 3. New notes

Format: `ID · where — what is wrong — severity — fix`.

- N01 · Tallow Springs, golden hour (landmark) — the near right-hand building's front is in shade and renders
  near-black (`#1e1817`). The art bible's floor is `#5a4a3a`, and the windows, door and sign barely separate. It is the
  frame's most prominent building — **major** — Fix: raise the golden-hour sky fill (it should read cool, not black), or
  floor shaded faces at the dark wood tone.
- N02 · Night, Strand's line camp and Pike's Windmill (landmarks) — faces turned away from the moon render pure black
  (`#030303`). That is darker than the ink line and the ground beside them (`#2d2b28`), so the shack front, the
  signboard and the ruin's walls read as holes in the frame — **major** — Fix: give these faces the night ambient/sky
  term, the same floor that fixed the town by day.
- N03 · Figures at mid range (about 30–90 m): five of the six figures at Three Cottonwoods (all times) and the figures
  and lumps at the town's street end (landmark and noon play) — they are 3–4 px wide, so the 1 px ink on each side
  leaves one pixel of fill. Crewman, horse and townsman become identical ink capsules. This is also why L03 and L33 stay
  open — **major** — Fix: fade the outline by size on screen (under about 8 px wide), not only by distance from 90 m,
  so the fill colour carries.
- N04 · Three Cottonwoods, night — a large, blurry moon shadow of the near cottonwood covers the bottom-left quarter like
  a stain. This is the L14 problem, now at night — **minor** — Fix: sharpen the shadow near the camera, or soften its
  strength at night.
- N05 · Rim and butte faces — soft vertical blotches on the cliffs:
  - three dark stains on the Sentinel's backdrop at golden hour;
  - a pale band (morning) and a dark smudge (night) on the rim behind Pike's Windmill;
  - dark smears on the left wall in the Notch play view;
  - pale grass-green streaks stretched up the foot of Anvil Butte's walls (morning, golden hour).

  **minor** — Fix: find the source of the blotches (a shadow from an off-screen mesh, or noise in the shader), and blend
  grass by slope so it doesn't stretch up vertical faces.
- N06 · Gallows Notch, all times — Jo's scale pose holds a grey, axe-like shape out at head height, which hides her
  head, so the figure reads as broken — **minor** — Fix: a plain standing idle pose for the landmark shots.
- N07 · Gallows Notch, all times — the new framing leaves out the whole hideout: no shack, no fire ring and no remuda.
  The night frame has no light source at all, so the landmark reads as an empty grass canyon with a fence — **minor** —
  Fix: turn or pull the camera back so a shack and the fire ring sit at the frame's edge.
- N08 · Crossing Bitter Ford (play) — the trestle's left span, over the far bank, has no bents and still floats at eye
  level, and the cottonwood canopies pass through the deck — **minor** — Fix: bents down to the bank on the approach
  spans, and keep trees clear of the deck.
- N09 · Cairn Hill, all times — the camera is level, so about 60 % of the frame is flat summit grass and the basin is a
  thin hazy strip at the horizon. No slope falls away, so "a view over the basin" barely reads — **minor** — Fix: stand
  a few metres below the crest beside the cairn, or tilt the camera down, so the slope and the basin floor (creek,
  roads, town) show.

New: 0 blocker, 3 major, 6 minor.

G5 LOOK: FAIL — the score (1) and the absence of new blockers meet the gate, but 13 of review 1's notes are still open at major severity: L03, L05, L06, L10, L11, L18, L21, L22, L32, L33, L38, L42, L51.
