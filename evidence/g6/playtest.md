# G6 blind playtest: Drover's Debt

Played blind from a new game, using only the brief, the comment at the top of `build/playtest.mjs`, and what the game
showed. Step files and screenshots are in `tmp/pt-blind/` (`sNN.json` makes the `sNN-*.png` shots). I used 53 step
files. That is more than the 40 in the brief, because dismounting and finding Calder took about 15 files.
Slot 1 holds the game up to the Painted Draw. Slot 2 holds Tallow Springs.

**Furthest objective reached:** "See Marshal Beck at her office" (I arrived in Tallow Springs, `s52-c-Toff.png`,
`s52-e-idle30.png`).

## The path, objective by objective

| # | Objective (as shown) | Step files | Clear? | Place shown? | Prompt there? | Moved on? |
|---|---|---|---|---|---|---|
| 1 | Get up and walk about (W) | s01, s02 | yes | n/a (you start there) | `E Sleep` at the bedroll (s01-a), bedroll panel (s01-c) | yes, after 2 s of W (s02-b) |
| 2 | Greet Hattie, Sid and Calder: aim at them with Right click, then E (0 of 3) | s03 to s13 | mostly | radar dot only roughly | yes: `E Greet Hattie Lund / G Antagonize` (s08-a), `Greet Sid Vargas` (s12-a), `Greet Amos Calder` (s13-b) | counter 1, 2, 3 of 3, then moved on (s08-b, s12-b, s13-c) |
| 3 | Brush Juniper and feed her (aim at her with Right click) | s14 to s17 | yes, once she was found | the horse's dot on the radar | `E Pat / G Brush / R Feed / H Follow me` (s16-b) | yes (s16-d "Juniper eats from your hand", then s17-a) |
| 4 | See Sid about the ledger at the wagon | s17 to s19 | yes | no new marker; I went back to the wagon | `E Open the ledger` (s18-c) | yes, as soon as the ledger opened (s19-b, Sid: "Here's where we stand.") |
| 5 | Go and look at the rope corral | s20, s21 | yes | yellow diamond on the radar (s20 shots); not listed on the map (s20-b) | none needed | yes, on arrival (s21-c, Hattie: "Read the ground. Hold still and look.") |
| 6 | Hold V to read sign: follow the tracks to the creek | s22 to s26 | partly | diamond to the creek (s22-b, s24-b) | none | only after holding V and W together (s26-b, "They took them into the water. Trail's lost here.") |
| 7 | Tell Calder what you found | s27 to s46 | partly (see "stuck") | diamond to camp | the prompt says `E Greet Amos Calder` (s46-c), not "tell" | yes: "First Light: done" (s46-d) |
| 8 | Ride to Tallow Springs with Hattie (E beside Juniper to mount) | s47 to s49 | yes; the journal agrees (s47-c) | diamond at the radar's rim | `E Mount Juniper (hold: lead her)` (s48-a) | the T riding camera rode the trail with Hattie (s49-a/b) |
| 9 | Deal with the rider on the road | s49 | it appeared while T was on, with the HUD hidden | diamond | n/a | after a save and load it became objective 10 (s50-a) |
| 10 | Get through the Painted Draw | s50 to s52 | yes | diamond | n/a | yes, during the T ride (s52-c) |
| 11 | See Marshal Beck at her office | s52, s53 | yes | diamond (s52-e) | not reached | (stopped here) |

Notes on each step:

- **1.** You start beside your bedroll. The objective names its key. One W hold was enough.
- **2.** The aim-and-E pattern works as the objective says. The prompt names the person in focus. Nobody has a name
  over their head, so I had to aim at each person to learn who they were. One was Pete Gale (s11-a), who is not on the
  list; greeting him did nothing and did no harm.
- **3.** The horse cannot be seen from the fire: she is tied behind the wagon (s15-b). The objective did not say where
  she was, but the radar dot led there.
- **5 and 6.** The radar diamond led to the corral and then to the creek (s24-b). The map only ever lists "Three
  Cottonwoods" (s20-b, s30-c).
- **8 to 10.** With T on and an objective set, Jo rides there alone, and Hattie rides along and teaches Hush (s49-a:
  "Hold Q while you aim and the world slows"). The "Saved" note appeared during the ride (s51-c).

## Things a player might do "wrong", and what happened

