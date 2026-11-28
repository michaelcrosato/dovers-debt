# G7 evidence: the modes

**Gate (plan §12):** full hub-check on four editions; mode bots; couch test.

- `sessions.txt`: the `sessions` verify stage run in full on a quiet machine: the hub's own `scripts/hub-check.mjs`
  on each of the four editions (copied into `hubkit/ai-hub/games/`, never committed there), every run it makes for
  the edition's mode: standard at each player count, host-leave, the `server` run for Posse and Showdown, and on its
  own; with the command and flags echoed per edition (D2).
- `modes.txt`: the `modes` verify stage: Bounty Board, Mail Run, Posse and Showdown each played alone to the end by the
  game's own bots, and couch co-op: a fake second pad joins with Start, both viewports draw for 60 s, the pad is
  unplugged and the second player leaves (D5, D6). `evidence/couch-after.png` is the screen after the second player left.
- `perf.txt`: the `perf` stage on the same quiet machine (D9).
