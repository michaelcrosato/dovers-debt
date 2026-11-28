# G5 look review: reviewer 4

I judged this only from the new sheets: `landmarks.png` (2880 × 5940: 11 places × morning, golden hour and night,
960 × 540 each) and `play.png` (1920 × 2240: 8 play views with the HUD). I checked them against `notes/design.md` §2
and §10, `plan.md` §8, the three earlier reviews and the three responses. I cropped every shot, viewed it at full size
and at 3–8× (nearest neighbour), and read pixel values wherever a note is about darkness, colour or light. The game
renders at 480 × 270 and the sheets double it, so one game pixel is 2 × 2 sheet pixels. Pixel sizes below are sheet
pixels unless I say "game px". Where the response says something is fixed and the picture does not show it, I count it
as not fixed.

## 1. World composition: **1 / 2**

The light now holds the basin together. Long shadows show at the camp, the town, the line camp, the windmill, Bone
Flats, Cairn Hill and the Notch. Night reads as cool moonlight with lamp pools in town and at the line camp, and
golden-hour shade now matches morning shade instead of going black. The town is at last a street of false fronts.
Clear problems remain. Figures and animals at mid range are still ink capsules (the line-camp guards, the herd). The
camp's new camera turns the tents into flat white slabs. The town street is bare smeared tan. Several smaller faults
from the camera moves are new.

## 2. The notes still in question

**cleared** = the new sheets show it fixed. **answered** = not fixed, or only partly, but the developer's reason is
acceptable for this gate. **open** = not fixed, and the answer does not hold.

