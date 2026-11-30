# TOUCH-PLAN: touch controls done right (Drover's Debt 0.96.0)

**Done in 0.96.0** (`PROGRESS.md` decision 119), the smallest phones finished in 0.96.1 (decision 120), what was left open
closed in 0.96.2 (decision 121): §10 says what was built and how it measures.

The plan to bring Drover's Debt up to the brief below on phones. 0.95.0 (decision 118) made the game playable by
touch on top of the engine's stock touch buttons. This plan rebuilds that layer from the ground up. It keeps the
engine's plumbing, and gameplay code stays shared with the pad and the keys.

`plan.md` is the original build plan, so this file has its own name, like `ENGINE-UPDATE-PLAN.md` and
`52IN1-PLAN.md`.

## 0. The brief

> Tertiary: Touch-only devices. Design the game for touch on a phone, played in both portrait (9:16) and landscape
> (16:9). Redesign the mobile UI from the ground up if needed for the best experience. Touch is an add-on and must not
> influence the way the game is played on gamepad or mouse/keyboard.
> - Allow players to swipe away temporary dialogue, notifications, and menus.
> - Use multitouch support.
> - Use contact/context-sensitive pop-up actions where needed.
> - Use assists to make up for the limits of touch controls: automate common, low-skill actions that are simple to
>   code. [...] If the automation is complicated to implement it is probably something that shouldn't be automated.

The brief is the engine's own controls standard, word for word. See my-3D2dge `docs/CONTROLS.md`: clause 7, the
touch rows of its table, and the assists column. `docs/CONTROLS-TOUCH.md` holds its lessons.

## 1. The decision: rebuild the touch layer, keep the plumbing

**Scrapped:**
- the stock-button layer in `drover/ui/touch.js` (`input.touchButtons`, `touchSet`, the upright packing);
- the generic USE button;
- the bottom prompt chips;
- talking and horse care needing AIM on touch;
- text-only labels.

