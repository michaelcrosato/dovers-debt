// Foley (plan §9; every event against its sound: notes/sound-map.md): the effects, all from the engine's synth (no
// files), and where they come from. Positional: each has a reach, and its volume falls off with the distance from the
// listener (the first player's camera) and pans to its side. Three ways in:
//   - play(name, x, y): a direct call where the event happens (a verb, an impact, a panel);
//   - frame(...): once a drawn frame, what changed since the last one (getting on or off a horse, Hush, a death, the
//     purse, Standing, the law, the objective, a line of dialogue, a horse's fright, an animal's alarm), the footfalls
//     the rigs just planted (people's feet, hooves by gait and ground), the heartbeat under Hush, the animals' calls;
//   - the guns: Combat's own voices, given a volume by distance (vol()).
// Sound never touches the game's state or its dice: the audio has its own random pitch spread, and nothing here is read
// back by the rules.
import { M } from '../core.js';
import { creekDist } from '../world/basin.js';
import { STREET } from '../world/town.js';
import { defineSounds } from '../play/combat.js';

const N = (freq, to, dur, vol, o = {}) => ({ wave: 'noise', freq, to, dur, vol, ...o });
export const FOLEY = {
  // feet and hooves (by the ground)
  step_dirt: N(520, 190, .06, .1), step_wood: [N(1300, 650, .05, .09), { wave: 'triangle', freq: 'A2', dur: .05, vol: .07 }], step_water: N(1900, 700, .12, .09),
  hoof_dirt: [N(380, 140, .07, .2), { wave: 'sine', freq: 95, to: 55, dur: .06, vol: .16 }], hoof_wood: [N(1500, 800, .05, .15), { wave: 'triangle', freq: 'C4', to: 'G3', dur: .05, vol: .1 }], hoof_water: N(1400, 480, .16, .17),
  // tack and the horse's voice
  tack: [{ wave: 'saw', freq: 'D3', to: 'F3', dur: .12, vol: .035 }, { wave: 'sine', freq: 'E7', dur: .07, vol: .03, delay: .05 }],
  mount: [{ wave: 'saw', freq: 'D3', to: 'G3', dur: .16, vol: .04 }, N(220, 80, .12, .2, { delay: .55 }), { wave: 'sine', freq: 'B6', dur: .08, vol: .035, delay: .6 }],
  dismount: [{ wave: 'saw', freq: 'G3', to: 'D3', dur: .14, vol: .04 }, N(240, 90, .12, .22, { delay: .45 }), { wave: 'sine', freq: 'E7', dur: .08, vol: .035, delay: .5 }],
  whinny: [{ wave: 'saw', freq: 'A5', to: 'D5', dur: .65, vol: .09, vib: [11, .05] }, { wave: 'saw', freq: 'E5', to: 'A4', dur: .5, vol: .07, delay: .55, vib: [9, .04] }],
  snort: [N(650, 260, .22, .14, { filter: 'lowpass' }), N(900, 400, .12, .08, { delay: .2, filter: 'lowpass' })],
  horse_down: [N(160, 50, .4, .32), { wave: 'sine', freq: 60, to: 35, dur: .3, vol: .22 }],
  // people
  body_fall: [N(170, 60, .26, .28), { wave: 'sine', freq: 72, to: 40, dur: .2, vol: .18 }],
  grunt: { wave: 'saw', freq: 'A2', to: 'E2', dur: .12, vol: .07 },
  slash: N(3000, 1200, .1, .13),
  // impacts by the surface
  impact_dirt: N(900, 240, .08, .14), impact_wood: [N(1500, 700, .05, .13), { wave: 'triangle', freq: 'G3', dur: .05, vol: .08 }], impact_water: N(2000, 600, .18, .13),
  // Hush: in and out, its heartbeat, a mark painted
  hush_in: [{ wave: 'sine', freq: 'C4', to: 'C3', dur: .5, vol: .14 }, N(2200, 300, .5, .07)], hush_out: [{ wave: 'sine', freq: 'C3', to: 'C4', dur: .35, vol: .1 }, N(300, 2200, .35, .05)],
  heart: [{ wave: 'sine', freq: 62, to: 40, dur: .11, vol: .26 }, { wave: 'sine', freq: 56, to: 38, dur: .1, vol: .2, delay: .17 }],
  paint: { wave: 'square', freq: 'C6', dur: .03, vol: .05 },
  // verbs
  coins_in: [{ wave: 'square', freq: 'E6', dur: .05, vol: .06 }, { wave: 'square', freq: 'B6', dur: .06, vol: .05, delay: .06 }, { wave: 'square', freq: 'E7', dur: .08, vol: .04, delay: .12 }],
  coins_out: [{ wave: 'square', freq: 'B5', dur: .05, vol: .06 }, { wave: 'square', freq: 'E5', dur: .07, vol: .05, delay: .07 }],
  no: { wave: 'square', freq: 'C4', to: 'B3', dur: .15, vol: .07 },
  rustle: N(3500, 2000, .2, .06), cut: [N(2200, 900, .15, .06), N(420, 200, .2, .05, { delay: .1 })], thump: N(260, 90, .12, .2),
  rope: N(2400, 1500, .32, .05), crunch: [N(1800, 800, .05, .07), N(1700, 700, .05, .06, { delay: .11 }), N(1900, 900, .05, .05, { delay: .23 })],
  drink: { wave: 'sine', freq: 'G4', to: 'C5', dur: .22, vol: .07 }, chop: [N(1200, 380, .07, .2), { wave: 'triangle', freq: 'D3', dur: .06, vol: .09 }],
  brush: N(4200, 2600, .26, .05), pat: [N(300, 150, .05, .1), N(300, 150, .05, .09, { delay: .2 })],
  creak: { wave: 'saw', freq: 'C3', to: 'F3', dur: .6, vol: .045, vib: [14, .03] }, door: [{ wave: 'saw', freq: 'G2', to: 'C3', dur: .3, vol: .04 }, N(300, 100, .1, .14, { delay: .3 })],
  sleep: { wave: 'triangle', freq: 'C4', dur: .9, vol: .07, arp: [0, 4, 7, 12], step: .16 },
  // the interface and the story's beats
  paper: N(2600, 1600, .12, .06), paper_close: N(1800, 1200, .08, .05), tick: { wave: 'square', freq: 'A6', dur: .02, vol: .04 },
  kill_mark: [{ wave: 'square', freq: 'E6', dur: .03, vol: .05 }, { wave: 'square', freq: 'A6', dur: .04, vol: .05, delay: .04 }],
  objective: [{ wave: 'triangle', freq: 'E5', dur: .12, vol: .08 }, { wave: 'triangle', freq: 'A5', dur: .2, vol: .08, delay: .1 }],
  mission: { wave: 'triangle', freq: 'C5', dur: .55, vol: .09, arp: [0, 4, 7, 12], step: .09 },
  standing_up: [{ wave: 'sine', freq: 'G5', dur: .15, vol: .07 }, { wave: 'sine', freq: 'D6', dur: .25, vol: .07, delay: .12 }],
  standing_down: [{ wave: 'sine', freq: 'D5', dur: .15, vol: .07 }, { wave: 'sine', freq: 'A4', dur: .3, vol: .07, delay: .12 }],
  witness: [{ wave: 'square', freq: 'E5', dur: .08, vol: .06 }, { wave: 'square', freq: 'E5', dur: .08, vol: .06, delay: .16 }],
  wanted: { wave: 'saw', freq: 'C4', to: 'A3', dur: .5, vol: .07 }, retry: { wave: 'triangle', freq: 'A3', to: 'E3', dur: .5, vol: .08 },
  beep: { wave: 'square', freq: 'A5', dur: .1, vol: .07 }, go: { wave: 'square', freq: 'A6', dur: .3, vol: .08 },
  bell: { wave: 'triangle', freq: 'C5', dur: .9, vol: .1, arp: [0, 7, 12], step: .12 },
  // animals
  alarm: N(1300, 600, .2, .1), howl: [{ wave: 'sine', freq: 'E4', to: 'B4', dur: .9, vol: .07, vib: [5, .02] }, { wave: 'sine', freq: 'B4', to: 'D4', dur: 1.2, vol: .06, delay: .85, vib: [5, .02] }],
  yip: [{ wave: 'triangle', freq: 'A5', to: 'E6', dur: .09, vol: .05 }, { wave: 'triangle', freq: 'B5', to: 'F6', dur: .08, vol: .05, delay: .14 }, { wave: 'triangle', freq: 'A5', to: 'D6', dur: .12, vol: .045, delay: .3 }],
  caw: [{ wave: 'saw', freq: 'C4', to: 'G3', dur: .18, vol: .05 }, { wave: 'saw', freq: 'C4', to: 'F3', dur: .2, vol: .045, delay: .3 }],
  squeal: { wave: 'saw', freq: 'C6', to: 'G5', dur: .15, vol: .05 }, bark: [{ wave: 'square', freq: 'D4', to: 'A3', dur: .09, vol: .07 }, { wave: 'square', freq: 'D4', to: 'G3', dur: .1, vol: .06, delay: .18 }]
};
let defined = false;
export function defineFoley(audio) { if (defined || !audio || !audio.define) return; defined = true; for (const [k, v] of Object.entries(FOLEY)) audio.define(k, v); }