| Note | Sev. | Verdict | Why |
|---|---|---|---|
| L03 | major | open | Better for plants: the junipers at Anvil Butte's foot are olive green (`#3c4a25`, `#2e391b`), and the trees and bushes on the horizon in "riding out of camp" and "stalking a herd" keep their green fill (tree fill `#475228`, 19 % ink). Not fixed for animals and people. The herd in "stalking a herd" is still four black quadruped silhouettes: each has 23–43 game px of ink and 3–6 px of fill. The line-camp guards in play are the same (L33). The note's own example, "nothing in the herd view says herd" beyond a silhouette, stands |
| L05 | major | cleared | Long shadows now show outside the camp. The fronts' shadows fall across the town street in the morning, and the porch roof throws a crisp diagonal shadow onto the red front at golden hour. The line-camp fences and the pair cast long shadows at golden hour. The ruin and the windmill cast shadows in the morning and at golden hour. Bone Flats' skeletons sit in blue shadows, the cairn throws a long shadow at golden hour, and Jo and Juniper have shadows at the Notch, the Sentinel and Cairn Hill. Near the camera these shadows are soft blobs (P06) |
| L06 | major | cleared | The night ground is no longer olive. It is blue-grey at the camp (`#3c4047`), the line camp (`#3c4148`) and the windmill (`#3d4048`), blue at Bone Flats (`#4f6192`), and neutral grey on the grass rows: ford `#393e3c`, Notch `#3a3f3c`, Sentinel `#434642`, Cairn `#3e3e3a` (B − R from −4 to +5). Every landmark holds at night, the moon or its glow shows at Anvil Butte, the ford and the camp, and by the creek Jo stands against blue water. The grass rows could go a step bluer, but the night no longer reads murky |
| L10 | major | open | Fixed in the yards and on open ground. The line camp, the windmill, the camp, Cairn Hill, the Notch and "riding out of camp" now carry tufts, sage and pebbles. Not fixed where the note began, the Tallow Springs street. In the landmark (all times) the bottom third of the frame (y 360–540, x 0–800) is smooth smeared tan with no ruts, hoof tracks, dung or stones. The noon play view is the same under Jo. The "ruts' colour" the response names does not show anywhere on the street |
| L21 | major | cleared | Warm light now falls on the ground. Under the right-hand lamp the street is `#ac7856`, and by the left porch it is `#996846`. Half the pixels of the near street (y > 360) are warm, against none in review 3. The lamps and windows themselves have a new fault (Q04) |
| L33 | major | open | In the landmark the one guard in frame reads as a man (face, grey shirt, dark trousers). In the play view the three guards are unchanged: each is 3 game px wide, ink on both sides with one fill column, a hooded capsule with no hat or arms. The note covers the play view |
| L37 | minor | cleared | The lantern pools on the porch floor (`#ab724a`) and the yard in front (`#7d5f4c`) and lights the shack front. 16 % of the yard strip is warm |
| L44 | minor | cleared | Jo and Juniper stand whole at the butte's foot, feet about 10 px above the bottom edge, and they give the butte a size. The junipers are green (L03) |
| N01 | major | cleared | Golden-hour shade now matches morning shade on the same faces: line-camp shack front `#32231c` (morning `#3a2a1d`; review 3 measured `#241811`), the red front under the porch `#3a1915` (morning `#431f16`). The town's most prominent shaded front, the blue one, reads cool navy (`#223043`), with its sign band, windows and door all clear. What dark is left is shared with the morning: dark wood in shade, not a lighting fault |
| N02 | major | cleared | Faces turned from the moon are no longer pure black. They sit at `#15`–`#24`: the ruin walls `#151821`, the Notch shacks `#1b1a1d`, the camp wagon `#1d1c22`, Anvil Butte's wall `#231a22`, the red front `#1d0f15`. Review 3 measured `#06`–`#0d`, and night ink is `#010203`. The walls show their edges and read as walls. The one black plane left, the ruin's roof, is black at every hour, so it is a separate fault (Q05) |
| N03 | major | open | The camp crew and the landmark guard read. At range nothing changed: the play-view guards are 3 game px wide, ink on both sides with 1 px of fill, and the herd is ink (L03). The response says the outline fades from 40 m to nothing at 110 m. If so, these figures should show it, and none does |
| N08 | minor | open | In "crossing Bitter Ford" the left span over the far bank still has no bents. About 85 px of deck runs from the frame's left edge to the first bent at x ≈ 255, 40–65 px above the bank. The landmark shows the same on the near approach (P04). The cottonwood whose canopy shows above and below the deck could stand behind it, so I don't count the tree |
| P01 | major | cleared | The camera stands in the street. Painted false fronts with boardwalks and porches run down both sides, and the fronts' shadows lie across the street. It reads as the design's street of false fronts at all three times. The railhead is lost from this framing (Q02) |
| P02 | major | cleared | The big trunk sits about a quarter of the way in from the left. The fire, the pot on its tripod and the crew around it are clear at every hour: a small flame in the morning, and a glow with a pool on the ground at golden hour and at night. The tents do not survive the move (Q01) |
| P03 | minor | open | At the Sentinel, Jo still leans back about 15° from vertical (head about 20 px behind the feet over 85 px of height) and Juniper is pitched nose-up as if rearing. At Cairn Hill the horse twists on the slope. "A horse leans with the slope" does not hold for a rider standing on the ground, and a standing horse keeps its legs vertical |
| P04 | minor | open | The track still crosses in front of Jo and Juniper at waist height. The near approach still runs about 250 px over the water (x ≈ 555–805) with no bents, and the water shows between the deck and the near bank. The answer covers only the first half, and only by describing it |
| P05 | minor | open | No crack polygons show at any hour, even with the contrast stretched: the morning pan is soft mottle, and at night it reads as snow. The diagonal bands at golden hour are not cracks: they appear only in that light, as shadow acne (Q06) |
| P06 | minor | open | The large soft blob is still across the bottom-left quarter of "riding out of camp". It is no crisper: its right edge ramps from `#5a` to `#99` over about 90 px (45 game px), and it has no tree or rider shape. The same soft, shapeless shadow follows the pair in "Tallow Springs on foot" (where a second blob floats detached left of Jo), "stalking a herd" and the line camp view |
| P07 | minor | open | Nobody stands in the street at noon, and no horse waits at a rail. The answer says the street fills in the morning and evening, but the landmark's morning and golden-hour frames are just as empty. The only townsfolk in them lie flat in the street (Q03) |

