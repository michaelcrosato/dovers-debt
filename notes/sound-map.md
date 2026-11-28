# Sound map: every game event against its sound

All sound is made by the engine's synthesizer at run time (`game.audio`: oscillators, filtered noise, note tracks).
There are no sound files. **Nobody has listened to the mix.** This map is the only check that each event asks for a
sound. `tests/browser/sounds.mjs` plays the Story (and one round of a mode) through its controls and records each sound
the game asks for, action by action: 36 actions in `evidence/p8/sounds.txt`, every one passing, which between them
ask for 53 different sounds of those below. Not checked there: the music cues and beds (`score.js` and `beds.js` play
them by state), a few rarer verbs (the gate, the strongbox, chopping, a door) and a few calls (the rabbit's squeal, the
pronghorn's alarm, the dog), each wired the same way as one that is checked.

Where: `F` is `drover/audio/foley.js` (presets `FOLEY`, the `Foley` class), `C` is `drover/play/combat.js` (presets
`SOUNDS`), `E` is the engine's built-in presets. Placed sounds fade with distance from player 1's camera, up to their
reach, and pan to their side. The other sounds play at full volume and centred.

## Music and ambience

| Event / state | Sound | Where |
|---|---|---|
| Title screen | cue `title` | `drover/audio/score.js` (the director in `drover/main.js`) |
| Riding or walking by day | cue `ride` | score.js |
| Night | cue `night` | score.js |
| The law searching, an ambush's demand | cue `tension` | score.js |
| A gunfight near Jo (shots fly: lead layer) | cue `combat` | score.js |
| At the camp | cue `camp` | score.js |
| Ending A / ending B | stings `endA`, `endB` | score.js, chapter's ending |
| Always, gusting, stronger up high | bed: wind | `drover/audio/beds.js` |
| Dusk and night on grass | bed: insects | beds.js |
| Near the creek | bed: creek | beds.js |
| Tallow Springs by day and evening | bed: town murmur | beds.js |
| By the camp's fire | bed: fire crackle | beds.js |
| Rain | bed: rain | beds.js |

## Moving

| Event | Sound | Reach | Where |
|---|---|---|---|
| A person's foot lands (Jo, Wes, townsfolk, the outfit, gunmen) | `step_dirt` / `step_wood` (boardwalks) / `step_water` (the creek) | 22 m | F `feet()`, from the rig's walk phase |
| A hoof lands, every gait, any horse | `hoof_dirt` / `hoof_wood` / `hoof_water`, louder with the gait | 70 m | F `hooves()`, from each leg's touchdown on the rig |
| Riding fast | `tack` (saddle creak and a spur's jingle) | 25 m | F `frame()` |
| Mounting | `mount` (creak, the landing in the saddle, a jingle) | 30 m | F, when riding begins |
| Getting down | `dismount` | 30 m | F, when riding ends |
| Whistling for the horse | a rising whistle tone; the horse answers `whinny` | 140 m | `story/scene.js` (whistle), F `verbs()` (answer) |
| A horse frightened / rearing | `snort` / `whinny` | 40 / 140 m | F `frame()` |
| A horse killed | `horse_down` | 90 m | F `frame()` |

## Fighting

| Event | Sound | Reach | Where |
|---|---|---|---|
| Revolver, repeater, double-barrel fired | `gun_revolver`, `gun_repeater`, `gun_shotgun` | 320 m | C `fire()`, volume by distance |
| Bow loosed | `bow` | 320 m | C `fire()` |
| Trigger on an empty gun | `dry` | — | `play/player.js` |
| A round loaded in a reload | `reload_round` | — | player.js |
| A shot hits a body | `hit_body` | — | `story/scene.js` `onHit` |
| A shot hits the ground / something built / water | `impact_dirt` / `impact_wood` / `impact_water` | 50 m | C `impact()` → F `impact()` |
| The reticle marks a hit / a kill | `tick` / `kill_mark` | — | player.js `feel()` |
| A punch or a knife lands | `punch_hit` | — | scene.js `melee` |
| A swing that misses | `whoosh` | — | scene.js `melee` |
| A man falls dead (on foot / from the saddle) | `body_fall` / `horse_down` | 60 / 90 m | F `frame()` |
| Jo falls | `body_fall` | 60 m | F `frame()` |
| Antagonizing someone | `grunt` | 30 m | F `verbs()` |
| Hush begins / ends | `hush_in` / `hush_out` | — | F `frame()` |
| Under Hush | `heart` every 0.85 s | — | F `frame()` |
| A Hush mark painted | `paint` | — | F `frame()` |
| Back to the checkpoint after dying | `retry` | — | F `frame()` |

## Doing things

| Event | Sound | Where |
|---|---|---|
| Picking a herb, looting | `rustle` | F `verbs()` |
| Skinning | `cut` | F `verbs()` |
| Stowing, taking a load down, handing Tom over, giving meat, a crate, a delivery | `thump` | F `verbs()` |
| Tying a man, freeing Tom | `rope` | F `verbs()` |
| Opening the Notch's gate, the strongbox | `creak` | F `verbs()` |
| Eating stew, cooking | `crunch` | F `verbs()` |
| Chopping (the chore) | `chop` | F `verbs()` |
| Sleeping | `sleep` (a rising chord) | F `verbs()` |
| Brushing, patting, feeding, calming the horse | `brush`, `pat`, `crunch`, `snort` | F `verbs()` |
| Greeting someone | `tick` and the speaker's voice | F `verbs()`, `voice()` |
| Any line of dialogue | `voice`: chirps in the speaker's own pitch, one a word (up to eight) | F `frame()` → `voice()` |
| Money comes in / goes out (shop, ledger, rewards, bounties) | `coins_in` / `coins_out` | F `frame()` (the purse changed) |
| Standing rises / falls a step | `standing_up` / `standing_down` | F `frame()` |
| A witness reports: the law's search begins | `witness` | F `frame()` |
| Wanted in a region | `wanted` | F `frame()` |
| A new objective | `objective` | F `frame()` |
| A new mission | `mission` | F `frame()` |

## Animals

| Event | Sound | Reach | Where |
|---|---|---|---|
| A pronghorn bolts | `alarm` | 90 m | F `frame()` |
| A rabbit bolts | `squeal` | 40 m | F `frame()` |
| A coyote or a wolf bolts | `yip` | 300 m | F `frame()` |
| An animal is killed | `thump` | 50 m | F `frame()` |
| At night, wolves within reach | `howl`, every 14–36 s | 600 m | F `frame()` |
| At dusk and dawn, coyotes within reach | `yip` | 300 m | F `frame()` |
| Carrion birds over a carcass | `caw` | 120 m | F `frame()` |

## The interface

| Event | Sound | Where |
|---|---|---|
| Title menu: move / choose | `select` / `confirm` (E) | `ui/title.js` |
| A panel (shop, satchel, ledger, sleep, ending): move / choose | `select` / `confirm` (E) | `ui/panel.js` |
| A shop or the satchel / the ledger / the map / the journal opens, closes | `paper` / `paper_close` | F `frame()` |
| Starting a shop, a job, the ledger | `paper` | F `verbs()` |

## The modes (Bounty Board, Mail Run, Posse, Showdown)

| Event | Sound | Where |
|---|---|---|
| The countdown's seconds | `beep` | F `stage()` |
| The round starts | `go` | F `stage()` |
| A post reached, a score or a tally changes | `objective` | F `stage()` |
| The round ends (results or reported) | `bell` | F `stage()` |
| A shot (revolver in Bounty and Showdown, repeater in Posse) | `gun_revolver` / `gun_repeater`, by distance | `modes/*.js` `fire()` → `st.sfx` |
| A bounty taken alive / dead | `rope` / `body_fall` | `modes/bounty.js` `take()` |
| Every rider's hooves | `hoof_*` | F `stage()` |
