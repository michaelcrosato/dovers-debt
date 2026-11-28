# Drover's Debt — design (P1)

The working design, fixed at P1 and changed only with a line under *Decisions* in `PROGRESS.md`. Units: 16 engine units
= 1 m; x east, y south, z up; times in game seconds unless said. Research behind each system: `notes/research.md`.

## 1. Premise, cast and voice

Autumn 1886, the Coldwater Basin, the last open-range season. **Jo Tallis** (she/her, late twenties) is the wrangler of
Amos Calder's small outfit: she keeps the remuda, its string of saddle horses. Rustlers cut the rope corral in the night
and drive the horses into the rim. Without them the outfit can't make its drive and defaults on a **$200 note** held by
Abel Strand, the Tallow Springs Land & Cattle Company's agent, due at the **third sundown**.

| Name | Who | Voice |
|---|---|---|
| Jo Tallis | the player: wrangler | plain, few words, dry |
| Juniper | Jo's mare, a buckskin | (horse) |
| Amos Calder | trail boss and owner of the outfit (the debtor) | formal, proud, tired |
| Sid Vargas | cook, keeper of the ledger | teasing, warm, practical |
| Hattie Lund | old hand, Jo's mentor; teaches Hush | slow, wry, sure |
| Pete Gale, Mose Amble, Ruth Calder | the rest of the outfit (hands; Calder's sister keeps the medicine) | brief |
| Abel Strand | the company's agent | polite, cold, exact |
| Ida Beck | marshal of Tallow Springs | brisk, fair |
| Silas "Preacher" Rook | leader of the Notch boys (rustlers) | quotes scripture badly, menacing |
| Tom Ferris | sixteen, the rustler Jo catches | scared, defiant |
| Cyrus Pell | the bounty: a horse thief at Pike's windmill | sly |

The outfit is six: Calder, Sid, Hattie, Pete, Mose, Ruth.

**Tallow Springs' sixteen townsfolk** (each with a day plan, §5 S12): Ida Beck (marshal), Lyle Pruitt (deputy), Martha
Hollis (mercantile), Tomas Ruiz (gunsmith), Ade Okafor (butcher), Wade Coyle (livery), Nell Sorensen (saloon), Doc
Ambrose Hale, Fen Whitlow (depot agent), Otis Crane (barber), Rosa Delgado (laundress), Clara Vance (schoolteacher),
Cal Fenn and Jesse Ortiz (drovers in town), Old Mick (the town drunk), Danny Hollis (Martha's boy, a runner). Abel
Strand keeps an office over the depot by day.

Tone: dry, humane, unhurried; violence has weight and
consequence; no gore, slurs or caricature. Our words: Hush (slow aim), Sign (reading sign), Standing (honour),
Reserves (Health, Wind, Nerve), the outfit (camp).

## 2. The Coldwater Basin (2,048 m square, metres)

Grassland floor, a cottonwood creek, a red-rock rim (cliffs at the map's edge and a broken rim in the north-east).
Roads routed by A* between places. **Coldwater Creek** runs from the rim near Gallows Notch south-west past Bitter Ford
and Three Cottonwoods and out of the basin.

| Place | At (m) | Role |
|---|---|---|
| Three Cottonwoods | (680, 1250), on the creek's south-east bank | the outfit's camp: chuck wagon + ledger, fire + stew pot, bedroll, hitching line, rope corral, three tents |
| Tallow Springs | (1240, 1040) | railhead: street of false fronts. Hollis Mercantile (general store), Ruiz Gunsmith, the Lucky Spur saloon, Marshal's office (post counter, bounty board), Wade's Livery (stable), Okafor Butcher; depot and water tower on the spur |
| Bitter Ford | (930, 820) | the road crosses the creek beside the rail trestle; the Posse stage |
| Gallows Notch | (1640, 430) | rustlers' box canyon in the rim: the rim path (stealth) and the canyon mouth (loud); corral with the remuda |
| Strand's line camp | (1180, 1620) | company outpost: shack, strongbox, 3 guards |
| Pike's Windmill | (1540, 1420) | abandoned homestead, turning windmill; the bounty's hideout |
| The Sentinel | (760, 560) | a lone dead cottonwood on a rise |
| Anvil Butte | (420, 760) | flat-topped red butte |
| Painted Draw | (900, 1110) | a gully of red and pale strata; the ambush of m2 |
| Bone Flats | (520, 1720) | white alkali pan, bleached bones |
| Cairn Hill | (1000, 300) | highest grass hill, stone cairn, view over the basin |

**The six landmarks:** The Sentinel, Anvil Butte, Painted Draw, Bone Flats, Cairn Hill and Pike's Windmill (with the
town, the camp, the Notch, the ford and the line camp, the places screenshot in G5). **Travellers** ride the roads by
day (two riders, a freight wagon, the stage to the railhead), drawn from the town's roster.

Roads (routed by A* through the listed waypoints): **the main road** camp → Painted Draw (900, 1110) → town (it runs
through the draw); the **ford road** camp → Bitter Ford, and ford → town; town → line camp; town → windmill; ford →
Sentinel → Notch (the Notch trail, north of the creek); ford → Anvil Butte (a track); camp → Bone Flats (a track). The
camp and the town are on the creek's south-east side, the Sentinel, the Notch trail and Anvil Butte on its north-west
side: the drive home from the Notch must cross at Bitter Ford. The rail spur runs from the town
west across the trestle at the ford and out the west rim.

**Mail posts** (Mail Run, 8 posts, 1.12 km in straight lines): P1 the town depot (1240, 1040) → P2 the north trough
(1250, 920) → P3 the trestle at Bitter Ford (950, 830) → P4 the ford road south of the creek (920, 930) → P5 Painted Draw's mouth
(930, 1080) → P6 the draw's rim (1030, 1150) → P7 the line-camp road at its fork (1225, 1170) → P8 the finish in the
town square (1220, 1060). Legs 120, 313, 104, 150, 122, 196, 110 m (1,115 m). An `E.Path` through them (closed: false); progress
by `nearest()`. The ridden line is about 1.2× the straight one (≈ 1.35 km): a canter alone (7 m/s) takes ≈ 3.2 min;
gallop bursts with trot rests (≈ 9.5 m/s average) ≈ 2.4 min; so a round of 4 minutes is finished by any rider who
keeps at a canter or faster, and managing Wind is the race (on a slow machine whose game clock lags, the time-up
score still ranks everyone).

**Session stages** (bounded regions of the same basin, built light at the `low` tier; terrain outside the region is
the rim of the stage: fog and a boundary that turns riders back): Bounty Board — town and surroundings, x 840–1640,
y 640–1440 (800 m square); Mail Run — x 820–1420, y 760–1300 (600 × 540 m); Posse — Bitter Ford to Three Cottonwoods,
x 480–1080, y 740–1320 (600 × 580 m); Showdown — Tallow Springs, x 1040–1440, y 860–1220 (400 × 360 m).

## 3. Time

- A day is **20 minutes** of game time at 1× (1 game hour = 50 s). Dawn 06:00, noon, golden hour 17:00–18:30, dusk
  19:00, night 20:00–05:30.
- The chapter opens day 1 at 06:10. The deadline is day 3 at 18:30 (sundown). Sleeping at the bedroll (camp) or a
  room at the saloon ($1) skips to the chosen hour (dawn, noon, evening) and autosaves.
- The deadline fails the chapter only if the Notch has not been taken by then: retry from the day-3 dawn checkpoint (always written at 06:00 on day 3) with the clock set to 08:00, so a retry can always be won. Once the
  horses are freed the finale has its own pace.
- Weather: clear (60%), overcast (25%), rain (15%) per half-day, from `E.rng(seed + day)`. Rain darkens the sky, wets
  the ground colour, raises the creek sound, lowers scent range of animals.

## 4. Missions (states, not scripts)

**Jo's starting kit:** revolver (6 + 24 rounds), her old lever repeater slung on her back (12 + 24), knife, one
health tonic, two jerky, one can of beans, a bandana, $4 in her pocket; the outfit's tin holds $12 of savings. Hattie gives the bow and 12 arrows in m3; the
double-barrel is bought ($34) or taken at the Notch.

**The ledger** (camp, Sid's tin) is the debt's progress, always on screen in the ledger and on the HUD's money line:
*In the tin $X · Owed $200 · Short $Y*. Every contribution is a ledger entry tagged with its source: `work`, `hunt`,
`bounty` (alive or dead), `found` (loot, robbing strangers), `robbery` (the line camp), `reward` (Tom Ferris), `gift`
(the tin's savings and Jo's starting money; money keeps the tag it was earned with while in Jo's pocket, spent first in
first out). The ending reads four shares: **honest** (`work`, `hunt`, `bounty` alive, `gift`), **hard** (`bounty`
dead, `found`), **stolen** (`robbery`) and **bought** (`reward`: the price of a boy). Upgrades are bought *from the tin*, which lowers what is there for the debt: a real choice, shown.

Each objective is a state that checks the world (`sim/missions.js`). Leaving, another route or finishing early never
fails a mission; only death (retry from checkpoint), losing a required target (Tom Ferris killed: he is "down" and
wounded instead — the game never lets him die by Jo's hand; other targets can be lost) or the deadline.

1. **First Light** (camp, day 1 dawn). Wake at the bedroll → greet Hattie, Sid and Calder (Greet) → brush and feed
   Juniper → Sid shows the ledger (`In the tin $12 · Owed $200 · Short $188`) → Pete runs in: the corral rope is cut → read the
   tracks with Sign to the creek (the trail is lost in the water) → talk to Calder: ride to town with Hattie. Teaches
   moving, focus verbs, horse care, the ledger, Sign. Checkpoint at the end.
2. **Tallow Springs** (ride and town). Mount, ride with Hattie (hold to cruise; auto-ride to the waypoint as an assist)
   → the stranded rider on the road (help: give a tonic and point the way, +1 Standing, and he pays Jo $5 when they meet
again in town; rob: +$6 `found`, −2; leave) →
   Painted Draw: two Notch boys ambush; Hattie teaches **Hush rank 1** (sweep to paint) → town: visit the marshal: the
   bounty board, Tom Ferris's poster ($100 alive only), the Notch boys hold Gallows Notch → shops open. Teaches riding,
   Standing, law, Hush.
3. **Meat for the Wagon** (day 1 afternoon or day 2). Sid asks for meat. Hattie gives Jo the bow and teaches **Hush
   rank 2** (paint by hand) → Sign shows pronghorn trail north of camp → a clean kill (bow or repeater to the
   head or heart) → skin, carry, stow on Juniper → bring it to camp (Sid makes stew: everyone's mood up, and he credits
   half the butcher's meat price to the tin, `hunt`) or sell at the butcher. Teaches hunting.
4. **Gallows Notch** (day 2 evening or day 3). Hattie meets Jo at the Sentinel, teaches **Hush rank 3** (fatal zones)
   → take the canyon: the rim path (stealth: crouch, knife takedowns, guards with sight cones) or the canyon mouth
   (loud: 14 defenders, cover). Rook escapes over the rim (he returns in m5). Free the remuda (open the corral gate)
   → Tom Ferris surrenders or is wounded → **tie him** and set him on Juniper. Checkpoint.
5. **What's Owed** (finale). Drive the remuda home (they follow Juniper) down the Notch trail → at Bitter Ford, Rook
   and five riders attack: hold the ford, keep the horses moving (≥ 8 of 12 must reach camp) → at camp Strand is
   waiting; Calder opens the ledger. **The choice:** hand Tom to Marshal Beck (who rode out with Strand) for the $100
   reward → **Ending A, "The Reward"**; or cut his ropes and let him go → **Ending B, "Loose Rope"**. In either, if the
   tin is still short, Calder sells Strand horses from the remuda at $25 a head to make up the rest (shown: how many).
   Each ending's closing scene is coloured by: the Standing band (low ≤ −3, mid, high ≥ +3); **how the money was
   raised** — Calder reads the ledger aloud by source, and his last word follows the largest of the four shares:
   honest, hard, stolen (Strand recognises his own company's notes and says so) or bought (in Ending A the reward is
   usually the largest: Calder names its price); and whether the debt was paid in full or horses were sold.

## 5. Systems: Tier 1 numbers

"Single player" below means the Story played by one local player; couch co-op, every session mode and every mode
played against bots from the title use the multiplayer rules.

**Use (E/△) precedence.** One prompt shows at a time, the first that applies: (1) a focused target's verb (Greet,
Defuse, Pat, Calm …); (2) revive a downed partner within 2 m (Posse); (3) surrender (wanted, a lawman within 30 m who
has called for hands up); (4) tie a surrendered or downed man within 2 m (hold); (5) loot a body within 2 m (hold;
longer: everything within 3 m); (6) mount or dismount (tap) / lead the horse (hold, on foot beside it); (7) pick up,
open, talk, shop (tap). A place's own verb (the fire, a bed, the block, a shop's door, a herb) comes before mounting,
except when she faces the horse more squarely than the place (within 45°), or stands against it: then she mounts
(decision 111). The prompt names the verb and shows the player's own key.

**S1 Rider on foot.** walk 28, jog 60, sprint 105 u/s; accel 520 u/s², turn begins within 1 step (heading approaches
the input at 14 rad/s); a stick pushed under 60% walks, past it jogs; on keys W jogs and B toggles walking; crouch 22; vault ≤ 19 u (1.2 m), mantle ≤ 40 u; soft cover: crouched behind something
≥ 14 u tall within 10 u halves exposure (half the shots that would hit are stopped by it, a seeded roll at the hit); melee (F/○ with no gun drawn): fists (jab/cross, 12 dmg), knife when chosen
on the wheel (35; from behind while unseen, a takedown); loot 0.6 s hold (hold longer: all nearby within 3 m); tie a
surrendered or down man (1.2 s); carry (walk 22). Surrender: while wanted and a lawman within 30 m has called for hands up, hold use.
**S2 Horse.** walk 29, trot 64, canter 112, gallop 200 u/s; turn 180°/s at a walk falling to 60°/s at a gallop;
Wind (stamina) 100: walk and trot regain 8/s, canter is sustainable (0/s), gallop costs 4/s (25 s from full); an
empty Wind drops the gait to a canter and the horse blows. Spur (tap ✕) bumps a gait (a plain spur costs 2 Wind at a canter or gallop), hold keeps it (cruise). **Jump** (Space/□) at a trot or faster clears a fence, log or bank up to 1.2 m.
**Rhythm bonus (optional):** a spur tapped within ±0.12 s of the leading foreleg's footfall at a canter or gallop
costs no Wind and adds +1 Wind (about +2.5 a second at a perfect gallop: a long gallop, never an endless one); mistimed taps work as plain spurs. **Bond** levels 1–4 at 0/60/160/320 points: ride
1 pt per 30 m, brush 15 (once per 2 game hours), feed 20 (once per 2 game hours), pat 5 (once per game hour),
calm 8 (once per fright). Juniper, Jo's mare of six years, starts at bond 2 (60); Wes's Dun starts at 1. A chapter's
riding (≈ 8 km) and care reaches bond 4 by the Notch. **Bond 2:** rear on command (C/L3 at a standstill); **bond 3:**
skid stop (back, S/stick down, at a canter or faster) and skid turn (back + steer); **bond 4:** drift turn at a gallop
(C/L3 held while steering hard). **Bravery by bond:** spook chance 0.6/0.3/0.15/0.05 near a wolf, a snake, or another rider's gunshot within 6 m (a horse is used to its own rider's gun: ride-and-shoot never spooks it); in session and bot modes every horse rides at bond 3; at bond 1–2
Juniper balks at the creek where it runs deeper than her knees until Jo holds the spur for 1 s (bond 3–4 crosses
freely); low Health makes her balk at a gallop downhill. Whistle calls within 160 m (out of range: a note says so).
**Follow and lead:** focus Juniper and press Follow/Stay (the whistle's key, H/d-pad up, while focused on her) and
she walks after Jo at 6 m until mounted or told to stay; lead = hold use beside her (not focused) to take the reins (a tap of use mounts; leading, Jo walks and a tap lets go).
Saddlebags hold pelts (2, 4 with the tack upgrade) and stash; auto-ride along the road graph to the map waypoint;
the long gun stays on Jo when she dismounts (the source leaves it on the horse). Focus verbs on the horse: Pat (E/△),
Calm (hold E/△ while she is frightened), Brush (G/d-pad down), Feed (R/○), Follow/Stay (H/d-pad up). Mounted: dismount
with a tap of use.
**S3 Gunplay.** | weapon | mag | dmg | rate | spread | range | reload |: revolver 6, 40, 3/s, 0.012, 50 m, 1.8 s (one
by one 0.3); repeater 12, 55, 1.5/s, 0.006, 120 m, 0.35 s/round; double-barrel 2, 9×14, 2/s, 0.08, 18 m, 1.6 s; bow 1,
70 (charged), 1/s, 0.004 at full draw, 70 m, draw 0.8 s; knife melee 35. Hit zones: head ×2.5 (fatal unless armoured),
chest ×1.2, limbs ×0.6 (limb hits disarm/stagger). Aim assist on a pad: off / light (slows the reticle on a target) /
standard (also nudges toward the nearest target within 3°); no sticky lock. Weapon wheel slows time to 0.3 in single
player only (couch co-op and sessions: the world runs on at full speed). Condition 1.0 → falls 0.004 a shot, 0.1 a dunk in the creek; below 0.6 spread ×1.3 and reload ×1.2;
gun oil restores to 1.0.
**S4 Hush.** Nerve ring 100; drains 22/s; time ×0.35 (single player); rank 1 (m2): every target the reticle sweeps
over is painted (max 6); rank 2 (m3): paint by hand (fire paints, release Hush or Hush again to shoot all); rank 3
(m4): fatal zones glow on painted targets (head/heart). Multiplayer (couch co-op and every session mode): no slow
motion; Hush steadies aim (spread ×0.25) and paints by sweep, drains 30/s.
**S5 Reserves.** Health, Wind, Nerve rings (0–100) over cores (0–100). A ring refills toward its core's level; cores
drain slowly (health core −1 per game hour, wind −1.5, nerve −1) and fill from food (beans +20 health core, jerky +15
wind, coffee +25 nerve, stew +40 all), tonics (refill a ring now and fortify +20 above full), sleep (cores to 100).
Below 15 a core makes its ring refill at a quarter speed. Horse: Health and Wind rings and cores, fed by oats/apples,
rest. Readable at a glance: three rings beside the radar.
**S6 Standing.** −8…+8. **Greetings give diminishing returns:** only a person's first greeting of the day counts,
and the n-th counted greeting of the day (n = 1, 2, 3 …) is worth 0.2 × 0.5ⁿ⁻¹ (0.2, 0.1, 0.05 …: under +0.4 a day
however many people are greeted). Deeds: help a stranger +1, return the lost dog +1, spare a surrendered man +1, surrender to the law +0.5
(once a day), stack the camp's firewood +0.25 (once a day), donate to the outfit +0.25 per $5 (max +1 a day); rob a
stranger −2, assault −1, kill an unarmed person −3, kill a lawman −4, antagonize into a fight −0.5, steal −1, rob the
line camp −3 (always, masked or not), loot the dead −0.25 (lawmen −1), wasteful kill (an animal left unskinned) −0.5.
Paying a bounty clears it and gives no Standing, so a crime can never be turned into a gain. Effects: shop prices ×(1 − 0.02·S) clamped ±12%; greetings
warm/cold; camp mood; encounter flavour; ending band.
**S7 Focus.** Aim (L2 / right click) at a person or animal within 12 m: with no gun drawn that is focus alone; with a
gun drawn Jo also aims, and the same prompts show. Prompts: Greet (E/△), Antagonize (G/d-pad down), Rob (R/○: shown only
while the target is unarmed or has surrendered and a gun is drawn; then ○ robs; with any other target, armed or
hostile, ○ reloads as always), Defuse (E/△ when the target is hostile), Calm (hold E/△ on a frightened animal). Temperaments: friendly, wary, ornery, coward; memory of Jo for the day
(greeted, antagonized, robbed). A bump gets a 3 s window to apologise (Greet) before it counts.
**S8 Law.** A crime (assault, theft, murder, robbery, horse theft, trespass in the line camp) needs a witness who sees
it (sight cone 40 m, line of sight). A witness flees to report: a "!" icon and a 12 s timer over them; stop them (catch,
defuse with Greet, intimidate with a drawn gun) before the timer ends. Reported: **Wanted** in the region: a search
zone (red circle, 250 m) on the map and radar; lawmen ride in; leave the zone and stay unseen 30 s to lose them.
Bounty per region (Tallow Springs, the Rim) by crime ($5 assault … $50 murder, $40 robbery); pay at the post counter;
surrender (when a lawman within 30 m calls for hands up: pay the bounty, and the night in the cell is skipped: the clock jumps to 07:00). A bandana masks Jo: a witness who
reports still makes the region wanted ("a masked rider"), but adds no bounty to Jo's name; Standing is lost either
way. Proportionate: lawmen ask you to stop for assault, shoot for murder.
Accidents forgiven if you stop (bumps, a horse knocked).
**S9 Wildlife.** Pronghorn (herds of 4–7, flee at 70 m), jackrabbit (zigzag), coyote (scavenge, flee), wolf (packs of
3 at night near the rim, attack), carrion birds (circle over carcasses: a sign of game). **Trails are legible without
a mode switch:** every animal leaves prints (pen-drawn marks on the ground, darker when fresh, gone after 3 game
minutes) visible within 25 m, and a herd's trail shows as trampled grass. Sign (V/R1) brightens prints within 80 m,
points along the freshest trail and shows the nearest animal's quality. **Pelt grade** (1–3 stars) = clamp(quality +
fit + hit, 1, 3): quality 1–3 (the animal's, rolled from its seed), fit 0 for the right weapon (rabbit: bow or
revolver; pronghorn: bow or repeater; coyote and wolf: repeater or bow) else −1, hit 0 for a clean head or heart shot,
−1 for any other, −2 for a shotgun on small game. Skin 1.5 s; carry one carcass (walk only) or stow on the horse (2
pelts). Butcher: meat $1–$4, pelts $1–$18 (§8).
**S10 The outfit.** The ledger (§4) shows the debt: *In the tin · Owed $200 · Short*, and every entry with its
source. Contribute money (any amount from Jo's pocket into the tin), meat (Sid cooks part for the stew, provisions up,
and sells the rest on his town run: the tin gains half the butcher's meat price, tagged `hunt`; the stew and the
camp's mood are the other half), pelts (Sid sells them at 80%
into the tin, `hunt`). Three upgrades are bought from the tin (lowering it): **Provisions**
($15: stew restores more, Sid gives jerky daily), **Medicine** ($20: Ruth's chest: a free tonic each morning), **Tack
and maps** ($25: saddlebags +2, fast travel from the camp map to town, line camp and windmill). Stew daily (a free
meal). Sleep. One chore (stack firewood at the chopping block: +0.25 Standing, +mood). Camp talk reacts to Standing and
to progress (lines by mission state and band).
**S11 Economy.** Satchel: 6 kinds of food (beans, jerky, coffee, apple, oats, cooked meat), 4 tonics (health, wind,
nerve, horse), ammo by type (caps 48/36/24/24), gun oil, herbs (sage, mint), bandana; stacks of 10, the pouch upgrade
($8) makes them 15. **Honest work:** Martha Hollis pays $2 a crate to haul four crates from the depot to the store
(once a day, $8, `work`). Cook at a campfire: meat + herb (sage +5 health core, mint +5 wind core) →
cooked meat. Shops one screen: buy left, sell right.
**S12 Time and weather** as §3. NPC schedules: townsfolk follow day plans (home → shop/post → saloon → home) by the
clock; each shop opens the hours in §8; lamps light at dusk.
**S13 Encounters** (director: one roll per 90 s of riding on or within 60 m of a road, 25%, never within 120 m of the town, the camp, the Notch, the line camp or the windmill, each kind once per day; in m2 the stranded rider is placed on the main road):
stranded rider, ambush, snakebite, prisoner wagon, lost dog, rival hunter — each with three outcomes (help / exploit /
leave or fight). **Bounty job:** Cyrus Pell at Pike's Windmill, $40 alive (tied, delivered to the marshal) or $20 dead (the body brought in on the horse). **Robbery:** the line camp strongbox ($120, `robbery`), three guards; always Standing −3; a witness who reports
makes the region wanted and, unless Jo was masked, adds a $40 bounty to her name.
**S14 Interface.** HTML over the canvas: three rings and the radar (bottom left), prompts (bottom centre, the
player's own key), objective (top left), money and time (top right), toasts, the weapon wheel (radial; slows time in single player only),
satchel, journal (hand-inked: missions, people, notes), map (fog of war, places, waypoint), shop sheet, dialogue box
with a portrait, cinematic letterbox bars during scenes. Full pad navigation.
**S15 Saves and options.** `game.saves`: three slots and the autosave at checkpoints, sleep and arrivals at places;
assists in Settings: aim assist (off/light/standard), sprint toggle or hold, auto-ride on/off, text size (1×/1.25×/1.5×),
colour-safe markers (shapes as well as colours). Restart from checkpoint in under 2 s.

## 6. Editions and session modes (plan §6, fixed)

**The title** (outside a session, every edition): the basin at golden hour behind an HTML menu: **Story** (Continue
when a save exists, New), **Couch co-op**, **Mail Run**, **Posse**, **Showdown**, **Settings** (the engine's), **Credits**.
The order is the same in every edition; the edition's own mode is highlighted (an ochre mark, "this edition") and
has the focus when the title opens (Story edition: Story; Mail Run edition: Mail Run …). Mail Run, Posse and Showdown
played from the title are solo against bots (riders of the same code as players), with the multiplayer rules.

- **Bounty Board** (parallel, 6 min): kitted (revolver, repeater, 24 rounds each) at the marshal's board; three
  bounties dealt from `AIHub.rng('deal')` among 8 names and 5 hideout spots; wildlife and one encounter dealt the same.
  Score = dollars: a bounty pays its dead price, ×1.5 alive; pelts by grade; fines subtract. `progress({ score:
  dollars, label })` every second on a wall-clock timer, the label a line (`mode.bounty.progress`: "${dollars} · {done}
  of {total}"). `result({ score })` once, when the round's six minutes end (`AIHub.time()` ≥ 360,000) or at `time-up`,
  whichever comes first, so finishing the bounties early never cuts off the pelts a player could still earn. Stats: bounties alive, bounties dead, pelts, fines. Awards: *Clean Hands* (no fines), *Alive
  and Kicking* (every bounty alive), *Sharp Eye* (a three-star pelt). No `send()`.
  Outside a session the same six-minute round is played alone from the Story's marshal's board ("The Bounty Board:
  six minutes") or the deep link `#bountyboard`.
- **Mail Run** (ghost, 4 min): 8 posts in order (§2); each copy sends `{t:'g', a, p, yaw, gait, anim}` at 10 Hz,
  unreliable (≈ 70 bytes). Ghosts are drawn translucent only when in the same area (the stage split in four quarters),
  with **no collider and no effect on the world**: no physics body, invisible to bots, animals, posts and the camera.
  `progress({ score, label })` every second (`mode.mail.progress`: "Post {post} of {total}"). Finish → `result({ time: AIHub.time() })`; time-up →
  `result({ score })` with score = posts done × 1000 + ⌊999 × leg progress⌋ (leg progress 0–1, the share of the
  current leg covered along the path: never negative). The score of a finisher is not used (time ranks first).
- **Posse** (shared world, co-op, 7 min): raiders come at Bitter Ford while twelve horses of the remuda cross the
  creek and run the road home to Three Cottonwoods; riders escort and fight; a downed partner is revived (hold use
  2 s); raiders 6 + 3 per seat, in waves. `won: true` when ≥ 8 horses reach the camp corral; `false` at time-up or if
  5 are lost. `finish({ standings, scores, won })`: scores and standings by dollars earned (raider $5, revive $10,
  horse escorted home $5 to every rider within 60 m).
- **Showdown** (shared world, versus, 5 min): free-for-all through Tallow Springs. Every rider carries a **bounty**
  (starts $0); a kill adds $10 to the killer's bounty and claims half the victim's (the victim keeps the other half);
  the leader (highest bounty) is marked on every radar and is worth double. Respawn after 4 s at a free edge spot.
  `finish({ standings, scores })`: standings and scores **by bounty** when the clock runs out.
- **Couch co-op** (outside sessions): Start on a second gamepad joins (`game.allowJoin({ max: 2 })`) as **Wes Tallis**, Jo's
  cousin, with his own horse (Dun). Wes and Dun are part of the world from its creation (their meshes, lights and
  materials made with it; parked out of sight until a second player joins). Split screen (`game.splitScreen(2)`,
  `world.addCamera`), **each player with their own HUD** in their own viewport (rings, radar, prompts with their own
  device's keys), one shared purse and ledger. Free roam, the Notch and the three activities (bounty, hunting,
  robbery); story missions are the first player's, the second rides along. **Leaving:** the second player's pause menu
  has "Leave"; a second pad unplugged for 10 s also leaves; Wes rides off (parked again), the split screen closes, the
  game goes on for player one.

### Session rules (all editions, plan §3.1 and §6.2)

- `connect()` from an inline script in the body, called when the game's module starts or 6 s after load, whichever
  comes first (measured both ways with four copies in P2); `ready()` once the stage's simulation and near scene are
  built, with no key press; play when `AIHub.time() >= 0`, the countdown drawn while it is negative with input locked.
- In a session: no title, `autoPause: false`, menus live (the world keeps stepping), no pause, quit, restart or return
  to title; the pause key opens the settings only. Progress, sends, the countdown and the end run on wall-clock
  timers and hub events, never on game time.
- `connect()` resolving `null` (no hub after all): the game behaves exactly as outside a session. Only the host calls
  `finish()`; parallel and ghost copies call `result()` once.
- The stage is always built at the `low` tier in a session; the measured tier (§7.4) sets only the picture's quality
  (resolution, shadows) after the first frames.
- `time-up` → report within 5 s from the handler itself. `end` → input frozen, sound off, timers cleared, nothing sent.
- A player who leaves: in Mail Run their ghost fades out; in a shared world the host parks their rider (removed from
  play) and leaves them out of `standings` (the hub places anyone left out last); the host leaving voids the round (the hub's rule) and the copies
  show the hub's end.
- Randomness that must match across copies comes from `AIHub.rng(label)`: the Bounty Board's deal, wildlife and
  encounter (`deal`), the weather (`weather`; one fixed sky per round), and in parallel and
  ghost `Math.random` is seeded by the client too. Outside a session the same code takes `E.rng(seed)`.
- Impairment: tuned and tested at 150 ± 50 ms latency with 5% loss (what hub-check uses).

### Netcode (shared worlds, plan §6.4)

Each copy owns its own rider and mount and moves them without waiting; the host owns everything else (raiders,
animals, the remuda, objectives, scores, health). A hit is claimed by the shooter and confirmed by the host. Client →
host: its rider at 10 Hz, unreliable. Host → all: a snapshot at 10 Hz, unreliable, **under 1,100 bytes** (quantized
integers, nearest and most relevant entities first, the rest in rotation). Reliable and idempotent: spawns, kills,
pickups, revives, objective and score changes, the end. Steady state at most 12 messages a second from any copy.
Hit claims ride inside the 10 Hz rider message (a short array of `[target id, zone, damage]`), never as messages of their own, so a revolver at 3 shots a second adds no messages; each claim carries a shot id and is repeated in every rider message until the host's snapshot acknowledges it (lost packets lose no hits). Remote entities are drawn 150 ms in the past from a snapshot buffer; extrapolation at most 250 ms; a snap past 6 m.
Ids and numbers on the wire, never text. A server host (`AIHub.server`) runs the world with no local rider, input or
player camera (a slow overview camera draws it).

## 7. Controls

| Action | Keys | Pad (PlayStation glyphs) |
|---|---|---|
| move / steer | WASD, arrows | left stick |
| look | mouse | right stick |
| fire | click | R2 |
| aim / focus | right click | L2 |
| use, talk, mount | E | △ |
| sprint / spur | Shift (hold or toggle) | ✕ |
| jump, vault | Space | □ |
| crouch | C (never Ctrl: Ctrl+W would close the tab) | L3 |
| walk toggle | B | (how far the left stick is pushed) |
| Hush | Q | R3 |
| reload / rob (focused, see S7) / feed (focused on the horse); melee with no gun drawn | R; melee F | ○ |
| weapon wheel | Tab (hold) | L1 (hold) |
| Sign | V | R1 |
| whistle / follow-stay (focused on the horse) | H | d-pad up |
| antagonize / brush (focused) | G | d-pad down (focused) |
| horse: rear (bond 2, standing) / drift (bond 4, galloping) | C | L3 |
| horse: skid stop (bond 3) | S at a canter | stick back |
| mount, dismount | E | △ |
| camera: in the saddle the cinematic camera (set shots, letterbox; with a waypoint, auto-ride) | T | d-pad down (not focused) |
| satchel | I | d-pad left |
| journal | J | d-pad right |
| map | M | Create (alone) |
| surrender (wanted, lawman near) | hold E | hold △ |
| pause | Esc, P | Options (alone: Create + Options together is the hub's, and neither acts) |

Context keys never clash: a focused target owns its verbs' keys (a person: d-pad down, and ○ only when Rob is shown; the horse: d-pad down, d-pad up and ○ for Brush, Follow/Stay and Feed); otherwise they are camera and reload; ○ with no gun drawn is melee; C/L3 is crouch on foot and rear/drift mounted; use follows the precedence in §5. In a session, pause (Esc, P, Options) opens the live settings only: no pause, quit or restart.

`hub:controls`: "WASD to move; mouse to aim; click to fire; right click to focus; E to use or mount; Shift to sprint;
Q to use Hush; Tab to open the wheel; gamepad to play" (154).

## 8. Prices and money

| Shop | Sells | Buys |
|---|---|---|
| Hollis Mercantile (07–19) | beans $0.75, jerky $0.40, coffee $0.50, apple $0.20, oats $0.50, health tonic $2.50, wind tonic $1.50, nerve tonic $3, gun oil $1, bandana $1, satchel pouch $8 | herbs $0.25 |
| Ruiz Gunsmith (07–19) | revolver rounds 12 for $1, rifle rounds 12 for $1.50, shells 6 for $1.20, arrows 6 for $0.75, repeater $30, double-barrel $34, bow $8, cleaning $1 | — |
| Okafor Butcher (06–18) | — | meat $1–$4 by animal, pelts by grade (rabbit $1/2/3, coyote $2/4/6, pronghorn $3/7/12, wolf $5/10/18) |
| Wade's Livery (06–20) | brush (free), oats $0.50, horse tonic $3 | — |
| Lucky Spur saloon (10–01) | stew $0.75, coffee $0.30, room $1 (sleep) | — |
| Post counter (marshal, 07–19) | pay bounty | bounty rewards paid here |

Money sources in the chapter (expected first play): start $4 in Jo's pocket and $12 in the tin; m2 stranger's thanks $5 (if helped); ambush loot ~$9;
hunting ~$15–30; honest work $8 a day; bounty $40 alive / $20 dead; encounters ~$10–25; robbery $120 (optional); Tom's
reward $100 (Ending A). Shop prices scale with Standing (S6), ±12% at most.

## 9. Lines

Ids by area: `menu.*` (title, options), `hud.*`, `prompt.*` (verbs on prompts), `focus.*`, `item.*` (names and
descriptions), `shop.*`, `camp.*`, `ledger.*`, `journal.*`, `map.*`, `law.*`, `stand.*`, `horse.*`, `hunt.*`,
`m1.*`…`m5.*` (dialogue and objectives), `end.a.*`, `end.b.*`, `enc.<kind>.*`, `bounty.*`, `rob.*`, `npc.*` (names,
greetings), `mode.*` (session and bot modes), `award.*`, `stat.*`, `credits.*`, `dev.*` (builder notes). Speech:
`<area>.<scene>.<n>`; a speaker's name is its own line (`npc.<id>.name`). Plurals by `{count}`; controls by
`{key:action}`; money as `{dollars}` formatted with `E.lang.num` and a `$` line (`hud.money`: "${dollars}").
The block's `names` lists every proper name of §1–§2 (people, places, Juniper, Dun, the Notch boys); the brief says: Jo is a woman; Calder is formal with everyone; Sid teases Jo like a sister; Hattie calls Jo "girl"
only once, when she's proud; Strand never raises his voice; "Hush" and "Sign" are Jo's words for slowing the world to
aim and reading tracks.

## 10. Art bible

- **Palette** (sRGB): grass `#c6a462`, dry grass `#b08a4a`, sage `#8a9a6e`, cottonwood `#7d8a3a` → autumn `#c99a2e`,
  ochre `#b5762a` (theme colour), red rock `#a8644a`, pale strata `#d6b48a`, creek `#5f8a8f`, dust `#d8c09a`, sky day
  `#6d93c4` → horizon `#f2dcb4`, golden hour sun `#ffcf8a`, dusk `#e07a4a`, night `#1a2238`, moon `#9fb4d8`, lantern
  `#ffb35a`. Wood weathered greys and browns `#7a6650` `#5a4a3a`; paint on false fronts faded (`#a0523c`, `#5a7a8a`,
  `#c8b48a`).
- **Proportions:** rider 1.75 m (28 u) to the hat crown; horse withers 1.55 m (25 u), body 2.4 m long, head 0.65 m;
  pronghorn 0.9 m; wolf 0.8 m; rabbit 0.25 m. Buildings: false fronts 6–8 m, boardwalk 0.4 m high, doors 2.2 m.
- **Line and light:** outlines on (the engine's ink, 1 px at the game's resolution); low sun with long shadows; fog
  warm by day, blue at night; lantern pools (world lights) in town and camp at night; dust motes at golden hour.
- **Characters:** the pen on procedural skeletons (the kit's SOLDIER method): hats (stetson, slouch, bowler), coats
  (duster, vest), bandanas; colour per person from a muted ramp; Jo: tan stetson, oxblood shirt, brown vest, blue
  jeans; Hattie: grey slouch hat, long duster; Calder: black hat, grey coat; Strand: bowler, black suit.
- **Interface:** paper `#f1e6cf` panels with ink `#2a2118`, accent ochre `#b5762a`, danger `#a33a2a`; a serif title
  face from the device (Georgia, "Times New Roman", serif) and a plain sans for numbers; hand-inked journal (ruled
  paper, sketch boxes drawn with CSS borders).

## 11. Sound (all synth; `notes/sound-map.md` maps every event)

Instruments: plucked strings (Karplus-like pluck), reed (harmonica-like square + vibrato), low drone, brushed
percussion. Cues: title, day ride, night, tension, combat (layers: drums, bass, strings), camp; stings: ending A,
ending B. Beds: wind, insects (by day/night), creek, town murmur, fire crackle, rain.

## 12. Tech decisions (for the build)

- One game codebase in `drover/` (ES modules). The dev page `drover/index.html`; `build/package.mjs` writes the four
  edition folders (same payload; head and `data-edition` differ).
- Scenes: `title` (the basin at golden hour, HTML menu), `story` (open world; 1 or 2 players), `stage` (a mode's
  bounded region: bots outside sessions, the round inside), `end` (results and endings).
- Worlds: outside a session the basin world is built at boot (it is also the title's backdrop); a mode's stage is a
  region of the same basin world with its own actors. In a session only the stage is built, light (`low` tier).
- Everything that can appear (Wes and Dun, every NPC slot, animals, lights, the remuda) has its mesh, light and
  material made with the world; characters are drawn each frame by the pen into instanced batches made at creation,
  so nothing compiles a shader mid-game.
- `sim/` holds pure rules (no three.js): clock, reserves, standing, law, economy and items, missions, encounters,
  bounties, modes and scoring, the snapshot codec, AI decisions. Unit-tested in Node (`tests/unit/`).
- The simulation keeps a list of players (`players[]`), never one global hero: local, remote and bot riders all go
  through the same code; a server host has an empty local list.
- Session pacing on the wall clock: progress, sends, countdown, end by `setInterval` and hub events.
- Interface in HTML (`ui/`), lines through `E.t`, `textContent` only; the engine's own pause, settings, controls and
  save screens are kept.
