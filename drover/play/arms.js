// A rider's weapons (S3): what they carry, what is drawn, the magazines and the ammunition, the reload (round by round
// for the revolver and the repeater; both barrels for the double-barrel), the bow's draw, a punch or the knife, recoil
// and spread (wider from the hip, on the move, in the saddle, with a worn gun), condition (it falls a little each shot;
// below 0.6 spread ×1.3 and reloads ×1.2; gun oil restores it). Pure of drawing: the rig reads r.drawn, r.act2 …
import { M, clamp } from '../core.js';
import { WEAPONS, ARSENAL } from './combat.js';

export class Arms {
  constructor(r, o = {}) {
    this.r = r; this.has = new Set(o.has || ['revolver', 'repeater', 'knife', 'fists']); this.cur = o.cur || 'revolver';
    this.mag = { revolver: 6, repeater: 12, shotgun: 2, bow: 1 }; this.ammo = Object.assign({ pistol: 24, rifle: 24, shells: 12, arrows: 12 }, o.ammo || {});
    this.cond = { revolver: 1, repeater: 1, shotgun: 1, bow: 1 }; this.cd = 0; this.idle = 9; this.reloading = null; this.drawT = 0; this.bow = 0; this.shots = 0; this.melee = 0;
    r.weapon = this.cur;
  }
  get W() { return WEAPONS[this.cur]; }
  /** switch to a weapon carried (the wheel): holstered first */
  equip(w) { if (!this.has.has(w) || w === this.cur) return false; this.cur = w; this.r.weapon = w; this.reloading = null; this.r.act2 = null; this.r.drawn = false; this.cd = .3; return true; }
  /** the spread now: from the hip, moving, in the saddle, a worn gun; Hush steadies it */
  spreadK(o = {}) {
    const r = this.r, W = this.W; if (!W || W.melee) return 1;
    let k = r.ads ? 1 : W.hip / W.spread;
    k *= 1 + Math.min(1, r.speed / 120) * (r.riding ? 1.2 : 1.6);
    if ((this.cond[this.cur] ?? 1) < .6) k *= 1.3;
    k *= 1 + ((o.atShot ? this.bloomAtShot : this.bloom) || 0);   // (a shot opens the spread a moment for the shots after it: it settles in about a third of a second; the shot itself has the spread as it stood when the trigger broke)
    if (o.steady) k *= .25;
    return k;
  }
  /** one step: c = { aim, fire, fireHeld, reload, melee }; returns 'fire' when a shot goes off (the caller traces it),
   *  'melee' when a blow lands this step, 'dry' on an empty click, or null */
  step(dt, c) {
    const r = this.r, W = this.W; this.cd = Math.max(0, this.cd - dt); this.melee = Math.max(0, this.melee - dt); this.bloom = Math.max(0, (this.bloom || 0) - dt * 3);
    r.ads = !!c.aim && !W.melee;
    // drawn while aiming or shooting; holstered after 4 s of neither
    if (c.aim || c.fire || this.reloading) { this.idle = 0; if (!r.drawn && !W.melee) { r.drawn = true; this.drawT = .22; } } else this.idle += dt;
    if (this.idle > 4 && r.drawn && !this.reloading) r.drawn = false;
    this.drawT = Math.max(0, this.drawT - dt);
    // the reload: a round at a time (any press of fire stops it with what is in)
    if (this.reloading) {
      const R = this.reloading; R.t += dt; r.act2 = 'reload'; r.act2T = R.t; r.reloadDur = R.dur;
      if (W.perRound && R.t >= R.next) { if (this.take()) { R.next += W.perRound * this.slow(); R.loaded++; } else R.done = true; }
      if (!W.perRound && R.t >= R.dur) { while (this.mag[this.cur] < W.mag && this.take()); R.done = true; }
      if (this.mag[this.cur] >= W.mag || R.done || (c.fire && this.mag[this.cur] > 0)) { this.reloading = null; r.act2 = null; this.cd = .15; }
      return null;
    }
    if (c.reload && !W.melee && this.mag[this.cur] < W.mag && this.ammo[W.ammo] > 0) { const dur = W.perRound ? W.perRound * (W.mag - this.mag[this.cur]) * this.slow() + .2 : (W.reload || 1.4) * this.slow(); this.reloading = { t: 0, next: .2, dur, loaded: 0 }; return null; }
    if (W.melee) {
      if ((c.melee || c.fire) && this.melee <= 0) { this.melee = 1 / W.rate; r.act2 = 'melee'; r.act2T = 0; return 'melee'; }
      if (r.act2 === 'melee') { r.act2T += dt; if (r.act2T > .5) r.act2 = null; }
      return null;
    }
    if (c.melee && this.melee <= 0) { this.melee = .55; r.act2 = 'melee'; r.act2T = 0; return 'melee'; }
    if (r.act2 === 'melee') { r.act2T += dt; if (r.act2T > .5) r.act2 = null; }
    // the bow: held fire draws it, letting go looses (a full draw is steady and strong)
    if (this.cur === 'bow') {
      if (c.fireHeld && this.mag.bow > 0 && this.drawT <= 0) { this.bow = Math.min(1, this.bow + dt / W.draw); r.act2 = 'draw'; r.act2T = this.bow * .7; return null; }
      if (this.bow > .15 && !c.fireHeld) { const b = this.bow; this.bow = 0; r.act2 = null; this.mag.bow = 0; this.loose = b; this.reloadSoon = .5; return 'fire'; }
      this.bow = 0; if (this.mag.bow === 0 && (this.reloadSoon -= dt) <= 0 && this.ammo.arrows > 0) { this.ammo.arrows--; this.mag.bow = 1; }
      return null;
    }
    // the trigger always answers: a press while the gun cycles (or is being drawn) is kept 0.45 s and fires when it can
    if (c.fire) this.queued = .45; this.queued = Math.max(0, (this.queued || 0) - dt);
    if (this.lever > 0) { this.lever -= dt; r.act2 = 'lever'; r.act2T = .55 - this.lever; if (this.lever <= 0 && r.act2 === 'lever') r.act2 = null; }
    if ((c.fire || this.queued > 0) && this.cd <= 0 && this.drawT <= 0) {
      this.queued = 0;
      if (this.mag[this.cur] <= 0) { this.cd = .3; if (this.ammo[W.ammo] > 0) { const dur = W.perRound ? W.perRound * W.mag * this.slow() + .2 : (W.reload || 1.4) * this.slow(); this.reloading = { t: 0, next: .2, dur, loaded: 0 }; } return 'dry'; }
      this.mag[this.cur]--; this.cd = 1 / W.rate; this.shots++;
      this.cond[this.cur] = Math.max(0, (this.cond[this.cur] ?? 1) - .004);
      r.recoil = W.recoil; r.muzzle = 1; this.bloomAtShot = this.bloom || 0; this.bloom = Math.min(1.5, (this.bloom || 0) + (W.pellets ? 1.2 : W.rate > 2 ? .7 : .5));
      if (this.cur === 'repeater') this.lever = .55;   // (the lever worked between shots: the rig shows it)
      return 'fire';
    }
    return null;
  }
  take() { const W = this.W; if (this.ammo[W.ammo] <= 0) return false; this.ammo[W.ammo]--; this.mag[this.cur]++; return true; }
  slow() { return (this.cond[this.cur] ?? 1) < .6 ? 1.2 : 1; }
  /** gun oil: every gun's condition back to 1 */
  oil() { for (const k of Object.keys(this.cond)) this.cond[k] = 1; }
  /** the wheel's entries: the weapons carried, in order */
  carried() { return ARSENAL.filter(w => this.has.has(w)); }
  state() { return { has: [...this.has], cur: this.cur, mag: { ...this.mag }, ammo: { ...this.ammo }, cond: { ...this.cond } }; }
  load(s) { if (!s) return; this.has = new Set(s.has); this.cur = s.cur; Object.assign(this.mag, s.mag); Object.assign(this.ammo, s.ammo); Object.assign(this.cond, s.cond); this.r.weapon = this.cur; }
}
