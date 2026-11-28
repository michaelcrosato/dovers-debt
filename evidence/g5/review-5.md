# G5 look review: reviewer 5

I judged this only from the new sheets: `landmarks.png` (2880 × 6204: 11 places × morning, golden hour and night, each
shot 960 × 540 under a 24 px caption band) and `play.png` (1920 × 2240: 8 play views with the HUD, captions under each
shot). I checked them against `notes/design.md` §2 and §10, `plan.md` §8, review 4 and response 4. I cropped every
shot, viewed each at full size and at 3–8× (nearest neighbour), stretched contrast where a note is about faint marks,
and read pixel values wherever a note is about darkness or colour. One game pixel is 2 × 2 sheet pixels. Sizes below
are in sheet pixels, measured inside the shot (y from the top of the picture, caption band excluded), unless I say
"game px". Where the response says something is fixed and the picture does not show it, I count it as not fixed.

(On the sheet: the caption band now sits above each landmark shot, rows 0–23 of each 564 px block, and no longer
covers the picture.)

## 1. World composition: **1 / 2**

The basin now holds together. The light is consistent from place to place. The far herd, guards and trees keep their
colours instead of turning into ink. Tallow Springs is a street of false fronts with wheel ruts, and lamps and windows
read at night. Every landmark reads at all three hours. Clear problems remain at the two places the design builds the
game around. The camp, the outfit's centre, is still a thin strip across the middle of the frame, and its nearest tent
is a flat board. The town is empty of people at every hour, in all four frames that show it.

## 2. The notes still in question

**cleared** = the new sheets show it fixed. **answered** = not fixed, or only partly, but the developer's reason is
acceptable for this gate. **open** = not fixed, and the answer does not hold.

