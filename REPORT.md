# Drover's Debt: report to the board

*Spoken, about fourteen minutes; tables in the appendix.*

## 1. What we built

Good afternoon. We built *Drover's Debt*, an original western that runs in a browser tab: a vertical slice of an
open-world game in the spirit of Red Dead Redemption 2. One region, the Coldwater Basin, two kilometres square; one
story chapter of five missions with two endings; and the systems around them that make the genre what it is.

You play Jo Tallis, the wrangler of a small cattle outfit in the autumn of 1886. Rustlers take the outfit's string of
saddle horses in the night. Without them the drive fails, and the outfit defaults on a $200 note held by a land
company's agent. You have until the third sundown to bring the horses home and settle the debt. You ride your mare, Juniper; you greet, antagonize or calm the people of Tallow Springs; you hunt, trade, pay into
the outfit's ledger, fight, and at the end you choose: sell the horses the company's man wants, or keep your word.

How to play: open the page, choose Story, and follow the line at the top left. Keys or a pad: every prompt shows your
own key or button. The same package carries four editions. Each is the whole game, and each plays a different round
inside a hub session: Bounty Board on its own, Mail Run as ghost racing, Posse as shared-world co-op, Showdown as
shared-world versus. Outside a session the title also offers couch co-op on one screen with a second pad.

## 2. How I read the brief

The brief asks for parallel, ghost, co-op, a player-versus-player mode and couch co-op, and it also asks us to follow
the hub's session protocol. The protocol says a game declares exactly one session mode. Those two collide. I read the
protocol as the binding rule and the brief as the goal, so we ship **one codebase as four editions in one package**.
Each edition is a folder game that declares one mode; all four contain the whole game, and the edition only decides
what a session round plays. That is the decision I most want the owner to look at, because it shapes the catalogue: four
tiles, one game.

The other readings: "one complete level" became one region, one chapter and the loop around it, about forty minutes
on a first play; "PvP" and "co-op" became shared-world rounds; controller-first with full keyboard parity; ready for
translation, and translated into nothing, as the languages standard asks.

## 3. Approach

I worked risk first, in ten phases, each closed by a gate with saved evidence. The first thing I did was measure. On
this machine, four copies of the engine's open-world kit took 17 to 18 seconds to reach play at one frame a second,
with the game clock at 7 per cent of real time. The hub gives a page 20 seconds. That one number decided three things:
session rounds play on a small, light stage rather than the whole basin; every session timer runs on the wall clock,
never on game time; and the session handshake starts before the engine loads.

The gates caught real problems; that is what the time bought.

- The design review failed twice before it passed: 27 blocking findings, then 12, then none.
- The core-feel gate failed twice, on the camera, the rig springs, and a gun flash that stuck on.
- The look review failed five times, each time for a cause deeper than the symptom: water drawn facing down, shadows
  centred on the camp instead of the player, ink outlines that grew with distance, guards who fired on sight.
- The story stage plays the whole chapter twice in two pages and demands the same final state from both. It failed
  three times on determinism. The last cause was in the engine: the title screen stepped the physics while the menu
  showed, so how long you looked at the title changed the chapter. We found it by tracing two runs to the first
  difference: a townsperson 450 metres away, four thousandths of a unit apart.
- Four blind playtests by agents that had never seen the code. The first found five problems no bot would; two later
  ones hit dead ends; the fourth found none. Three fresh polish reviews scored 12, 15 and 16 of 20.
- The final verify failed twice before it passed, and both failures paid for themselves. First the bot stalled below
  the Notch: where the young creek crosses the road's switchbacks, a rule meant for the ford had given the road the
  creek's banks, a 58-degree step. Then the hunt never made its kill: the hit test, written on the first day, measured a
  shot that ran nearly along a body as metres wide of a heart it went straight through. Every shot in the game used
  it, the gunmen's too. A unit test now holds it.

## 4. Design choices

We kept the five pillars of the source and gave each a home in the plot. *Weight and presence*: a horse with four real
gaits and planted hooves, guns with recoil, smoke and a body that reacts. *The horse as companion*: bond levels that
unlock rearing, skids and drifts; care, fear, a whistle. *A world that notices you*: greet, antagonize, rob and calm
anyone; witnesses, a search, bounties, a two-sided Standing that moves prices and greetings. *Home*: the outfit's camp
and its ledger, which is the debt itself. *A melancholy frontier*: the last open-range season, and an ending that turns
on what you choose.

