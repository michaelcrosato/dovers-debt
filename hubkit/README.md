hubkit/ai-hub is a sparse clone of github.com/michaelcrosato/52in1 (the hub, formerly michaelcrosato/ai-hub; private)
at 68fe5d2 (68fe5d2c623576621372562143239a0234e3ae9e, 2026-11-28), ignored by git. The files beside it (bridge.js,
round.js, harness.html, catalogue-check.mjs, session.js) are pinned copies of its lib/hub at that commit; session.js is
the 1.4.0 client build/page.mjs pastes into every page (SESSION_SHA).

The sparse set and why each part is in it: lib/hub (the standards, the checker, the harness), scripts and assets and
cloudflare/world (what scripts/hub-check.mjs imports: scan.mjs and scripts/lib/release.mjs reach assets/js,
assets/lang and cloudflare/world; the wall page --settings frames the game in needs assets/css), data (scan.mjs builds
data/games.json, which hub-check --settings reads), and lib/vendor/manifest.json alone (ingest.mjs reads the shelf's
manifest; the shelf itself is 724 MB). Made with:

  rm -rf hubkit/ai-hub
  git clone --depth 1 --filter=blob:none --sparse https://github.com/michaelcrosato/52in1 hubkit/ai-hub
  git -C hubkit/ai-hub sparse-checkout set lib/hub scripts assets cloudflare/world data
  mkdir -p hubkit/ai-hub/lib/vendor && git -C hubkit/ai-hub show HEAD:lib/vendor/manifest.json > hubkit/ai-hub/lib/vendor/manifest.json

The verify's catalogue stage runs its lib/hub/catalogue-check.mjs on package/; its sessions stage copies the four
editions into hubkit/ai-hub/games/ and runs scripts/hub-check.mjs there (52IN1-PLAN.md).