**Totals:** 19 notes: 9 cleared, 0 answered, 10 open.
- **Open at major (4):** L03, L10, L33, N03.
- **Open at minor (6):** N08, P03, P04, P05, P06, P07.

## 3. New notes

Format: `ID · where — what is wrong — severity — fix`.

- Q01 · Three Cottonwoods, landmark, all times — The camera moved east of the fire (P02), and the tents went with it.
  The camp is now a strip about 360 × 50 px across the middle of the frame. Its two tents show as flat cream slabs
  with no ridge, pitch or ink edge: one 20 × 15 px left of the fire, one behind Juniper's head. They read as boards,
  not tents. This is the L11 state (major) that review 2 kept open. The same tents read as pitched in "by the creek at
  night", so they exist, but the landmark doesn't show them. With the cottonwood and an empty foreground filling most
  of the frame, the camp's landmark is weaker than in review 3 — **major** — Fix: turn the tents (or shift the camera a
  few metres) so a pitched end and ridge face the lens, and bring the camera 10–15 m nearer so the camp fills the
  middle third.
- Q02 · Tallow Springs, landmark, all times — The new street camera loses the railhead. At the street's far end the
  depot is a brown block, and the water tank is a 16 × 12 px dark box sitting on its roofline. The spur cannot be
  seen. L18's tower, depot and spur, cleared in review 3, no longer read, so the frame says "western town", not
  "railhead" — **minor** — Fix: step the camera aside or forward so the water tower stands clear of the depot's
  roofline, or frame the tower at one edge, as P01's fix suggested.
- Q03 · Tallow Springs, landmark, all times — Two townsfolk lie flat, face down, in the street at the far end (tan
  head, grey shirt, brown trousers, about 25 px long, at x ≈ 520–600, y ≈ 290). They are in the same place in the
  morning, at golden hour and at night, and they are the only townsfolk in the street, so they read as bodies or a
  broken pose — **minor** — Fix: if it is a pose or spawn fault, stand them up. If it is meant (a drunk asleep), put
  him against a wall or a post, not in the roadway.
- Q04 · Tallow Springs, night, landmark — The lit windows are flat round orange discs, the left one about 26 px
  across, larger than its pane and spilling over the frame, like headlamps (review 2 called out the same look under
  L21). The street lamps are flat yellow rectangles about 35 × 22 px with orange discs inside. They read as lit signs,
  not lamps with a glass — **minor** — Fix: make the glow fill the pane's rectangle (with its frame or muntins dark),
  and give each lamp a dark frame around a small glass.
- Q05 · Pike's Windmill, all times — The ruin's roof plane is near-black at every hour: `#1f130a` in the morning,
  `#1f1109` at golden hour and `#050609` at night. That is darker than the walls under the same light and, at night, as
  dark as the ink. It reads as a black lid or a hole on top of the ruin — **minor** — Fix: check the roof's normals or
  which side faces up (it looks unlit, or like its underside), or give it the walls' weathered wood.
- Q06 · Golden hour, Bone Flats most clearly (faintly also at the ford, the windmill and the line camp) — Parallel
  diagonal bands of stippled darker pixels run across the ground. On the white pan they are about 15 levels darker
  (`#ad9296` → `#9e8991`) and visible at full size. They are missing in the morning and at night, so this is shadow
  acne from the low sun, not texture — **minor** — Fix: raise the shadow bias or normal offset for the golden-hour sun
  angle.

New: 0 blocker, 1 major, 5 minor.

(For the sheet: the caption strip still covers the top 22 px of every landmark shot, as both review 3 and the third
response note. It cuts nothing important in this set.)

G5 LOOK: FAIL — the score (1) meets the gate, but 4 notes are still open at major severity (L03 and N03: the herd and
the line-camp guards in play are still ink silhouettes; L33: the guards in play are hooded capsules; L10: the town
street is bare smeared tan), and there is 1 new major note (Q01: the camp's landmark turns its tents into flat slabs).