| Note | Sev. | Verdict | Why |
|---|---|---|---|
| L03 | major | cleared | The herd in "stalking a herd" is four small quadrupeds, about 10 × 6 px each, in their own colours: bodies `#915f32` / `#b4773f` / `#cf8846` and white rumps (`#e7d1b5`–`#fff2d0`), with ink only in single pixels. They read as pronghorn, not black specks. The horizon trees in every play view are green crowns on trunks. Only 0.16–0.36 % of the pixels in the horizon bands are ink. The junipers at Anvil Butte's foot are green |
| L10 | major | cleared | The Tallow Springs street now has two wagon tracks (four crisp rut lines, `#8d6f48` on a `#ae9163` street, 10–12 px wide near the camera) running to the far end, with clods scattered on it, at all three hours. The noon play view shows the same ruts under Jo. The strips between the ruts are still plain, but the street no longer reads as a bare smear |
| L33 | major | cleared | In "Strand's line camp" (play) the guard left of the shack is a small man in his own colours: a hat pixel, face `#ab764c`, dark coat `#373325`, grey trousers `#534e50` / `#373438` with the legs apart, and no ink (`#0c0818`) pixel. The two by the fence and by the water tower are drawn the same way. No capsules |
| N03 | major | cleared | As L33 and L03. Figures at range keep their fill: the play-view guards, the herd, the camp crew (green, white and dark shirts by the fire) and the rustler at the Notch corral. Near figures keep their ink (Jo at Anvil Butte, about 70 px tall, is fully outlined), so the outline now fades by size on screen |
| N08 | minor | cleared | In "crossing Bitter Ford" the left span now stands on a bent at x ≈ 40–75 that goes down into the water, then on bents at x ≈ 230–275, 345–395 and onward. No span floats. The cottonwood seen above and below the deck stands behind it (as review 4 accepted) |
| P03 | minor | open | Unchanged. At the Sentinel, Jo's back edge runs from x 808 (y ≈ 295–315) to x 834 (y ≈ 385–390): about 26 px of lean over 95 px of height, about 15° off vertical. Juniper's forelegs rake forward as if rearing. At Cairn Hill, Juniper's legs stand square to her pitched body, with the hind legs splayed as if sliding. "Jo stands on the slope" is not what the picture shows, and a standing horse keeps its legs vertical. Review 4 already declined the same answer |
| P04 | minor | open | Half fixed. The near approach now has dark post-tops under the deck (x ≈ 778–790 and 856–880), so the water no longer shows as one unbroken strip. The other half of the note is untouched: the track still crosses in front of Jo and Juniper at all three hours, with the deck's lower edge at y ≈ 330–385, hiding Jo from the knees down and Juniper's legs. The response does not answer this half |
| P05 | minor | answered | Still no crack polygons at any hour, even with the contrast stretched. The reason is concrete: the cracks are vertex colour on a 2 m terrain grid. What the design asks for, a white alkali pan with bleached bones, reads by day and at golden hour. At night the pan still reads as snow under the blue moon, which is how a white pan looks in moonlight. Acceptable for a minor |
| P06 | minor | answered | The soft shadows are the pair's own. In "riding out of camp" the blob starts at Juniper's feet, and in "Tallow Springs on foot" the streak starts at Jo's boots. No shadow is detached and none comes from an off-screen tree. Their edges ramp over about 20 game px, which fits the stated shadow-map texel at that range, and a soft blob shadow suits the low-resolution look |
| P07 | minor | open | Nobody is in the street in any of the four frames of Tallow Springs (morning, golden hour, night, and noon in play), and no horse stands at a rail. The marshal the response says "walks the street" is in none of them. The town reads as deserted at every hour |
| Q01 | major | open | Not fixed. The camp is still a strip about 340 × 60 px across the middle of the frame (x ≈ 300–640, y ≈ 280–340), so the camera did not come nearer. Of the three tents, only the small far one (about 22 × 18 px, right of the fire) shows a pitch. The nearest and largest, behind Jo's head (x ≈ 776–822, y ≈ 292–322), is one flat plane in one tone: cream `#e2cda7` ± 5 levels in the morning, flat grey at golden hour, flat blue at night. It has a pole at its right edge, and no ridge, no second face and no ink on its top or left edge. The third, behind the big trunk, shows only a flat pale sliver. "The tents show their ridges and pitch" holds for one small tent |
| Q02 | minor | open | Unchanged. At the street's far end the water tank is still a 16 × 12 px brown box (x ≈ 424–440, y ≈ 278–290) with a stub on top, sitting on the depot's roofline. It reads as a box on a roof, not a tower, and the spur cannot be seen. The answer restates the framing but does not say why the camera cannot step a few metres aside, the fix review 4 offered that keeps P01's street. The landmark says "western town", not "railhead" |
| Q03 | minor | cleared | The two prone figures are gone. Only small goods are left at the far end: a tan-and-blue item about 12 × 10 px at the foot of the right boardwalk (x ≈ 555–567, y ≈ 316–326) and a small brown one at x ≈ 478–490. Neither reads as a person. Nothing lies in the roadway in the noon play view either |
| Q04 | minor | cleared | The street lamp is now a lit glass about 24 × 22 px under a cap, on a dark base and post, and reads as a lamp. The left window is a lit pane (`#8d5e39` → `#7a5438`) with a small `#ffc76a` glow inside its frame. A small residue: in the right window (grey pane `#353734`, x 266–277) the glow runs to x 281, 4 px (2 game px) past the pane's right edge |
| Q05 | minor | cleared | The ruin's roof is weathered wood and lighter than its walls at every hour: morning `#7b644a` (walls `#5e4b35`), golden hour `#794f3a` (`#694128`), night `#262935` (`#151720`). No black lid. The play view at the windmill shows the same |
| Q06 | minor | cleared | The stippled bands are gone at full size. With the contrast stretched, the golden-hour pan at Bone Flats still shows sparse dotted diagonals: single game pixels about 11 levels darker in red (`#a18c94` against a local `#ac9195`). Fainter traces appear at the windmill and the line camp. None of it shows in the morning or at night, and none of it is visible without zooming |

**Totals:** 16 notes: 9 cleared, 2 answered, 5 open.
- **Open at major (1):** Q01.
- **Open at minor (4):** P03, P04, P07, Q02.

## 3. New notes

Format: `ID · where — what is wrong — severity — fix`.

- R01 · Foreground stones at the Sentinel, Bitter Ford, Gallows Notch and Strand's line camp, all times (most clearly in
  the morning) — The larger stones near the camera are near-black pyramids in full sun. The Sentinel's centre-bottom
  stone (about 28 × 24 px) is `#2f1a05` on its lit face and `#1e0f02` in shade. The ford's (about 30 × 22 px) is
  `#271606` / `#180c03`. These are close to the ink line and darker than any lit surface in the art bible's palette. The
  sun barely changes them, so they read as holes or burnt patches in the grass, and the eye goes to them first. The
  stones on Bone Flats show this material can be lighter: they are dark brown (`#573c21` / `#432e18`) and read as
  rocks — **minor** — Fix: give the stones a rock or weathered-wood value from the palette (around `#7a6650` or red
  rock `#a8644a`), so the sunlit face reads lighter than the shaded one, and keep near-black for ink only.

New: 0 blocker, 0 major, 1 minor.

G5 LOOK: FAIL — the score (1) meets the gate and there is no new blocker or major note, but 1 note is still open at
major severity: Q01, the camp's landmark. The camera did not come nearer, and its nearest tent is still a flat board
with no ridge or pitch.
