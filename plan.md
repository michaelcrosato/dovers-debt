# plan.md — "Drover's Debt" (working title)

**An original spiritual successor to Red Dead Redemption 2: one complete, polished vertical-slice level, built on the
my-3D2dge handoff edition and handed in as an AI Hub package.**

| | |
|---|---|
| Written by | Claude Fable 5.2, 2026-11-10 |
| Written for | Claude Opus 5.5 at xhigh effort, in Claude Code, running under `/goal` |
| Engine | `github.com/michaelcrosato/my-3d2dge` → `dist/handoff/` (v0.93.0, commit `4e9e0fb`) |
| Protocols | `github.com/michaelcrosato/ai-hub` → `lib/hub/` (commit `723aeb3`): Session Protocol 1 (client 1.4.0), Catalogue 1, Languages 1 |

A ✔ marks a fact I checked against those commits or measured myself. Everything else is a proposal.

---

## 0. Read this first

1. **This file is the contract.** Sections 2, 3, 6.1 (the edition table), 11, 12 (the gates and their order) and 14
   are fixed. Sections 4, 5, 8 and 9 (names, numbers, mission details, art choices) are a strong default: change them when you have a better idea, and
   write the change and its reason under *Decisions* in `PROGRESS.md`.
2. **When this plan and the repositories disagree, the repositories win.** Re-fetch them at the start; if a version
   differs from the table above, read what changed and log it.
3. **Keep `PROGRESS.md` current** (format in §12). After any context compaction or restart: read `PROGRESS.md`, then
   the current phase in §12, then continue. Never rely on memory for what is done.
4. **Work risk-first, gate by gate** (§12). A gate is passed only with its evidence saved under `evidence/`.
5. **Never fake a pass.** No stubbed, skipped, weakened or special-cased checks. If something cannot be done in your
   environment, say so with the evidence and stop; do not claim completion.
6. **Protect your context.** The engine is 1.3 MB and the kit you start from is 214 KB: grep and read ranges, never
   `cat` them. Pipe long output through `tail`. Stop servers and background tasks before a turn ends (a running
   background task defers the `/goal` evaluation).
7. **Commit locally at every gate. Push nothing, publish nothing, import nothing into the hub.** Importing is the
   owner's step.

### Reading list (in this order)

| Read | How |
|---|---|
| `dist/handoff/README.md`, `API.md` | whole |
| `my-3d2dge-3d.js` lines 1–266 | whole: this header is the 3D manual |
| `kits/README.md`; `kits/3d-shooter.js` | the kit you start from: read its section headers, then each section as you adapt it |
| `kits/3d-racing.js` (`#racing/vs`), `kits/3d-horror.js` (`drawDog`, inventory, saves) | split screen; a pen-drawn quadruped; `E.RPG` and `game.saves` in 3D |
| `docs/LANGUAGES.md`, `docs/ASSETS.md`; `AI_GUIDE.md` | whole; whole; search only |
| ai-hub `lib/hub/README.md`, `catalogue.md`, `languages.md` (*Building*) | whole |
| ai-hub `lib/hub/examples/{parallel,ghost,arena}.html`, `harness.html`, `scripts/hub-check.mjs` | the three reference games; what is actually tested |

---

## 1. The brief, and how this plan reads it

**The owner's brief, in short.** SOURCE is Red Dead Redemption 2. Research it from guides and wikis. Build an original
spiritual successor: a feature-complete, gameplay-complete vertical slice of one complete, polished level that captures
what makes SOURCE distinctive, has its own identity, and modernizes where that helps. Use the my-3D2dge handoff edition
as the foundation (change it freely, make new art and animation). Follow the AI Hub protocols, including parallel,
ghost, shared-world co-op, a PvP mode and local couch co-op; plus Languages and Catalogue. Finish with a report, given
as a boardroom presentation, on approach, design choices, time allocation, the engine and the tech choices.

**Decisions this plan makes** (flagged for the owner in the report):

