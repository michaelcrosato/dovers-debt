# ENGINE-CHANGES — every change to the my-3D2dge handoff edition (v0.108.11, commit d033d37)

The ten changes were made on v0.93.0 (commit `4e9e0fb`) and carried onto v0.108.11 (commit `d033d37`) on 2026-11-28 by a
three-way merge (`ENGINE-UPDATE-PLAN.md`): none of them is in the engine upstream. Nine applied as they were; change 10
was redone on v0.107.0's tabbed Controls screen. Without them `my-3d2dge.js` and `my-3d2dge-3d.js` are v0.108.11's
handoff files byte for byte. Change 11 was made on v0.108.11 itself, on 2026-11-29 (decision 118).

Each entry: the file, what changed, why, and where: line numbers in v0.108.11 as carried ("Where in v0.108.11"),
and at the time of the change in v0.93.0 ("Where").

| # | File | What | Why | Where (v0.93.0) | Where in v0.108.11 |
|---|---|---|---|---|---|
| 1 | `my-3d2dge.js` | The session replay's storage restore no longer calls `localStorage.clear()`: it removes only the engine's own keys (`my3d2dge:*`, `lang:*`) before writing the recorded ones | Catalogue v1: a game shares the hub's storage and must never `clear()` it (catalogue-check flags the call) | section 6 (session recording), line 10834 | section 23 (SESSIONS), line 11428 |
| 2 | `my-3d2dge.js` | A second player's lost-controller notice was the English string "P2: CONTROLLER DISCONNECTED"; it is now the engine line `engine.note.pad_lost_player` ("Player {player}: controller disconnected") | Languages v1: every word a player reads is a line (a couch co-op player unplugging showed English in every language) | section 10j, the players' input hook (~line 4200); the engine's lines table (~line 1807) | section 10j, line 4506; the lines table (section 6b), line 2084 |
| 3 | `my-3d2dge-3d.js` | The dome sky's colours (top, horizon, ground, the sun's disc) and its haze are TSL uniforms instead of constants, and a new `world.setSky({ top, horizon, ground, sun, haze, fog, fogNear, fogFar, sunDir, sunColor, sunPower, ambient })` changes them, the fog's colour, the sun light and the hemisphere ambient at run time | S12 (a day of dawn, noon, golden hour, dusk and night, and rain) needs the sky to change; the constants were baked into the shader. The same shader, no new pipeline per change | `_dome` (section 9, ~line 2817); `setSky` (line 2839) | `_dome` (section 9), line 2848; `setSky`, line 2867 |

## 4. Outlines take the fog (`my-3d2dge-3d.js`, `outlineMat`)

Where in v0.108.11: `outlineMat`, line 464.

The ink outline's material was made with `fog: false`, so a far body faded into the fog while its outline stayed full
black: distant trees, bushes, horses and riders became black blobs (G5 look review, L03). The outline is now fogged like
everything else (`fog: true`); near the camera nothing changes.

## 5. Far outlines thin out (`my-3d2dge-3d.js`, `outlineMat`)

Where in v0.108.11: `OUTLINE_PPM` and `OUTLINE_FADE` just before `outlineMat` (lines 460-461), the thinning at line 470; the uniform set each frame at line 2975.

The inverted hull is pushed one game pixel outward whatever the distance, so a bush or a horse a few pixels across far
off became a ring of ink with nothing inside: black blobs along every horizon (G5 look review, L03, L29, L33). The push
now thins by how big things are on screen: full while a metre spans 22 pixels or more of the picture, nothing once it
spans 7 or fewer (a uniform set each frame: the projection's vertical scale × half the picture's height, divided by
the clip-space w). It first thinned by distance (90–170 m, then 40–110 m), but at the game's half-resolution picture a
man 50 m off is three pixels wide: G5 reviews 3 and 4 still found the line camp's guards and a herd drawn in ink only.

The hull's push was also one pixel times `cv.thick`, the cards' sprite scale (round(pixels per unit at the target / 1.5)):
with the camera's target a few metres off, as it is behind Jo, that was 2–3 pixels, so near things were drawn in fat ink
and a man thirty metres off was all ink (L01, L02, L33). The hull is now one pixel of the internal picture always; the
cards keep their scaled outline.

## 6. The terrain's height is the same number whichever chunks were made (`my-3d2dge-3d.js`, `Terrain.sample`)

Where in v0.108.11: `Terrain.sample`, line 922.

A terrain keeps each chunk's height samples, once made, in a `Float32Array`; for a chunk not yet made, `sample()` read
the height function itself, a 64-bit number, though its comment says "the same number". The two differ in the last
bits, and `ground()` reads samples on a chunk's shared edge from the neighbouring chunk, so the ground's height (and so
where a body stands, how it slides, every physics step after) depended on which chunks earlier code happened to make:
the title's scatter, a far mesh, a test that looked somewhere first. Found by the story stage (D3): two runs of the
story bot diverged in mission 2 when one page sat longer on the title, first by 0.004 units in a townsperson's step.
`sample()` now rounds the function's value as a made chunk stores it (`Math.fround`).

