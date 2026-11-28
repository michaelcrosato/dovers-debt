# G5 look review: reviewer 3

I judged this only from the new sheets: `landmarks.png` (2880 × 5940: 11 places × morning, golden hour and night,
960 × 540 each) and `play.png` (1920 × 2240: 8 play views with the HUD). I checked them against `notes/design.md` §2
and §10, `plan.md` §8, both earlier reviews and both responses. I cropped every shot, viewed it at full size and at
3–8× (nearest neighbour), and read pixel values wherever a colour, a light or a shadow was in question. Where the
developer says something is fixed and the picture does not show it, I count it as not fixed. For the places whose
camera moved (the camp, the town, the Notch, the line camp, Anvil Butte and Cairn Hill), I judged each note against
what it asked for, not against the old framing.

## 1. World composition: **1 / 2**

The basin now reads as the design describes it in most rows. Painted Draw, Bone Flats' white pan with its skeletons,
the Sentinel, the view from Cairn Hill over the basin, the camp's tents and wagon, the blue creek at the ford, the
windmill's wheel and the noon street of painted false fronts all read. The light still does not hold the world
together. Long shadows show only at the camp. Shaded faces fall to near-black at golden hour (`#24`–`#31`) and to
pure black at night (`#06`–`#0d`), the night ground is still neutral or olive grey, and the town has no lantern pools.
On top of that, two of the moved cameras make their place's landmark shot worse: the town is now a strip of
building backs across an empty lot, and at the camp a cottonwood trunk stands in the middle of the frame, in front
of the fire.

## 2. The notes still in question

**cleared** = the new sheets show it fixed. **answered** = not fixed, or only partly, but the developer's reason is
acceptable for this gate. **open** = not fixed, and the answer does not hold.

