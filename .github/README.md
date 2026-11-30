# Drover's Debt

An original open-world western that runs in a browser tab. You are Jo Tallis, the wrangler of a small cattle outfit in
the autumn of 1886: rustlers have taken the outfit's saddle horses, and a $200 note falls due on the third sundown. Ride
your mare Juniper across the Coldwater Basin, hunt, trade, fight, keep the camp's ledger, and choose how it ends.

**Play:** open [`drovers-debt.html`](../drovers-debt.html), the whole game in one file, from disk; no server, no
install. Keyboard and mouse, a controller (PlayStation buttons by default; Xbox's in Settings), or a phone or tablet by
touch, upright or on its side: a thumb on the left walks or rides, one on the right turns the view (or slides off FIRE
while shooting), buttons in fixed places round FIRE, and pills by the thumb for what is close (mount, greet, buy); a tap
on someone or on Juniper acts on them, and whatever is temporary flicks away (`TOUCH-PLAN.md`). On a DualSense the light
bar shows how Jo is and R2 pushes back like the gun in her hand.

| | |
|---|---|
| Story | one chapter, five missions, two endings, about forty minutes |
| Couch co-op | two on one screen, a controller each (or the keys and a controller), split at any window shape |
| Against bots | Bounty Board, Mail Run (a race), Posse (hold Bitter Ford together), Showdown (gunfights in Tallow Springs) |
| On [52in1](https://52in1.com) | every online mode in one game: parallel, ghost, the shared world co-op and versus, and five moments for its game nights (a race to the mail posts, a quick draw, two guns, outlasting three outlaws) |

## Building and checking it

```bash
npm ci                 # Playwright, for the browser checks
npm test               # the rules, in Node (a second)
npm run verify         # every check: twelve stages, about 100 minutes
npm run single         # drovers-debt.html, from the source
npm run package        # package/: the game as 52in1 takes it (AI Hub Catalogue v1)
```

`npm run verify`'s `catalogue` and `sessions` stages run 52in1's own checker and `hub-check` (`hubkit/README.md` says
how to fetch them). There is no build step for the game itself: plain ES modules under `drover/`.

## Where things are

| | |
|---|---|
| `drover/` | the game: `main.js` boots it; `story/`, `modes/`, `play/`, `world/`, `ui/`, `audio/`, `sim/` (the pure rules) |
| `my-3d2dge.js`, `my-3d2dge-3d.js` | the my-3D2dge engine, v0.108.11, with eleven changes of the game's own (`ENGINE-CHANGES.md`) |
| `REPORT.md` | how it was built and why, as told when it was first finished |
| `PROGRESS.md` | the decisions, one numbered row each, and the evidence behind the definition of done |
| `ENGINE-UPDATE-PLAN.md`, `52IN1-PLAN.md`, `TOUCH-PLAN.md` | the engine update to v0.108.11, the work to 52in1's standards and the touch controls (all done) |
| `README.md`, `API.md`, `AI_GUIDE.md`, `kits/`, `docs/`, `tools/` | the engine's handoff kit: its manuals, genre kits and tools |

`LICENSE` is the my-3D2dge engine's MIT licence; three.js (MIT) and Rapier (Apache-2.0) are in `vendor/` with theirs.