## 7. A world can step without its physics (`my-3d2dge-3d.js`, `World.step`)

Where in v0.108.11: `World.step`, line 2604, its `physics: false` at line 2612 (the manual's line, 122).

`world.step(dt, { physics: false })` moves the world's time and its cameras and leaves the physics alone: no
heightfields streamed, no heroes moved, no Rapier step. The title screen draws the basin behind its menu and stepped it
every frame, physics included, with nothing in it to move. Rapier's results depend on its history (its broad phase
reshapes its tree a little each step, which changes the order contacts are met), so the number of frames the title
had shown changed the chapter that followed: two story-bot runs diverged in mission 2, and a test that gave one page
600 extra empty `pw.step()` calls before New Game reproduced it. The title now steps with `physics: false`, so New Game
always starts from the same physics state (D3).

## 8. The first mouse move after taking the pointer lock is checked (`my-3d2dge-3d.js`, `mouseLook`)

Where in v0.108.11: `mouseLook`, lines 345 and 350. v0.107.0 added its own lines to the same `pointerlockchange` listener (`refused`, a click when the page may not lock the mouse) and a hook that lets the mouse go on a scene change; the listener keeps both.

When a page takes the pointer lock, Chromium can deliver, with the first `mousemove` after it, the pointer's whole jump
from where it was before the lock as `movementX` / `movementY`. The camera turned by it: playtesters and the polish
reviewer saw the view swing a quarter turn and tip up at the sky after their first right-click (a 640-pixel jump times
0.0024 rad per pixel is the 1.54 rad measured). Within 150 ms of the lock changing, a move of more than 120 pixels in
one event is ignored; a hand moving the mouse is unaffected.

## 9. A game made with `touch: 'never'` can keep the engine's notice off (`my-3d2dge.js`, `_cornerSync`)

Where in v0.108.11: `_cornerSync`, line 3259.

`touch: 'never'` does two things: no touch controls and no Touch settings, and, on a device with touch alone, the
engine's own notice ("Controller or keyboard required") over the whole page. The notice is opaque, its words are not
lines (a translation never reaches them), and it hides the title and the attract mode's demos, which a phone's visitor
should still be able to watch. With `needNotice: false` beside `touch: 'never'` the engine leaves the notice to the game:
Drover's Debt says it on its title, in its demo's banner and over a session round, in its own lines
(`drover/ui/devices.js`). Since 0.95.0 (decision 118) the game plays by touch and uses neither option; the change stays in
the engine, harmless, for a game that does.

## 10. A key binding chosen by a tap can be cancelled by a tap (`my-3d2dge.js`, the controls screen and `_capStart`)

Where in v0.108.11: the Controls screen's binding button (section 21d, line 10501), `_capStart` (line 10510) and the two lines
(section 6b, line 2078). Redone on v0.107.0's Controls screen, which became a tab a device (keyboard and mouse,
controller) with one binding button a row: the button notes the pointer type as it is pressed; a touch tap on the
binding being captured ends it with "Not changed." (`controls.not_changed`), any other press starts it, telling
`_capStart` whether a tap chose it; `_capStart` keeps v0.107.0's new fields (`cr`, `crOld`) beside the tap's hint.

Choosing a binding on the controls screen waits for the new key or button and says "(Escape cancels)" or "(Start
cancels)". On a phone, which has neither, the wait could only be left by leaving the screen, and the hint named a key the
visitor did not have. Drover's Debt shows a phone its settings and controls (as reference until a keyboard or controller
is connected), so a visitor could reach this. Now a binding chosen by a tap says "(tap it again to cancel)" (new lines
`engine.controls.press_key_tap`, `engine.controls.press_pad_tap`) and a second tap on it cancels ("Not changed."). A
click or a key chooses as before, and a key or button still binds.

## 11. The boot screen's last moment keeps the game's own words (`my-3d2dge.js`, the boot's `next`)

Where in v0.108.11: the boot's step loop in `Game.boot`, line 3455.

After its last step the boot screen said "Warming up · 4 / 4" while the first scene started: English written into the
engine, which no translation reaches, so 52in1's `hub-check --lines` found it plain in its test language (en-XA). Now
that moment keeps the last step's own label ("Mixing the paint", `boot.shaders`, a line of the game's), the bar at its
end. A boot with no steps still says "Warming up". With it the game also turns the boot screen's system readout off
(`boot: { checks: false }` in `drover/main.js`, an option the engine has): the engine's and the browser's names, the
screen, the canvas, the GPU and the sound, in English and not lines, which the same check found.
