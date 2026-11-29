# ENGINE-UPDATE-PLAN: my-3D2dge v0.93.0 → v0.108.11

**Status: done** on 2026-11-28 (commits `167b7ce` to `a765316`, merged to `main`): the engines at v0.108.11 with the ten
changes carried, `VERIFY: PASS (9/9, partial)` then (the hub's two stages joined later, `52IN1-PLAN.md`). Kept as the
record of how, and of what to do again for the next engine version.

*Written 2026-11-28 from a review of the engine's repository (github.com/michaelcrosato/my-3d2dge) at v0.108.11, commit
`d033d37` (2026-11-20). A plan: nothing in the game has changed yet.*

The game runs on the my-3D2dge handoff edition **v0.93.0** (engine commit `4e9e0fb`, 2026-11-09) with ten changes of its
own, logged in `ENGINE-CHANGES.md`. The engine is now at **v0.108.11**, 32 merged changes later (#216 to #249). This plan
moves the game to v0.108.11, carries the ten changes forward, and proves it with the game's own `npm run verify`.

## 1. The update in numbers

| | Now | After |
|---|---|---|
| Engine | v0.93.0 (`4e9e0fb`) + changes 1–10 | v0.108.11 (`d033d37`) + changes 1–10 |
| Handoff files | 158 | 170: 12 added (the BLASTER, SKY, SPECIAL and ZERO kits; the `dualsense`, `mesh`, `mga` and `rewind` modules), 89 changed, none removed |
| three.js, Rapier | r182, 0.19.3 | the same files: the import map, `build/page.mjs` and `build/single.mjs` don't change |
| `my-3d2dge.js` | 1.32 MB | 1.48 MB (+12%: the new modules and the controls standard) |

The repo, checked file by file against the engine's `dist/handoff` at `4e9e0fb`: 155 of the 158 handoff files are
byte-identical. Three differ: `my-3d2dge.js` (changes 1, 2, 9 and 10: 19 lines in 6 places), `my-3d2dge-3d.js` (changes 3
to 8: 41 lines in 8 places) and `package.json` (the game's own). So the update is mechanical except for the two engines.

**None of the ten changes is upstream.** v0.108.11 still calls `localStorage.clear()` when a recorded session restores
storage, still says "P2: CONTROLLER DISCONNECTED" in English, has no `world.setSky`, draws outlines without fog and at a
fixed width, and keeps both determinism bugs (terrain heights that depend on which chunks were made; a title that steps
the physics). All ten are carried forward. A trial three-way merge (`git merge-file`: base `4e9e0fb`, ours the repo,
theirs `d033d37`) applies all of them but four hunks:

| | File, place | The conflict | Resolution |
|---|---|---|---|
| A | `my-3d2dge.js`, the engine's lines | change 2's `engine.note.pad_lost_player` and change 10's `engine.controls.press_*_tap` beside lines upstream reworded (`paused_how` is now `Press {key:pause}`; new `paused_how_touch`, `touch.stick`, `join.prompt`) | upstream's lines plus ours |
| B | `my-3d2dge.js`, the Controls screen | change 10 (a binding chosen by a tap is cancelled by a second tap) was written into the old single grid; v0.107.0 rebuilt Controls as a tab a device | upstream's tabbed screen, with change 10 redone in its binding button: note `e.pointerType` on `pointerdown`; on `click`, a touch tap on the binding being captured (`this._cap.a === a && this._cap.device === tab`) calls `this._capEnd(ENG('controls.not_changed'))`, else `this._capStart(a, tab, name, tap)` |
| C | `my-3d2dge.js`, `_capStart` | change 10's `tap` argument and `_tap` hint against upstream's new `cr` and `crOld` fields | both: `_capStart(a, device, name, tap)` with upstream's fields and `ENG((device === 'pad' ? 'controls.press_pad' : 'controls.press_key') + (tap ? '_tap' : ''), { action: name })` |
| D | `my-3d2dge-3d.js`, `pointerlockchange` | change 8's `lockedAt = performance.now()` against upstream's `refused = false` | both in the one listener, and upstream's new `enter` hook on the next line (a scene change lets the mouse go) |

Upstream still has `controls.not_changed` and `_capEnd(msg)`, which B uses.

## 2. What changed upstream, and what it does in this game

Most of the 32 changes are the Mode 7 and pseudo-3D kits (BLASTER, ROAD, ZERO, SKY, SPECIAL, KART), the `drive`, `road`,
`mesh` and `rewind` modules, Emberdeep and mocap. None of that runs here; the game carries it only because it loads the
full engine (the 160 KB). This is what does:

| Version | Upstream | In Drover's Debt |
|---|---|---|
| 0.106.1 | `shell.back()` called from a screen's own `back` closes it; it recursed until the stack overflowed. `shell.show()` on the open screen keeps the focus | **A crash in today's build, fixed.** Settings → Sound → Calibrate → Cancel throws `Maximum call stack size exceeded`: reproduced in `drovers-debt.html` on 2026-11-28. Escape on that screen does nothing today; check it after. |
| 0.107.0 | The controls standard: prompts in PlayStation symbols by default (Xbox's are a setting), drawn as chips; Settings a tab a group, Controls a tab a device (keyboard and mouse, controller), turned by L1 R1, sized for a TV at 1,600 px and wider; the focused row's help | The game's own pitch (controller first, PlayStation symbols) gets engine screens to match. Controls changes shape, which `systems` S14 and the `shapes` and `lines` stages will see. |
| 0.107.0 | Create (`Pad8`) arrives a quarter of a second late, so 52in1's Create + Options chord reaches no game; `Pad17` is the touchpad's click | The map is on Create: it opens 250 ms late. Add `Pad17` to `map` in `drover/input.js`; the engine's own kits put their maps on the touchpad. |
| 0.107.0 | Input's clock keeps game time, the player's own only at a stop (D105) | Holds timed under slow motion (Hush ×0.35, the wheel ×0.3): `systems` S1's tie, S4, S9's skinning. |
| 0.107.0 | 3D: where the page may not lock the mouse, a click still fires | The hub runs a game in a frame; a refused lock no longer leaves the clicks dead. |
| 0.108.0 | Inside 52in1 the music follows the hub's Music volume and every other sound its Sound effects volume; the DualSense through the hub's own channel; `E.session.stream` | Hub players' volumes are respected. |
| 0.108.2 | A key, button or click pressed during a hit-stop (`game.freeze`) is kept for the first step after it | The Story's 0.06 s kill freeze (`drover/play/player.js`) swallowed a shot or a jump pressed in it; now it counts. |
| 0.108.5 | Music on an output that lags (a Bluetooth headset, 150 ms and more) no longer falls silent after its first notes | The score is `game.audio.music` on the chip synthesizer (`drover/audio/score.js`), this very path: on Bluetooth headphones today's build plays almost none of it. |
| 3D | The click that captures the mouse is no shot; a scene change lets the mouse go | No stray shot on the first click; a menu gets its pointer back. |
| 3D | The right stick and a finger turn the `chase`, `first` and `fly` cameras; `camera.aim()` aims ahead with a stick | **No effect**: the game's camera is `fixed` (it sets `camera.fixed` itself and reads `padAim`). |
| 0.108.x | Touch: thumb-sized menus and dialogs, toasts clear of the touch buttons, a tap by its own finger | No effect while the game is `touch: 'never'`. |

Unchanged where the game leans on them: `E.Input.DEFAULT` (start, pause, confirm, cancel) and `tools/lines.mjs`'s
exports, which `build/page.mjs` imports.

## 3. Benefits

1. **Bugs players can meet today, fixed**: the calibration crash (reproduced), a silent score on Bluetooth headphones,
   presses lost in the kill hit-stop, a stray shot on the click that takes the mouse, a controller's focus thrown to the
   top of a redrawn screen.
2. **The controller-first pitch, met by the engine**: PlayStation chips by default, Xbox's a setting away; Settings and
   Controls laid out for a pad and a TV.
3. **Better in the hub (52in1)**: its volumes, a DualSense through its channel, clicks that work where the frame can't
   lock the mouse.
4. **Things to build on** (not in this update): `E.DualSense` (the light bar for health or the wanted level, adaptive
   triggers for the revolver and the bow's draw, gyro aim) and `E.MGA` (scored music from my-game-audio, the "mix that
   someone has heard" `REPORT.md` asks for).
5. **Current again**: the next update starts at v0.108.11, not fifteen minor versions back, and the engine's docs
   (`docs/CONTROLS.md`, the API card, the guide) describe the code the game runs.

The costs: 160 KB more engine (about 3% on the single-file page); four hunks merged by hand; one or two full verify runs
of about an hour each.

## 4. Risks, and what catches each

| Risk | Caught by |
|---|---|
| Change 10 lost or broken in the new Controls screen | the marker check (§6); in a browser with touch: tap a binding, tap it again, "Not changed." |
| Determinism: changes 6 and 7 must survive; input's timing moved | `story`: both endings, twice, the same hashes |
| Holds under slow motion (D105) | `systems` S1, S4, S9 |
| The new Settings and Controls | `systems` S14 (prompts, rebinding), `shapes` (four window shapes and a phone), `lines` (every word a line, in three test languages) |
| Pointer lock and the first click | `systems` S3, `modes` (the bots), `perf`'s soak |
| A bigger engine | `perf`: boot to the title ≤ 10 s, a step ≤ 3 ms, ≤ 300 draw calls, ≤ 500k triangles |
| The hub's own checks | `catalogue` and `sessions`, which need `hubkit/ai-hub/` (§5, step 6) |

## 5. Steps

Work on a branch, at the repo root unless a step says otherwise.

**0. Baseline.** `npm ci && npm test` (56 tests pass). Read `ENGINE-CHANGES.md` whole.

**1. The engine at the target**, cloned beside this repo (it is public):

```bash
git clone https://github.com/michaelcrosato/my-3d2dge ../my-3d2dge
ENG=../my-3d2dge
git -C $ENG cat-file -e 4e9e0fb && git -C $ENG cat-file -e d033d37 && git -C $ENG show d033d37:package.json | grep '"version"'
```

If `main` has moved past v0.108.11, still use `d033d37`, which this review covers, and name the newer version in the
report.

**2. The handoff's files**, all 167 of them but `package.json` and the two engines, over the repo (they replace files
identical to v0.93.0's and add 12; the game's `package.json` and lockfile stay, and pin the same Playwright, 1.63.0):

```bash
git -C $ENG archive d033d37 dist/handoff | tar -x --strip-components=2 \
  --exclude=dist/handoff/package.json --exclude=dist/handoff/my-3d2dge.js --exclude=dist/handoff/my-3d2dge-3d.js
```

**3. The two engines, merged.** The game's file is "ours" and is edited in place; the exit code counts the conflicts:

```bash
T=$(mktemp -d)
for f in my-3d2dge.js my-3d2dge-3d.js; do
  git -C $ENG show 4e9e0fb:dist/handoff/$f > $T/base-$f
  git -C $ENG show d033d37:dist/handoff/$f > $T/theirs-$f
  git merge-file -L game -L v0.93.0 -L v0.108.11 $f $T/base-$f $T/theirs-$f; echo "$f: $? conflicts"
done
```

Expect 3, then 1. Resolve them as §1's table says. Then: no `<<<<<<<` is left; `node --check my-3d2dge.js && node
--check my-3d2dge-3d.js` passes; both files' first lines say v0.108.11; the marker check (§6) says 10 of 10.

**4. `ENGINE-CHANGES.md`.** Its title names the new base, v0.108.11, commit `d033d37`; each entry's "where" gets its new
place; change 10 says it was redone on the tabbed Controls screen. Any further engine edit the update needs is a new
numbered entry: the file, what, why, where.

**5. The game's side**, only what the update calls for: `map: ['KeyM', 'Pad8', 'Pad17']` in `drover/input.js`, then
whatever the checks below turn up. Fix the cause in the game; never the check.

**6. Check.** `npm test`, then `npm run verify:quick`, then the full `npm run verify`, about an hour (`story` alone is
26 minutes). Fix causes and run again. If `story`'s hashes differ, that is determinism: trace the two runs to their
first difference before changing code (`REPORT.md` §3 tells how the last three causes were found).

`catalogue` and `sessions` need `hubkit/ai-hub/`, a sparse clone of `github.com/michaelcrosato/ai-hub` at `723aeb3`
(`lib/hub` and `scripts`; `hubkit/README.md`), which git ignores. Without it, run the other nine,
`node build/verify.mjs --only unit,systems,story,modes,perf,lines,shapes,ip,covers`, and say that the two weren't run
and why.

**7. The single file.** `npm run single`, then open `drovers-debt.html` from disk in headless Chromium: the title, Enter
into the Story, no page errors; Settings → Sound → Calibrate → Cancel throws nothing.

**8. Record and ship.** A line in `PROGRESS.md`. Commit in steps: the handoff's files; the engines with
`ENGINE-CHANGES.md`; the game's changes; the evidence the verify wrote and the rebuilt `drovers-debt.html`. Push the
branch; the owner merges.

## 6. Done when

- `my-3d2dge.js` and `my-3d2dge-3d.js` say v0.108.11 on their first lines, and the identity check prints
  `handoff files identical: 167 of 167`.
- The marker check prints `ENGINE-CHANGES present: 10 of 10`, with no line saying `localStorage.clear()` is back.
- `ENGINE-CHANGES.md` names v0.108.11 and `d033d37`.
- `npm test` passes, and `npm run verify` ends in `VERIFY: ALL PASS (11/11)`; or, without `hubkit/ai-hub/`, the
  nine-stage run ends in `VERIFY: PASS (9/9, partial)` and the report names the two stages not run.
- `drovers-debt.html` is rebuilt and boots from disk with no page errors, Calibrate's Cancel included.
- The tree is clean and the branch is pushed.

The identity check (at the repo root, `ENG` set):

```bash
n=0; same=0
for f in $(git -C $ENG ls-tree -r --name-only d033d37 dist/handoff | sed 's#^dist/handoff/##'); do
  case $f in package.json|my-3d2dge.js|my-3d2dge-3d.js) continue;; esac
  n=$((n+1)); git -C $ENG show d033d37:dist/handoff/$f | cmp -s - "$f" && same=$((same+1)) || echo "differs: $f"
done; echo "handoff files identical: $same of $n"
```

The marker check: each change by a line it put in the engine. It prints 10 of 10 on the repo today and 0 of 10 on stock
v0.108.11.

```bash
ok=0
c() { if grep -qF -- "$3" "$2"; then ok=$((ok+1)); s=present; else s=MISSING; fi; printf '%-3s %-8s %-16s %s\n' "$1" "$s" "$2" "$3"; }
c 1  my-3d2dge.js    '/^(my3d2dge:|lang:)/.test(k)'
c 2  my-3d2dge.js    "ENG('note.pad_lost_player'"
c 3  my-3d2dge-3d.js 'setSky(o = {})'
c 4  my-3d2dge-3d.js 'BackSide, fog: true'
c 5  my-3d2dge-3d.js 'OUTLINE_PPM.div(pos.w)'
c 6  my-3d2dge-3d.js 'Math.fround(this.def.height('
c 7  my-3d2dge-3d.js 'o.physics === false'
c 8  my-3d2dge-3d.js 'performance.now() - lockedAt < 150'
c 9  my-3d2dge.js    'o.needNotice !== false'
c 10 my-3d2dge.js    "'engine.controls.press_key_tap'"
grep -qF 'localStorage.clear()' my-3d2dge.js && echo "    change 1 undone: localStorage.clear() is back"
echo "ENGINE-CHANGES present: $ok of 10"
```

Change 10's marker is its line, which the redone code must keep using; its behaviour is the touch check in §4.

## 7. Decisions for the owner

1. **The title's version.** The title prints `E.version`, the engine's: after the update it reads "Version 0.108.11"
   while `package.json` says 0.93.0. The plan leaves it; the alternative is a version of the game's own.
2. **Send the ten changes upstream** to my-3d2dge. Changes 6 and 7 are the determinism `REPORT.md` asks the engine for,
   change 1 is a catalogue rule every hub game meets, 4 and 5 help every 3D game. Once the engine has them, the next
   update is a copy with no merge.
3. **Next, on top of the update**: the DualSense (`E.DualSense`), the controls standard's playbook for a game
   (`docs/CONTROLS-PLAYBOOK.md`), scored music (`E.MGA`).

## 8. Effort

About two to three hours of wall clock, most of it full verify runs. Recommended effort: **xhigh**. The merge itself
is small and mapped out above, but the run is unattended, change 10 has to be rewritten on a screen it was not written
for, and the gate is a determinism check whose failures took hours to trace the first time; with an hour a verify run,
a wrong guess costs an hour. `high` is the cheaper choice for a run someone watches.

## 9. The /goal that runs this plan

Set the effort first (`/effort xhigh`), use auto mode so the turns run unattended (a goal does not change the
permission mode), then paste this after `/goal ` (2391 characters; the limit is 4,000). A goal is judged after each turn
from the conversation alone, so it asks for the proof lines to be quoted, and it ends on a `BLOCKED:` report too.

```text
Update Drover's Debt from my-3D2dge v0.93.0 to v0.108.11 (engine commit d033d37) by following ENGINE-UPDATE-PLAN.md at the repo root, step by step; if that file is missing, stop and say so. Carry all ten changes in ENGINE-CHANGES.md forward, and change no game behaviour beyond what the plan calls for.

The goal is met when your final report quotes these lines, each from a command run after your last change:
1. The plan's identity check: "handoff files identical: 167 of 167"; and the first lines of my-3d2dge.js and my-3d2dge-3d.js, both naming v0.108.11.
2. The plan's marker check: "ENGINE-CHANGES present: 10 of 10", with no line saying localStorage.clear() is back; and ENGINE-CHANGES.md's title naming v0.108.11 and d033d37.
3. npm test: "# fail 0".
4. npm run verify: "VERIFY: ALL PASS (11/11)". Only if hubkit/ai-hub/ (a sparse clone of michaelcrosato/ai-hub at 723aeb3) can't be obtained: node build/verify.mjs --only unit,systems,story,modes,perf,lines,shapes,ip,covers ending in "VERIFY: PASS (9/9, partial)", plus one sentence on why catalogue and sessions weren't run.
5. After npm run single, drovers-debt.html opened from disk in headless Chromium: the title reached, Enter starting the Story, Settings > Sound > Calibrate > Cancel throwing nothing, and no page errors.
6. Change 10 in a touch-emulated page: a Controls binding chosen by a tap, then tapped again, shows "Not changed."
7. git status -sb: a clean tree, the work committed in the plan's steps on a branch other than main, and pushed.

Rules:
- Merge the two engines with git merge-file as the plan's step 3 does, and resolve the four conflicts as its section 1 table says. Never replace an engine file the game modified wholesale.
- Any engine edit beyond the ten is a new numbered entry in ENGINE-CHANGES.md: the file, what, why, where.
- Never skip, weaken or delete a test, a verify stage or a check, and never edit evidence by hand: fix the cause.
- If the story stage's hashes differ, trace the two runs to their first difference before changing any code.
- Don't merge into main or open a pull request.

Stop early only when blocked: after three full verify runs that still fail, or on a blocker only the owner can clear (access, a design decision). Then your final report starts with "BLOCKED:" and says what passes, what fails, the cause found so far and the next step; that report also ends the goal.
```
