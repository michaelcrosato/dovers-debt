// The score (plan §9): six cues and two ending stings on the engine's chip synthesizer (game.audio.music: note tracks,
// no files), all written for this game: the title, the day ride (a loping two-step), night (sparse), tension (an
// ostinato under the law or an ambush), combat (drums and bass, its lead a layer brought in while shots fly) and the
// camp (a waltz by the fire). The director picks the cue from what is happening and crossfades.
export const SONGS = {
  title: { bpm: 76, steps: 2, tracks: [
    { name: 'lead', wave: 'pulse', vol: .13, notes: 'A4 - - C5 E5 - D5 C5 | B4 - - - G4 - - - | A4 - - C5 E5 - G5 E5 | D5 - - - - - . . | C5 - - B4 A4 - G4 - | E4 - - - G4 - A4 - | B4 - - D5 C5 - B4 G4 | A4 - - - - - . .' },
    { name: 'bass', wave: 'triangle', vol: .3, notes: 'A2 - E3 - A2 - E3 - | G2 - D3 - G2 - D3 - | A2 - E3 - A2 - E3 - | D2 - A2 - D2 - A2 - | F2 - C3 - F2 - C3 - | C2 - G2 - C2 - G2 - | G2 - D3 - E2 - B2 - | A2 - E3 - A2 - . .' } ] },
  ride: { bpm: 112, steps: 4, tracks: [
    { name: 'lead', wave: 'square', vol: .085, notes: 'E5 - - - D5 - C5 - A4 - - - G4 - A4 - | C5 - - - D5 - E5 - G5 - - - E5 - - - | D5 - - - C5 - A4 - G4 - - - E4 - G4 - | A4 - - - - - - - . . . . . . . . | E5 - - - D5 - C5 - A4 - - - G4 - A4 - | C5 - - - D5 - E5 - A5 - - - G5 - E5 - | D5 - - - E5 - D5 - C5 - - - A4 - G4 - | A4 - - - - - - - . . . . . . . .' },
    { name: 'bass', wave: 'triangle', vol: .3, notes: 'A2 . . A2 E2 . . E2 A2 . . A2 E2 . . E2 | C3 . . C3 G2 . . G2 C3 . . C3 G2 . . G2 | D3 . . D3 A2 . . A2 G2 . . G2 D2 . . D2 | A2 . . A2 E2 . . E2 A2 . . A2 E2 . . E2' },
    { name: 'hooves', wave: 'drums', vol: .1, notes: 'h . . h t . . h h . . h t . . h' } ] },
  night: { bpm: 60, steps: 2, tracks: [
    { name: 'lead', wave: 'sine', vol: .12, notes: 'E5 - - - - - D5 - | C5 - - - A4 - - - | . . . . . . . . | G4 - - - A4 - - - | C5 - - - - - B4 - | A4 - - - - - - - | . . . . . . . . | . . . . . . . .' },
    { name: 'bass', wave: 'triangle', vol: .2, notes: 'A2 - - - - - - - | F2 - - - - - - - | C3 - - - - - - - | G2 - - - - - - - ' } ] },
  tension: { bpm: 96, steps: 4, tracks: [
    { name: 'ostinato', wave: 'triangle', vol: .3, notes: 'A2 . A2 . C3 . A2 . Bb2 . A2 . G2 . A2 . | A2 . A2 . C3 . A2 . Bb2 . A2 . E2 . . .' },
    { name: 'pulse', wave: 'pulse12', vol: .05, notes: 'E4 . . . . . . . F4 . . . . . . . ' },
    { name: 'drums', wave: 'drums', vol: .1, notes: 't . . . . . t . . . t . . . . .' } ] },
  combat: { bpm: 144, steps: 4, tracks: [
    { name: 'bass', wave: 'triangle', vol: .32, notes: 'A2 A2 . A2 C3 . A2 . G2 G2 . G2 E2 . G2 . | F2 F2 . F2 A2 . F2 . E2 E2 . E2 G#2 . E2 .' },
    { name: 'drums', wave: 'drums', vol: .16, notes: 'k . h k s . h . k k h . s . h o' },
    { name: 'lead', wave: 'square', vol: .08, on: false, notes: 'A4 - C5 - E5 - D5 C5 B4 - G4 - B4 - D5 - | C5 - A4 - F4 - A4 C5 B4 - G#4 - E4 - - -' } ] },
  camp: { bpm: 92, steps: 1, tracks: [
    { name: 'lead', wave: 'pulse', vol: .11, notes: 'E4 A4 C5 | B4 - A4 | G4 - E4 | A4 - - | C5 E5 D5 | C5 - B4 | A4 G4 E4 | A4 - - | D4 F4 A4 | G4 - F4 | E4 - C4 | E4 - - | A4 C5 B4 | A4 - G#4 | A4 - - | - - .' },
    { name: 'bass', wave: 'triangle', vol: .26, notes: 'A2 E3 E3 | A2 E3 E3 | C3 G3 G3 | A2 E3 E3 | A2 E3 E3 | G2 D3 D3 | C3 G3 G3 | A2 E3 E3 | D3 A3 A3 | D3 A3 A3 | C3 G3 G3 | C3 G3 G3 | F2 C3 C3 | E2 B2 B2 | A2 E3 E3 | A2 . .' } ] },
  // the endings' stings (P6): "The Reward" turns from the major to the minor; "Loose Rope" climbs in open fifths
  endA: { bpm: 72, steps: 2, loop: false, tracks: [
    { wave: 'pulse', vol: .13, notes: 'C5 - E5 - G5 - - - F5 - E5 - C5 - - - | A4 - C5 - E5 - - - D5 - - - - - - -' },
    { wave: 'triangle', vol: .28, notes: 'C3 - - - - - - - F2 - - - - - - - | A2 - - - - - - - D2 - - - - - - -' } ] },
  endB: { bpm: 84, steps: 2, loop: false, tracks: [
    { wave: 'pulse', vol: .13, notes: 'A4 - E5 - A5 - - - B5 - - - E5 - - - | C6 - - - B5 - A5 - E6 - - - - - - -' },
    { wave: 'triangle', vol: .28, notes: 'A2 - - - E3 - - - D3 - - - A2 - - - | F2 - - - G2 - - - A2 - - - - - - -' } ] }
};
/** which cue fits now: ctx = { scene, hour, combat (shots near), tension (wanted near, an ambush's demand), camp } */
export function cueFor(c) {
  if (c.scene === 'title') return 'title';
  if (c.combat) return 'combat';
  if (c.tension) return 'tension';
  if (c.camp) return 'camp';
  if (c.hour >= 20.5 || c.hour < 5) return 'night';
  return 'ride';
}
export class Score {
  constructor(game) { this.game = game; this.cur = null; this.lead = false; this.hold = 0; }
  /** each step: the cue for c (changes held 4 s so a passing moment doesn't flip it), the combat lead while shots fly */
  step(dt, c) {
    const want = cueFor(c), A = this.game.audio; if (!A) return;
    if (want !== this.cur) { this.hold += dt; if (this.hold > (this.cur === 'combat' ? 5 : want === 'combat' ? 0 : 4) || !this.cur) { this.cur = want; this.hold = 0; A.music(SONGS[want], { fade: 2.2, sync: false }); this.lead = false; } } else this.hold = 0;
    if (this.cur === 'combat') { const on = !!c.firing; if (on !== this.lead) { this.lead = on; A.layer('lead', on ? 1 : 0, .6); } }
  }
  sting(id) { const A = this.game.audio; if (A) { A.music(SONGS[id], { fade: 1, loop: false, sync: false }); this.cur = id; } }
}