| # | Question | Decision | Why |
|---|---|---|---|
| I1 | The protocol says a game declares **one** session mode ✔ (`lib/hub/README.md`, *Modes*; `docs/session-hub.md`: "One mode per game"). The brief asks for four. | **One codebase, four editions in one package**, each a folder game that declares one mode (§6). All four carry the whole game; the edition only decides what a session round plays. | The only way to deliver every mode inside Protocol 1. A catalogue package may hold several games ✔. |
| I2 | What is "one complete level"? | One region (about 2 km square), one story chapter of five missions, and the full systemic loop around it. First play 35–50 minutes; activities replay. | A slice must show the full game's feature set at final quality, on limited content. |
| I3 | "PvP", "co-op", "couch co-op" | PvP is `shared-world` tagged `versus`; co-op is `shared-world` tagged `co-op`; couch co-op is two players in a split screen outside sessions, declared by `hub:players` and the `co-op` tag. | The catalogue's *Playing together* rules ✔. |
| I4 | PS4/PS5/PC | Controller-first with full mouse-and-keyboard parity; PlayStation glyphs (the engine's default). | I found no native PS5 release of SOURCE as of this writing (a PS5 runs the PS4 build), so the PS4 and PC versions are the reference. |
| I5 | Translations | Build translation-ready (Languages v1, *Building*). Translate nothing. | The standard says not to unless asked. |
| I6 | Provenance tags | `hub:source` "Red Dead Redemption 2", `hub:series` "Red Dead Redemption" (the wall's spelling ✔), `hub:model` "Claude Opus 5.5", `hub:effort` "xhigh", `hub:harness` "Claude Code". | Catalogue v1. |

---

## 2. Deliverables

1. **`package/`**, exactly as Catalogue v1 lays it out: `games/<FOLDER>/index.html` for each of the four editions
   (everything each loads inside its folder, relative paths) and `covers/<slug>/{0,1,2}.jpg` for each. Nothing else.
2. **The source repository** (local git): engine edition with your changes, game source, tests, build scripts.
3. **`npm run verify`**: one command that runs every check in §11 and prints the fixed summary.
4. **`PROGRESS.md`** (gates, time ledger, decisions, cuts), **`ENGINE-CHANGES.md`** (every engine change: what, why,
   lines), **`notes/research.md`**, **`notes/design.md`**.
5. **`REPORT.md`** (§15), also given as the final message.

---

## 3. Hard constraints (cheat sheet; the linked docs are authoritative)

### 3.1 Session Protocol v1 (`lib/hub/README.md`)

- `session.js` pasted **byte-for-byte** as the first script in `<head>`, right after `<meta charset>`. hub-check
  compares its SHA-256 with the released client ✔. Never edit it.
- In a session (`AIHub.active`): straight into the round. No title, menus or prompts. `AIHub.connect({ mode, seats })`
  → `info` or `null` (null: run standalone). `AIHub.ready()` once, with no key press. Play begins when
  `AIHub.time() >= 0`.
- Parallel and ghost: `progress({ score, label })` about once a second, `result({ time } | { score }, stats?, awards?)`
  once. Shared world: the host alone calls `finish({ standings, scores?, won?, stats?, awards? })` once.
- `time-up` → report within `graceMs` (5 s). `end` → no input, no sends, sound off.
- `Math.random` is seeded by the client in parallel and ghost, not in shared worlds. Anything that must match across
  copies draws from `AIHub.rng(label)`. Outside a session `Math.random` is left alone.
- `send()`: JSON, at most 16 KB; at most 20 messages a second (bursts to 40); an unreliable message over about 1,200
  bytes fragments and is lost whole if one packet is.
- Shared world: the host's copy runs the world. It may be a copy with **no player of its own** (`AIHub.server`).
  A round is void if the host leaves.
- Rules: network only through the hub; no player communication (no chat, emotes, typed names; names come from the hub
  and are never inserted as HTML); the page stays (no `alert`/`confirm`/`prompt`/`window.open`/navigation; quit,
  restart and return-to-title do nothing in a session); Create + Options belongs to the hub.

**What the test really does** ✔ (`harness.html`, `round.js`, `scripts/hub-check.mjs`):

| Step | Limit |
|---|---|
| Every copy says hello (`connect()`) | within 10 s of load |
| Every copy calls `ready()` | within 20 s of the last hello |
| Play | about 5.5 s, with random arrow and WASD key presses; one player removed after 1.5 s; then time is called |
| By then | parallel and ghost: progress from every copy, and ghost copies have sent; shared world: traffic both ways |
| After `time-up` | a valid result within 5 s |
| Throughout | no `pageerror`, unhandled rejection, dialog, popup or socket; no `[AIHub]` console warning (rate or size) |
| Player counts | parallel at 1 and 2; ghost and shared world at 2, 3 and 4 on 150 ± 50 ms latency with 5% loss; `host-leave`; shared worlds once more at 2 with a `server` host |
| Then, on its own | the page is opened outside a session, Enter and Space are pressed twice each: it must draw, with no errors, `AIHub.active === false` and `Math.random` unseeded |

### 3.2 Catalogue v1 (`lib/hub/catalogue.md`, `catalogue-check.mjs`)

- Folder game: at most 95 MiB and 100 files, none over 25 MiB. No `node_modules`, `.git`, keys or build leftovers.
- Head order: `<meta charset>` → session client → viewport, `<title>`, description, theme-color, icon, `hub:*` tags →
  `game-lines` block → everything else (import map, styles, scripts). **Every tag comes before every other script and
  style**, the JSON blocks and the import map included ✔. No `hub:*` tag outside the two lists.
- Limits: name 40, tagline 60, description 200, `hub:controls` 160, `hub:session-goal` 60, `hub:session-howto` 80,
  icon 32 KB (a `data:image/…` URI or a file in the folder). 2–5 tags from the list.
- Ghost → tag `race`; shared world → `co-op` or `versus`; several on one screen → `co-op` or `versus`. A ghost or
  shared-world game gives `hub:players` as `1-N`.
- Screenshots: three per edition, 640 × 480 baseline JPEG at quality 58 (Playwright viewport 960 × 720,
  `deviceScaleFactor` 2/3). From the finished game, in English, outside a session. `0.jpg` the title or opening view;
  `1.jpg`, `2.jpg` play. No loading, blank, error or debug frames; no two alike; **look at each one**.
- In the hub: the picture reaches every edge at any window shape and follows resizes; storage keys under your own
  prefix, never `clear()`, never `ai-hub:`; nothing loaded from other sites; keys by `event.code`; follow `?lang=`;
  **no console errors**.
- The checker scans every `.js`, `.mjs`, `.css` and `.html` file in the folder ✔ for: URLs on other sites,
  `new WebSocket(`, `new EventSource(`, `new RTCPeerConnection(`, `sendBeacon(`, `localStorage.clear(`, `"ai-hub:`,
  `top.location`, `window.open(`, `alert("…")`, and site-root paths such as `"/assets/`, `"/src/`, `"/js/`,
  `"/data/`. Keep those strings out of your code, comments included.
- ✔ The stock engine and vendored libraries scan clean, with one warning: `localStorage.clear()` in the session-replay
  path of `my-3d2dge.js` (near line 10834). Replace it with removal of the engine's own keys and log the change.
- three.js r182 and Rapier 0.19.3 are **vendored inside each edition folder** with their licence files (allowed: they
  are the game's own files). Do not point the import map at a CDN: the game must run offline in the harness.

### 3.3 Languages v1, *Building* (`lib/hub/languages.md`; the engine implements it: `docs/LANGUAGES.md`)

- Every word a player reads is a line in the page's `game-lines` block, shown with `E.t(id, values)`. Whole sentences
  with `{blanks}`; plural forms by `{count}`; keys as `{key:action}`; no HTML in lines; in the block a `<` is written
  as the JSON escape `\u003c`.
- `names` (proper names) and `brief` (tone, who speaks to whom, the player character's gender, jokes explained).
  Developer text under `dev.*` ids.
- Text is drawn as text (HTML `textContent` or the engine's text calls), wraps without spaces, runs right to left,
  and grows: lay out with measured widths, never counted pixels. The standard advises HTML over the canvas for a 3D
  game's HUD and menus (`E.Shell`); the engine's canvas text also falls back to the device's font.
- Copies and saves exchange ids and numbers, never sentences. Progress labels, stats and awards go to the hub in the
  player's language.
- Test with `?lang=en-XA`, `zh-XC`, `ar-XB`. A missing translation shows the original line.

### 3.4 Engine rules (`API.md`, the 3D manual)

- Fixed step 1/120 s; world units, 16 = 1 m, z up; logic in world units and `dt`; input read in `update`; gameplay
  randomness from `E.rng(seed)`.
- **Everything is drawn and sounded by code.** No image, model, font or sound files.
- three.js: WebGPURenderer and node materials only; no addons, compute or GPU readback. **Create every mesh, material
  and light when the world is made**, never mid-game (a new material compiles a shader: a stall).
- Pause menu, settings, rebinding, full screen, boot screen and save slots are built in. Adjust them; do not rebuild.
- A frame over 50 ms gives up its time ✔: on a slow machine the game clock runs slower than the wall clock (§13, R1).

---

## 4. Creative direction (working; refine it, keep the pillars)

### 4.1 What makes SOURCE distinctive: the five pillars to capture

1. **Weight and presence.** Movement, guns and animals feel physical; every action is animated.
2. **The horse is a companion,** not a vehicle: bonding, care, fear, trust.
3. **A world that notices you.** People can be greeted, antagonized, robbed or calmed; crimes need witnesses; the law
   and your reputation remember.
4. **Home.** A camp of people who depend on you, that you feed, fund and return to.
5. **An unhurried, melancholy frontier at the end of its era,** where what you choose says who you are.

### 4.2 Our own identity

- **Title:** *Drover's Debt* (working). ✔ No game of that name on the wall as of `723aeb3`; the online checker
  confirms it at build time. Westerns already there, to stay clear of: Dead Horizon: 1899, Dust & Mercy, Red Harrow,
  Hollow Creek, Red Sky Renegades, Saltgrass.
- **Premise:** autumn 1886, the last open-range season before the winter that ended it. You are **Jo Tallis**, the
  wrangler of a small cattle outfit: the hand who keeps the remuda, the outfit's string of saddle horses. Rustlers
  take the horses in the night. Without them the drive fails and the outfit defaults on a $200 note held by a land
  company's agent. You have until the third sundown to bring the horses home and settle the debt, any way you can
  live with.
- **Why it works:** it is a cattle outfit, not an outlaw gang; a wrangler, not a gunman. The horse pillar becomes the
  plot; the camp pillar becomes the debt; the honor pillar becomes how you raise the money.
- **Cast (working):** Amos Calder, trail boss; Sid Vargas, cook and keeper of the ledger; Hattie Lund, old hand and
  mentor; Abel Strand, the company's agent; Marshal Ida Beck of Tallow Springs; "Preacher" Silas Rook and the Notch
  boys; Tom Ferris, sixteen, the rustler you catch. Your mare is Juniper.
- **Our words:** Dead Eye → **Hush**; Eagle Eye → **Sign** (reading sign); honor → **Standing**; cores →
  **Reserves** (Health, Wind, Nerve); the camp → **the outfit**.
- **Tone:** dry, humane, unhurried. Violence has weight and consequence; no gore, no slurs, no caricature.

### 4.3 The level: the Coldwater Basin

About 2 km square, streamed terrain (adapt the kit's badlands generator: grassland floor, cottonwood creek, red-rock
rim, roads routed by A*).

| Place | Role | Must hold |
|---|---|---|
| **Three Cottonwoods** | the outfit's camp (home) | chuck wagon and ledger, campfire and stew, bedroll (sleep, save), hitching line, six camp members, three upgrades |
| **Tallow Springs** | railhead town | general store, gunsmith, saloon, marshal's office with post counter and bounty board, stable, butcher; 16+ townsfolk on day and night schedules |
| **The wilds** | hunting and encounters | five species, tracks, herbs, six landmarks, roads with travellers |
| **Gallows Notch** | the rustlers' box canyon | the combat set piece: two approaches (stealth, loud), 12–16 defenders, the stolen horses |
| **Strand's line camp** | the company's outpost | the robbery option; a moral lever |
| **Bitter Ford and the rail spur** | the crossing | the finale's chase; the Posse stage |

### 4.4 The chapter: five missions on one systemic spine

The spine is the **debt**: $200 by the third sundown, raised however the player chooses (bounties, hunting, honest
work, robbery, the reward for Tom Ferris). Missions unlock tools and places; they never force one way to pay.

1. **First Light** (camp): wake, greet the outfit, tend Juniper, find the remuda gone. Teaches focus verbs, horse
   care, the ledger.
2. **Tallow Springs** (ride and town): the ride with Hattie, a roadside stranger (help or rob), an ambush where she
   teaches Hush, shops, the marshal's board, a lead on the Notch boys. Teaches riding, Standing, the law.
3. **Meat for the Wagon** (hunt): track with Sign, a clean kill (Hush, second rank), carry and stow, feed the camp or
   sell.
4. **Gallows Notch** (set piece): take the canyon quietly or loudly (Hush, third rank); catch and tie Tom Ferris.
5. **What's Owed** (finale): drive the horses home across Bitter Ford with riders in pursuit, then decide Tom's fate
   and face Strand. **Two endings** (pay with the reward, or let the boy go and settle otherwise), each coloured by
   Standing and by how the money was raised.

Objectives are states, not scripts: leaving an area, taking another route or solving it early never fails a mission.
Only death, a lost target or the deadline does.

### 4.5 Look, sound, feel

- **Look:** SOURCE's golden-hour naturalism translated into this engine's code-drawn style: long fogged vistas, a
  layered sky, low sun, dust; muted earth, sage and ochre; lantern pools at night. Not a pixel pastiche of SOURCE and
  not its logo or poster language. Compare screenshots against the engine's own look notes and act on every one.
- **Sound:** sparse plucked strings and harmonica-like reeds built from the engine's synth (`audio.instrument`),
  layered by state (`audio.layer`); wind, insects, creek, town murmur, fire; every action has a sound.
- **Feel:** weight comes from animation (lean, foot plant, follow-through), **not** from input delay.

### 4.6 Originality rules

No names, characters, places, lines, logos, map shapes, music or interface art from SOURCE or any other work. The
source's title appears only in `hub:source`, `hub:series` and one credits line. `build/ip-check.mjs` greps code and
lines for a banned list (the source's character, place, gang and mechanic names, its studio) and fails verify on a hit.

---

## 5. Game systems

Tier 1 ships or the slice is not done. Tier 2 follows once every Tier 1 gate is green. Tier 3 only with time to spare.
Confirm the "source" column in research (§12, P1) before building; each row needs an automated proof.

| # | System | What SOURCE does | Tier 1: what we build | Modernized |
|---|---|---|---|---|
| S1 | **Rider on foot** | weighty third person, cover, melee | walk, jog, sprint, crouch, vault and mantle (kit), soft cover, fists and knife, loot, tie a man who has surrendered, carry | response within 2 steps; hold or toggle sprint; loot under 0.8 s, hold to loot all nearby |
| S2 | **Horse** | four bond levels unlock rear, skid, drift; health and stamina grow; care; fear; whistle | four gaits with stamina, mount and dismount, whistle, feed, brush, pat, calm; bond 1–4 (L2 rear, L3 skid stop and turn, L4 drift); spook and bravery by bond; saddlebags; follow and lead; auto-ride to a waypoint | hold to cruise, optional rhythm bonus; long guns stay on you when you dismount |
| S3 | **Gunplay** | revolvers, repeaters, shotguns, bow; lock-on; weapon wheel; condition | revolver, lever repeater, double-barrel, bow, knife; free aim with graded assist on a pad; hit zones; reloads; wheel that slows time; condition and cleaning | assist levels; no sticky lock |
| S4 | **Hush** (Dead Eye) | slow time, paint targets, fire; five story ranks | slow motion on the Nerve ring; three ranks taught by Hattie through the chapter: paint as you sweep, paint by hand, fatal zones shown | **in every multiplayer mode Hush does not slow time** (it paints and steadies), as the source's online mode does |
| S5 | **Reserves** (cores) | health, stamina, Dead Eye rings fed by cores; food, rest, tonics; horse cores | Health, Wind, Nerve rings and cores; food, stew, tonics, sleep; horse Health and Wind | readable at a glance; no weight or grooming upkeep |
| S6 | **Standing** (honor) | a two-sided meter moved by deeds; prices, loot, reactions | meter −8…+8; deed table; shop prices, greetings, camp mood, encounters and the ending read it | greetings give diminishing returns: it cannot be farmed |
| S7 | **Focus verbs** | lock on anyone: greet, antagonize, rob, defuse | focus a person or animal: Greet, Antagonize, Rob, Defuse, Calm; temperaments; memory within the day | a forgiving window to apologize after a bump |
| S8 | **Law** | witness → report → search → wanted → bounty; pay or surrender; masks | the whole loop with clear witness icons and timers; search zone on the map; bounty by region; pay at the post counter; surrender; bandana | proportionate response; accidents forgiven if you stop |
| S9 | **Wildlife and hunting** | tracking, clean kills, three pelt grades, skin, stow, sell, craft | five species (pronghorn or deer, jackrabbit, coyote, wolf, carrion birds); Sign shows trails; grade from weapon and hit; skin, carry, stow; butcher | short skinning; trail legible without a mode switch |
| S10 | **The outfit** (camp) | contribute, upgrades, chores, companions, stew | the ledger is the debt; contribute money, meat, pelts; three upgrades with effects (provisions, medicine, tack and fast-travel map); stew daily; sleep; one chore; camp talk reacts to Standing and progress | contributions always visible as progress on the debt |
| S11 | **Economy and items** | shops with catalogues, satchel, cooking, crafting, weapon care | four shops; satchel with capacity; cook over a fire with one herb bonus; gun oil; one satchel upgrade | one-screen buy and sell |
| S12 | **Time and weather** | day and night, weather, NPC schedules | a day of about 20 minutes; dawn, noon, golden hour, dusk, night; clear and rain; schedules follow the clock | sleep to choose the hour |
| S13 | **Encounters and jobs** | roadside events, strangers, bounties, robberies | a director with six encounter types (stranded rider, ambush, snakebite, prisoner wagon, lost dog, rival hunter), one bounty job (bring them in tied or dead), one robbery (the line camp) | each resolvable three ways |
| S14 | **Interface** | minimal HUD, radar, journal, map, catalogue | HTML HUD (rings by the radar, prompts, objective), wheel, satchel, hand-inked journal, map with fog, shop sheet, dialogue with portraits, cinematic bars | full pad navigation; every prompt shows the player's own key (`{key:action}`) |
| S15 | **Saves and options** | autosave, manual saves | `game.saves`: three slots and autosave at checkpoints, sleep and arrivals; assists (aim assist, toggle or hold, auto-ride, text size, colour-safe markers) | restart from checkpoint in under 2 s |

**Tier 2:** the lasso (roping a runner from the saddle); the game's own session card (`card: true`); one notable animal
hunt; a wagon robbery; thunderstorm and dust; two more chores; credits screen with `dev.*` builder notes (usage line
reads "added on import", as the hub's `scripts/credits.mjs` expects); touch playability; a wall-clock sim driver for
sessions (§7.4).
**Tier 3:** fishing; a card or dice game; herding; dynamite; a second horse; the `touch` tag.

**Content floors for Tier 1:** 1 town with 6 interiors or counters, 1 camp, 1 hideout, 1 outpost, 6 landmarks;
16 townsfolk, 6 camp members; 5 species; 5 weapons; 5 missions, 6 encounters, 1 bounty, 1 robbery; 2 endings; 6 music
cues and 5 ambience beds.

**Feel targets** (units a second; 16 = 1 m; tune by filmstrip): on foot walk 28, jog 60, sprint 105; horse walk 29,
trot 64, canter 112, gallop 200; on-foot turn begins within 1 step; horse turn rate falls from 180°/s at a walk to
60°/s at a gallop.

---

## 6. Editions and modes

### 6.1 The four editions (fixed; every head value below passes `catalogue-check`'s page rules ✔)

Folders are named `DroversDebt[-Edition]-RedDeadRedemption2-claude-opus-5-5-xhigh-STAMP`, where `STAMP` is one UTC
`YYYYMMDD-HHMMSS` shared by all four (the slug is that name in lower case). All four use `hub:genre` "Adventure",
`hub:model` "Claude Opus 5.5", `hub:effort` "xhigh", `hub:harness` "Claude Code", `hub:session` "1",
`hub:source` "Red Dead Redemption 2", `hub:series` "Red Dead Redemption". B, C and D carry `hub:name` and
`hub:tagline`, because their names hold a separator.

| | **A · Story** | **B · Mail Run** | **C · Posse** | **D · Showdown** |
|---|---|---|---|---|
| `-Edition` in the folder name | (none) | `-MailRun` | `-Posse` | `-Showdown` |
| Name | Drover's Debt | Drover's Debt: Mail Run | Drover's Debt: Posse | Drover's Debt: Showdown |
| `hub:session-mode` | `parallel` | `ghost` | `shared-world` | `shared-world` |
| `hub:session-players` | `1-4` | `1-4` | `1-4` | `2-4` |
| `hub:players` | `1-2` | `1-4` | `1-4` | `1-4` |
| `hub:tags` | open world, third-person, story, gamepad, co-op | 3d, open world, third-person, gamepad, race | open world, third-person, combat, gamepad, co-op | open world, third-person, combat, gamepad, versus |
| `hub:session-minutes` | 6 | 4 | 7 | 5 |
| A session round | **Bounty Board**: the same seeded six minutes for everyone; earn the most dollars | **Mail Run**: a horseback race through every mail post; others ride as ghosts | **Posse**: hold Bitter Ford and bring the horses home | **Showdown**: gunfights through Tallow Springs for the highest bounty |
| Reports | `progress`, `result({ score })` | `progress`, `result({ time })`, or `{ score }` at time-up | host `finish({ standings, scores, won })` | host `finish({ standings, scores })` |

- **Identical payload.** The four folders differ only in `index.html`'s head and one `data-edition` attribute on
  `<body>`. Outside a session every edition opens the same title (Story, Couch co-op, Mail Run, Posse, Showdown), with
  its own mode highlighted; Mail Run, Posse and Showdown play alone against bots.
- **Do not set `hub:webgpu`.** The engine falls back to WebGL 2.
- Session goal and how-to strings, descriptions and the controls line: start from Appendix B, keep within the limits.

### 6.2 The session flow (all editions)

```
load → AIHub.active? → connect() EARLY (an inline script; never wait for the world to build)
     → boot → build this mode's stage at the measured quality tier → ready()
     → [the hub's card] → 'start' → countdown while AIHub.time() < 0 (riders lined up, input locked)
     → play → progress and sends on WALL-CLOCK timers → result() or finish() (own end, or 'time-up', in the handler)
     → 'end': freeze input, mute, clear timers
connect() → null: behave exactly as outside a session
```

- In a session: no title, no quit or restart, `autoPause: false`, menus `live` (the world keeps stepping), and no
  pause of a shared world, ever.
- The round clock is `AIHub.time()`, never game time. Progress, sends, the countdown and the end run on timers and
  hub events, not on frames (R1).
- Timing of `connect()`: hello has a hard 10 s limit, and the 20 s ready window opens at the last copy's hello. So
  connect when the engines have loaded or 6 s after load, whichever comes first, and measure both that and an
  immediate connect with four copies. `ready()` means the round can start: the simulation and the near scene are
  built. Far terrain and detail may keep streaming during the card and the countdown.

### 6.3 Mode designs

- **Bounty Board (parallel).** Start kitted at the marshal's board. Three seeded bounties, wildlife and one encounter
  are dealt from `AIHub.rng('deal')`. Score is dollars: live captures pay more than dead, pelts by grade, fines
  subtract. `send()` is never called. Stats and awards as lines.
- **Mail Run (ghost).** Eight to ten posts across the basin (`E.Path` and its `nearest()` for progress). Each copy
  sends its rider about 10 times a second, unreliable: `{ t:'g', a:area, p:[x,y,z], yaw, gait, anim }`, and shows the
  others only in its own area, translucent, with no collision and no effect on its world. Finish reports a time.
- **Posse (shared world, co-op).** The host runs raiders, horses and the score. Players revive each other. Enemy
  numbers scale with seats. Team result in `won`; standings by contribution.
- **Showdown (shared world, versus).** Free-for-all with respawns; the leader carries a bounty worth more. Bots fill
  seats outside sessions.
- **Couch co-op (outside sessions).** Second player joins with Start on a second pad (`game.allowJoin`), split screen
  (`game.splitScreen(2)`, `world.addCamera`), each with their own HUD and horse, shared purse. Free roam, Gallows
  Notch and the three activities.

### 6.4 Netcode (shared worlds)

- **Authority:** each copy owns its own rider and mount and moves them without waiting; the host owns everything
  else (enemies, animals, horses, objectives, score, health). Hits are claimed by the shooter and confirmed by the
  host: smooth beats strict, there is no anti-cheat among friends.
- **Rates:** steady state at most 12 messages a second from any copy. Client → host: its rider, 10 Hz, unreliable.
  Host → all: a snapshot, 10 Hz, unreliable, **under 1,100 bytes** (quantized integers, nearest and most relevant
  entities first, the rest in rotation). Reliable and idempotent: spawns, kills, pickups, revives, objective and
  score changes, the end.
- **Smoothing:** remote entities are drawn about 150 ms in the past from a snapshot buffer; extrapolate at most
  250 ms; snap past a threshold. Tune under 150 ± 50 ms and 5% loss, which is what the hub tests.
- **Server host:** with `AIHub.server` the host copy has no rider, input or player camera. So: **no code may assume
  "the hero"**. The simulation takes a list of players from day one (a lesson from the engine repository: the co-op
  plan for its flagship game, `docs/HANDOFF-COOP.md`, counted 354 references to one global hero).
- Ids and numbers on the wire, never text.

---

## 7. Tech architecture

### 7.1 Stack

Plain ES modules on the two engines, no framework, no bundler. Node 18+ scripts for build and checks. Playwright
(pinned by the handoff package) for browser tests. Git. Nothing else unless it earns its place; say why in the report.

### 7.2 Layout

```
<root>/                 a copy of dist/handoff, kept working (its tools and docs paths stay valid)
  my-3d2dge.js  my-3d2dge-3d.js  vendor/  modules/  tools/  kits/  docs/  src/assets/   ← the engine edition
  drover/               the game (dev page drover/index.html, served)
    main.js             boot: edition, hub adapter, scenes
    sim/                pure rules, no three.js: clock, reserves, standing, law, economy, items, missions,
                        encounters, ai, modes, snapshot codec   → unit-tested in Node, shared by host and clients
    world/              terrain, sky and time, weather, water, town, camp, hideout, scatter, roads and nav
    actors/             rider rig, quadruped rig, animals, animation sets
    play/               control, cameras, weapons, Hush, Sign, focus verbs, mounts
    ui/                 HUD, wheel, satchel, journal, map, shop, dialogue, session card
    audio/              instruments, music, ambience, effects
    net/                hub adapter, ghost, shared-world host and client
    lines/              *.lines.json by area, names, brief
  tests/                node unit tests, browser specs, bots, a fake gamepad
  hubkit/               pinned session.js, harness.html, bridge.js, round.js, catalogue-check.mjs; path of the ai-hub clone
  build/                package.mjs, verify.mjs, probe.mjs, covers.mjs, ip-check.mjs
  package/  evidence/  notes/  PROGRESS.md  ENGINE-CHANGES.md  REPORT.md
```

Start from `kits/3d-shooter.js`, as the handoff README says: copy it in, make it run, then pull it apart into the
modules above one system at a time, keeping it playable at every commit. Do not start from an empty file.

### 7.3 Engine work to expect (log each in `ENGINE-CHANGES.md`)

| Need | Note |
|---|---|
| Time of day and weather in 3D | ✔ the 3D manual has no runtime API for sun, sky or fog; they are built once (`_sun`, `_skyDome`, `_fog`, near lines 2779–2832). Drive them with uniforms; add no material at run time. |
| Navigation on terrain | ✔ on a terrain `world.flow()` "goes straight". Build a road graph (the kit's A* `route()`), local steering and avoidance. |
| Quadruped rig | ✔ the engine has none (its feedback log defers it). Write one pen-drawn skeleton with gait footfall patterns and foot IK, shared by horse, deer, wolf, dog. References: the kit's SOLDIER (procedural skeleton, planted feet), the horror kit's `drawDog`. |
| Western rider | adapt SOLDIER: hat, coat, gun belt; seat poses per gait; mount, dismount, draw, reload, bow, carry, skin. |
| Quality tiers | `high`, `medium`, `low`, chosen from measured frame time: resolution (`world.res`), draw distance, grass, shadows, scatter density, NPC detail. |
| Storage hygiene | replace `localStorage.clear()` (§3.2). |
| Use before you write | `E.Story` (dialogue, quest log), `E.RPG` (items, bags, shops), `E.Clock`, `E.needs`, `E.choose` (schedules), `E.Path`, `E.Dialog`, `E.Shell`, `game.saves`. If one does not fit, say why in the report: the engine's owner tracks exactly that. |

### 7.4 Performance and determinism

- **Budgets** (your machine; state its specs in the report): update at most 3 ms a step in the busiest scene;
  at most 300 draw calls and 500k triangles in the heaviest view; no new render pipeline after boot; solo boot to
  title within 10 s; a 10-minute soak with flat memory and no error.
- **Sessions on slow machines** (R1): `ready()` within 20 s with four copies under hub-check's own launch settings,
  on your machine. If your machine has a GPU, also run the probe with software rendering forced
  (`--use-gl=swiftshader --enable-unsafe-swiftshader`): that is what an importer without a GPU sees. The multiplayer
  stages are bounded regions of the basin, built light at the `low` tier: aim for the boot cost of the small 3D
  template in Appendix A, not the open-world kit's.
  Optionally drive the game in sessions with `loop: false` and `game.advance(dt)` from wall-clock deltas (capped), so
  the world keeps real time when frames are slow.
- **Determinism:** same seed and inputs give the same `world.hash()`. The story bot and the mode bots run on
  `game.advance`, so tests do not depend on frame rate.

---

## 8. Art and animation

- **Method:** code only: the pen (`world.pen`), shapes as data (`docs/ASSETS.md`; check each with
  `tools/asset-sheet.mjs`), merged structure meshes (the kit's STRUCTURES), TSL grass. One art bible page in
  `notes/` fixes palette, proportions and line weight before production.
- **Assets:** false-front town buildings, boardwalks, hitching rails, chuck wagon, tents, corral, water tower, rail
  spur, cottonwoods, sage, prairie grass, creek, rim rock; the five weapons, tack and trade goods.
- **Animation, Tier 1.** Rider: idle, walk, jog, sprint, crouch, turn, vault, aim and fire and reload per weapon,
  draw and holster, melee, hit, three deaths, mount, dismount, four riding seats, ride-and-shoot, pat, brush, feed,
  lead, loot, skin, carry, stow, pick, sit, eat, chop, greet, antagonize, hands up. Horse: idle with ears and tail,
  graze, walk (four-beat), trot (two-beat diagonal), canter (three-beat), gallop (four-beat with suspension), turn,
  back, rear, skid, jump, spook, buck, fall, rise, follow. Wildlife: graze, alert, flee, lope, lunge, death; birds
  circling.
- **Proof:** a filmstrip per set (`tools/filmstrip.mjs … --seed 1`), checked for foot slide, snapping and the correct
  beat order of each gait, saved under `evidence/anim/`.

## 9. Audio

All from the engine's synth; no files. Six cues (title, day ride, night, tension, combat with layers, camp) and two
ending stings; five beds (wind, insects, creek, town, fire) plus rain. Effects: each gun (report, tail, distance),
impacts by surface, hooves by gait and ground, tack, horse voice, footsteps, interface, coins, animals, Standing and
witness stingers, a heartbeat under Hush. Voices are chirps per speaker (`E.Dialog`'s voice). Because you cannot hear
it, keep `notes/sound-map.md`: every game event against its sound, with none missing, and say in the report that the
mix was not auditioned.

## 10. Words

Line ids by area (`hud.*`, `menu.*`, `shop.*`, `camp.*`, `m1.*`…`m5.*`, `enc.*`, `mode.*`, `award.*`, `dev.*`).
Write the brief early: Jo Tallis is a woman in her late twenties; she speaks plainly and little; Sid teases; Calder is
formal; Strand is polite and cold. Run `node tools/lines.mjs <page> --check` and `node tools/lines-scan.mjs <page>` at
every gate from P3 on, not at the end.

---

## 11. Verification: `npm run verify`

One script, `build/verify.mjs`, runs every stage for real and prints exactly this shape. `npm run verify:quick` runs
the cheap stages plus one two-player harness run per edition, for use on every commit.

```
VERIFY SUMMARY  <UTC time>  <git short hash>
[PASS] unit        <n> tests (sim rules)
[PASS] systems     S1–S15 in-page proofs
[PASS] story       bot finishes the chapter by ending A and ending B; state hash equal on two runs
[PASS] modes       Bounty Board, Mail Run, Posse, Showdown bots finish alone; couch split screen runs with a fake second pad
[PASS] perf        update ms/step, draw calls, triangles, pipelines after boot, boot s, soak
[PASS] lines       lines --check on 4 editions; lines-scan en-XA: 0 words outside lines; zh-XC and ar-XB shots saved
[PASS] shapes      1600x900, 2100x900, 1200x900, 390x844: picture to every edge, 0 console errors
[PASS] ip          banned-terms scan clean; no file from outside; licences present
[PASS] catalogue   catalogue-check package: All 4 games pass (online | --offline: say which)
[PASS] sessions    hub-check: A, B, C, D every run PASS (standard at each count, host-leave, server for C and D, on its own)
[PASS] covers      12 frames, 640x480 q58, none blank, no two alike
VERIFY: ALL PASS (11/11)
```

A stage that cannot run prints `[SKIP]` with the reason and the last line reads `VERIFY: INCOMPLETE`; a failure
prints `[FAIL]` and `VERIFY: FAIL`. Only `VERIFY: ALL PASS (11/11)` counts. Under the `catalogue` and `sessions`
stages, verify echoes the tools' own lines (catalogue-check's closing line; hub-check's `PASS` or `FAIL` line for every
run), so the summary can be read against the real output.

**Tools known to work** ✔ (each run here on 2026-11-10 against the stock handoff and the hub's reference games, with
system Chrome through `CHROMIUM_PATH`, the hub tools from the sparse clone below):

```sh
# engine tools (from the project root)
npm install                                           # then npx playwright install chromium, or (as here) export CHROMIUM_PATH=/path/to/chrome
node tools/check.mjs drover/index.html --seconds 4    # serves a 3D page, reports errors, fill, look notes
node tools/lines.mjs <page> --check ; node tools/lines-scan.mjs <page>

# hub tools
git clone --depth 1 --filter=blob:none --sparse https://github.com/michaelcrosato/ai-hub hubkit/ai-hub
git -C hubkit/ai-hub sparse-checkout set lib/hub scripts
node hubkit/ai-hub/lib/hub/catalogue-check.mjs package            # compares with the wall when it can reach it
# hub-check serves the clone's root: copy each edition into hubkit/ai-hub/games/ (never commit there),
# make playwright resolvable from the clone (a node_modules link), then:
cd hubkit/ai-hub && node scripts/hub-check.mjs games/<FOLDER>/index.html    # writes .cache/hub-check.json
#   on a machine with no GPU and no WebGL: add --browser-args "--use-gl=swiftshader --enable-unsafe-swiftshader"
```

If WebGL is missing altogether, the game calls `AIHub.fail(message)` in a session and shows a plain notice outside
one. It never throws.

---

## 12. Phases and gates

Shares are of total effort. Log UTC start and end of each phase. If a phase passes 150% of its share, apply the cut
order before going on. **Cut order:** Tier 3, then Tier 2, then content counts toward the floors in §5. Never cut a
Tier 1 system, an edition, the languages work or the second ending.

| Phase | Share | Work | Gate (all with evidence) |
|---|---|---|---|
| **P0 Setup** | 4% | Clone the engine repository, copy the contents of `dist/handoff/` into the project root beside this file, `git init`; install; run the 3D template and the shooter kit; fetch hub tools; run hub-check on a reference game; write `build/probe.mjs` (N iframes: seconds to play, fps, game-seconds per second) and record your machine's baseline next to Appendix A; skeleton `verify`. | **G0:** tools run; baseline table saved; machine specs noted. |
| **P1 Research and design** | 6% | `notes/research.md`: each system in §5 confirmed from at least two guides or wikis, with links; what to keep, modernize, cut. `notes/design.md`: final names, numbers, mission beats, encounter and price tables, controls, line id scheme, art bible. | **G1:** a fresh reviewer (a subagent that has not seen your reasoning) finds no contradiction with §3 or §6 and no Tier 1 gap. |
| **P2 Walking skeleton** | 10% | The basin (placeholder dressing), a rider and a placeholder horse, title, one line file, `build/package.mjs` making four edition folders with correct heads, session wiring with trivial rules for all four modes, a multi-player simulation core, split-screen placeholder, placeholder covers. | **G2:** `catalogue-check` passes four games; **hub-check passes all four editions** (every run in §3.1); `verify` is real. From here `verify:quick` stays green on every commit. |
| **P3 Core feel** | 22% | Quadruped rig and the horse first (the largest craft risk), then the rider, cameras (foot, mounted, aim, cinematic), guns, Hush, hit reactions, enemy combat AI, Reserves. | **G3:** S1–S5 proofs; filmstrips for every set; a fresh reviewer gives the rubric's two feel items (rider and horse, gun feedback) 3 of 4 or better. |
| **P4 World systems** | 18% | Clock and weather, town life and schedules, focus verbs, law, Standing, wildlife and hunting, the outfit, economy and items, saves. | **G4:** S6–S12 and S15 proofs; a 20-minute soak bot with no error. |
| **P5 The level** | 14% | Tallow Springs, Three Cottonwoods, Gallows Notch, the line camp, Bitter Ford, wilds, roads, landmarks, lighting passes, ambience; encounters, the bounty, the robbery. | **G5:** screenshots at 8 landmarks × 3 times of day reviewed; perf budgets met; look notes cleared or answered. |
| **P6 The chapter** | 10% | Five missions, dialogue, choices, both endings, journal, onboarding prompts. | **G6:** the story bot finishes by both endings; a reviewer plays the page blind from the title and reports no dead end. |
| **P7 Modes** | 8% | Bounty Board, Mail Run, Posse, Showdown with bots; couch co-op; net tuning under impairment; the server host. | **G7:** full hub-check on four editions; mode bots; couch test. |
| **P8 Polish and package** | 6% | Interface pass, pad-only pass (fake gamepad), assists, three test languages, four window shapes, covers, credits, licences, ip-check. | **G8:** `VERIFY: ALL PASS (11/11)`. |
| **P9 Report** | 2% | `REPORT.md`; final verify; DoD table. | **G9:** §14 all met. |

**Polish rubric** (each 0–2, by a fresh reviewer from screenshots, filmstrips and the running page; pass at 16 of 20
with no zero): first minute is clear; rider and horse read as weighty with no foot slide; gun feedback; world
composition; interface consistency in three shapes and three test languages; people react believably; every action
sounds (from the sound map); prompts show the right glyphs; stability; performance. A fresh reviewer is a subagent
given only the artifacts and the rubric. If you cannot spawn one, score it yourself from the artifacts alone and say
so in the report.

**`PROGRESS.md` format:** current phase and start time; gates with date and evidence path; time ledger
(phase, start, end, hours, notes); decisions; cuts; known issues; the DoD table (id, status, evidence).

---

## 13. Risks

| # | Risk | Evidence | Mitigation and tripwire |
|---|---|---|---|
| **R1** | **Sessions on software rendering.** Four copies of an open-world 3D page miss the 20 s ready window, and the game clock crawls. | ✔ Appendix A: four copies of the stock open-world kit booted in 19.8–24.3 s at 0.9 fps, game time at 4% of real time, on a 2-core box with no GPU. | Connect early (§6.2); light stages; quality tiers; all session logic on the wall clock; measure in P0 and gate in P2. Tripwire: ready over 15 s with four copies → simplify the stage before anything else. |
| R2 | Scope. | The feature list is a full game's. | Tiers, floors, gates, cut order. |
| R3 | The horse does not feel right. | It is the game's heart and the engine has no quadruped. | First task of P3; filmstrip the four gaits before building on it; a simpler solid gait set beats an ambitious broken one. |
| R4 | Shared world on a poor network inside 20 messages a second. | hub-check uses 150 ± 50 ms, 5% loss. | Snapshot budget and interpolation proven in P2 with dummy entities. |
| R5 | Checker tripwires. | §3.2. | `catalogue-check` on every package build from P2. |
| R6 | Losing the thread over a long run. | Compaction. | `PROGRESS.md`, small files, commits at gates. |
| R7 | You cannot hear, feel a pad or see a real GPU. | Headless. | Numeric feel table, filmstrips, sound map, fake gamepad, blind reviewer; **state these limits plainly in the report.** |
| R8 | Shader stalls or GPU rule breaks. | 3D manual. | Build everything at world creation; pipeline count in `perf`. |
| R9 | Text overflows in other languages. | Languages v1. | HTML interface; test languages at every gate from P3. |
| R10 | Too close to SOURCE. | §4.6. | Naming map, ip-check, original art, text and music. |

---

## 14. Definition of done

| ID | Done when |
|---|---|
| D1 | `package/` holds exactly four edition folders and four cover folders; `catalogue-check package` prints "All 4 games pass"; every `!` has a one-line answer in `PROGRESS.md`. |
| D2 | hub-check passes every run for all four editions, the `server` run for C and D included, with the flags used on record. |
| D3 | The story bot finishes the chapter by both endings with no error; the state hash repeats. |
| D4 | Every Tier 1 system S1–S15 is in the game and has a passing proof; the content floors are met. |
| D5 | Couch co-op: a second pad joins, both viewports draw for 60 s, the second player leaves cleanly. |
| D6 | Mail Run, Posse and Showdown finish alone against bots; Bounty Board finishes alone. |
| D7 | `lines --check` passes on all four; `lines-scan` finds no word outside the lines; `zh-XC` and `ar-XB` screenshots show no missing glyph, no overflow, right-to-left where due. |
| D8 | At 1600 × 900, 2100 × 900, 1200 × 900 and 390 × 844 the picture reaches every edge with no console error. |
| D9 | Performance budgets met (§7.4), with the numbers in the report. |
| D10 | Polish rubric at least 16 of 20 with no zero, by a fresh reviewer; all animation filmstrips saved. |
| D11 | ip-check clean; nothing from other sites; each edition carries the licence files of three.js and Rapier (from `vendor/`) and of the engine (the repository's `LICENSE`). |
| D12 | Twelve cover frames to spec, each looked at, each described in one line in `PROGRESS.md`. |
| D13 | `ENGINE-CHANGES.md` complete; `PROGRESS.md` ledger complete; every cut and decision logged. |
| D14 | `REPORT.md` follows §15; `npm run verify` ends `VERIFY: ALL PASS (11/11)` on the final commit. |

---

## 15. The final report (`REPORT.md`, and your last message)

Write it to be spoken: a Thursday afternoon, a large boardroom, your peers, the department manager and the owner.
First person, plain words, 12 to 15 minutes (about 1,800–2,600 words), tables in an appendix. Be candid about what is
weak or unverified; that audience will ask.

1. **What we built**, in a minute, and how to play it.
2. **How I read the brief**: the decisions in §1, above all one mode per page and the four editions.
3. **Approach**: why risk-first, what the gates caught, what the baseline measurements changed.
4. **Design choices**: the five pillars; what we kept from the source, what we modernized and why, what we cut and
   why; how the game is its own.
5. **Time**: planned shares against the actual ledger; where it went; what I would do differently.
6. **The engine**: what it gave us for free, where it fought us, every change we made and why, what I would ask its
   owner for next.
7. **Tech choices**: architecture, the netcode model, the build and test pipeline, the numbers.
8. **Evidence and limits**: the verify summary, performance, known issues; what no headless run can prove (a real
   GPU, a real pad, a phone, the sound).
9. **Next**: what the full game needs; decisions the owner should make.

---

## 16. References

- Engine: `https://github.com/michaelcrosato/my-3d2dge/tree/main/dist/handoff` (also `docs/ENGINE-3D.md`,
  `docs/FEEDBACK-LOG.md`, `docs/HANDOFF-COOP.md` and the motion store `src/mocap/` in the repository).
- Protocols: `https://raw.githubusercontent.com/michaelcrosato/ai-hub/main/lib/hub/` + `README.md`, `catalogue.md`,
  `languages.md`, `session.js`, `harness.html`, `bridge.js`, `round.js`, `catalogue-check.mjs`.
- Research starters (confirm and extend in P1):
  - Overview: `https://en.wikipedia.org/wiki/Red_Dead_Redemption_2`
  - Dead Eye ranks, and no slow motion online: `https://reddead.fandom.com/wiki/Dead_Eye_Targeting`,
    `https://www.shacknews.com/article/114815/how-to-upgrade-dead-eye-in-red-dead-redemption-2`
  - Horse bonding: `https://reddeadredemption2.wiki.fextralife.com/Horse+Bonding`,
    `https://www.powerpyx.com/red-dead-redemption-2-how-to-increase-horse-bonding-level/`
  - Wanted and bounty: `https://www.rdr2.org/wiki/wanted-system/`,
    `https://www.gamesradar.com/red-dead-redemption-2-bounty-and-wanted-level`
  - Systems overview: `https://www.gtabase.com/red-dead-redemption-2/guides/red-dead-redemption-2-gameplay-guide-features-missions-health-satchel-and-more`
  - What players disliked (controls, linear missions, touchy wanted system, honor farming):
    `https://gamingbolt.com/red-dead-redemption-2-10-features-players-dislike`,
    `https://www.pushsquare.com/news/2018/11/red_dead_redemption_2s_sluggish_controls_analysed`

---

## Appendix A. Measured baselines ✔

Headless Chrome 153, 2 vCPUs, no GPU (software rendering), stock handoff v0.93.0, 2026-11-10. "Clock" is game-seconds
per real second.

| Page | Copies | Boot to play | fps | Clock |
|---|---|---|---|---|
| `game3d/index.html` (a small room) | 1 | 3.4–3.8 s | 10.2–10.3 | 0.51–0.52 |
| `game3d/index.html` | 4 in frames | 7.5–13.4 s | 2.7–2.8 | 0.13–0.14 |
| `kits/3d-shooter.html#shooter` (the open world), 1280 × 860 | 1 | 7.2–7.4 s | 1.8–2.0 | 0.09–0.10 |
| the same in a 320 × 240 window | 1 | 6.2 s | 4.3 | 0.22 |
| the same | 4 in frames | 19.8–24.3 s | 0.9 | 0.04 |

Each row was measured with and without Chrome's software-GL flags; the ranges cover both. The 320 × 240 row used the
flags only. Also: `tools/check.mjs` on the open-world kit timed out on a screenshot on that box; `scripts/hub-check.mjs`
on the reference shared-world game passed all four runs in 34 s. A better machine will do better. The hub's own check
runs on whatever machine imports the game, and its source notes that four copies of a 3D game on software WebGL can
take minutes, so build for the slow case.

## Appendix B. Head template and starting strings (validated ✔)

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<script>/*! aihub-session 1.4.0 … the client, pasted whole … */</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Drover's Debt — A frontier tale of horses, honor and what's owed</title>
<meta name="description" content="…">
<meta name="theme-color" content="#b5762a">
<link rel="icon" href="data:image/svg+xml,…">
<meta name="hub:catalogue" content="1">
<meta name="hub:type" content="Game">
<meta name="hub:genre" content="Adventure">
<meta name="hub:tags" content="…">
<meta name="hub:controls" content="…">
<meta name="hub:model" content="Claude Opus 5.5">
<meta name="hub:effort" content="xhigh">
<meta name="hub:harness" content="Claude Code">
<meta name="hub:session" content="1">
<meta name="hub:source" content="Red Dead Redemption 2">
<meta name="hub:series" content="Red Dead Redemption">
<meta name="hub:players" content="…">
<meta name="hub:name" content="…">                    ← B, C and D only
<meta name="hub:tagline" content="…">                 ← B, C and D only
<meta name="hub:session-players" content="…">
<meta name="hub:session-mode" content="…">
<meta name="hub:session-goal" content="…">
<meta name="hub:session-howto" content="…">
<meta name="hub:session-minutes" content="…">
<script type="application/json" id="game-lines">{ … }</script>
<script type="importmap">{ "imports": { "three": "./vendor/three-0.182.0/three.webgpu.min.js", "three/webgpu": "./vendor/three-0.182.0/three.webgpu.min.js", "three/tsl": "./vendor/three-0.182.0/three.tsl.min.js", "@dimforge/rapier3d-simd-compat": "./vendor/rapier3d-simd-compat-0.19.3/rapier.js" } }</script>
<style>…</style>
</head>
<body data-edition="story">
  …canvases…
  <script>/* first script in the body: connect early (timing: §6.2) */
    window.__hub = window.AIHub && AIHub.active ? AIHub.connect({ mode: '…', seats: [1, 4] }) : Promise.resolve(null);</script>
  <script src="./my-3d2dge.js"></script>
  <script type="module" src="./my-3d2dge-3d.js"></script>
  <script type="module" src="./drover/main.js"></script>
</body>
</html>
```

| | Tagline (after the em dash) | `hub:session-goal` |
|---|---|---|
| A | A frontier tale of horses, honor and what's owed | Earn the most dollars for the outfit in six minutes |
| B | Race the ghost riders across the basin | Fastest rider through every mail post wins |
| C | Hold the ford together | Save the horses together; most dollars earned ranks first |
| D | Gunfights in the streets of Tallow Springs | Highest bounty when the clock runs out wins |

Starting strings, one per line (lengths in characters):

```
hub:controls (154)        WASD to move; mouse to aim; click to fire; right click to focus; E to use or mount; Shift to sprint; Q to use Hush; Tab to open the wheel; gamepad to play
hub:session-howto (71)    WASD/stick move · mouse/stick aim · click/R2 fire · E/△ use · Q/R3 Hush
hub:session-howto, B (72) WASD/stick steer · Shift/✕ spur · Space/□ jump · E/△ mount · H/↑ whistle
description, A (191)      An open-world western. As a cattle outfit's wrangler, ride, hunt, trade and fight across the Coldwater Basin to win back your stolen horses and settle the camp's debt, alone or with a friend.
```

Write the descriptions of B, C and D to say what the edition plays and that the full slice is included.
