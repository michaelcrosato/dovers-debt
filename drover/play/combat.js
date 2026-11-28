// Gunplay (S3): the weapons (notes/design.md S3), hitscan against bodies (people on foot or in the saddle, horses,
// animals) with hit zones (head ×2.5, chest ×1.2, limbs ×0.6), the bow's arrows in flight, the walls and ground that
// stop a shot (world.ray), tracers, muzzle flashes, impacts and the guns' voices. A Combat belongs to one world; its
// bodies are anything with hitShapes() and hurt(). No gore: hits show as dust and a flinch.
import { E, M, clamp, lerp } from '../core.js';

export const WEAPONS = {
  revolver: { flash: 1.7, mag: 6, dmg: 40, rate: 3, spread: .008, hip: .05, range: 50 * M, perRound: .3, ammo: 'pistol', recoil: 18, sound: 'gun_revolver', fit: 'small' },
  repeater: { flash: 2.1, mag: 12, dmg: 55, rate: 1.5, spread: .006, hip: .045, range: 120 * M, perRound: .35, ammo: 'rifle', recoil: 14, sound: 'gun_repeater', fit: 'big' },
  shotgun: { flash: 3.4, mag: 2, dmg: 14, pellets: 9, rate: 3, spread: .035, hip: .09, range: 18 * M, reload: 1.6, ammo: 'shells', recoil: 26, sound: 'gun_shotgun', fit: 'none' },
  bow: { mag: 1, dmg: 70, rate: 1, spread: .004, hip: .03, range: 70 * M, draw: .8, ammo: 'arrows', recoil: 4, sound: 'bow', projectile: 260 * M / 16 * 4, fit: 'all' },
  knife: { melee: 35, reach: 1.6 * M, rate: 1.6 }, fists: { melee: 12, reach: 1.4 * M, rate: 2.2 }
};
export const ZONE = { head: 2.5, chest: 1.2, limb: .6 };
/** the order the wheel lists them */
export const ARSENAL = ['revolver', 'repeater', 'shotgun', 'bow', 'knife', 'fists'];
/** the guns' voices, made from the engine's synth (no sound files): a crack and a tail, a boom, a twang */
export const SOUNDS = {
  gun_revolver: { wave: 'noise', freq: 900, to: 120, dur: .22, vol: .55 },
  gun_repeater: { wave: 'noise', freq: 1400, to: 160, dur: .32, vol: .6 },
  gun_shotgun: { wave: 'noise', freq: 600, to: 60, dur: .45, vol: .75 },
  bow: { wave: 'triangle', freq: 'A3', to: 'E3', dur: .12, vol: .3 },
  hit_body: { wave: 'noise', freq: 300, to: 90, dur: .08, vol: .35 }, ricochet: { wave: 'sine', freq: 'C7', to: 'G5', dur: .18, vol: .12 },
  dry: { wave: 'square', freq: 'C6', dur: .03, vol: .15 }, reload_round: { wave: 'square', freq: 'A5', to: 'E5', dur: .04, vol: .12 }, cock: { wave: 'square', freq: 'E5', to: 'C5', dur: .06, vol: .14 },
  punch_hit: { wave: 'noise', freq: 220, to: 80, dur: .1, vol: .4 }, whoosh: { wave: 'noise', freq: 1800, to: 600, dur: .12, vol: .12 }
};
let defined = false;
export function defineSounds(audio) { if (defined) return; defined = true; for (const [k, v] of Object.entries(SOUNDS)) audio.define(k, v); }