| Note | Sev. | Verdict | Why |
|---|---|---|---|
| L03 | major | open | Far things (beyond about 170 m) now keep their fill colour. At mid range they are still ink. On the horizon in "riding out of camp" there are three bushes, and at Anvil Butte's foot two junipers: each is a black blob with 1–3 green pixels. The herd in "stalking a herd" is four black quadruped silhouettes with a few tan pixels each. The fix the note asked for (fading the outline by size on screen) is not in |
| L05 | major | open | Long shadows show only at the camp (the trunk and the crates at golden hour). The town, the line camp (shack, fences, guard), the windmill and its ruin, the Sentinel, the Notch, the cairn, and Jo and Juniper in every row cast no shadow I can see in the morning or at golden hour. The clearest case is Bone Flats: the skeletons and the pair stand on a white pan with no shadow at all. The response points to the town and the line camp at golden hour, and neither has a shadow on the ground |
| L06 | major | open | Better than before. The landmarks hold, the moon shows, and by the creek Jo now stands against moonlit blue water (`#202531`). Not fixed: the night ground in 10 of 11 rows is still neutral to olive grey (`#2e2e25` to `#39372b`, R ≥ G ≥ B), not blue. Faces turned from the moon are pure black (N02), so the town and windmill nights are flat black shapes |
| L07 | minor | cleared | The top of the morning sky is blue in every row (`#90acdc` to `#a8bde0`) |
| L10 | major | open | The yards and the pan now carry a sparse scatter of 2–6 px dark pebbles, which reads as noise. There are still no tufts or ruts. Over half of the town landmark frame is empty smeared tan, and the line camp, the windmill and the camp are much the same. "Riding out of camp" keeps its smeared blotches and a soft shadow stain (P06) |
| L11 | major | cleared | Three ridged, pitched tents are in frame (left, centre and right), along with the wagon |
| L15 | minor | cleared | The crew are no longer a row. One sits on a log by the fire and one stands beside him; three are at the wagon, one with a tool raised. They read as people with hats, faces, shirts and trousers |
| L18 | major | cleared | The water tower, a depot-like building and the spur on its trestle are in the landmark at all three times, and the noon street has painted sign boards. The street is still empty of people (P07) |
| L21 | major | open | The lamps are now small globes and the window glows are panes, but no light falls on the ground. Every warm pixel in the night frame is a lamp or a window; below the building line there are none (checked by value). The street and fronts are flat grey and black |
| L22 | major | cleared | The water reads as water at all times: grey-teal with streaks at the ford in the morning, blue at night (`#1f314a`), pale blue with reflections under Juniper in play, and moonlit blue by the creek at night |
| L32 | major | cleared | The straight edge with its square corner is gone, and the floor is earth. The left wall sits in cool shade against the warm right slope, and the rider stands apart from both |
| L33 | major | open | In the landmark the one guard in frame reads as a man (hat, face, grey shirt, trousers). In the play view the three guards, 60–80 m off, are still hooded ink capsules with 1–2 px of fill each. The note covers the play view too |
| L34 | minor | cleared | A dark chest with iron bands stands at the porch's end. It is small, but it reads as a banded box |
| L35 | minor | cleared | The rails run post to post at two heights on every run, and the right side has a gate opening |
| L37 | minor | open | A 6 × 5 px lantern now hangs at the door, so the post has a light. But there is no pool: the porch and yard have no warm pixel. The note asked for a pool |
| L38 | major | cleared | The wheel has pale vanes inside a ring and a red tail vane, and the legs are whole, in the landmark at all three times and in play. It still stands against the rim, but it reads |
| L39 | minor | answered | The walls are full height and there is a broken roof (a sagging dark plane) with a chimney, so it reads as a roofed ruin. No door or window gap shows, and from some angles the roof looks like a propped lid. Acceptable for a minor |
| L40 | minor | answered | In the landmark the tower stands clear of the ruin. In play, from the road, the chimney sits between the tower's legs because the two overlap in depth, as the developer says. Acceptable for a minor |
| L42 | major | answered | Now one butte, with sheer walls, a flat top and a darker caprock band with a shadow line under it, so it reads as a flat-topped red butte. The strata are still big wavy chevrons, not level, and the lip barely overhangs. The developer keeps the terrain's bands, already accepted under L09 |
| L44 | minor | open | Jo and Juniper are in frame only as a head and shoulders cut off by the bottom-right corner, close to the camera. They give no size for a butte some hundreds of metres off, and the junipers at its foot are ink blobs (L03) |
| L51 | major | cleared | The pan is near-white (`#d2cabb`) around the skeletons, with a hard edge to the grass on the horizon. The polygon cracks the response mentions do not show (P05) |
| L52 | minor | cleared | The red-brown smear is gone. Only the pan's soft relief shading remains |
| N01 | major | open | Golden-hour shaded faces are still near-black, with no cool fill: town fronts `#261f1e`, `#270c0b` and `#312216`, the water tank `#231913`, the line-camp shack front `#241811`. The art bible's floor is `#5a4a3a` |
| N02 | major | open | Night faces turned from the moon are still pure black: town fronts `#06080d`, `#070203` and `#0b0b0b`, the windmill ruin `#06070a`, the camp's crates `#0a0807`, Anvil Butte's wall `#0d090c`. That is darker than the ground (`#36`) and the ink |
| N03 | major | open | Partly fixed by the larger sheets. The camp crew and the landmark guard (about 25–45 m off) now read. At 60–80 m they are still capsules: the line-camp guards in play, the two figures at the town's far end. So "30–90 m now reads" holds only for the near half of that range, and the size-based fade is not in |
| N04 | minor | cleared | In the new camp framing the trunk's moon shadow is a crisp diagonal, and there is no blurry stain in the bottom-left. The same kind of stain now appears in a play view (P06) |
| N05 | minor | answered | Still there: dark vertical bands on the Sentinel's rim and bright vertical stripes on the line camp's rim at golden hour, and grass streaks up Anvil Butte's foot in the morning. The bands appear only in low sun, so they are light on the rim's ribs rather than broken geometry. Acceptable for a minor |
| N06 | minor | cleared | Jo stands idle with empty hands in every row. The Sentinel and Cairn Hill show a different pose problem (P03) |
| N07 | minor | cleared | Two shacks and the fire ring are in frame at all times, and the fire gives the night frame a light (small, with no pool) |
| N08 | minor | open | In "crossing Bitter Ford" the left span over the far bank still has no bents (the deck is about 50 px above the bank) and a cottonwood canopy still pokes up through the deck |
| N09 | minor | cleared | From above the summit, the slope falls away past the cairn to the basin floor. The creek and the town show on the horizon, so "a view over the basin" reads |

