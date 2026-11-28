// A rider: a person (on foot: their own body in the world) and their horse (play/horse.js), whoever drives them.
// kind: 'local' (a player on this machine), 'bot' (the AI: the same controls), 'remote' (another copy's rider, drawn
// from the network, not simulated) or 'ghost' (Mail Run: drawn translucent, no effect at all). The world keeps a list
// of riders, never one global hero (a server host has none of its own). On foot (S1): walk 28, jog 60, sprint 105,
// crouch 22 u/s; the turn starts within a step; vault (to 1.2 m) and mantle (to 2.5 m) at a jump into a ledge.
import { M, clamp, lerp, approach, approachAng, angDiff, PI } from '../core.js';
import { Horse } from './horse.js';
import { Reserves } from '../sim/reserves.js';
import { riderShapes } from './combat.js';

export const FOOT = { walk: 28, jog: 60, sprint: 105, crouch: 22, accel: 520, decel: 700, turn: 14, jump: 100, vault: 19, mantle: 40, carry: 22 };
export { GAIT } from './horse.js';
let nextId = 1;
export class Rider {
  constructor(o = {}) {
    Object.assign(this, { id: o.id ?? nextId++, slot: o.slot ?? 0, name: o.name || '', color: o.color || '#e8443a', kind: o.kind || 'local', look: o.look || 'jo', seed: o.seed,
      x: o.x || 0, y: o.y || 0, z: o.z || 0, yaw: o.yaw || 0, vx: 0, vy: 0, vz: 0, _speed: 0, _gait: 0, phase: 0, grounded: true, move: 'stand', crouch: false, walkOn: false, sprint: false,
      alive: true, actor: null, snaps: [], data: {}, mountT: 0, vaultT: 0, vault: null,
      weapon: o.weapon || 'revolver', drawn: false, ads: false, aimYaw: o.yaw || 0, aimPitch: 0, act2: null, act2T: 0, surrender: 0, carry: null, flash: 0, muzzle: 0,
      reserves: new Reserves(), horse: o.horse || null, mounted: o.mounted ?? true });
    if (this.horse === null && this.mounted && (this.kind === 'local' || this.kind === 'bot' || this.kind === 'npc')) this.horse = new Horse({ x: this.x, y: this.y, yaw: this.yaw, coat: o.coat, bond: 200 });
    if (this.horse) { this.horse.rider = this.mounted ? this : null; this.horse.owner = this; }
  }
  get sim() { return this.kind === 'local' || this.kind === 'bot' || this.kind === 'npc'; }
  get riding() { return this.mounted && !!this.horse; }
  get speed() { return this.riding && this.sim ? Math.abs(this.horse.speed) : this._speed; } set speed(v) { this._speed = v; }
  get gait() { return this.riding && this.sim ? this.horse.gait : this._gait; } set gait(v) { this._gait = v; }
  get wind() { return this.riding && this.sim ? this.horse.wind : this.reserves.ring.wind; }
  get hp() { return this.reserves.ring.health; } set hp(v) { this.reserves.ring.health = v; }
  /** the bodies in the world (simulated riders only): the horse's, and the person's while on foot */
  spawn(world) {
    if (!this.sim) return;
    if (this.horse) { if (this.riding) { this.horse.x = this.x; this.horse.y = this.y; this.horse.yaw = this.yaw; } this.horse.spawn(world); }
    if (!this.riding) this.footBody(world);
    this.z = world.ground(this.x, this.y); this.world = world;
  }
  footBody(world) { if (this.actor) return; const z = world.ground(this.x, this.y); this.actor = world.hero({ x: this.x, y: this.y, z: z + 1, r: 4.5, half: 9, visible: false, shadow: false, slope: 48, step: 5, snap: 5 }); }
  remove(world) { if (this.actor) { world.remove(this.actor); this.actor = null; } if (this.horse && this.horse.owner === this) this.horse.remove(world); }
  place(x, y, yaw) {
    this.x = x; this.y = y; if (yaw !== undefined) this.yaw = yaw; this._speed = 0;
    if (this.world) this.z = this.world.ground(x, y);   // (on the ground where she is put: not at the height she left)
    if (this.riding) this.horse.place(x, y, yaw); else if (this.actor) this.actor.place(x, y, this.world ? this.z + 1 : this.actor.z);
  }
  /** onto the horse (within 3 m of it): the body leaves the world, the person rises into the saddle (the rig eases) */
  mount(world) {
    const h = this.horse; if (!h || this.mounted || Math.hypot(h.x - this.x, h.y - this.y) > 3.2 * M || h.deadHorse || h.downT > 0) return false;
    if (this.actor) { world.remove(this.actor); this.actor = null; }
    const c = this.carry;   // (what she carried goes on the horse: a pelt in the bags, a carcass or a body over the back if it is free, else left on the ground)
    if (c) { if (c.pelt) (h.pelts || (h.pelts = [])).push(c); else if (!h.load) { h.load = c; c.carried = h; } else c.carried = null; }
    this.mounted = true; h.rider = this; h.ai = 'idle'; h.target = null; h.speed = 0; this.mountT = 1; this.carry = null; return true;
  }
  /** soft cover against a shot from (x, y): on foot, crouched, with something at least 14 u tall within 10 u on the line
   *  toward the shooter (notes/design.md S1): half the shots that would hit are stopped by it (story/scene.js onHit) */
  inCover(world, from) {
    if (this.riding || !this.crouch || !this.alive || !world || !world.ray) return false;
    const dx = from.x - this.x, dy = from.y - this.y, d = Math.hypot(dx, dy) || 1, z = world.ground(this.x, this.y) + 14;
    const hit = world.ray(this.x, this.y, z, dx / d, dy / d, 0, Math.min(10, d), { skip: this.actor, level: true });
    return !!hit;
  }
  /** off the horse, 1.15 m to its left (the rig walks the body down that way), the long gun kept */
  dismount(world) {
    const h = this.horse; if (!this.mounted || !h) return false;
    this.mounted = false; h.rider = null; h.ai = 'idle'; h.speed = 0;
    const side = h.yaw - PI / 2; this.x = h.x + Math.cos(side) * 1.15 * M; this.y = h.y + Math.sin(side) * 1.15 * M; this.yaw = h.yaw; this._speed = 0;
    this.footBody(world); this.mountT = .8; return true;
  }
  /** one step of a simulated rider: c = { move: [x, y] (a world direction, 0..1), sprint, spur, jump, crouch (pressed),
   *  walk (pressed: toggles), back, rear, drift, aim, aimYaw, stop } */
  step(dt, c, bounds) {
    if (!this.sim) return;
    if (!this.alive) { if (this.actor) { this.actor.vx = approach(this.actor.vx, 0, 600 * dt); this.actor.vy = approach(this.actor.vy, 0, 600 * dt); } if (this.horse && this.riding) this.horse.drive(dt, { move: [0, 0] }, bounds); return; }
    this.mountT = Math.max(0, this.mountT - dt);
    if (this.riding) {
      this.horse.drive(dt, this.mountT > 0 ? { move: [0, 0] } : c, bounds);
      this.phase += dt * [0, 1.9, 2.6, 2.1, 2.6][this.horse.gait];
    } else {
      this.foot(dt, c, bounds);
      if (this.horse && !this.horse.rider) this.horse.wander(dt, {}, bounds);
    }
    this.aimYaw = c.aimYaw ?? (this.riding ? this.horse.yaw : this.yaw);
  }
  /** on foot: the stick's way at once (the turn starts within a step), the speed eased; crouch and walk toggles; a jump
   *  into a ledge vaults or mantles it */
  foot(dt, c, bounds) {
    const a = this.actor; if (!a) return;
    if (this.vault) return this.stepVault(dt);
    if (c.crouch) this.crouch = !this.crouch;
    if (c.walk) this.walkOn = !this.walkOn;
    const mv = c.move || [0, 0], push = Math.min(1, Math.hypot(mv[0], mv[1]));
    this.sprint = !!c.sprint && push > .5 && !c.aim && !this.crouch && !this.carry;
    const turnRate = this.kind === 'npc' ? 6 : FOOT.turn;   // (a gunman turns at a man's pace; the player's body answers the stick at once)
    let top = push < .08 ? 0 : this.carry ? FOOT.carry : this.crouch ? FOOT.crouch * push : this.leading ? FOOT.walk : this.sprint ? FOOT.sprint : (this.walkOn || push < .6) ? FOOT.walk : FOOT.jog;   // (leading the horse: a walk)
    if (c.aim && !this.crouch) top = Math.min(top, FOOT.walk * 1.4);
    const want = push > .08 ? [mv[0] / push * top, mv[1] / push * top] : [0, 0];
    const acc = (top > this._speed ? FOOT.accel : FOOT.decel) * dt;
    let vx = approach(a.vx, want[0], acc), vy = approach(a.vy, want[1], acc);
    if (bounds) { const pad = 20 * M; if ((this.x < bounds[0] + pad && vx < 0) || (this.x > bounds[2] - pad && vx > 0)) vx = 0; if ((this.y < bounds[1] + pad && vy < 0) || (this.y > bounds[3] - pad && vy > 0)) vy = 0; }
    a.vx = vx; a.vy = vy; this._speed = Math.hypot(vx, vy);
    // the facing: along the run, or to the aim while aiming (strafing)
    if (c.aim && c.aimYaw !== undefined) this.yaw = approachAng(this.yaw, c.aimYaw, turnRate * dt * 1.4);
    else if (push > .08) this.yaw = approachAng(this.yaw, Math.atan2(mv[1], mv[0]), turnRate * dt);
    this.move = !a.grounded ? 'air' : this.crouch ? 'crouch' : 'stand';
    if (c.jump && a.grounded) {
      const L = this.world && push > .3 ? findLedge(this.world, this, this.yaw) : null;
      if (L && L.h <= FOOT.mantle) this.startVault(L); else { a.jump(FOOT.jump); this.move = 'air'; }
    }
  }
  startVault(L) { this.vault = { L, t: 0, dur: L.h <= FOOT.vault && L.thin ? .45 : .7, from: [this.x, this.y, this.z] }; this.move = L.h <= FOOT.vault && L.thin ? 'vault' : 'mantle'; if (this.actor) { this.actor.vx = this.actor.vy = 0; } }
  stepVault(dt) {
    const V = this.vault; V.t += dt; const u = clamp(V.t / V.dur, 0, 1), L = V.L, over = this.move === 'vault';
    const ex = over ? L.x + (L.x - V.from[0]) * .9 : L.x, ey = over ? L.y + (L.y - V.from[1]) * .9 : L.y, ez = over ? Math.min(L.z, V.from[2]) : L.z;
    const x = lerp(V.from[0], ex, u), y = lerp(V.from[1], ey, u), z = lerp(V.from[2], ez, u) + Math.sin(u * PI) * (L.z - V.from[2] + 4) * (over ? 1 : .3);
    if (this.actor) this.actor.place(x, y, Math.max(z, L.z * u));
    if (u >= 1) { this.vault = null; this.move = 'stand'; if (this.actor) this.actor.place(ex, ey, ez + 1); }
  }
  /** after world.step: read the bodies back */
  sync() {
    if (!this.sim) return;
    if (this.horse) this.horse.sync();
    if (this.riding) { const h = this.horse; this.x = h.x; this.y = h.y; this.z = h.z; this.yaw = h.yaw; this.vx = h.vx; this.vy = h.vy; this.grounded = !h.air; }
    else if (this.actor) { const a = this.actor; this.x = a.x; this.y = a.y; this.z = a.z; this.vx = a.vx; this.vy = a.vy; this.vz = a.vz; this.grounded = a.grounded; const s = Math.hypot(a.vx, a.vy); if (s < this._speed - 20) this._speed = s; }
  }
  hitShapes() { return riderShapes(this); }
  /** a hit: health spent (a flinch), at none the rider dies (falls from the saddle); returns true if it killed */
  hurt(h) {
    if (!this.alive) return false;
    this.reserves.spend('health', h.dmg); this.flash = .12; this.lastHit = h;
    const from = h.shooter ? Math.atan2(this.y - h.shooter.y, this.x - h.shooter.x) : 0, k = (h.zone === 'head' ? 30 : 20) * (({ shotgun: .55, repeater: 1.4, revolver: 1.15, bow: 1.2 })[h.weapon] || 1);
    { const q = this.hitKick, x = Math.cos(from) * k + (q ? q[0] : 0), y = Math.sin(from) * k + (q ? q[1] : 0), m = Math.hypot(x, y), c = m > 40 ? 40 / m : 1; this.hitKick = [x * c, y * c, 0]; } this.hitZone = h.zone;   // (by the gun's weight; a shotgun's pellets add up)
    if (this.horse && this.riding && h.dmg > 20) this.horse.fright = Math.max(this.horse.fright, .6);
    if (this.hp <= 0) { this.knock = ({ shotgun: 1.3, repeater: .6, revolver: .35 })[h.weapon] || .2; this.die(from, this.riding ? 'saddle' : h.zone === 'head' ? 'head' : 'back'); return true; }   // (knock: metres a killing shot throws him)
    return false;
  }
  die(dir = 0, kind = 'back') {
    if (this.knock && !this.riding) { const d = this.knock * M; this.x += Math.cos(dir) * d; this.y += Math.sin(dir) * d; if (this.world) this.z = this.world.ground(this.x, this.y); if (this.actor) this.actor.place(this.x, this.y, this.z + 1); }   // (thrown back by the shot)
    this.alive = false; this.dead = true; this.deadDir = dir; this.deadKind = kind; this.drawn = false; this.ads = false; this.act2 = null;
    if (this.riding && this.world) { this.dismount(this.world); this.horse.ai = 'flee'; this.horse.fleeFrom = { x: this.x - Math.cos(dir) * 50, y: this.y - Math.sin(dir) * 50 }; this.horse.fleeT = 5; }
    if (this.actor) this.actor.setSolid(false);
  }
  /** back on their feet (a respawn, a revive, a retry): full health, standing */
  revive(hp = 100) { this.alive = true; this.dead = false; this.reserves.ring.health = hp; if (this.actor) this.actor.setSolid(true); }
  /** a network state: compact numbers (sim/codec.js packs them) */
  state() { return { x: Math.round(this.x), y: Math.round(this.y), z: Math.round(this.z), yaw: Math.round(this.yaw * 100), gait: this.gait, speed: Math.round(this.speed) }; }
  /** a state from the network (remote and ghost riders): buffered, drawn 150 ms in the past */
  heard(s, t = performance.now()) {
    this.snaps.push({ t, x: s.x, y: s.y, z: s.z, yaw: s.yaw / 100, gait: s.gait, speed: s.speed || 0 });
    if (this.snaps.length > 30) this.snaps.shift();
  }
  /** where a remote or ghost rider is drawn now (150 ms back; extrapolated at most 250 ms; a jump past 6 m snaps) */
  interpolate(now = performance.now()) {
    const S = this.snaps; if (!S.length) return;
    const t = now - 150; let a = S[0], b = S[S.length - 1];
    for (let i = 0; i < S.length - 1; i++) if (S[i].t <= t && S[i + 1].t >= t) { a = S[i]; b = S[i + 1]; break; }
    if (t >= b.t) { const ex = Math.min(.25, (t - b.t) / 1000); this.x = b.x + Math.cos(b.yaw) * b.speed * ex; this.y = b.y + Math.sin(b.yaw) * b.speed * ex; this.z = b.z; this.yaw = b.yaw; }
    else {
      const u = clamp((t - a.t) / Math.max(1, b.t - a.t), 0, 1), far = Math.hypot(b.x - a.x, b.y - a.y) > 6 * M;
      this.x = far ? b.x : lerp(a.x, b.x, u); this.y = far ? b.y : lerp(a.y, b.y, u); this.z = lerp(a.z, b.z, u); this.yaw = a.yaw + angDiff(a.yaw, b.yaw) * u;
    }
    const last = S[S.length - 1]; this._gait = last.gait; this._speed = last.speed;
    this.vx = Math.cos(this.yaw) * this._speed; this.vy = Math.sin(this.yaw) * this._speed;
  }
}
/** a ledge ahead (yaw) of a rider's feet within reach: a wall at the knees or chest with a top to stand on and room above;
 *  thin: the ground drops away again beyond it (a vault). From the shooter kit's findLedge. */
export function findLedge(world, r, yaw, reach = FOOT.mantle) {
  const f = [Math.cos(yaw), Math.sin(yaw)], o = { skip: r.actor };
  let w = null; for (const hz of [7, 15, 24]) { w = world.ray(r.x, r.y, r.z + hz, f[0], f[1], 0, 18, o); if (w && !w.actor && Math.abs(w.nz) < .55) break; w = null; }
  if (!w) return null;
  const ex = w.x - w.nx * 3.5, ey = w.y - w.ny * 3.5, top = world.ray(ex, ey, r.z + reach + 3, 0, 0, -1, reach + 6, { skip: r.actor, level: true });
  if (!top || top.nz < .7) return null;
  const h = top.z - r.z; if (h < 5 || h > reach) return null;
  if (world.ray(ex, ey, top.z + 1, 0, 0, 1, 27, { skip: r.actor, level: true })) return null;
  const bx = w.x - w.nx * 15, by = w.y - w.ny * 15, far = world.ray(bx, by, top.z + 2, 0, 0, -1, 30, { skip: r.actor, level: true });
  return { x: ex, y: ey, z: top.z, h, thin: !far || far.z < top.z - 6 };
}