/** closest approach of a ray (o + d·t, t in [0, max]) to a segment a–b: { t, dist, s (0..1 along a–b) } */
export function raySeg(o, d, max, a, b) {
  // (the closest points of the ray's run, o + d·t for t in [0, max], and the segment a→b, as two segments: when one
  //  end is clamped the other is found again from it, so a shot nearly along a body's length (quartering, from behind)
  //  is measured truly; clamping both once and stopping put such a shot metres wide of a heart it passed through)
  const d1 = [d[0] * max, d[1] * max, d[2] * max], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [o[0] - a[0], o[1] - a[1], o[2] - a[2]];
  const A = d1[0] * d1[0] + d1[1] * d1[1] + d1[2] * d1[2], E = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], F = u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
  let p = 0, s = 0;
  if (A <= 1e-9 && E <= 1e-9) { p = 0; s = 0; }
  else if (A <= 1e-9) { p = 0; s = clamp(F / E, 0, 1); }
  else { const C = d1[0] * w[0] + d1[1] * w[1] + d1[2] * w[2];
    if (E <= 1e-9) { s = 0; p = clamp(-C / A, 0, 1); }
    else { const B = d1[0] * u[0] + d1[1] * u[1] + d1[2] * u[2], den = A * E - B * B;
      p = den > 1e-12 ? clamp((B * F - C * E) / den, 0, 1) : 0; s = (B * p + F) / E;
      if (s < 0) { s = 0; p = clamp(-C / A, 0, 1); } else if (s > 1) { s = 1; p = clamp((B - C) / A, 0, 1); } } }
  const q = [o[0] + d1[0] * p - a[0] - u[0] * s, o[1] + d1[1] * p - a[1] - u[1] * s, o[2] + d1[2] * p - a[2] - u[2] * s];
  return { t: p * max, s, dist: Math.hypot(q[0], q[1], q[2]) };
}
/** the hit shapes of a rider or person: their body (a capsule: feet to crown, or the seat to the crown in the saddle)
 *  and, in the saddle, the horse's barrel */
export function riderShapes(r) {
  if (!r.alive && !r.dead) return [];
  const sh = [];
  if (r.riding || (r.mounted !== false && !r.sim && r.horse !== false)) {
    const seat = r.z + 25.5, f = [Math.cos(r.yaw), Math.sin(r.yaw)];
    if (!r.dead) sh.push({ who: r, part: 'person', a: [r.x - f[0] * .5, r.y - f[1] * .5, seat], b: [r.x, r.y, seat + 21], r: 3.6, base: seat, h: 21 });
    sh.push({ who: r.horse && r.sim ? r.horse : r, part: 'horse', a: [r.x - f[0] * 10, r.y - f[1] * 10, r.z + 19], b: [r.x + f[0] * 10, r.y + f[1] * 10, r.z + 19], r: 6.5, horseOf: r });
  } else if (!r.dead) {
    const h = r.crouch ? 20 : r.tied ? 6 : 27.5; sh.push({ who: r, part: 'person', a: [r.x, r.y, r.z + 1], b: [r.x, r.y, r.z + h], r: 4.4, base: r.z, h });
  }
  return sh;
}
export function horseShapes(h) { if (h.deadHorse) return []; const f = [Math.cos(h.yaw), Math.sin(h.yaw)]; return [{ who: h, part: 'horse', a: [h.x - f[0] * 10, h.y - f[1] * 10, h.z + 19], b: [h.x + f[0] * 10, h.y + f[1] * 10, h.z + 19], r: 6.5 }]; }
/** a hit's zone on a person: by its height up the body */
export function zoneOf(shape, z) { if (shape.zone) return shape.zone; if (shape.part !== 'person') return 'chest'; const u = (z - shape.base) / shape.h; return u > .84 ? 'head' : u > .5 ? 'chest' : 'limb'; }