/** what the ground is at (x, y) (units): water in the creek, boards along the town's walks, else dirt */
export function surfaceAt(x, y) {
  const m = x / M, n = y / M;
  if (creekDist(m, n) < 4) return 'water';
  if (m > STREET.x0 - 4 && m < STREET.x1 + 4 && Math.abs(n - STREET.y) > STREET.half && Math.abs(n - STREET.y) < STREET.half + 4) return 'wood';
  return 'dirt';
}
/** reach in metres of each kind of sound (beyond it, silent) */
const REACH = { step: 22, hoof: 70, body_fall: 60, horse_down: 90, whinny: 140, snort: 40, alarm: 90, howl: 600, yip: 300, caw: 120, squeal: 40, bark: 120, impact: 50 };

export class Foley {
  constructor(game) { this.game = game; this.A = game.audio; defineFoley(this.A); if (this.A && this.A.define) defineSounds(this.A); this.L = null; this.seen = new Map(); this.heartT = 0; this.callT = 20; this.stepPh = new WeakMap(); this.legs = new WeakMap(); this.log = null; }
  /** the listener: x, y (units) and the camera's yaw */
  listen(x, y, yaw) { this.L = { x, y, yaw }; }
  /** 0..1: how loud a sound at (x, y) is with a reach of R metres */
  vol(p, R = 300) { const L = this.L; if (!L || !p) return 1; const d = Math.hypot(p[0] - L.x, p[1] - L.y) / M; return d >= R ? 0 : Math.pow(1 - d / R, 1.6); }
  pan(x, y) { const L = this.L; if (!L) return 0; const dx = x - L.x, dy = y - L.y, d = Math.hypot(dx, dy); if (d < 2 * M) return 0; return Math.max(-.8, Math.min(.8, (dx * -Math.sin(L.yaw) + dy * Math.cos(L.yaw)) / d)); }
  /** play a named sound: at (x, y) with a reach (metres), or everywhere (no place) */
  play(name, x, y, reach, o = {}) {
    if (this.log) this.log.push(name);
    if (!this.A || !this.A.sfx) return;
    if (x === undefined) { this.A.sfx(name, o); return; }
    const v = this.vol([x, y], reach || REACH[name.split('_')[0]] || REACH[name] || 40); if (v < .02) return;
    this.A.sfx(name, { ...o, vol: (o.vol ?? 1) * v, pan: this.pan(x, y) });
  }
  /** a value changed since the last frame? (keyed; the first look only remembers) */
  changed(key, v) { const had = this.seen.has(key), old = this.seen.get(key); this.seen.set(key, v); return had && old !== v ? { old } : null; }