**Kept (the engine's, unchanged):**
- the floating move stick (`input.stick`, the left half);
- the look drag (`input.look()`);
- the Touch settings group (buttons Automatic/Always/Hidden, size, opacity, side, Touch assists);
- press plumbing: `input.bindButtons(root)` wires `[data-act]` elements, one finger each;
- `input.assist`, `E.assist`, `input.swipeOn(el, fn)`, `input.clicked()`;
- every action name (`Act:fire` and the rest), so play code reads the same controls whatever device made them.

**Kept from 0.95.0:**
- AIM as a tap toggle, lit while on;
- the wheel taking a tapped weapon;
- Map, Satchel and Journal in the pause menu;
- panel hints that stay in view;
- the run at the stick's rim;
- the aim assist while aiming;
- the round's JUMP;
- the boot screen in the game's own words.

**Why rebuild:** the engine's layouts (row, grid, arc) cannot give each button a fixed slot.
- A row closes up round a hidden button.
- A grid leaves holes.
- 0.95.0's packing moves buttons under the thumb (T2).

A phone's screen is one design: controls, HUD, prompts and camera are laid out together for each orientation. Only the
game can own that design.

## 2. Audit of 0.95.0 (2026-11-29)

Run with `node build/touch-audit.mjs`: real touches through CDP on a Pixel 7 (412 × 915 CSS px, both ways) and an
iPhone SE (320 × 568, upright). It writes a screenshot and measurements per state to `tmp/touch-audit/`.

| # | Issue | Evidence |
|---|---|---|
| T1 | **Portrait is a tunnel.** The chase camera keeps its 62° vertical field of view, so upright the horizontal field is 33° (Pixel 7) or 37° (SE). On its side it is 101°. Upright you see Jo's back and little else. | `hfov` in the report, every upright state |
| T2 | **Buttons move under the thumb.** Upright, the packing slides buttons as others come and go; on its side the row closes up. Reproduced: a tap on WEAPON opens the wheel, every other button hides, and WEAPON slides into FIRE's slot. A second tap where WEAPON was lands on nothing, so WEAPON cannot close the wheel. USE popping in shifts SIGN, WHISTLE and FIGHT. | the wheel test (5 taps, wheel still open); `wheel` state rects |
| T3 | **The stick's half is invaded.** On its side SIGN, WHISTLE and FIGHT sit at x 259–465 of 839, in the left half. Upright, the prompt chips (Greet, Antagonize) stand bottom-left above the radar, where the left thumb lands to steer: a stray press antagonizes someone. | `buttonsInLeftHalf`; `se-up-focus-person.png` |
| T4 | **Talking needs AIM.** Beside Hattie nothing is offered. Only AIM, then a chip, talks. The tutorial says "aim at them with AIM, then USE". Horse care works the same way. | `near-person` (no prompts) |
| T5 | **Two ways to do one thing.** The USE button and the prompt chip both act. On its side the chip sits mid-screen, far from either thumb. | `riding`, `focus-person` |
| T6 | **The portrait HUD collides.** The objective box and the money box overlap in every upright state on both phones. The note under the objective runs beneath the money box, and the objective wraps to 3–4 lines. | `objective×money` in every upright state |
| T7 | **Panels are not thumb-sized.** Satchel, map and journal rows are 28 px tall. The Close and Use hints are 17–18 px, written as keyboard chips (CONFIRM, CANCEL) on a phone. | `small` list |
| T8 | **Nothing temporary swipes away.** Panels, subtitles, notes, the wheel and the results card don't; only the engine's own toasts do. | code: no `swipe` in `drover/` |
| T9 | **The upright stack is too tall.** Six rows (412 px) climb the right edge and cover whoever you face (SE: from y 212 of 568). The look drag is left with the top-right corner. | `se-up-*` |
| T10 | **The radar sits under the left thumb** (bottom-left). It is covered by the floating stick and does nothing when tapped. | screenshots |
| T11 | **The assists are thin.** There is aim help while aiming and a run at the rim, but no auto-fire, auto-reload or auto-punch. Keeping the horse's pace takes repeated SPUR taps; holding SPUR cruises, but nothing says so. | `play/control.js`, `play/horse.js` |
| T12 | **Labels are words in 62 px circles.** WHISTLE and WEAPON fill the circle; a longer translation is clipped at eight characters. | screenshots |
| T13 | **Rounds give no aim help.** A round's FIRE shoots straight ahead (a 0.4 rad cone), and steering the rider onto the outlaw by stick is coarse. | `modes/moment.js`, `showdown.js` |

These already work and stay: the stick, look and buttons with several fingers at once; the AIM toggle; the title's
44 px entries; the pause menu's entries; a tap on a wheel weapon; prompts that can be held (searching, calming).

## 3. Principles (the bar every change meets)

- **P1. Touch is an add-on.**
  - Every touch path is gated on `input.lastDevice === 'touch'` (layout, contact) or `input.assist` (assists).
  - With keys, a mouse or a pad, the game plays and looks exactly as in 0.95.0. The systems, story and modes proofs
    (pad and keys) pass unchanged, the story's state hash included.
- **P2. Two thumbs, two jobs.**
  - The left thumb moves: the stick's zone is the left half (the right with the left hand), below the middle upright and
    below the top 45% on its side, where a resting thumb sits. Nothing else interactive stands there.
  - The right thumb looks and acts: the look drag covers the right half wherever no control is, plus the upper screen
    upright.
- **P3. Nothing moves under a thumb.**
  - Every control has a fixed slot per orientation. A button that comes and goes appears and disappears in its own slot.
  - A slot may change its function only between states that never happen together (gun out: RELOAD; gun away: FIGHT),
    and never while it is pressed.
- **P4. Taps act as the finger lifts.** That covers pills, menus, rows and targets, so a swipe that begins on one presses
  nothing. Game buttons (FIRE, JUMP, AIM) act on press, as now.
- **P5. Sizes.** Every target is at least 44 × 44 CSS px, on every phone, held either way. FIRE is about 72 px; the core
  buttons 58–64; situational ones 48–52. All scale with Settings, Touch, Button size.
- **P6. Pictograms with one word.** Inked SVG icons in the HUD's own style (`ui/hud.js` ICONS), each with its word under
  it (the existing `action.*` lines) and as its aria-label.
- **P7. Contact first.**
  - Tap what you see to act on it (a person, Juniper, a kill, a name tag).
  - Being close to something offers its action.
  - Verbs pop up as pills by the right thumb.
- **P8. Everything temporary swipes away.**
- **P9. Assists are simple, gated, honest.**
  - They make only the controls a player could have made (`c.fire`, `c.reload`, `c.melee`, `c.sprint`).
  - They never shoot or strike anyone who isn't already fighting Jo.
  - In a game night's rounds they help aim only.
- **P10. Every word is a line** (Languages v1). New words are few and are translated once, on 52in1, at the end.

## 4. Design

### 4.1 The screen in each orientation

A unit `u` is Settings, Touch, Button size (default 62 CSS px). Anchors are inside the safe area
(`env(safe-area-inset-*)`). The left-hand setting mirrors everything: stick right, cluster left.

**On its side (16:9; 667 × 375 up to 932 × 430):**
- **Top band (≤ 64 px):**
  - top-left: the objective, two lines at most (ellipsis; a tap opens the journal) and the note under it;
  - top-right: the engine's menu button, then money and time, and the debt line under them;
  - the radar (about 84 px) and the vitals rings under the money, top-right; a tap on the radar opens the map.
- **The stick's zone:** the left half below the top band.
- **The action cluster:** an arc round FIRE in the bottom-right. Positions are relative to FIRE's centre.

| Slot | Action | Size | Position |
|---|---|---|---|
| F | FIRE | 1.2u | corner, about 0.85u from the right and bottom |
| A | AIM | u | left of F |
| J | JUMP | u | above F |
| R | RUN, or SPUR in the saddle | 0.9u | diagonal between A and J |
| W | WEAPON | 0.8u | left of A |
| X | RELOAD with a gun out, FIGHT with none (exclusive) | 0.8u | above W |
| Y | HUSH while aiming, CAMERA in the saddle, SIGN on a trail or near game (by that priority, so one at a time) | 0.8u | above R |
| Z | WHISTLE, on foot with Juniper not beside her | 0.8u | above J |

- **Pills** (the context actions, §4.2):
  - a right-aligned column above the cluster: the main verb big (≥ 52 px tall, at the bottom, nearest the thumb), at
    most two more above it (≥ 44 px); one that would stand over the HUD gives way, the last first;
  - where the screen is too short for that (375 px), they stand left of the cluster, bottom-aligned with J, still in
    the right half.
- **Subtitles:** top-centre under the band, never over the cluster.

**Upright (9:16; 320 × 568 up to 430 × 932):**
- **Top band (≤ 92 px):**
  - row 1: the objective, one line ellipsized (a tap opens the journal), and the menu button;
  - row 2: money · time · debt, compact;
  - the radar (72 px) and the rings under the band at the right; a tap opens the map.
- **The stick's zone:** the left half below the band.
- **The action cluster:** a compact block in the bottom-right quarter, fixed slots, no packing:
  - bottom row, from the corner: F, then A;
  - the row above: J over F, R over A;
  - a row of the small situational slots above that: Y, X, Z, W, each in its own place.
  - The block never crosses the vertical middle line. On a 320 px phone `u` is clamped so it fits (W/2 − 16 px for
    two columns).
- **Pills:** right-aligned above the cluster, at most 50% of the width (two lines allowed), so they never stand in the
  stick's zone; as wide as the screen where they stand wholly above it (a small phone, whose cluster reaches the middle).
- **Subtitles:** a box under the band, full width.
- **Camera:** see §4.6.

### 4.2 Contact and context actions (T3, T4, T5)

- **Pills replace the prompts and the USE button on touch.**
  - Each pill shows its verb and a small key chip: the chip uses `{key:...}`'s touch word, so the lines still read
    true.
  - Holding a pill holds its action; the pill fills like today's bar.
  - The main pill is the nearest interaction: mount, get down, shop, search, skin, tie, sleep, give.
  - A pill acts as the finger lifts (P4).
  - Desktop and pad keep today's prompts.
- **Close to someone (touch only).** On foot, the nearest person within 3 m in front (±60° of Jo's facing) offers
  their verbs as pills of their own, beside whatever the place offers (the counter's Buy, the fire's Eat): Greet
  (Defuse if squared up), Antagonize, Rob with a gun out, an encounter's own two.
  - `play/control.js` (`nearPerson`, `personVerbs`); a pill's tap sets the verb for the next step (`touchTalk`).
  - The pad's and the keys' focus still needs aim.
- **Beside Juniper (touch only).** Within about 3 m: the main pill is "Mount Juniper" (hold: lead). A second pill,
  "Care" (one new line), shows her verbs as pills: Pat or Calm, Brush, Feed, Follow or Stay. These are today's horse
  focus verbs, opened without AIM.
- **Tap to target (contact).**
  - A tap on the look side (`input.clicked()`: lifted within 12 px) picks a target: the person, horse, animal or kill
    whose projected point (`world.project`) is nearest the tap, within about 48 CSS px and 15 m.
  - That target's verbs become pills until Jo walks off, about 6 s pass, or another tap clears them.
  - Name tags over heads (`.dd-focustag`, `.dd-marktag`) are tap targets too.
- **Hush by contact.** While Hush is on, a tap paints the foe nearest the tap, as the sweep does. Fire and release
  work as now.
- **The tutorial in touch's words.** Seven lines say "aim at them with {key:aim}" or "Hold {key:hush} … Sweep" (`m1.obj.greet`,
  `m1.obj.tend`, `m1.obj.tend_feed`, `m1.obj.tend_brush`, `m3.obj.sid`, `m2.hattie.hush`, `m3.hattie.hush`, and any
  other the audit finds). Each gets a `.touch` sibling ("walk up to them and tap Greet", "tap HUSH while you aim, then
  tap each of them"), chosen at runtime when the device is touch.

### 4.3 Swipe away (T8)

| Thing | How it goes | Where |
|---|---|---|
| Every Panel (satchel, shops, ledger, camp, map, journal, chapter panes, credits) | a flick down or sideways closes it; rows ≥ 44 px on touch; the hints become thumb-sized buttons with words ("Use", "Close"), not keyboard chips | `ui/panel.js` (`input.swipeOn(this.el, …)`), `ui/page.css` under a `.dd-touch` body class |
| Subtitles and notes | a flick takes them away for their time | `ui/hud.js` |
| The weapon wheel | a flick toward a weapon takes it, a flick off it or WEAPON again closes it, a tap takes one (as now) | `ui/wheel.js`, `play/player.js` (`point()` already takes a vector) |
| The results card (alone) | a flick goes back to the title, after 0.4 s | `ui/hud.js` results |
| The journal's pages, the map | the panel's flick; the map's places stay rows | as panels |

### 4.4 Multitouch

- The stick, the look drag and the buttons each take a finger at once (the engine already does this).
- **Drag from FIRE.** A finger on FIRE that moves more than 12 px also turns the view while firing, as mobile
  shooters do. This is in our layer: the FIRE element's `pointermove`, fed in with the look.
- A held pill (searching, calming) works while another finger looks.
- AIM stays toggled while one finger looks and another fires.
- Optional, only if it is a few lines: pinch to zoom the map's picture.

### 4.5 Assists (T11, T13)

All of these sit behind `input.assist`. They never run on a pad or with keys.

| Assist | When | Never | Where |
|---|---|---|---|
| Aim help (exists) | AIM on: the view eases onto a target within 3° | — | `play/player.js` `assist` |
| Auto-fire | AIM on, a gun loaded (not the bow), the reticle's ray on a **hostile** within the gun's range: a Gunman whose `state === 'combat'`, alive, not surrendered or tied. It fires at the gun's own rate. | townsfolk, horses, animals, the surrendered, anyone not fighting Jo | `play/player.js` after the ray (`aimHit`) |
| Auto-reload | the magazine empty, rounds left, not firing | — | `play/control.js` (`c.reload`) |
| Auto-punch | on foot, no gun out, a townsperson in a fistfight with Jo (`fight > 0`) or a hostile Gunman within melee reach in front: the basic punch at its own rate | anyone else | `play/control.js` (`c.melee`) |
| Saddle cruise | in the saddle, the stick at its rim holds the spur (a canter, as holding SPUR or Shift does); SPUR taps still gallop | — | `play/control.js` (`c.sprint`) |
| Run at the rim (exists) | on foot, the stick at its rim, not aiming | — | `play/control.js` |
| Rounds: aim help | FIRE turns the rider onto the nearest live foe within 35° before the shot (the shot's cone stays the game's) | auto-fire in rounds (others race your time) | `modes/stage.js` |

**Not automated** (complicated, or the skill itself): Hush (contact paints instead), the bow's draw, horse tricks,
stealth, skinning, hunting shots, choosing who to rob.

### 4.6 The camera upright (T1)

- With an aspect below 1, the chase camera widens its vertical field of view and pulls back and up a little. The aim
  zoom keeps its ratio.
- **Target:** on foot, at least 45° of horizontal view on a 9:19.5 phone (today 33°). A vertical field of view near
  82° with the camera about 1.2 × further back does it.
- The landscape picture does not change (P1); neither do the desktop and the pad.
- Where: `play/camera.js` `follow` (it already has the `narrow` factor), given the aspect.

### 4.7 The HUD on touch (T6, T9, T10)

- A `dd-touch` class on `<body>` while the device is touch. Every touch rule hangs off it, and the desktop HUD's CSS is
  untouched.
- The top band per §4.1: the objective clipped, money compact, no overlaps.
- The radar and the rings move from the bottom-left to the top-right.
- The reticle, the focus tags and the hit marker stay where they are.
- The DOM is written only when something changes (no layout reads each frame beyond today's).

### 4.8 Settings

Our layer reads the engine's Touch group:

| Setting | Effect |
|---|---|
| Touch buttons: Automatic | show on a touch screen |
| Touch buttons: Always | show everywhere |
| Touch buttons: Hidden | no layer; the stick and the look stay |
| Button size | scales `u` |
| Button opacity | applies to the layer |
| Side | mirrors the layout |
| Touch assists | gates §4.5 |

No new setting.

### 4.9 Lines

The buttons' words already exist as `action.*` (13 lines). New lines, about ten at most:
- `touch.care`;
- the `.touch` siblings of the tutorial lines (§4.2);
- the touch hint words, if `shop.close` and the like don't cover them.

Each has a note and `max` where it sits on a button. They are translated on 52in1 at the end (§8).

## 5. Where the code changes

| File | Change |
|---|---|
| `drover/ui/touch.js` | rewritten: the surface (DOM layer, slots per orientation, `bindButtons`, settings, mirroring, drag from FIRE); `storyTouch` and `stageTouch` set which slot shows what; pills |
| `drover/ui/icons.js` (new) | the pictograms |
| `drover/ui/hud.js`, `drover/ui/page.css` | the touch top band, radar position, subtitles, notes and swipes; desktop prompts kept for the pad and keys |
| `drover/play/control.js` | touch focus (proximity, tap target), auto-reload, auto-punch, saddle cruise, the run at the rim |
| `drover/play/player.js` | auto-fire, Hush by contact, the wheel's flick, aim help |
| `drover/play/camera.js` | the upright field of view and distance |
| `drover/ui/panel.js`, `ui/wheel.js`, `ui/map.js`, `ui/journal.js` | swipe to close, thumb-sized rows and hints on touch |
| `drover/modes/stage.js` | a round's slots and its aim help |
| `drover/main.js` | the scenes' `touch` option goes (our own layer); pause-menu entries stay |
| `drover/story/scene.js` | pills from the controls; the tutorial's touch lines |
| `drover/lines/core.lines.json` | the new lines |
| `build/stages/touch.mjs` (new), `build/verify.mjs` | the touch stage (§7); the shapes stage keeps its desktop shapes and couch views, and its phone part moves here |

No engine change is planned. If one turns out to be needed, it is change 12 in `ENGINE-CHANGES.md`, with its reason.

## 6. Phases (in order; each ends with its checks passing)

0. **The bar first.**
   - Write `build/stages/touch.mjs` (§7) and run it on 0.95.0: it should fail where the audit says.
   - Record the desktop HUD rectangles and screenshots (1280 × 720; title, story start, satchel) for the add-on proof.
1. **The surface:** layouts on its side and upright with fixed slots; pictograms; settings; mirroring; the touch top
   band; the radar moved; the upright camera.
2. **Contact and context:** pills; proximity focus; tap to target; Juniper's Care pills; Hush by contact; the
   tutorial's touch lines.
3. **Swipe away:** panels with thumb-sized rows and hints, subtitles, notes, the wheel's flick, the results card.
4. **Assists:** auto-fire, auto-reload, auto-punch, saddle cruise, a round's aim help.
5. **Multitouch polish:** drag from FIRE. Haptics only if simple (`navigator.vibrate` on a shot or a hit, gated on touch
   and Settings' vibration; the engine has none for phones).
6. **Verify, document, ship** (§7, §8): version 0.96.0, decision 119 in `PROGRESS.md`, the README's Play paragraph.

## 7. Acceptance: the touch stage

Phones: 320 × 568, 375 × 667, 390 × 844 and 412 × 915, each upright and on its side, `hasTouch`, real touches through CDP.
It runs on `package/`, like the other stages, and is added to `build/verify.mjs`'s `STAGES`.

**Invariants, in each state:** story start, beside a person, a tap-targeted person, beside Juniper, her Care pills, the
saddle, aiming, Hush, the wheel, satchel, map, journal, a subtitle with a note, a Mail Run, a quick draw.

- **I1.** Every interactive element is at least 44 × 44 CSS px.
- **I2.** No interactive element overlaps another or a HUD text box. No HUD box overlaps another. All stay inside
  the safe screen.
- **I3.** Nothing interactive stands in the stick's zone (P2: its half, below the middle upright and the top 45% on its
  side).
- **I4.** FIRE, AIM, JUMP, RUN and WEAPON have the same rectangles in every play state of an orientation, the wheel open
  included.
- **I5.** Upright, the horizontal field of view on foot is at least 45°. On its side the camera is as before (62° up and
  down).
- **I6.** No console errors.
- **I7.** The objective shows whole, never cut short by its line limit nor covered (added in 0.96.1).

**Flows, each with its outcome asserted:**
- **F1.** The title by a tap.
- **F2.** The stick walks at least 2 m. The look drag turns at least 0.3 rad. A drag from FIRE turns the view and fires.
- **F3.** Beside Hattie a Greet pill shows without AIM; a tap greets her (Standing rises).
- **F4.** A tap on Juniper on screen, then Care, then Brush: the brush note.
- **F5.** The Mount pill mounts her. The stick at its rim canters (gait 3) with no SPUR; a SPUR tap gallops.
- **F6.** A tap on AIM aims (lit).
  - With a hostile Gunman in combat ahead, auto-fire hits him.
  - With Touch assists off it fires nothing.
  - It never fires with a townsperson under the reticle.
- **F7.** An empty magazine reloads by itself.
- **F8.** In a fistfight the auto-punch lands.
- **F9.** Hush: two taps paint two foes; the release fires at both.
- **F10.** WEAPON opens the wheel; a flick toward a weapon takes it; WEAPON closes it.
- **F11.**
  - Satchel and journal open from the pause menu, the map from the radar or the menu.
  - Rows are at least 44 px.
  - A flick closes each.
- **F12.** A subtitle and a note flick away.
- **F13.** Rounds:
  - a Mail Run by stick, rim cruise, SPUR and JUMP rides at least 20 m;
  - in a quick draw, FIRE turns onto the outlaw and the round is won;
  - the results card flicks back to the title.
- **F14.** With the left hand set, the layout mirrors and I1–I4 hold. With Touch buttons: Hidden, no layer shows and
  the stick and look still work.

**Touch is an add-on:**
- **A1.** The systems, story and modes stages pass as before, with the story's state hash unchanged.
- **A2.** The desktop screenshots and HUD rectangles from phase 0 are unchanged, and no touch DOM exists without touch.
- **A3.** A pad's prompts read as before.

**Then:**
- the full verify: 12 of 12 stages (the 11 plus touch);
- a look at `tmp/touch-audit/` screenshots, both phones, both ways, for anything the invariants can't judge
  (legibility, what the camera shows).

## 8. Shipping

**dovers-debt:**
- version 0.96.0;
- `PROGRESS.md` decision 119 (and cut-list rows if any);
- `.github/README.md`;
- `npm run single`;
- commit on `claude/brave-davinci-m1jtbz`, push, and fast-forward `main` to it.

**52in1:** its `CLAUDE.md` rules; the same in-place way as 0.95.0 (52in1's commit 691bb92f).
- Replace `games/DroversDebt-…-20261129-021312/` with the new package's folder, under the same name. That keeps its
  slug, votes, date and covers.
- Carry its game-translations block, dropping only the lines the build no longer has.
- Translate only the new lines with Sonnet 5.5 at medium effort, in all 79 languages: `--langs` from the block's own
  codes, since the default is the nine first.
- If `hub:controls` changes, run `--catalogue` with the slug.
- Add an `import-registry.json` record: raw = the package, output = the folder after translating.
- Add a **Phones:** line in `PATCH-NOTES.md`.
- Checks:
  - catalogue-check: its only ✗ may be the name the wall already has;
  - check-pages;
  - `node --test` on Node 24;
  - `hub-check` (20 runs), `--settings` and `--lines`.
- Push `main`.
- Watch the "Workers Builds" check.
- Load the live page on an emulated phone, held both ways.

## 9. Risks and limits

- **The stick's zone is the engine's: the whole left half.** Upright, the left half above the cluster stays the stick's
  too. Look is the right half plus anything above the cluster on the right. That is enough, and we keep the engine
  unchanged.
- **What counts as hostile** is kept narrow: Gunmen in combat, and townsfolk in a fistfight with Jo. Wolves and bears
  stay manual unless they already carry an attacking state.
- **Fairness in game nights.** A round's assists only turn the rider toward a foe; nothing shoots by itself there.
- **Performance.** The layer writes the DOM on change only. The perf stage must stay within its limits.
- **Not in scope:** couch co-op by touch (it needs pads), gyro aim on phones, voice.
- **Translation follows 52in1's rule:** translated once, never reviewed for quality.

## 10. As built (0.96.0)

What was built, where it departs from §4, and how it measures. `PROGRESS.md` decision 119 is the record.

**The surface** (`ui/touch.js`, `ui/icons.js`):
- Our own layer (`#dd-touch`) in place of the engine's stock buttons, wired with `input.bindButtons`. Eight fixed slots
  per orientation (F, A, J, R, W, X, Y, Z as §4.1), each button an inked pictogram with its `action.*` word under it.
- `u` comes from Button size and is clamped so the block stays right of the middle: on a 320 px phone upright FIRE is
  71 px and the small slots 47 px; nothing is under 44.
- Left hand mirrors it; Button opacity applies to the layer; Hidden shows none while the stick and the look still work.
- No slot packs or slides. A slot shows or hides; X is RELOAD with a gun out and FIGHT with none; Y is HUSH, CAMERA or
  SIGN by that priority.

**Pills** (§4.2, departing in their shape):
- A row that wraps from the corner upward (the main pill nearest the thumb), at most four, above the cluster and in
  its half. Where they stand wholly above the stick's zone (a small phone upright) they may use the full width, their
  foot on the stick's line.
- On the smallest phones (upright where the buttons reach the middle, on their side under 380 px tall) they are
  compact: 44 px (the main 48), their key chip dropped, at most 70% of the row, so two share a row; Juniper's Care
  stands next to her Mount (0.96.1). On their side their row may reach the middle of the screen, so a verb's pair
  fits beside it (Greet and Antagonize beside Hattie); the words said keep their room, and a pill over them waits
  (0.96.2).
- A pill acts as the finger lifts; a hold pill (searching, calming) presses on touch and fills; a finger that strays
  more than 12 px cancels.
- A pill that would stand over a HUD box or the menu's corner hides, the last first, the rest measured again after
  each (they close up). The main pill never hides; the HUD gives way to it (below).

**The HUD on touch** (§4.7, departing upright):
- On its side: the objective top-left with the radar and rings under it, money top-right beside the menu, subtitles
  and notes centred between the radar and the pills.
- Upright: the objective in the top row with the menu; the radar and rings under it **at the left** (not the right:
  at 320 px the right column is the pills' and the cluster's); the money beside the radar, wrapping in what room is
  left; subtitles, then notes, full width under them.
- A note stands under the words said as one box with them, or in their place. Where it has no room, over the main
  pill or in the stick's half, it waits with its seconds and shows when the words said go (0.96.1; 0.96.0 put it in
  the objective's place). Words said long enough to reach the stick's half let the thumb through there.
- The objective takes four lines upright and three on its side on the smallest phones, so the longest (113
  characters) shows whole; the radar block there is compact (a 56 px radar, its rings sized rather than scaled, since
  a scaled box keeps its room), and on its side the radar moves down under a third line, still above the stick's half.
- A tap on the radar opens the map, on the objective the journal; both act on lift.

**Contact, swipes, assists, multitouch:** as §4.2–§4.5. Close to someone is 3 m within 60° of Jo's facing; a tapped
target holds 6 s within 12 m; Hush paints the foe nearest a tap. Saddle cruise asks for a canter (gait 3) when the
horse is slower, since cruising alone only keeps a pace. A round's aim help turns the rider within 35° and 60 m.
Haptics are a `navigator.vibrate` pulse on a hit or a kill (10–45 ms), on touch with Vibration above zero.

**The camera upright** (§4.6): the vertical field opens to `2·atan(tan 24° / aspect)` (at most 88°, never under 62°)
and the camera stands 1.15 × further back; aiming keeps the 48° ratio. On its side and on a desktop it is as before.

**Lines:** nine new, each with a note: `touch.care` (max 16), the seven tutorial `.touch` siblings of §4.2, and
`mode.results.back.touch` (the results card says it flicks away). `T()` picks an `id.touch` line when the last device
is touch.

**No engine change.** `ENGINE-CHANGES.md` has no change 12.

**How it measures:** the touch stage (§7), in the full verify on 0.96.0 (12 of 12 stages), on 0.96.1 and on 0.96.2 (12 of 12 again; `evidence/verify/last.txt`):
- the four phones held both ways, real touches through CDP: I1–I6 in 18 states each (I1–I7 on 0.96.1), F1–F14, A2 and A3, every one PASS;
- the view across upright 47–48° (31–33° on 0.95.0); on its side 94–106°, its 62° up and down as before;
- the stick walked 4.9–5.9 m in 1.4 s, the look turned 1.08 rad, a drag from FIRE 0.84 rad while it fired; the rim's gait 3
  and SPUR's 4; a Mail Run by touch rode 33–40 m and jumped;
- the add-on: the desktop at 1280 × 720 where the phase 0 baseline has it, with no touch layer and the keys' "E"; the
  systems stage's pad proof (S14) as before; the story's state hashes as 0.95.0's (A 3f2521cb, B c929e1a).
- The audit's screenshots, both phones both ways: one fix from them, the open wheel's top weapon under a subtitle on its
  side (words said and notes now wait under the wheel).

**Closed in 0.96.2** (what 0.96.1 left open, and one more found on the way):
- On the smallest phone on its side (568 × 320) one row of pills fits under the money and the menu; it may now reach
  the middle, so Greet and Antagonize show together beside Hattie (Antagonize waits only while words said need the
  room). Four pills at once there still take two rows, so beside Hattie and Juniper both it shows Mount and Care.
- Panels: where the rows scroll, the edge with more beyond it fades instead of cutting a row in half; on a phone on
  its side (under 420 px tall) the panel takes the height, 167 px of rows at 568 × 320 instead of 125; and the row
  under the pad's or the keys' cursor scrolls into view (it could leave the visible part of a long list, on a short
  desktop as well).
- Names over heads: the person in focus was also named by the objective's tag, two tags in one place; names that
  would cover each other now stand one above the other (the one in focus keeps its place, a lifted name loses its
  pointer), and an objective's name that would stand over the HUD's corners or a pill waits.