**Totals:** 31 notes: 15 cleared, 4 answered, 12 open.
- **Open at major (9):** L03, L05, L06, L10, L21, L33, N01, N02, N03.
- **Open at minor (3):** L37, L44, N08.

## 3. New notes

Format: `ID · where — what is wrong — severity — fix`.

- P01 · Tallow Springs, landmark, all times — The new depot-end camera stands 70–150 m out on open ground. The town
  is a thin strip of buildings seen mostly from the sides and backs, and over half the frame is an empty lot. The
  street of false fronts, sign boards and boardwalks (which reads well in the noon play view) cannot be seen. At golden
  hour and at night the strip turns into black boxes (N01, N02). The hub's landmark now reads as "a water tower near
  some sheds", not as the design's railhead street — **major** — Fix: stand on the depot platform, 15–25 m from the
  first fronts, looking up the street, with the water tower and the spur at the frame's edge.
- P02 · Three Cottonwoods, landmark, all times — The new camera puts a cottonwood trunk in the middle of the frame. It
  is the biggest object in the shot, and its canopy is cut off by the top edge. The trunk splits the camp in two, and
  the fire sits behind a seated crewman and the trunk. The flames and the stew pot cannot be seen at any hour: there is
  only a glow either side of the trunk at golden hour and at night, and in the morning nothing marks the fire. The
  fire is the camp's centre in the design — **major** — Fix: move the camera 3–5 m sideways (or move the fire) so the
  trunk sits at a third and the fire, the pot and the seated crew are clear.
- P03 · The Sentinel and Cairn Hill, all times — The scale pair follow the slope instead of standing upright. Jo leans
  back about 15° as if falling, and Juniper is pitched nose-up as if rearing — **minor** — Fix: keep figures upright
  (turn them about the vertical axis only) and let the feet meet the slope.
- P04 · Bitter Ford, landmark, all times — The rail approach crosses in front of Jo and Juniper at the right edge and
  cuts them at the knees and waist. The near approach lies over the water with no bents — **minor** — Fix: stand the
  pair clear of the track (or turn the camera), and give the near approach bents.
- P05 · Bone Flats, all times — The pan is a smooth white smear with soft grey mottle. No crack polygons show at any
  hour, so it could be snow, most of all at night — **minor** — Fix: darker crack lines at least 1 px wide in the
  game's picture, in polygons, larger and densest near the camera.
- P06 · Riding out of camp (play, morning) — A large, soft, blurry shadow blob (from a cottonwood out of frame) lies
  across the bottom-left quarter by the vitals. It is the L14/N04 stain, now in play — **minor** — Fix: as for N04,
  sharpen the shadow near the camera or soften it.
- P07 · Tallow Springs on foot, noon (play) — Nobody is in the street and no horse stands at the hitching rails, so
  the town's busiest view is deserted at midday — **minor** — Fix: put townsfolk on the boardwalks and a horse or two
  at the rails in the near street by day.

New: 0 blocker, 2 major, 5 minor.

(A note on the sheet, not the game: on `landmarks.png` the caption strip lies over the top 22 px of every shot, not
outside the picture as the second response says. It cuts off the camp's canopy and the town's moon.)

G5 LOOK: FAIL — the score (1) meets the gate, but 9 notes are still open at major severity (L03, L05, L06, L10, L21, L33, N01, N02, N03) and there are 2 new major notes (P01 the town's landmark framing, P02 the trunk hiding the camp's fire).