export class Combat {
  /** o: { bodies() -> [things with shapes], onHit(hit), particles, audio, mp (multiplayer rules), rnd } */
  constructor(world, o = {}) { Object.assign(this, { world, o, tracers: [], arrows: [], flashes: [], shotId: 1, rnd: o.rnd || E.rng(o.seed ?? 11) }); }   // (its own seeded rolls: a shot's spread repeats from run to run, never Math.random)
  /** the first body a ray meets before a wall or the ground: { shape, who, zone, t, p } or { wall: true, t, p } or null */
  trace(origin, dir, range, skip) {
    const w = this.world, wall = w.ray(origin[0], origin[1], origin[2], dir[0], dir[1], dir[2], range, { level: true });
    let best = null, limit = wall ? wall.dist : range;
    for (const b of this.o.bodies()) {
      if (b === skip || b.owner === skip || (skip && b === skip.horse && skip.riding)) continue;
      for (const s of (b.hitShapes ? b.hitShapes() : [])) {
        if (s.who === skip) continue;
        const q = raySeg(origin, dir, limit, s.a, s.b);
        // (the first body the ray enters is the one hit; of that body's own shapes, which overlap where they join, the one
        //  whose axis the ray passes nearest for its girth: a heart shot is the heart, not the haunch whose rounded end
        //  reaches over it)
        const enter = q.t - Math.sqrt(Math.max(0, s.r * s.r - q.dist * q.dist)), near = q.dist / s.r;
        if (q.dist <= s.r && q.t < limit && (!best || (s.who === best.who ? near < best.near : enter < best.enter))) { const p = [origin[0] + dir[0] * q.t, origin[1] + dir[1] * q.t, origin[2] + dir[2] * q.t]; best = { shape: s, who: s.who, zone: zoneOf(s, p[2]), t: q.t, p, enter: s.who === (best && best.who) ? Math.min(enter, best.enter) : enter, near }; }
      }
    }
    if (best) return best;
    return wall ? { wall: true, t: wall.dist, p: [wall.x, wall.y, wall.z], n: [wall.nx, wall.ny, wall.nz], ground: wall.ground } : null;
  }
  /** a shot: from origin along dir (normalized) with the weapon's spread (× k); returns the hits. muzzle: where the
   *  tracer starts. The damage is the weapon's × the zone's (a zone forced by Hush paints) */
  fire(shooter, weapon, origin, dir, { spreadK = 1, muzzle = origin, zone = null, rnd = this.rnd, force = null } = {}) {
    const W = WEAPONS[weapon], hits = [];
    if (W.projectile) { this.arrows.push({ p: muzzle.slice(), v: [dir[0] * W.projectile, dir[1] * W.projectile, dir[2] * W.projectile], shooter, weapon, life: 3, zone }); this.sound(W.sound, muzzle); return hits; }
    for (let i = 0; i < (W.pellets || 1); i++) {
      const s = W.spread * spreadK * (W.pellets ? 1 : 1), a = rnd() * Math.PI * 2, m = Math.sqrt(rnd()) * s;
      const up = [0, 0, 1], rt = norm(cross(dir, up)), u2 = cross(rt, dir);
      const d = force ? dir : norm([dir[0] + (rt[0] * Math.cos(a) + u2[0] * Math.sin(a)) * m, dir[1] + (rt[1] * Math.cos(a) + u2[1] * Math.sin(a)) * m, dir[2] + (rt[2] * Math.cos(a) + u2[2] * Math.sin(a)) * m]);
      const h = this.trace(origin, d, W.range, shooter);
      const end = h ? h.p : [origin[0] + d[0] * W.range, origin[1] + d[1] * W.range, origin[2] + d[2] * W.range];
      if (i < (W.pellets ? 9 : 1)) this.tracers.push({ a: muzzle.slice(), b: end, t: W.pellets ? .05 : .07, T: W.pellets ? .05 : .07, small: !!W.pellets });   // (every pellet traced: the spread shows)
      if (h && h.who) { const z = zone && force ? zone : h.zone, dmg = W.dmg * ZONE[z] * (W.pellets ? 1 : 1) * falloff(W, h.t); hits.push({ ...h, zone: z, dmg, weapon, shooter }); }
      else if (h && h.wall) this.impact(h.p, h.ground);
    }
    this.flashes.push({ p: muzzle.slice(), d: dir.slice(), t: .06, r: (W.flash || 1.8) * (shooter && shooter.riding ? 1.3 : 1) });   // (a little larger from the saddle: the camera sits behind and above the rider)
    this.smoke(muzzle, dir, W);
    this.sound(W.sound, muzzle);
    for (const h of hits) this.o.onHit && this.o.onHit(h);
    return hits;
  }
  sound(name, p) { const A = this.o.audio; if (A) A.sfx(name, { vol: this.o.vol ? this.o.vol(p) : 1 }); }
  /** black powder's smoke: a puff thrown out along the shot that hangs, grows and rises (only the picture: Math.random, never the shot's dice) */
  smoke(p, d, W) {
    const P = this.o.particles; if (!P) return; const n = W.pellets ? 11 : 8, big = W.pellets ? 1.3 : 1;
    for (let i = 0; i < n; i++) { const v = (25 + Math.random() * 70) * big, q = 2 + Math.random() * 4; P.add({ kind: 'smoke', x: p[0] + d[0] * q, y: p[1] + d[1] * q, z: p[2] + d[2] * q, vx: d[0] * v + (Math.random() - .5) * 22, vy: d[1] * v + (Math.random() - .5) * 22, vz: d[2] * v + 3 + Math.random() * 10, g: -5, drag: 3.4, max: .6 + Math.random() * .8, size: .95 * big * (.6 + Math.random() * .8), color: ['#e2ded4', '#cfcabe', '#b9b4a8'][Math.floor(Math.random() * 3)] }); }
  }
  impact(p, ground) { const P = this.o.particles; if (P) P.dust(p[0], p[1], p[2], ground ? 4 : 3); if (this.o.onImpact) this.o.onImpact(p, ground); }
  /** the arrows in flight (gravity, the first body or the ground they meet), the tracers and flashes fading */
  step(dt) {
    for (const a of this.arrows) {
      if (a.stuck) { a.life -= dt; continue; }
      const v = a.v, sp = Math.hypot(v[0], v[1], v[2]), d = [v[0] / sp, v[1] / sp, v[2] / sp], len = sp * dt;
      const h = this.trace(a.p, d, len, a.shooter);
      if (h) { a.p = h.p; a.stuck = true; a.life = 6; if (h.who) { const W = WEAPONS[a.weapon], z = a.zone || h.zone; this.o.onHit && this.o.onHit({ ...h, zone: z, dmg: W.dmg * ZONE[z], weapon: a.weapon, shooter: a.shooter, arrow: a }); a.life = 0; } else this.impact(h.p, true); continue; }
      a.p = [a.p[0] + v[0] * dt, a.p[1] + v[1] * dt, a.p[2] + v[2] * dt]; v[2] -= 300 * dt; a.life -= dt;
    }
    this.arrows = this.arrows.filter(a => a.life > 0);
    for (const t of this.tracers) t.t -= dt; this.tracers = this.tracers.filter(t => t.t > 0);
    for (const f of this.flashes) f.t -= dt; this.flashes = this.flashes.filter(f => f.t > 0);
  }
  draw(pen, world) {
    for (const t of this.tracers) {   // (an unlit streak, 2.5 m long, running from the muzzle to where the shot stopped)
      const L = Math.hypot(t.b[0] - t.a[0], t.b[1] - t.a[1], t.b[2] - t.a[2]) || 1, head = Math.min(L, (1 - t.t / t.T) * 1.4 * L + 1.5 * M), n = 7;
      for (let k = 0; k < n; k++) { const s = Math.max(0, head - k * .36 * M) / L; pen.glow(t.a[0] + (t.b[0] - t.a[0]) * s, t.a[1] + (t.b[1] - t.a[1]) * s, t.a[2] + (t.b[2] - t.a[2]) * s, (t.small ? .2 : .3) - k * .025, k < 2 ? '#fff4d0' : '#ffc870'); }
    }
    for (const a of this.arrows) { const v = a.v, s = Math.hypot(v[0], v[1], v[2]) || 1; pen.tube(a.p[0], a.p[1], a.p[2], a.p[0] - v[0] / s * 11, a.p[1] - v[1] / s * 11, a.p[2] - v[2] / s * 11, .25, '#c8a070'); }
    // the muzzle flash: a burst at the muzzle and a tongue of fire along the shot, sized by the gun (it lights only a little
    // round it: a flood of light over the shooter read as a change of light, not a shot)
    for (const f of this.flashes) { const d = f.d || [0, 0, 0], r = f.r; world.glow(f.p[0], f.p[1], f.p[2], r, '#ffd27a', { core: '#fff6d8' }); world.glow(f.p[0] + d[0] * r * 1.6, f.p[1] + d[1] * r * 1.6, f.p[2] + d[2] * r * 1.6, r * .65, '#ffb347', { core: '#ffe9b0' }); }
  }
}
/** damage falls off past half the range, to 60% at its end */
const falloff = (W, t) => t < W.range * .5 ? 1 : lerp(1, .6, clamp((t - W.range * .5) / (W.range * .5), 0, 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