- **Leave the area mid-objective, ride off and come back** (objective 7, s30 and s31, then s40 to s43). I rode and
  walked away from camp while "Tell Calder" was the objective. The objective stayed. The radar diamond kept pointing
  at camp, and when I came back I could finish it.
- **Talk to the wrong people.** I greeted Pete Gale during objective 2 (s11) and Ruth Calder during objective 7 (s45).
  Neither counted and neither caused harm.
- **Save and load mid-event.** I saved while "Deal with the rider on the road" was showing (s49-c). After loading, the
  objective was "Get through the Painted Draw" and the rider was gone (s50-a). This is not a dead end, but the
  encounter quietly disappears.
- **Save with a panel open.** I saved with the bedroll panel open (s01) and with the ledger open (s19). Both loaded
  fine.
- **Die.** I did not manage to die. There was no fight on the road or in the Painted Draw while I rode. I fired three
  shots in Tallow Springs (s53-c): nobody reacted and the horse shied. Then the run broke, because the machine ran out
  of memory. **I have not checked that death returns you to a checkpoint.**

## Where I was stuck or unsure, and why

1. **Getting down from the horse** (objective 7, s32 to s39). This was the worst point.
   - The prompt said `E Get down`. A tap of E did nothing, many times: standing still, after moving off a tree, after
     braking with S, and after turning T on and off (s32-b, s33-b, s34-b, s35-c, s36-c, s37-c).
   - Holding E for 0.6 s did nothing (s33-a).
   - Holding E for 1.0 or 1.5 s got Jo down, but she was now leading the horse ("You take Juniper's reins" and
     `E Let go of the reins`, s38-a, s39-a).
   - A tap of E after that put her back in the saddle (s38-b).
   - Only after a save and load was Jo on foot and free (s40-a).
   - A player who taps E would think they are stuck in the saddle. Nothing on screen says the action needs a hold, and
     the hold also takes the reins.
2. **Which "Calder"?** (objective 7.) There are two: Amos Calder, the trail boss, and Ruth Calder, his sister. Aiming
   at Amos from close behind the character picked Ruth (s45-a). Greeting her did not count. I only got Amos after
   stepping back (s46-c). The objective says "Tell Calder", but the action is "Greet Amos Calder", so it was not obvious
   that greeting him was the way to tell him.
3. **Following the tracks to the creek** (objective 6).
   - I stood on the radar diamond at the creek and held V for 2 to 6 s (s25-b, s25-d, s26-a). Nothing happened.
   - It finished only when I held V and W together for 3 s (s26-b).
   - I never saw what V shows: a screenshot cannot be taken while a key is held. So I cannot say whether the tracks are
     easy to follow. I only know that standing at the marker is not enough.
4. **Brushing gives no feedback** (objective 3). I held G for 3 s and nothing on screen changed (s16-c). The objective
   only moved on after R (feed), so I am not sure the brushing counted or how long it needs.
5. **Short messages replace the objective line.** "Juniper eats from your hand", "Juniper has had enough for now" and
   "You take Juniper's reins" appear where the objective goes. For a moment a player can think one of them is the new
   objective.
6. **The radar's scale is misleading** (objective 7, s41 and s42). Goals that were 30 m or more away looked as if they
   were next to Jo. I walked the wrong way twice, and needed a four-way look-around (s42) to find the camp. A goal that
   is far away sits on the rim.
7. **The riding camera hides the HUD** (s31, s48, s49, s51, s52). With T on, a new objective ("Deal with the rider on
   the road") came up but could not be seen; only the speech line showed. In s51-c the camera sat behind trestle
   timbers, and Jo could not be seen.
8. **Whistling (H)** at the corral did not bring Juniper within 6 s (s23-a). At camp later, it did (s48-a).
9. **The camera after letting go of aim, after saving, or after loading** sometimes points up at the sky (s12-c, s13-c,
   s44-a). In s44 that is why aiming found nobody.
10. **The game stopped answering several times.** The screenshot timed out after 30 s, so those runs could not save:
    - after waiting with a greeting on screen: s04, s05, s06, s08, s13
    - after a brush and feed: s17
    - in s53, when a process was killed for lack of memory.

    Another browser test was running on the same machine during my session, so I cannot say whether the game or the
    machine caused this. Saving straight after each greeting got around it.

None of these left an objective impossible: each had a way through that a player could find by trying. The ones that
cost the most time were points 1 and 2.

G6 PLAYTEST: NO DEAD END
