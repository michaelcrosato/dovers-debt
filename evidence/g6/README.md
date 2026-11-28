# G6 evidence: the chapter

**Gate (plan §12):** the story bot finishes by both endings; a reviewer plays the page blind from the title and reports
no dead end.

- `storybot.txt`: the `story` verify stage (`build/stages/story.mjs`): the story bot (`tests/browser/storybot.mjs`)
  plays the chapter from New Game through the game's own controls on the packaged Story edition, twice, in two fresh
  pages side by side; each run is saved at the choice and both endings are taken from that save; the state at each
  ending must hash the same in both runs (D3).
- `brief.md`, `playtest.md`: the first blind playtest (the title through mission 2; `G6 PLAYTEST: NO DEAD END`), with
  the problems it found and how each was fixed (decisions 078 and 080).
- `brief-2.md`, `playtest-2.md`: the second blind playtest, from saves at missions 3 and 5: `DEAD END`, found to be the
  harness holding the pointer lock in headless software rendering (decision 090), with real guidance fixes (091).
- `brief-3.md`, `playtest-3.md`: the third: `DEAD END at the pronghorn hunt` (a marker in a gully; decision 093).
- `brief-4.md`, `playtest-4.md`: the fourth: missions 3 and 5 through both endings, `G6 PLAYTEST: NO DEAD END`
  (mission 4 was not reached: the harness cannot aim up at the pronghorn; the story bot proves it).
- The harness both playtesters used: `build/playtest.mjs` (key presses in, screenshots and the words on screen out).
- Proofs touched by P6: S2 (getting down with a real key's press), S12 (the town settles on a clock jump), S14 (the
  interface: own keys, rebinding, pad glyphs and navigation, the map's waypoint, the journal, text size) in
  `evidence/g6/systems-s1-s15.txt` (every check's own words).
- Unit tests of the chapter's states and both endings: `tests/unit/missions.test.mjs`.
