// A player on this machine: their rider, camera, controls, HUD, weapons, Hush and wheel, and the step that joins
// them. The aim comes from the camera through the reticle (the shot from the gun toward what the reticle covers);
// on a gamepad, aim assist (off / light / standard: notes/design.md S3) slows the look over a target and, standard,
// nudges toward the nearest within 3°: never a sticky lock. Slow time (Hush, the wheel) only in single player.
import { E, M, T, clamp, angDiff } from '../core.js';
import { ChaseCam, CineCam } from './camera.js';
import { moveOf } from '../input.js';
import { Control } from './control.js';
import { Arms } from './arms.js';
import { Hush, HUSH } from './hush.js';
import { WEAPONS } from './combat.js';
import { Hud } from '../ui/hud.js';
import { Wheel } from '../ui/wheel.js';
import { act } from './interact.js';
import { muzzleOf } from '../actors/draw.js';

export class Player {
  constructor(game, input, rider, o = {}) {
    this.game = game; this.input = input; this.rider = rider; this.cam = new ChaseCam({ yaw: rider.yaw }); this.cine = new CineCam(); this.cineOn = false;
    this.ctl = new Control(game, input, rider, this.cam); this.hud = o.hud || new Hud(game); this.hud.show(true);
    this.arms = rider.arms || (rider.arms = new Arms(rider, o.arms)); this.hush = new Hush(rider, o.hushRank ?? 1);
    this.wheel = new Wheel(this.hud.el); this.wheel.flicks(input); this.slow = { hush: 1, wheel: 1 }; this.aimHit = null; this.note = null; this.noteT = 0; this.mp = !!o.mp;
  }
  /** one step: ctx = { world, combat, live, mouse (true: this player owns the mouse), mp, hour } */
  step(dt, ctx) {
    const g = this.game, r = this.rider, I = this.input, realDt = dt / Math.max(.05, g.timeScale || 1), w = ctx.world;
    // the wheel: held open, pointed, let go to take; by touch a tap opens it, and a tap on a weapon (or WEAPON again) takes it
    const tapWheel = I === g.input && I.lastDevice === 'touch';
    if (!tapWheel || ctx.live === false || !r.alive) this.wheelOn = false;
    else if (this.wheel.tapped) { this.wheel.tapped = false; this.wheelOn = false; }
    else if (I.pressed('wheel')) this.wheelOn = !this.wheel.isOpen;
    const wheelHeld = ctx.live !== false && r.alive && (tapWheel ? !!this.wheelOn : I.down('wheel'));
    if (wheelHeld && !this.wheel.isOpen) this.wheel.open(this.arms.carried().map(id => ({ id, name: T('weapon.' + id), sub: WEAPONS[id].ammo ? T('hud.ammo', { mag: this.arms.mag[id] ?? 0, more: this.arms.ammo[WEAPONS[id].ammo] ?? 0 }) : '' })), this.arms.cur);
    if (!wheelHeld && this.wheel.isOpen) { const id = this.wheel.close(); if (id) this.arms.equip(id); }
    this.slow.wheel = this.wheel.isOpen && !this.mp ? .3 : 1;
    // by touch a tap picks what it lands on (TOUCH-PLAN.md §4.2): in Hush a foe to paint, else a person or Juniper to act on
    const touch = I === g.input && I.lastDevice === 'touch', tp = touch && ctx.live !== false && r.alive && I.clicked && I.clicked();
    if (tp && !this.wheel.isOpen) this.tapPick(tp, ctx, w);
    const c = this.ctl.read(dt, { realDt, people: ctx.people, world: w, live: ctx.live !== false && r.alive, mouse: ctx.mouse, look: !this.wheel.isOpen, interact: ctx.interact });
    if (c.interact) { const v = c.interact.verb; if (v === 'stow' || v === 'unstow') { r.act2 = 'stow'; r.act2T = 0; } else if (v === 'carry') { r.act2 = 'loot'; r.act2T = .6; }
      const n = act(r, c.interact, { ...ctx.interact, world: w }); if (n) { this.note = n.line || n; this.noteVals = n.vals; this.noteT = 2.2; } if (c.interact.verb === 'dismount') c.dismount = true; if (c.interact.verb === 'mount') c.mount = false; }
    if (this.wheel.isOpen) { this.wheel.point(c.mouseD, I.padAim); if (I.pressed('right') || I.pressed('mvRight')) this.wheel.turn(1); if (I.pressed('left') || I.pressed('mvLeft')) this.wheel.turn(-1); c.fire = c.fireHeld = false; c.aim = false; }   // (keys step round it too)
    if (this.ctl.focus || (this.ctl.focusP && !r.drawn)) { c.aim = false; c.fire = c.fireHeld = false; }   // (aiming with no gun drawn at the horse or a person is focus alone: the gun stays put)
    if (c.aim && !r.drawn) { this.aimHold = (this.aimHold || 0) + dt; if (this.aimHold < .1) c.aim = false; } else this.aimHold = 0;   // (the gun comes out once aim is held 0.1 s with no one in focus: a look at a person never draws)
    // the cinematic camera: the camera key in the saddle; with a waypoint auto-ride (an assist) takes the reins as well, and
    // the stick takes them back. Aiming, a shot or getting down ends it; steered by hand, "up" is the horse's way
    if (r.riding && I.pressed('camera') && !this.ctl.focus) { this.cineOn = !this.cineOn; if (this.cineOn) this.cine.start(r); this.auto = this.cineOn && !!this.waypoint && this.game.settings.autoRide !== false; if (r.horse) r.horse._ar = r.horse._rd = null; }   /* (auto-ride starts afresh: where she was stuck before, or the road she rode, is not now's) */
    if (this.cineOn && (!r.riding || !r.alive || c.aim || c.fire || ctx.live === false)) { this.cineOn = false; this.auto = false; }
    if (this.auto) { const push = Math.hypot(c.move[0], c.move[1]); const ar = !r.riding || push > .3 || !this.waypoint ? null : r.horse.autoRide(this.waypoint); if (!ar) this.auto = false; else Object.assign(c, ar); }
    if (this.cineOn && !this.auto) { const s2 = moveOf(I), f = [Math.cos(r.horse.yaw), Math.sin(r.horse.yaw)]; c.move = [f[0] * -s2[1] - f[1] * s2[0], f[1] * -s2[1] + f[0] * s2[0]]; }
    this.hud.letterbox(this.cineOn);
    // the reticle's ray: from the camera through the middle of its picture
    const pose = this.cam.pose || this.cam.follow(r, w, 0), aimPitch = pose.pitch, cp = Math.cos(aimPitch), dir = [Math.cos(pose.yaw) * cp, Math.sin(pose.yaw) * cp, Math.sin(aimPitch)];   // (the drawn view's own axis: the reticle is its centre, so the shot goes where it shows, kick and all)
    const eye = [pose.x, pose.y, pose.z];
    this.aimHit = ctx.combat ? ctx.combat.trace(eye, dir, 160 * M, r) : null;
    this.assist(dt, ctx);
    this.touchAssists(c, ctx);
    const aimP = this.aimHit ? this.aimHit.p : [eye[0] + dir[0] * 160 * M, eye[1] + dir[1] * 160 * M, eye[2] + dir[2] * 160 * M];
    const gunAt = this.gunOrigin(), gd = norm([aimP[0] - gunAt[0], aimP[1] - gunAt[1], aimP[2] - gunAt[2]]);
    r.aimYaw = Math.atan2(gd[1], gd[0]); r.aimPitch = Math.asin(clamp(gd[2], -1, 1));
    // Hush: its own key, while aiming
    const hushC = { hush: I.pressed('hush'), fire: c.fire, aim: c.aim };
    const hs = this.hush.step(realDt, hushC, { mp: this.mp, aimHit: this.aimHit, setSlow: k => { this.slow.hush = this.mp ? 1 : k; }, fireAt: p => this.firePainted(p, ctx) });
    if (this.hush.on && this.hush.rank >= 2 && !this.mp) c.fire = false;   // (rank 2: fire paints)
    // the weapons
    const did = this.arms.step(dt, c);
    if (did === 'fire' && ctx.combat) { const steady = this.hush.on && this.mp; const hits = ctx.combat.fire(r, this.arms.cur, gunAt, gd, { spreadK: this.arms.spreadK({ steady, atShot: true }), muzzle: this.muzzleAt() || gunAt, rnd: ctx.rnd }); ctx.onShot && ctx.onShot(r, hits); if (this.arms.cur === 'bow') r.recoil = 4; this.feel(this.arms.cur, hits); }
    if (did === 'dry') g.audio.sfx('dry');
    if (did === 'melee' && ctx.melee) ctx.melee(r, null);
    if (this.arms.reloading && this.arms.reloading.loaded !== this._loaded) { this._loaded = this.arms.reloading.loaded; if (this._loaded) g.audio.sfx('reload_round'); }
    if (!this.arms.reloading) this._loaded = 0;
    this.c = c; this.hs = hs;
    return c;
  }
  /** where a shot leaves: the gun's muzzle, near enough (the chest's height, ahead and to the right; higher in the saddle) */
  gunOrigin() { const r = this.rider, z = r.z + (r.riding ? 45 : r.crouch ? 17 : 23.5), rt = r.aimYaw + Math.PI / 2; return [r.x + Math.cos(r.aimYaw) * 7 + Math.cos(rt) * 2, r.y + Math.sin(r.aimYaw) * 7 + Math.sin(rt) * 2, z]; }
  /** where the drawn gun's muzzle is (actors/draw.js muzzleOf): the flash and tracer start there */
  muzzleAt() { return muzzleOf(this.rider); }
  /** fire one painted target: the painted zone, a sure shot (Hush) */
  firePainted(p, ctx) {
    const r = this.rider, o = this.gunOrigin(), t = p.who, tz = t.z + (p.zone === 'head' ? (t.riding ? 44 : 25) : (t.riding ? 36 : 17));
    const d = norm([t.x - o[0], t.y - o[1], tz - o[2]]);
    if (this.arms.mag[this.arms.cur] <= 0 && !WEAPONS[this.arms.cur].melee) return;
    this.arms.mag[this.arms.cur] = Math.max(0, (this.arms.mag[this.arms.cur] || 1) - 1); r.recoil = WEAPONS[this.arms.cur].recoil || 10; r.muzzle = 1; r.drawn = true;
    const hits = ctx.combat.fire(r, this.arms.cur, o, d, { force: true, zone: p.zone, muzzle: this.muzzleAt() || o });
    ctx.onShot && ctx.onShot(r, hits); this.feel(this.arms.cur, hits);
  }
  /** a shot's feel for the one who fired it: the camera kicks up by the gun's weight, the pad rumbles, the reticle marks a
   *  hit (red for a kill) and, alone in the Story, a kill holds the world for a beat */
  feel(weapon, hits) {
    const g = this.game, K = { revolver: [.045, .3, .1], repeater: [.03, .35, .1], shotgun: [.085, .65, .16], bow: [.012, .15, .08] }[weapon] || [.02, .2, .08];
    this.cam.kick(K[0]); if (this.input.rumble) this.input.rumble(K[1], K[2]); if (weapon === 'shotgun') g.shake(1.2);
    const hit = hits && hits.find(h => h.who && h.who !== this.rider), kill = hits && hits.some(h => h.who && h.who !== this.rider && h.who.alive === false);
    if (hit) { this.hud.hitMark(kill); g.audio.sfx(kill ? 'kill_mark' : 'tick'); } if (kill && !this.mp) g.freeze(.06);   // (the marker heard as well as seen)
    // a phone buzzes where a pad rumbles, by Settings, Controller, Vibration (where the browser can: TOUCH-PLAN.md §6.5)
    const I = this.input; if (I === g.input && I.lastDevice === 'touch' && I.rumbleScale > 0 && typeof navigator !== 'undefined' && navigator.vibrate) try { navigator.vibrate(Math.round((kill ? 45 : hit ? 25 : 10) * Math.min(1, I.rumbleScale / .6))); } catch (e) { /* not allowed */ }
  }
  /** aim assist on a gamepad (the setting): slow over a target; standard nudges toward one within 3°. By touch the
   *  engine's Touch assists (Settings, Touch) give the standard one */
  assist(dt, ctx) {
    const I = this.input, pad = I.lastDevice === 'gamepad', mode = pad ? this.game.settings.aimAssist || 'standard' : I.assist ? 'standard' : 'off'; if (mode === 'off' || !this.rider.ads || !ctx.combat) { this.ctl.sense = 1; return; }
    const h = this.aimHit; if (h && h.who && mode === 'light') { this.ctl.sense = .55; return; } this.ctl.sense = 1;
    if (mode !== 'standard') return;
    let best = null, bd = .052;
    for (const b of ctx.combat.o.bodies()) { if (b === this.rider || !b.alive || b.team === 'player') continue; const a = Math.atan2(b.y - this.rider.y, b.x - this.rider.x), d = Math.abs(angDiff(this.cam.yaw, a)); if (d < bd && Math.hypot(b.x - this.rider.x, b.y - this.rider.y) < 60 * M) { bd = d; best = a; } }
    if (best !== null) this.cam.yaw += angDiff(this.cam.yaw, best) * Math.min(1, dt * 4);
  }
  /** a tap on the screen (by touch): the foe nearest it to paint while Hush is on (up to its six), else the person or the
   *  horse nearest it within 12 m to act on (Control.tapTarget; Juniper's verbs open), else nothing (a tap on open
   *  ground lets go of the last). Measured on the screen: within 48 CSS px of the body, the head or the name over it */
  tapPick(tp, ctx, w) {
    const g = this.game, r = this.rider, cv = g.screen && g.screen.canvas, k = cv && cv.clientWidth ? (g.W || 1) / cv.clientWidth : 1, reach = 48 * k;
    if (!w || !w.project) return;
    const near = (list, zs, far) => { let best = null, bd = reach; for (const q of list) { if (!q || q === r || q.alive === false) continue; if (Math.hypot(q.x - r.x, q.y - r.y) > far) continue; for (const z of zs) { const a = w.project(q.x, q.y, (q.z || 0) + z); if (!a) continue; const d = Math.hypot(a[0] - tp[0], a[1] - tp[1]); if (d < bd) { bd = d; best = q; } } } return best; };
    if (this.hush.on) {
      const foes = ctx.combat ? ctx.combat.o.bodies().filter(b => b !== r && b.team !== 'player' && b.alive !== false) : [], q = near(foes, [12, 22, 30], 120 * M);
      if (q && this.hush.paints.length < HUSH.max && !this.hush.paints.some(p => p.who === q)) this.hush.paints.push({ who: q, zone: this.hush.rank >= 3 ? 'head' : 'chest', dz: 17 });
      return;
    }
    const q = near([...(ctx.people || []), r.horse && !r.riding ? r.horse : null], [14, 28, 44], 12 * M);
    this.ctl.tapTarget = q ? { who: q, t: g.time } : null;
  }
  /** the touch assists (TOUCH-PLAN.md §4.5), each only while input.assist (touch, and Settings' Touch assists on): a gun
   *  aimed with a gunman fighting Jo under the sights fires by itself at its own rate; an empty gun reloads; in a fight
   *  with her fists out of a holster a man squared up within reach in front takes the punch. Never anyone else */
  touchAssists(c, ctx) {
    const I = this.input, r = this.rider, A = this.arms, W = WEAPONS[A.cur] || {}; if (!I.assist || !r.alive || !ctx.combat) return;
    const gun = !W.melee && A.cur !== 'bow', hostile = q => !!q && q.alive !== false && !!q.brain && q.brain.state === 'combat' && !q.surrendered && !q.tied && q.team !== 'player';
    const h = this.aimHit;
    if (gun && c.aim && r.drawn && !this.hush.on && !this.hush.queue && (A.mag[A.cur] || 0) > 0 && h && hostile(h.who) && Math.hypot(h.who.x - r.x, h.who.y - r.y) < (W.range || 50 * M)) c.fire = c.fireHeld = true;
    if (gun && (A.mag[A.cur] || 0) === 0 && (A.ammo[W.ammo] || 0) > 0 && !A.reloading && !c.fire && !this.hush.on) c.reload = true;
    if (!r.riding && !r.drawn && !c.aim && !A.reloading) {
      const reach = (WEAPONS[A.cur] && WEAPONS[A.cur].reach) || 1.6 * M, front = q => Math.hypot(q.x - r.x, q.y - r.y) < reach + .3 * M && Math.abs(angDiff(r.yaw, Math.atan2(q.y - r.y, q.x - r.x))) < .8;
      const foe = (ctx.people || []).find(q => q && q !== r && q.alive !== false && q.townie && q.townie.fight > 0 && front(q)) || ctx.combat.o.bodies().find(q => q !== r && hostile(q) && front(q));
      if (foe) c.melee = true;
    }
  }
  /** the game's time scale for this player: the slowest of Hush and the wheel (single player only) */
  get timeScale() { return Math.min(this.slow.hush, this.slow.wheel); }
}
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