  /** the verbs a player's controls asked for this step (c: the controls' result) */
  verbs(p, c) {
    const r = p.rider, it = c.interact, x = r.x, y = r.y;
    if (it) {
      const V = { pick: 'rustle', loot: 'rustle', skin: 'cut', stow: 'thump', unstow: 'thump', tie: 'rope', handTom: 'thump', freeTom: 'rope', giveMeat: 'thump', openGate: 'creak', stew: 'crunch', chop: 'chop', sleep: 'sleep', cook: 'crunch', crate: 'thump', deliver: 'thump', strongbox: 'creak', lift: 'thump', carry: 'thump', drop: 'thump' }[it.verb];
      if (V) this.play(V, x, y, 30);
      if (['shop', 'ledger', 'work', 'takeBounty'].includes(it.verb)) this.play('paper');
    }
    if (c.care) this.play({ brush: 'brush', pat: 'pat', feed: 'crunch', calm: 'snort' }[c.care] || 'pat', x, y, 30);
    if (c.talk) this.play(c.talk.verb === 'antagonize' ? 'grunt' : 'tick', x, y, 30);
    if (c.whistle && r.horse) { const h = r.horse; this.game.after && this.game.after(.5, () => this.play('whinny', h.x, h.y)); }
  }
  /** a hit's impact on the world: the ground (dirt or water) or something built */
  impact(pt, ground) { const s = ground ? surfaceAt(pt[0], pt[1]) : 'wood'; this.play(s === 'water' ? 'impact_water' : s === 'wood' && !ground ? 'impact_wood' : 'impact_dirt', pt[0], pt[1], REACH.impact); }