What we modernized: greetings give diminishing returns, so Standing cannot be farmed; accidents are forgiven if you stop;
auto-ride follows the objective's waypoint; Hush, our slow-motion aim, does not slow time in multiplayer; restart from
a checkpoint takes under two seconds.

What we cut: under the plan's rule a phase past 150 per cent of its share triggers cuts, Tier 3 first, then Tier 2.
The chapter ran long, so I cut both tiers: fishing, cards, dynamite, a second horse, the lasso, a wagon robbery,
thunderstorms, touch play and more. No Tier 1 system, edition, ending or the languages work was touched.

What makes it its own: it is a cattle outfit, not an outlaw gang, and you are a wrangler, not a gunman, so the horse
pillar is the plot and the camp pillar is the debt. Every name, word, drawing, tune and sound is ours. The art is
drawn at run time, in code; there are no image or sound files.

## 5. Time

The ledger is in the appendix. The early phases ran close to plan or under it: setup, research and design, and the walking skeleton together took about three
hours of work, plus three idle hours when the worker restarted. Core feel and the world systems came in under their
shares; the level took nearly four hours, as the look review kept finding real causes.

The chapter is where the time went: seventeen and a half hours of wall clock against a ten per cent share. Writing
five missions was the smaller part. The larger part was proving them: a bot that plays the chapter through the game's
own controls, twice, and must end in the same state both times. Each run takes half an hour or more here, and each of
three determinism causes, two of them in the engine, needed a full run to confirm. I applied the cut order at 150 per cent of its share,
and did the polish, sound, gun feel, animation and covers, while those runs played. The final phase took 7.6 hours, most of it three full verify runs and what they found.

What I would do differently: build the determinism check and the full chapter bot with the walking skeleton, and run
them on every commit. Every cause they found, the hit test included, existed from the start; found early, each would
have cost minutes.

## 6. The engine

The my-3D2dge handoff edition gave us a great deal for free: a 3D world with Rapier physics, terrain streaming, a
drawing pen for characters, an input layer with rebinding and pad glyphs, saves, a pause menu, the languages runtime,
a chip synthesizer and the hub session client. Without it, this slice would not exist.

Where it fought us: it has no quadruped, so the horse, the pronghorn, the wolves and the dog are one procedural rig of
our own; its outlines were drawn at a fixed pixel width that turned distant things into ink; and its physics, like any
physics engine, is only deterministic if everything around it is.

We changed it ten times, each logged in `ENGINE-CHANGES.md` and listed in the appendix. Two came from the
determinism stage, a terrain height that depended on which chunks had been made and a title screen that stepped the
physics; both would bite anyone building a replay or a lockstep mode on this engine.

What I would ask the engine's owner for: a quadruped rig; determinism as a documented, tested property; and a cheaper way to run four copies of a 3D page, since that is the shape of every hub session.

## 7. Tech choices

One codebase in plain ES modules, no build step for the game itself. The pure rules live apart from the engine: the
clock, Reserves, Standing, the law, the economy, the missions, the modes and their scoring, and the snapshot codec are
all tested in Node. The simulation keeps a list of players, never one global hero, so local, remote and bot riders go
through the same code.

The netcode is host-authoritative for the shared-world modes. The host simulates and sends compact snapshots within the
hub's message budget; clients send their inputs and claims and interpolate the others. Ghost racing sends only
positions. A server host runs the round with no rider of its own.

The pipeline is `npm run verify`: eleven stages, every one real, from the unit tests and the story bot to the hub's
own catalogue and session checks. The appendix lists them.

The numbers, from the final verify, on this machine with no graphics card: an update step takes 1.04 ms against a
budget of 3; the busiest view is 157 draw calls against 300 and 484,992 triangles against 500,000, the one budget near
its edge; the title is up in 3.4 seconds against 10; a ten-minute soak holds the heap flat with no errors. Behind the
systems stand 49 unit tests and 139 in-page checks, every one written out.

## 8. Evidence and limits

The final `npm run verify` passed all eleven stages in 59 minutes on commit 46455ed; its summary is in
`evidence/verify/last.txt`. The hub's own session check passed all 21 of its runs across the four
editions, and its catalogue check says all four games pass.

