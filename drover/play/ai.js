// The gunmen's brain: an NPC rider (kind 'npc', on foot or mounted) driven by the same controls and weapons as a
// player. They stand watch or patrol; a shot heard, a partner hit or a foe seen (in front, in range, a clear line)
// wakes them; then they fight: holding a distance, strafing, crouching behind what they can; mounted, closing and
// circling. Their aim chases the target a fifth of a second behind (moving across their sights is missed), its error
// grows with the range and the target's speed. Hurt and alone, a man runs or gives up (hands up: he can be tied).
// Ideas from the shooter kit's raiders; written for riders, horses and surrender.
import { muzzleOf } from '../actors/draw.js';
import { E, M, clamp, lerp, angDiff } from '../core.js';
import { Arms } from './arms.js';

export class Gunman {
  constructor(r, o = {}) {
    this.r = r; r.kind = 'npc'; r.team = o.team || 'outlaw'; r.brain = this; r.loot = o.loot || { cash: 1 + ((o.seed || 1) * 37 % 7) + .5, rounds: 6 };
    this.arms = r.arms = new Arms(r, { has: [o.weapon || 'revolver', 'fists'], cur: o.weapon || 'revolver', ammo: o.ammo || { pistol: 36, rifle: 36, shells: 16, arrows: 12 } });
    Object.assign(this, { state: o.state || 'idle', home: [r.x, r.y], t: 1 + (o.seed || 1) % 3, think: 0, seen: -99, last: null, aimP: null, strafe: (o.seed || 1) % 2 ? 1 : -1, strafeT: 1,
      burst: 0, react: 0, post: !!o.post, peaceful: !!o.peaceful, morale: o.brave ?? 1, goal: null, time: 0, crouchT: 0, skill: o.skill ?? .5, giveUp: o.giveUp ?? .5, target: null, rnd: o.rnd || Math.random });
  }
  /** wake: a shot heard, a partner hit, a foe seen (why), from where */
  wake(why, at) { if (!this.r.alive || this.state === 'surrender' || this.state === 'flee') return; if (at) this.last = [at.x, at.y, at.z || 0];
    if (this.peaceful) { if (why !== 'hit' && why !== 'provoke') return; this.peaceful = false; }   /* (a peaceful man - a company guard, a road agent before his call - is not set off by the sight of her or a shot heard: only by a hit, or by being provoked) */
    if (why === 'provoke') { this.state = 'combat'; this.seen = this.time; return; } if (this.state === 'idle' || this.state === 'patrol') { this.state = 'alert'; this.react = why === 'hit' ? .15 : .4 + this.rnd() * .4; } if (why === 'hit') { const sg = this.r.lastHit && this.r.lastHit.weapon === 'shotgun'; this.state = 'combat'; this.seen = this.time; this.stagger = this.r.riding ? .25 : sg ? .75 : .45; this.staggerK = sg ? 1 : .55; this.staggerFrom = at ? [at.x, at.y] : null; }   /* (a shotgun's charge drives a man back further) */ }
  /** a partner went down nearby: courage falls */
  shaken(k = .25) { this.morale -= k; }
  /** one step: ctx = { world, combat, foes() -> [riders], onShot(r, hits) } */
  step(dt, ctx) {
    const r = this.r, w = ctx.world; this.time += dt;
    if (!r.alive) { r.step(dt, { move: [0, 0] }); return; }
    if (this.state === 'tied' || r.tied) { r.surrender = 0; r.drawn = false; r.step(dt, { move: [0, 0] }); return; }
    if (this.state === 'surrender') { r.surrender = Math.min(1, (r.surrender || 0) + dt * 3); r.drawn = false; r.step(dt, { move: [0, 0] }); return; }
    // the nearest foe it can see, a few times a second
    this.think -= dt;
    if (this.think <= 0) {
      this.think = .2 + this.rnd() * .12;
      let best = null, bd = 1e9;
      for (const f of ctx.foes(r)) {
        if (!f.alive) continue;
        const dx = f.x - r.x, dy = f.y - r.y, d = Math.hypot(dx, dy), fov = Math.cos(angDiff(r.yaw, Math.atan2(dy, dx)));
        const range = (f.crouch ? 70 : 150) * M * (this.state === 'combat' ? 1.3 : 1), ez = r.riding ? 44 : 24, tz = f.riding ? 40 : f.crouch ? 15 : 22;
        if (d < range && (fov > .3 || d < 14 * M || this.state === 'combat') && d < bd && w.clear(r.x, r.y, r.z + ez, f.x, f.y, f.z + tz)) { best = f; bd = d; }
      }
      this.target = best;
      if (best) { this.last = [best.x, best.y, best.z]; this.seen = this.time; if (this.state === 'idle' || this.state === 'patrol') this.wake('seen', best); }
    }
    const T = this.target, c = { move: [0, 0], sprint: false, aim: false, fire: false, aimYaw: r.yaw };
    // hurt and alone: run, or give up (checked before the stagger: under steady fire a man is always staggering)
    if (this.state === 'combat' && r.hp < 40 && this.morale < .45 && !this.post) { this.state = this.rnd() < this.giveUp ? 'surrender' : 'flee'; if (this.state === 'surrender') r.surrendered = true; this.fleeFrom = T || this.last && { x: this.last[0], y: this.last[1] }; }
    // hit: a stagger, a step or two back from the shot, no shot of his own meanwhile
    if (this.stagger > 0 && !r.riding) { this.stagger -= dt; const F = this.staggerFrom || [r.x - Math.cos(r.yaw), r.y - Math.sin(r.yaw)], a = Math.atan2(r.y - F[1], r.x - F[0]); r.step(dt, { move: [Math.cos(a) * (this.staggerK || .55), Math.sin(a) * (this.staggerK || .55)], aim: true, fire: false, aimYaw: r.yaw }); return; }   // (pushed back along the shot, still facing the way he was)
    this.stagger = Math.max(0, (this.stagger || 0) - dt);
    if (this.state === 'flee') {
      const F = this.fleeFrom || { x: r.x - 1, y: r.y }, a = Math.atan2(r.y - F.y, r.x - F.x); c.move = [Math.cos(a), Math.sin(a)]; c.sprint = true; c.spur = this.rnd() < .03;
      if (r.horse && !r.riding && Math.hypot(r.horse.x - r.x, r.horse.y - r.y) < 3 * M) r.mount(w);
      r.step(dt, c); return;
    }
    if (this.state === 'idle' || this.state === 'patrol') {   // watch; now and then a short walk round home
      this.t -= dt;
      if (this.t <= 0) { if (this.post || this.rnd() < .5) { this.goal = null; this.t = 2 + this.rnd() * 3; r.yaw += (this.rnd() - .5) * 2; } else { const an = this.rnd() * 6.28, d = 4 + this.rnd() * 9; this.goal = [this.home[0] + Math.cos(an) * d * M, this.home[1] + Math.sin(an) * d * M]; this.t = 6 + this.rnd() * 4; } }
      if (this.goal) { const dx = this.goal[0] - r.x, dy = this.goal[1] - r.y, d = Math.hypot(dx, dy); if (d < 1.5 * M) this.goal = null; else c.move = [dx / d * .5, dy / d * .5]; }
    } else if (this.state === 'arrest') {   // the law, for a lesser crime: ride up to her with a gun on her, no shot unless she shoots
      const J = this.arrestOf; if (J) { const dx = J.x - r.x, dy = J.y - r.y, d = Math.hypot(dx, dy) || 1; c.aimYaw = Math.atan2(dy, dx); c.aim = d < 30 * M;
        if (d > (this.arrestStop || 11) * M) { let a = c.aimYaw; const df = angDiff(r.yaw, a); if (r.riding && Math.abs(df) > 1.2) a = r.yaw + Math.sign(df) * 1.2;   // (a horse is turned, not backed: the way at most 70° off its head)
          c.move = [Math.cos(a), Math.sin(a)]; c.sprint = d > 40 * M; c.gait = d > 60 * M ? 4 : 3; } }
    } else if (this.state === 'alert') {
      this.react -= dt; if (this.last) c.aimYaw = Math.atan2(this.last[1] - r.y, this.last[0] - r.x); c.aim = true; if (this.react <= 0) this.state = 'combat';
      if (!r.riding && this.last) r.yaw = E.approachAng(r.yaw, c.aimYaw, 6 * dt);
    } else {   // the fight
      if (T && this.time - this.seen < .5) {
        const dx = T.x - r.x, dy = T.y - r.y, d = Math.hypot(dx, dy) || 1, toT = Math.atan2(dy, dx);
        // the aim point lags the target (0.22 s), the error grows with range and the target's speed
        const tp = [T.x, T.y, T.z + (T.riding ? 36 : T.crouch ? 14 : 20)];
        if (!this.aimP) this.aimP = tp; else { const q = Math.min(1, dt / .22); this.aimP = this.aimP.map((v, i) => v + (tp[i] - v) * q); }
        c.aim = true; c.aimYaw = Math.atan2(this.aimP[1] - r.y, this.aimP[0] - r.x);
        this.strafeT -= dt; if (this.strafeT <= 0) { this.strafe = -this.strafe; this.strafeT = .8 + this.rnd() * 1.6; r.crouch = !r.riding && !this.post && this.rnd() < .3; }
        if (r.riding) {   // mounted: close in, then circle and shoot
          const circle = d < 28 * M, a = circle ? toT + this.strafe * 1.25 : toT; c.move = [Math.cos(a), Math.sin(a)]; c.sprint = !circle || d > 40 * M; c.spur = !circle && this.rnd() < .02;
        } else {
          const want = this.arms.cur === 'shotgun' ? 8 * M : this.arms.cur === 'repeater' ? 34 * M : 20 * M, rad = this.post ? 0 : d > want + 10 * M ? 1 : d < want - 8 * M ? -1 : 0, tx = dx / d, ty = dy / d;
          const mv = [tx * rad - ty * this.strafe * .7, ty * rad + tx * this.strafe * .7], ml = Math.hypot(mv[0], mv[1]);
          if (!this.post && ml > .01) c.move = [mv[0] / ml * .7, mv[1] / ml * .7];
        }
        // shoot once it faces the target: bursts, pauses
        const facing = Math.abs(angDiff(r.riding ? r.yaw : r.yaw, toT)) < (r.riding ? 1.4 : .35);
        if (r.riding || !r.riding) r.yaw = r.riding ? r.yaw : E.approachAng(r.yaw, toT, 8 * dt);
        this.burst -= dt;
        if (facing && this.burst <= 0 && d < 70 * M) { c.fire = true; if (this.rnd() < .3) this.burst = .8 + this.rnd() * 1.2; }
      } else if (this.last) {   // lost sight: go where it was last seen
        const dx = this.last[0] - r.x, dy = this.last[1] - r.y, d = Math.hypot(dx, dy); if (d > 3 * M) c.move = [dx / d * .7, dy / d * .7]; else if (this.time - this.seen > 12) { this.state = 'patrol'; this.last = null; }
      }
    }
    r.step(dt, c);
    const act = this.arms.step(dt, c);
    if (act === 'fire' && T && ctx.combat) {
      const ez = r.riding ? 44 : r.crouch ? 17 : 24, o = [r.x, r.y, r.z + ez], aim = this.aimP || [T.x, T.y, T.z + 20], d = Math.hypot(aim[0] - o[0], aim[1] - o[1], aim[2] - o[2]) || 1;
      const err = (.025 + (1 - this.skill) * .05) * (1 + d / (40 * M)) * (1 + Math.min(1, T.speed / 100) * 1.5);
      const dir = [(aim[0] - o[0]) / d + (this.rnd() - .5) * err * 2, (aim[1] - o[1]) / d + (this.rnd() - .5) * err * 2, (aim[2] - o[2]) / d + (this.rnd() - .5) * err];
      const l = Math.hypot(...dir), hits = ctx.combat.fire(r, this.arms.cur, o, dir.map(v => v / l), { spreadK: 1, rnd: this.rnd, muzzle: muzzleOf(r) || o });
      ctx.onShot && ctx.onShot(r, hits);
    }
    if (act === 'melee' && T && Math.hypot(T.x - r.x, T.y - r.y) < 2.2 * M && ctx.melee) ctx.melee(r, T);
  }
}