  /** a drawn frame of the Story: S (the story's state), dt (drawing seconds) */
  frame(S, w, dt) {
    const p0 = S.players[0]; if (!p0) return; const cam = (w.cameras && w.cameras[0]) || w.camera, pose = cam && cam.pose;
    if (pose) this.listen(pose.x, pose.y, pose.yaw); else this.listen(p0.rider.x, p0.rider.y, p0.rider.yaw);
    for (const [i, p] of S.players.entries()) {
      const r = p.rider;
      const rd = this.changed('ride' + i, !!r.riding); if (rd) this.play(r.riding ? 'mount' : 'dismount', r.x, r.y, 30);
      const hu = this.changed('hush' + i, !!p.hush.on); if (hu) this.play(p.hush.on ? 'hush_in' : 'hush_out');
      const pn = this.changed('paints' + i, p.hush.paints.length); if (pn && p.hush.paints.length > pn.old) this.play('paint');
      if (p.hush.on && (this.heartT -= dt) <= 0) { this.heartT = .85; this.play('heart'); }
      const sy = this.changed('say' + i, p.say ? p.say.name + '|' + (p.say.line || p.say.text || '') : ''); if (sy && p.say) this.voice(p.say.name, p.say.line || p.say.text || '', r);
      const al = this.changed('alive' + i, r.alive); if (al && !r.alive) this.play('body_fall', r.x, r.y);
    }
    if (S.ledger) { const pu = this.changed('purse', Math.round(S.ledger.purse * 100)); if (pu) this.play(Math.round(S.ledger.purse * 100) > pu.old ? 'coins_in' : 'coins_out'); }
    if (S.standing) { const q = Math.round(S.standing.v * 4), sl = this.changed('standing', q); if (sl) this.play(q > sl.old ? 'standing_up' : 'standing_down'); }   /* (a quarter point: a greeting's worth) */
    if (S.law) { const z = this.changed('zone', !!S.law.zone()); if (z && S.law.zone()) this.play('witness'); const wn = this.changed('wanted', Object.keys(S.law.L.wanted || {}).length); if (wn && Object.keys(S.law.L.wanted || {}).length > wn.old) this.play('wanted'); }
    if (S.chapter && S.chapter.C) { const C = S.chapter.C, m = this.changed('mission', C.mission && C.mission.id), st = this.changed('step', C.step && C.step.id); if (m && C.mission) this.play('mission'); else if (st) this.play('objective'); }
    const rt = this.changed('retries', S.retries || 0); if (rt) this.play('retry');
    for (const k of ['trade', 'camp']) { const pn = S[k] && S[k].panel; const o = this.changed('panel' + k, !!pn); if (o) this.play(pn ? 'paper' : 'paper_close'); }
    { const o = this.changed('map', !!S.mapPanel); if (o) this.play(S.mapPanel ? 'paper' : 'paper_close'); const j = this.changed('journal', !!S.journal); if (j) this.play(S.journal ? 'paper' : 'paper_close'); }
    // the bodies: deaths and the horses' fright; the feet that just landed
    for (const g of S.gunmen) { const o = this.changed(g.r, g.r.alive); if (o && !g.r.alive) this.play(g.r.riding ? 'horse_down' : 'body_fall', g.r.x, g.r.y); }
    for (const h of S.horses) {
      const fr = (h.fright || 0) > .5 || h.act === 'rear', o = this.changed(h, h.deadHorse ? 'dead' : fr ? 'fright' : 'calm');   /* (death first: a dying horse is frightened too) */
      if (o && h.deadHorse) this.play('horse_down', h.x, h.y); else if (o && fr) this.play(h.act === 'rear' ? 'whinny' : 'snort', h.x, h.y);
      if (h._q) this.hooves(h, h._q);
    }
    for (const p of S.players) { const r = p.rider; if (r.riding && r.horse && r.horse._q) { if (Math.abs(r.horse.speed) > 40 && Math.random() < dt * .6) this.play('tack', r.x, r.y, 25); } else if (r._b) this.feet(r, r._b); }
    for (const q of S.camp ? S.camp.folk : []) if (q._b) this.feet(q, q._b);
    for (const t of S.town ? S.town.out : []) if (t.r._b) this.feet(t.r, t.r._b);
    for (const g of S.gunmen) { if (g.r.riding && g.r.horse && g.r.horse._q) this.hooves(g.r.horse, g.r.horse._q); else if (g.r._b) this.feet(g.r, g.r._b); }
    // the animals: an alarm when one bolts, a death, the calls of the wild by the hour
    if (S.wild) {
      for (const a of S.wild.animals) {
        const o = this.changed(a, a.alive ? a.state : 'dead'); if (!o) continue;
        if (a.state === 'flee' && o.old !== 'flee') this.play(a.kind === 'rabbit' ? 'squeal' : a.kind === 'pronghorn' ? 'alarm' : 'yip', a.x, a.y);
        if (!a.alive && o.old !== 'dead') this.play('thump', a.x, a.y, 50);
      }
      if ((this.callT -= dt) <= 0) {
        this.callT = 14 + Math.random() * 22; const h = S.clock.hour, night = h < 5.5 || h > 20, dusk = h > 18.5 || h < 6.5;
        const near = (kind, R) => S.wild.animals.find(a => a.alive && a.kind === kind && this.vol([a.x, a.y], R) > .05);
        const wolf = night && near('wolf', REACH.howl), coy = dusk && near('coyote', REACH.yip), bird = S.wild.animals.find(a => a.carcass && this.vol([a.x, a.y], REACH.caw) > .05);
        if (wolf) this.play('howl', wolf.x, wolf.y); else if (coy) this.play('yip', coy.x, coy.y); else if (bird) this.play('caw', bird.x, bird.y);
      }
    }
  }
  /** a drawn frame of a mode's stage: the listener, the riders' hooves, the countdown's beeps, the start, a post or a
   *  score, the end's bell */
  stage(st, w) {
    const pose = w.camera && w.camera.pose; if (pose) this.listen(pose.x, pose.y, pose.yaw);
    for (const r of st.riders || []) if (r._q && !r.left) this.hooves(r, r._q);
    const ms = st.clock ? st.clock() : 0, n = st.phase === 'countdown' && ms < 0 ? Math.ceil(-ms / 1000) : 0;
    const c = this.changed('count', n); if (c && n > 0) this.play('beep');
    const ph = this.changed('phase', st.phase); if (ph) { if (st.phase === 'play' && ph.old === 'countdown') this.play('go'); if (st.phase === 'results' || st.phase === 'reported') this.play('bell'); }
    if (st.me && st.mode && st.mode.progress && st.phase === 'play') { const pr = st.mode.progress(st), o = this.changed('progress', pr && pr.label); if (o) this.play('objective'); }
  }
  /** a person's footfalls: the rig's walk phase passing a foot's touchdown */
  feet(r, b) {
    if (!(b.amp > .05) || b.dead || r.riding) { this.stepPh.delete(r); return; }
    const ph = b.ph || 0, was = this.stepPh.get(r); this.stepPh.set(r, ph);
    if (was === undefined) return;
    const crossed = (was < .5 && ph >= .5) || ph < was; if (!crossed) return;
    const s = surfaceAt(r.x, r.y); this.play(s === 'water' ? 'step_water' : s === 'wood' ? 'step_wood' : 'step_dirt', r.x, r.y, REACH.step, { vol: .5 + Math.min(.5, b.amp) });
  }
  /** a horse's hooves: each leg's stance beginning (its touchdown), louder with the gait */
  hooves(h, q) {
    if (!q.legs) return; const was = this.legs.get(q) || [], now = q.legs.map(l => !!l.stance); this.legs.set(q, now);
    if (!was.length || !(Math.abs(h.speed || 0) > 4)) return;
    const s = surfaceAt(h.x, h.y), name = s === 'water' ? 'hoof_water' : s === 'wood' ? 'hoof_wood' : 'hoof_dirt', g = h.gait || 1;
    for (let i = 0; i < now.length; i++) if (now[i] && !was[i]) this.play(name, h.x, h.y, REACH.hoof, { vol: .45 + .15 * g });
  }
  /** a line of dialogue: chirps in the speaker's own register, one a word (up to eight) */
  voice(name, line, r) {
    let hs = 0; for (const ch of String(name)) hs = (hs * 31 + ch.charCodeAt(0)) | 0;
    const base = 150 + (Math.abs(hs) % 9) * 22, words = Math.max(2, Math.min(8, String(line).split(/[._ ]/).length + 1)), wave = Math.abs(hs) % 2 ? 'triangle' : 'square';
    const v = []; for (let k = 0; k < words; k++) v.push({ wave, freq: base * (1 + ((hs >> k) & 3) * .07), to: base * (1 + ((hs >> (k + 2)) & 3) * .05), dur: .07, vol: .05, delay: k * .1 });
    if (this.log) this.log.push('voice'); if (!this.A || !this.A.sfx) return;
    this.A.sfx(v, { vol: this.vol([r.x, r.y], 40) || .6 });
  }
}
