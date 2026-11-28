# P4 build order (World systems: G4 = S6–S12 and S15 proofs, a 20-minute soak bot with no error)

Pure rules first (sim/, unit-tested), then the scene glue, then each system's in-page proof (tests/browser/systems.mjs).

1. **S12 clock and weather** — `sim/clock.js`: a 20-minute day (1 game hour = 50 s), phases (dawn 5–7, day, golden
   17–19, dusk 19–20, night), seeded weather (clear / rain spells), `sleepTo(hour)`. `world/sky.js`: sun direction,
   colour and strength, ambient, fog and the sky dome by the hour; rain streaks near the camera; lamps lit at dusk.
   Engine change (logged): the dome's colours as uniforms + `world.setSky()`.
2. **Town for P4** — a data layout of Tallow Springs' lots (store, gunsmith, butcher, post office and marshal, saloon,
   homes) with doors, counters and hitching rails; P5 dresses it.
3. **S6 Standing** — `sim/standing.js`: −8…+8, the deed table with its daily caps, greetings worth 0.2 × 0.5ⁿ⁻¹,
   price factor ×(1 − 0.02·S) clamped ±12 %, bounty payments give nothing.
4. **People and S7 focus** — `play/people.js`: 16 townsfolk on day plans (home → work → saloon → home), temperaments
   (friendly, wary, ornery, coward), memory of Jo for the day; focus prompts on a person (Greet, Antagonize, Rob,
   Defuse); a bump's 3 s apology window.
5. **S8 Law** — `sim/law.js`: crimes, a witness's sight cone (40 m), the run to report (12 s, "!"), wanted region,
   search zone (250 m), lawmen, losing them (out of the zone, unseen 30 s), bounty by region, pay at the post, surrender
   (bounty paid, clock to 07:00), the bandana.
6. **S9 Wildlife** — `play/wildlife.js`: pronghorn herds, jackrabbit, coyote, wolf packs (night, near the rim),
   carrion birds; prints and Sign; pelt grade = clamp(quality + fit + hit, 1, 3); skin 1.5 s, carry, stow 2; butcher.
   Animation sets: flee, lope, lunge, death, circling birds; person: skin, pick, sit, eat, chop, greet, antagonize.
7. **S11 economy and items** — satchel (E.RPG inventory), the item table, shops on one screen (buy left, sell right,
   prices by Standing), cooking at a fire, crates for Martha ($2 each, once a day), gun oil.
8. **S10 outfit** — the ledger (tin, owed $200, short; every entry tagged), contributions (money, meat, pelts), three
   upgrades, stew, sleep, the firewood chore, camp talk by Standing and progress.
9. **S15 saves and options** — `game.saves` three slots and the autosave (checkpoints, sleep, arrivals), restore under
   2 s; assists: aim assist, sprint toggle/hold, auto-ride on/off, text size, colour-safe markers.
10. **Soak** — a 20-minute bot (rides, hunts, shops, sleeps, a crime and its pay-off) on `game.advance`, no error.
