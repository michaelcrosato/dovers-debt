# 52IN1-PLAN: Drover's Debt to 52in1's current standards

**Status: done** on 2026-11-29 (commits `783cfe2` to `e8cc1eb`): `VERIFY: ALL PASS (11/11)` against 52in1 `68fe5d2`, the
checker silent. Then section 6's first two decisions were taken, the same day: the four editions are one game with every
online mode, and it plays moments (`PROGRESS.md`, decisions 116 and 117). Deploying (section 5) was done the same day at the owner's word: stamp 20261129-021312, all 11 verify stages passing, went into
52in1 as its commit 44c5c078 and went live at 04:40 UTC.

*Written 2026-11-28 from a review of github.com/michaelcrosato/52in1 at commit `37e2d82` (2026-11-28 03:19 UTC) and
measurements of this repo at `a765316` (engine v0.108.11). A plan: nothing in the game has changed yet.*

52in1 sets three standards for a game, kept in its `lib/hub/`: **AI Hub Catalogue v1** (`catalogue.md`: the package,
the head, playing together, the screenshots, the hub's rules, Settings and the DualSense), the **AI Hub Session
Protocol v1** (`README.md`, client 1.4.0) and **AI Hub Languages v1** (`languages.md`); `retrofit-settings.md` restates
the settings part as a checklist. A game reaches the wall through `pnpm ingest` (the hub's README, *Adding a game*,
*Importing*), and nothing on the hub's side checks it over: passing the checks is the builder's job.

## 1. Where the game stands, measured against 52in1 `37e2d82`

| Check (52in1's own tool) | Result |
|---|---|
| `lib/hub/catalogue-check.mjs package`, online (3,234 games on the wall) | **All 4 games pass**; one `!` each: no `hub:multiplayer` |
| `scripts/hub-check.mjs`, every run it makes by default (the `sessions` stage) | **21 of 21 PASS** across the four editions |
| `scripts/hub-check.mjs --settings`: on the wall with `AIHubSettings`, a stand-in controller and DualSense | **4 of 4 PASS**: volumes heard, the pad read, Cross and Options act as Enter, no errors |
| `scripts/ingest.mjs package --dry-run` | would import 4 projects (22.1 MB) and their screenshots; no clash, key or home path |
| the pasted session client | 1.4.0, byte-identical to 52in1's current `lib/hub/session.js` |
| the verify's other nine stages | PASS on `a765316` (`evidence/verify/last-only.txt`) |
| couch co-op at 1600×900, 2100×900, 1200×900 and 390×844 | two views at every shape: side by side, stacked when tall |

Nothing stops an import today. What is left is what the standards ask that no checker enforces, and the game's own
tooling, which still points at the hub as it was on 2026-11-11.

## 2. The gaps

| | The standard | Now | To do |
|---|---|---|---|
| G1 | `hub:multiplayer` names every way it plays together, online and on one device (catalogue, *Playing together*; joined v1 on 2026-11-14) | missing: the checker's `!` | one per edition, below |
| G2 | `hub:session-howto` is `KEYS to ACTION; …`, the card showing a control a row (session protocol, *Tags*; keycap names from catalogue, *Controls*) | `WASD/stick move · mouse/stick aim · …` with glyphs (△ ✕ □) | below |
| G3 | On one device, each player has a controller or keys of their own, "and `hub:controls` names them" (catalogue, *Playing together*) | no second player | below (155 of 160 characters) |
| G4 | "A game that uses any of the extras names them in `hub:dualsense`" (catalogue, *The DualSense*) | missing, though it rumbles on every shot (`dual-rumble`) and the touchpad's press opens the map (`Pad17`, since the engine update) | `haptics, touchpad` |
| G5 | "Where the game shows its keys, it shows the controller's buttons too while a controller is in use" (`retrofit-settings.md`, 1) | in couch co-op, player 2 on a controller reads player 1's key: "Get up and walk about (W)". The engine's `E.lang.control(a)` reads `E.current.input`, player 1's | each player's prompts and objective from their own input |
| G6 | Screenshots "taken big: 1920 × 1440 pixels, a baseline JPEG at quality 90"; the wall's 640 × 480 is "still taken in" (catalogue, *The screenshots*) | 640 × 480, quality 58 | big |
| G7 | The checks run against today's hub | `hubkit/README.md` names `ai-hub` (since renamed 52in1) at `723aeb3`, with `lib/hub` and `scripts` alone, which today's `hub-check` cannot run on; its copies of `bridge.js`, `round.js`, `harness.html` and `catalogue-check.mjs` are behind; the verify runs neither `--settings` nor couch at every shape | below |
| G8 | FILE or FOLDER "is unique to this build of the game" (catalogue, *The package*) | stamp `20261111-094956`, from the first build, before the engine update | a fresh stamp for the build handed in |

**The values for G1 to G4**, tested: written into a copy of the package, they make 52in1's checker pass all four editions
with no `✗` and no `!` (111 checks each, 109 for the Story's).

| Edition | `hub:multiplayer` | `hub:session-howto` |
|---|---|---|
| story | `parallel 1-4, split-screen co-op 2` | `WASD or left stick to move; click or R2 to fire; E or Triangle to use` (69) |
| mail | `ghost 1-4, split-screen co-op 2` | `WASD or left stick to steer; Shift or Cross to spur; Space or Square to jump` (76) |
| posse | `shared-world co-op 1-4, split-screen co-op 2` | as the Story's |
| showdown | `shared-world versus 2-4, split-screen co-op 2` | as the Story's |

Every edition: `hub:dualsense` `haptics, touchpad`, and `hub:controls` `WASD to move; mouse to aim; click to fire; right
click to focus; E to use or mount; Shift to sprint; Q for Hush; Tab for the wheel; gamepad to play or join`. (Words
before a control's keys, "a second gamepad to join", draw a `!`: the Couch draws keycaps only from a control that
starts with its keys.) The two new tags go after `hub:players`, before `hub:name` and `hub:tagline`, in the catalogue's
order. They live in `build/editions.mjs` (the data) and `build/page.mjs` (the head).

Already met, and not to be redone: the head's other tags, the sizes (78 files, 5.8 MB of 100 files and 95 MiB), storage
under the page's own path (`my3d2dge:settings:/games/…`) and never `clear()`, nothing from other sites, the whole window
at every shape, `?lang` and the three test languages, PS and Create + Options left to the hub (the engine, since
v0.107.0), the player's music and effects volumes (the engine, v0.108.0), the client unmodified, no dialogs, popups or
sockets.

## 3. Steps

Work on a branch, at the repo root.

**0. Baseline.** `npm ci && npm test` (56 pass).

**1. The hub at hand (G7).** 52in1 is private: the session needs read access to `michaelcrosato/52in1`. Its `main`,
sparse; the parts are those `hub-check` imports (`lib/hub`, `scripts`, `assets`, `cloudflare/world`), `data` for
`scan.mjs` and `--settings`, and the shelf's manifest for `ingest.mjs` (the shelf itself is 724 MB):

```bash
rm -rf hubkit/ai-hub
git clone --depth 1 --filter=blob:none --sparse https://github.com/michaelcrosato/52in1 hubkit/ai-hub
git -C hubkit/ai-hub sparse-checkout set lib/hub scripts assets cloudflare/world data
mkdir -p hubkit/ai-hub/lib/vendor && git -C hubkit/ai-hub show HEAD:lib/vendor/manifest.json > hubkit/ai-hub/lib/vendor/manifest.json
git -C hubkit/ai-hub log -1 --format='%h %ad' --date=iso
```

(About 60 MB; git ignores `hubkit/ai-hub/`.) `hubkit/README.md` then says it is 52in1 (formerly ai-hub), at which
commit, the sparse set and why each part is in it. The pinned copies beside it (`bridge.js`, `round.js`,
`harness.html`, `catalogue-check.mjs`, `session.js`) are refreshed from that commit's `lib/hub`; `session.js` is the
same 1.4.0 today, so `build/page.mjs`'s `SESSION_SHA` stands (were it newer, paste it unmodified and update the pin).

**2. The head (G1 to G4).** The values in section 2, in `build/editions.mjs` and `build/page.mjs`. Then
`node build/package.mjs --keep-covers --stamp $(cat build/stamp.txt)` (without `--keep-covers` the screenshots go,
and the checker says so) and `node hubkit/ai-hub/lib/hub/catalogue-check.mjs package`:
all four pass, no `✗` and no `!`.

**3. Each player's own keys (G5).** In couch co-op every view's prompts and objective come from its own player's input:
a player on a controller reads its buttons and stick, one on the keys reads keys. Do it in the game (its HUD fills
`{key:…}` from the player's own input) or in the engine (a new numbered entry in `ENGINE-CHANGES.md`). Check it in a
browser: couch co-op with player 2 on a fake pad (`tests/browser/fakepad.js`, Start to join, as the `modes` stage does):
player 2's objective names a stick or button where player 1's names a key.

**4. The screenshots (G6).** `build/covers.mjs`: the same 960 × 720 window at a device scale of 2, JPEG quality 90
(1920 × 1440). `build/stages/covers.mjs` checks 1920 × 1440 baseline frames, still none blank and no two alike. The
checker reads them too.

**5. The verify against today's hub (G7).** Still eleven stages. `sessions`: after `hub-check`'s runs, `node
scripts/scan.mjs` once in `hubkit/ai-hub` (the wall's list for the four copies), then `hub-check <edition> --settings`
for each edition; any failure fails the stage. `shapes`: couch co-op at 1600 × 900, 2100 × 900, 1200 × 900 and
390 × 844, two riders, two views that each have an area of their own, no errors.

**6. A fresh stamp (G8).** `node build/package.mjs` (a new stamp in `build/stamp.txt` and `build/editions.json`), then
`npm run single`: `drovers-debt.html` takes the new head.

**7. Check.** `npm test`; `npm run verify`, all eleven stages, the hub's two against the commit `hubkit/README.md` names;
the checker on `package` once more; `rm -rf hubkit/ai-hub/games && node hubkit/ai-hub/scripts/ingest.mjs package
--dry-run` (the `sessions` stage leaves copies there, which the importer would count as already on the wall);
`drovers-debt.html` opened from disk: the title, Enter into the Story, no page errors.

**8. Record and ship.** A decision in `PROGRESS.md`. Commit in steps (the hub kit; the head; each player's keys; the
screenshots; the verify's stages; the stamp, the evidence and the rebuilt single file). Push the branch.

## 4. Done when

- The checker: `All 4 games pass`, and not one line of its output starts with `✗` or `!`.
- `npm test` passes; `npm run verify` ends in `VERIFY: ALL PASS (11/11)`, its `sessions` line counting the settings
  runs (4 more PASS) and its `shapes` line couch co-op at the four shapes; the `covers` line says 1920x1440.
- The dry run: `would import 0 pages and 4 projects`.
- Couch co-op: player 2's objective names a controller's control, player 1's a key.
- `drovers-debt.html` rebuilt and booting from disk, its head carrying `hub:multiplayer`.
- `hubkit/README.md` names 52in1 and the commit checked against; the tree is clean and the branch pushed.

## 5. Deploying: the owner's, in 52in1

Not part of this plan. A push to 52in1's `main` publishes 52in1.com. When the owner says so, a session in 52in1 brings
the package in, as its `CLAUDE.md` and README (*Adding a game*) say:

```bash
pnpm ingest /path/to/dovers-debt/package --dry-run
pnpm ingest /path/to/dovers-debt/package
node scripts/translate.mjs --games games/<folder>/index.html   # the game's own lines
node scripts/translate.mjs --catalogue <slug>                    # its description, controls and session text
```

with its line in `PATCH-NOTES.md` (**New games:** …), `pnpm test`, and a push to `main`; Workers Builds publishes in
about five minutes (the check `Workers Builds: crosato-arcade`).

## 6. Decisions for the owner

1. **One tile or four.** The protocol's *Several modes* (since client 1.3.0) lets one page name parallel, ghost and a
   shared world played co-op and versus; the hub picks one each round and says which (`info.mode`, `info.play`). That
   answers `REPORT.md`'s first question: the four editions were the way round a rule that has since gone. One game
   would be one tile with every mode dealt in game nights; it means `drover/main.js` choosing the round by `info.mode`
   and `info.play` rather than the edition, and one package, one set of covers and a verify for one game. Its own
   plan, after this one.
2. **Moments.** A fifth online mode: at least five moments of 3 to 60 seconds the game opens straight into (a quick
   draw, a pronghorn in sixty seconds, a ford crossed), one `hub:moment` tag each.
3. **More of the DualSense.** The light bar (health, the wanted level), the adaptive triggers (a revolver's break, the
   bow's draw), motion aiming.
4. **three.js and Rapier from the hub's shelf** (loaded from jsDelivr at 0.182.0 and 0.19.3, which the import
   rewrites to the hub's own copies) instead of vendored: 3.3 MB less in each edition.
5. **The title's version**, which shows the engine's (0.108.11).

## 7. Effort

About two to three hours of wall clock, most of it the full verify (an hour and a quarter with the hub's stages).
Recommended effort: **high**. The work is mostly in the build's data, the tests and the tooling, all named above with
tested values; the one change to play is G5, which touches what the HUD shows, not what the game does. Nothing touches
the chapter's determinism.

## 8. The /goal that runs this plan

Set the effort first (`/effort high`), use auto mode so the turns run unattended, give the session read access to
`michaelcrosato/52in1`, then paste this after `/goal ` (2656 characters; the limit is 4,000). A goal is judged from the
conversation alone, so it asks for the proof lines to be quoted, and it ends on a `BLOCKED:` report too.

```text
Bring Drover's Debt to 52in1's current standards by following 52IN1-PLAN.md at the repo root, step by step; if that file is missing, stop and say so. 52in1 is github.com/michaelcrosato/52in1 (private); if this session can't read it, stop with BLOCKED. Never push to, open pull requests on, or ingest into 52in1: a push there deploys the live site, the owner's call.

The goal is met when your final report quotes these lines, each from a command run after your last change:
1. git -C hubkit/ai-hub log -1 --format=%h: the 52in1 commit checked against, which hubkit/README.md also names.
2. node hubkit/ai-hub/lib/hub/catalogue-check.mjs package: "All 4 games pass", and a count of 0 lines of its output starting (after spaces) with ✗ or !.
3. npm test: "# fail 0".
4. npm run verify: "VERIFY: ALL PASS (11/11)", plus its summary's lines showing that the sessions stage also ran hub-check --settings on all four editions (all PASS), the shapes stage played couch co-op at 1600x900, 2100x900, 1200x900 and 390x844 (two views each, no errors), and the covers stage checked 12 frames at 1920x1440.
5. With hubkit/ai-hub/games removed first, node hubkit/ai-hub/scripts/ingest.mjs package --dry-run: "would import 0 pages and 4 projects".
6. A browser check of couch co-op with player 2 on a fake controller: player 2's objective names a controller's stick or button while player 1's names a key (quote both texts).
7. After npm run single, drovers-debt.html opened from disk: the title reached, Enter starting the Story, no page errors, and its head carrying hub:multiplayer.
8. git status -sb: a clean tree, the work committed in the plan's steps on a branch other than main, and pushed.

Rules:
- Do what the plan lists, with its tested values for hub:multiplayer, hub:dualsense, hub:session-howto and hub:controls unless a check asks otherwise. An engine edit is a new numbered entry in ENGINE-CHANGES.md: the file, what, why, where.
- Never skip, weaken or delete a test, a verify stage or a check, and never edit evidence by hand: fix the cause. Moving the covers check to the 1920x1440 the standard now names is not weakening it; say so in that commit.
- If one of 52in1's checks fails on something the plan doesn't cover, meet the standard it cites; if that takes a design decision (the plan's section 6), stop with BLOCKED.
- Don't merge into main or open a pull request.

Stop early only when blocked: 52in1 can't be read, three full verify runs still fail, or a decision only the owner can make. Then your final report starts with "BLOCKED:" and says what passes, what fails, the cause found so far and the next step; that report also ends the goal.
```
