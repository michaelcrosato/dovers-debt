// Wildlife and hunting (S9, notes/design.md): pronghorn in herds of 4–7 that flee at 70 m; the jackrabbit that runs
// zig-zag; the coyote that scavenges a carcass and flees; wolves in packs of three at night near the rim, that attack;
// carrion birds circling over carcasses (a sign of game). Every animal leaves prints (darker when fresh, gone after
// three minutes) seen within 25 m; Sign (held) brightens them within 80 m, points along the freshest trail and names the
// nearest animal's quality. A kill's pelt grade = clamp(quality + fit + hit, 1, 3): the right weapon (fit 0, else −1),
// a clean head or heart shot (0, else −1; a shotgun on small game −2). Skin it (1.5 s), carry a carcass (a walk), stow
// on the horse. A director keeps a few animals round Jo and takes away the far ones; one of hers left unskinned when
// it goes is a wasteful kill.
import { M, clamp, angDiff, approachAng } from '../core.js';
import { quad, poseQuad, drawQuad, SPECIES } from '../actors/quad.js';
import { height } from '../world/basin.js';
import { hash01 } from '../sim/clock.js';
import { FAUNA, gradeOf, PRINT_LIFE } from '../sim/fauna.js';
export { FAUNA, gradeOf };
export class Animal {
  constructor(kind, x, y, o = {}) {
    const F = FAUNA[kind]; this.kind = kind; this.F = F; this.x = x; this.y = y; this.z = height(x, y); this.yaw = o.yaw || 0;
    this.speed = 0; this.gait = 0; this.state = 'graze'; this.hp = F.hp; this.alive = true; this.quality = o.quality || 1 + Math.floor(hash01(o.seed || 1, 77) * 3);
    this.herd = o.herd || null; this.seed = o.seed || 1; this.t = 0; this.goal = null; this.zig = 0; this.worst = null; this.byJo = false; this.skinned = false;
    this.carcass = false; this.lastPrint = [x, y]; this.lungeT = 0; this.name = 'animal.' + kind; this.team = 'wild';
  }
  get z0() { return this.z; }
  /** the shapes a shot can strike: the head, the forequarters (the heart: 'chest') and the hindquarters */
  hitShapes() {
    if (!this.alive) return []; const k = SPECIES[this.F.rig].k, f = [Math.cos(this.yaw), Math.sin(this.yaw)], z = this.z;
    const at = (a, h) => [this.x + f[0] * a * k, this.y + f[1] * a * k, z + h * k];
    const dog = SPECIES[this.F.rig].canine && !SPECIES[this.F.rig].longEars;   // (a wolf or a coyote carries its head low)
    return [{ who: this, part: 'animal', zone: 'head', a: at(dog ? 17 : 15, dog ? 23 : 26), b: at(dog ? 22 : 19, dog ? 22 : 25), r: 3.2 * k }, { who: this, part: 'animal', zone: 'chest', a: at(2, 20), b: at(9, 20), r: 6 * k }, { who: this, part: 'animal', zone: 'limb', a: at(-10, 20), b: at(2, 20), r: 6 * k }];
  }
  hurt(h) {
    if (!this.alive) return false;
    const order = { head: 0, chest: 1, limb: 2 }; if (!this.worst || order[h.zone] > order[this.worst]) this.worst = h.zone;
    this.hp -= h.dmg; this.flash = .12; this.state = this.kind === 'wolf' ? 'attack' : 'flee'; this.fleeFrom = h.shooter ? { x: h.shooter.x, y: h.shooter.y } : null; this.scared = 6;
    if (this.hp <= 0) { this.alive = false; this.carcass = true; this.state = 'dead'; this.speed = 0; this.gait = 0; this.killedBy = h.weapon; this.byJo = !!(h.shooter && h.shooter.kind === 'local'); this.deadAt = this.t; this.grade = gradeOf(this.kind, this.quality, h.weapon, this.worst); return true; }
    return false;
  }
  /** one step: ctx = { riders (the players' riders), hour, dt, prints (the shared list), herdmates, carcasses, attack(a, who) } */
  step(dt, ctx) {
    this.t += dt; if (!this.alive) return;
    const F = this.F; let want = 0, dir = this.yaw;
    // the nearest rider and how near
    let T0 = null, td = 1e9; for (const r of ctx.riders) { if (!r.alive) continue; const d = Math.hypot(r.x - this.x, r.y - this.y); if (d < td) { td = d; T0 = r; } }
    const tdm = td / M, quiet = T0 && T0.crouch && !T0.riding ? .55 : 1;   // (a crouched hunter on foot gets nearer)
    if (this.scared > 0) this.scared -= dt;
    if (this.kind === 'wolf') {   // the pack hunts: closes in on a rider and lunges; hurt badly, it runs
      if (this.hp < F.hp * .35) this.state = 'flee';
      else if (T0 && (tdm < 70 || (this.state === 'attack' && tdm < 150))) {
        this.state = 'attack'; dir = Math.atan2(T0.y - this.y, T0.x - this.x); want = tdm > 3 ? 4 : 0;
        this.lungeT -= dt; if (tdm < 3.2 && this.lungeT <= 0) { this.lungeT = 1.3; this.lunge = .4; ctx.attack && ctx.attack(this, T0.riding && T0.horse ? T0.horse : T0); }
      } else if (this.state === 'attack' && T0) this.state = 'graze';   // (she is 150 m off: the pack gives the hunt up. It ran her down across the basin)
    } else if (T0 && (tdm < F.wary * quiet || this.scared > 0 || (ctx.shotNear && ctx.shotNear(this) < 120 * M))) {
      this.state = 'flee'; this.scared = Math.max(this.scared, 4);
    } else if (this.state === 'flee' && this.scared <= 0) this.state = 'graze';
    if (this.state === 'flee') {
      const fx = this.fleeFrom && this.scared > 0 ? this.fleeFrom : T0 || { x: this.x - Math.cos(this.yaw), y: this.y - Math.sin(this.yaw) };
      dir = Math.atan2(this.y - fx.y, this.x - fx.x); want = this.kind === 'pronghorn' ? 4 : this.kind === 'rabbit' ? 4 : 3;
      if (this.herd && this.herd.lead !== this && this.herd.lead.alive) dir = this.herd.lead.yaw + (hash01(this.seed, 3) - .5) * .4;   // (a herd runs together)
      if (F.small && this.kind === 'rabbit') { this.zig -= dt; if (this.zig <= 0) { this.zig = .35 + hash01(this.seed, Math.floor(this.t * 3)) * .3; this.zigA = (hash01(this.seed, Math.floor(this.t * 7)) - .5) * 1.8; } dir += this.zigA || 0; }
    } else if (this.state === 'graze' || this.state === 'scavenge') {
      // a coyote goes to a carcass to feed; the rest drift and graze, a herd near its leader
      const meal = this.kind === 'coyote' && ctx.carcasses.find(c => Math.hypot(c.x - this.x, c.y - this.y) < 80 * M);
      if (meal) { this.state = 'scavenge'; const d = Math.hypot(meal.x - this.x, meal.y - this.y); dir = Math.atan2(meal.y - this.y, meal.x - this.x); want = d > 2.5 * M ? 2 : 0; }
      else {
        this.state = 'graze';
        if (!this.goal || this.t > this.goalT) { const lead = this.herd && this.herd.lead !== this && this.herd.lead.alive ? this.herd.lead : this, a = hash01(this.seed, Math.floor(this.t / 6)) * 6.28, r = (8 + hash01(this.seed, Math.floor(this.t / 6) + 9) * 14) * M; this.goal = [lead.x + Math.cos(a) * r, lead.y + Math.sin(a) * r]; this.goalT = this.t + 5 + hash01(this.seed, 5) * 5; }
        const d = Math.hypot(this.goal[0] - this.x, this.goal[1] - this.y); if (d > 2 * M) { dir = Math.atan2(this.goal[1] - this.y, this.goal[0] - this.x); want = 1; }
      }
    }
    this.gait = want; const top = F.speed[want] || 0;
    this.speed += (top - this.speed) * Math.min(1, dt * (top > this.speed ? 2.2 : 3.5));
    this.yaw = approachAng(this.yaw, dir, (want >= 3 ? 3.2 : 2.2) * dt);
    if (this.lunge > 0) { this.lunge -= dt; }
    this.x += Math.cos(this.yaw) * this.speed * dt; this.y += Math.sin(this.yaw) * this.speed * dt; this.z = height(this.x, this.y);
    this.x = clamp(this.x, 40 * M, 2008 * M); this.y = clamp(this.y, 40 * M, 2008 * M);
    // prints, one every 0.9 m
    if (Math.hypot(this.x - this.lastPrint[0], this.y - this.lastPrint[1]) > .9 * M) { this.lastPrint = [this.x, this.y]; ctx.prints.push({ x: this.x, y: this.y, yaw: this.yaw, t: ctx.now, kind: this.kind }); }
  }
}
/** a carcass carried: across Jo's shoulders (sideways to her), or stowed behind Juniper's saddle (along her). The dead
 *  rig's body comes down to 7.5 × its scale above q.z, so q.z is set that much under where the body should lie */