Known issues, candidly. The world's look scored lowest with the reviewers: night is a flat blue wash (the dry pan
read like snow in the morning: its crust is now a salt-tan), and the cliffs share one striped texture. The rider sits upright at the gallop. Off the
roads, auto-ride steers round steep ground only locally, with no route planning; every route tried arrives (the cove
under the rim that held it was the creek standing on a dyke, since fixed). The pad's B button
reloads with the gun out and punches with it put away, which one reviewer found confusing. In headless software rendering, holding the pointer lock grew the
renderer's memory until the page died; the test harness lets go of it, and a real browser is unverified. The fourth
blind playtest found no dead end but could not aim up at the pronghorn, so the hunt's kill and the Notch were proved by
the bot alone.

What no headless run can prove: this machine has no GPU, so everything was rendered in software, and I have not seen
the game on a real graphics card. I cannot feel a gamepad: the pad work is proven with a fake pad that reports button
states. I have not run it on a phone; the phone-shaped window is checked for layout only. And I cannot hear. Every
action asks for its sound, and a test proves that, but nobody has listened to the mix. Please have someone listen
before anyone else does.

## 9. Next

To become a full game, it needs the cut tiers back, starting with the lasso and the wagon robbery; more of the map;
chapters two onward; a mix that someone has heard; animation passes on rigs on slopes; and real devices.

Decisions for the owner: first, whether four editions of one game is how the catalogue should show a multi-mode game,
or whether the protocol should allow one page to declare several modes. Second, whether determinism should be an
engine guarantee; we now rely on it for the story bot, and it is cheap to keep and expensive to recover. Third, how much
of the cut list is worth a second slice.

Thank you. I'll take questions.

---

## Appendix

### A. The final verify

`VERIFY: ALL PASS (11/11)`, 2026-11-13, 01:59 to 02:58 UTC, commit 46455ed.

| Stage | Result | Seconds | What it proved |
|---|---|---|---|
| unit | PASS | 0 | 49 tests |
| systems | PASS | 241 | 139 checks, S1–S15 |
| story | PASS | 1562 | both endings twice, hashes repeat |
| modes | PASS | 203 | four modes by bots; couch |
| perf | PASS | 673 | every budget |
| lines | PASS | 95 | three test languages |
| shapes | PASS | 149 | four window shapes |
| ip | PASS | 0 | names and licences |
| catalogue | PASS | 1 | the hub's check: all 4 games pass |
| sessions | PASS | 521 | the hub's check: 21 of 21 runs |
| covers | PASS | 80 | twelve covers |

### B. Time (UTC; the full ledger is in PROGRESS.md)

| Phase | Plan | Hours | Note |
|---|---|---|---|
| P0 Setup | 4% | 0.2 | tools, baseline |
| P1 Research, design | 6% | 0.9 | three design reviews |
| P2 Skeleton | 10% | 1.9 | plus 3.2 idle (a worker restart) |
| P3 Core feel | 22% | 3.1 | three feel reviews |
| P4 World systems | 18% | 3.4 | 17 defects found by proofs |
| P5 The level | 14% | 4.0 | six look reviews |
| P6 The chapter | 10% | 17.6 | P7 and P8 ran in its waits |
| P7–P9 | 16% | 7.6 | the final verify (three runs) and this report |

### C. Engine changes (ENGINE-CHANGES.md)

1. Storage restore no longer clears the hub's keys. 2. A notice made a translatable line. 3. A settable sky.
4. Outlines take the fog. 5. Outlines thin with on-screen size. 6. Terrain heights identical whichever chunks were
made. 7. A world step without physics, for the title. 8. The first mouse move after the pointer lock is checked.
9. A game with no touch controls can keep the engine's full-page notice off and say it in its own words. 10. A key
binding chosen by a tap is cancelled by a second tap (a phone has no Escape).

### D. Cuts (Tier 3, then Tier 2, under the overrun rule)

Fishing, cards or dice, herding as an activity, dynamite, a second horse, the touch tag; the lasso, the game's own
session card, a notable animal hunt, a wagon robbery, thunderstorms and dust, two more chores, credits with builder
notes, touch play, a wall-clock simulation driver.

### E. Definition of done

All fourteen items are met; PROGRESS.md lists the evidence for each.