export function hangOn(a, c) {
  const horse = !!c.bond, k = SPECIES[a.F.rig].k, f = [Math.cos(c.yaw), Math.sin(c.yaw)];
  const back = horse ? -6.5 : 0, top = (c.z || 0) + (horse ? 28 : 23.5);   // (the horse's back behind the saddle; a person's shoulders)
  a.x = c.x + f[0] * back; a.y = c.y + f[1] * back; a.z = top - 7.5 * k; a.yaw = c.yaw + (horse ? 0 : Math.PI / 2); a.hung = true;
}
export class Wildlife {
  constructor(seed = 3) { this.animals = []; this.prints = []; this.seed = seed; this.next = 0; this.nid = 1; this.shots = []; }
  get carcasses() { return this.animals.filter(a => a.carcass && !a.skinned); }
  /** a shot at (x, y): animals within 120 m run */
  heard(x, y, t) { this.shots.push({ x, y, t }); }
  /** keep a few animals round the player: herds of pronghorn on the open grass, rabbits, coyotes; wolves at night near
   *  the rim; the far ones taken away (a kill of hers left unskinned: onWaste) */
  direct(ctx) {
    const P = ctx.riders[0]; if (!P) return;
    for (const a of this.animals) if (Math.hypot(a.x - P.x, a.y - P.y) > 520 * M && !(a.carcass && a.byJo && !a.skinned && a.t - a.deadAt < 60)) { a.gone = true; if (a.carcass && a.byJo && !a.skinned && ctx.onWaste) ctx.onWaste(a); }
    this.animals = this.animals.filter(a => !a.gone);
    if (ctx.now < this.next) return; this.next = ctx.now + 4;
    const count = k => this.animals.filter(a => a.kind === k && a.alive).length, night = ctx.hour >= 20 || ctx.hour < 5;
    const spot = (n, rmin, rmax) => { const a = hash01(this.seed, this.nid * 13 + n) * 6.28, r = (rmin + hash01(this.seed, this.nid * 17 + n) * (rmax - rmin)) * M; return [P.x + Math.cos(a) * r, P.y + Math.sin(a) * r]; };
    const inBasin = ([x, y]) => x > 60 * M && y > 60 * M && x < 1990 * M && y < 1990 * M && Math.hypot(x / M - 1240, y / M - 1040) > 180 && Math.hypot(x / M - 680, y / M - 1250) > 80;   // (not in the town or the camp)
    if (count('pronghorn') < 6) { const c = spot(1, 180, 340); if (inBasin(c)) { const n = 4 + Math.floor(hash01(this.seed, this.nid) * 4), herd = { lead: null }; for (let i = 0; i < n; i++) { const a = new Animal('pronghorn', c[0] + (i % 3) * 3 * M, c[1] + Math.floor(i / 3) * 3 * M, { seed: this.nid++, herd, yaw: hash01(this.seed, i) * 6.28 }); herd.lead = herd.lead || a; this.animals.push(a); } } }
    if (count('rabbit') < 4) { const c = spot(2, 60, 200); if (inBasin(c)) this.animals.push(new Animal('rabbit', c[0], c[1], { seed: this.nid++ })); }
    if (count('coyote') < 2) { const c = spot(3, 150, 300); if (inBasin(c)) this.animals.push(new Animal('coyote', c[0], c[1], { seed: this.nid++ })); }
    if (night && count('wolf') < 3 && P.y < 900 * M) { const c = spot(4, 160, 260); if (inBasin(c)) { const herd = { lead: null }; for (let i = 0; i < 3; i++) { const a = new Animal('wolf', c[0] + i * 3 * M, c[1], { seed: this.nid++, herd }); herd.lead = herd.lead || a; this.animals.push(a); } } }
  }
  step(dt, ctx) {
    this.direct(ctx); this.shots = this.shots.filter(s => ctx.now - s.t < 1);
    const shotNear = a => { let d = 1e9; for (const s of this.shots) d = Math.min(d, Math.hypot(s.x - a.x, s.y - a.y)); return d; };
    const C = { ...ctx, prints: this.prints, carcasses: this.carcasses, shotNear };
    this.animals = this.animals.filter(a => !a.sold);   // (sold at the butcher's: gone)
    for (const a of this.animals) { if (a.carried) hangOn(a, a.carried); else if (a.hung) { a.hung = false; a.z = height(a.x, a.y); } a.step(dt, C); }
    if (this.prints.length > 900) this.prints.splice(0, this.prints.length - 700);
    this.prints = this.prints.filter(p => ctx.now - p.t < PRINT_LIFE);
  }
  /** the nearest living animal to (x, y) within d (units) */
  nearest(x, y, d) { let best = null, bd = d; for (const a of this.animals) if (a.alive) { const e = Math.hypot(a.x - x, a.y - y); if (e < bd) { bd = e; best = a; } } return best; }
  /** draw the animals near the camera, the prints (brighter within 80 m while Sign is held, the freshest trail
   *  pointed along), and the birds circling over carcasses */
  draw(pen, world, cam, now, sign, dt) {
    for (const a of this.animals) {
      if (cam && Math.hypot(a.x - cam.x, a.y - cam.y) > 260 * M) continue;
      const q = a._q || (a._q = quad(a.F.rig, { tack: false }));
      Object.assign(q, { x: a.x, y: a.y, z: a.z, yaw: a.yaw, vx: Math.cos(a.yaw) * a.speed, vy: Math.sin(a.yaw) * a.speed, speed: a.speed, gait: a.alive ? Math.min(4, a.gait) : 0, alert: a.state === 'flee' || a.state === 'attack' ? 1 : 0, graze: a.state === 'graze' && a.speed < 4 ? 1 : 0, flash: a.flash || 0 });
      q.hung = !!a.hung; if (a.flash > 0) a.flash -= dt;
      if (!a.alive && !q.dead) q.dead = { t: 0, side: hash01(a.seed, 1) < .5 ? 1 : -1 };
      if (a.lunge > 0 && !q.act) { q.act = 'lunge'; q.actT = 0; }   // (the lunge: a spring forward off the hind legs)
      poseQuad(q, world, dt); drawQuad(pen, q);
      if (a.skinned) { pen.at(a.x, a.y, a.z + 1).box(0, 0, 0, 10 * q.k * 1.6, 5 * q.k * 1.6, .6, '#7a2a1e', a.yaw); pen.at(); }
    }
    const near = sign ? 80 * M : 25 * M;
    for (const p of this.prints) {
      if (!cam || Math.hypot(p.x - cam.x, p.y - cam.y) > near + 20 * M) continue;
      const age = (now - p.t) / PRINT_LIFE, col = sign ? (age < .3 ? '#ffe08a' : '#d8b860') : age < .3 ? '#3a2a1a' : '#6a5440';
      const z = height(p.x, p.y) + .15; pen.at(p.x, p.y, z, p.yaw).box(0, -.9, 0, 1.2, .7, .12, col).box(0, .9, 0, 1.2, .7, .12, col); if (sign && age < .3) pen.glow(0, 0, .5, .5, '#ffd27a'); pen.at();
    }
    // carrion birds: three wheel over each carcass, high up (birds: how many were drawn this frame)
    this.birds = 0;
    for (const c of this.carcasses) for (let i = 0; i < 3; i++) {
      this.birds++;
      const a = now * (.5 + i * .07) + i * 2.1, R = (9 + i * 3) * M, x = c.x + Math.cos(a) * R, y = c.y + Math.sin(a) * R, z = height(c.x, c.y) + (28 + i * 4) * M, flap = Math.sin(now * 9 + i) * 2.4;
      pen.at(x, y, z, a + Math.PI / 2).ball(0, 0, 0, 2.2, 1, .9, '#1e1a18').bar(0, 0, 0, 0, -6, flap, 1.6, .3, '#2a2420').bar(0, 0, 0, 0, 6, flap, 1.6, .3, '#2a2420'); pen.at();
    }
  }
}
