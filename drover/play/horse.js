// A horse: its own body in the world (a capsule the size of its barrel), ridden or on its own. Ridden, the rider's
// controls choose its gait (notes/design.md S2: the stick walks or trots, Shift / ✕ held canters, a spur tapped
// gallops a while, back stops and backs up, a skid stop at bond 3, a rear at bond 2, a drift at bond 4, a jump).
// On its own it stands and grazes, walks after its rider when told to follow, comes at a whistle, and shies and
// bolts from a fright. Its health and wind are Reserves; its bond a Bond (sim/).
import { M, clamp, lerp, approach, approachAng, angDiff, PI } from '../core.js';
import { Reserves } from '../sim/reserves.js';
import { Bond, can } from '../sim/bond.js';
import { horseShapes } from './combat.js';
import { roads, creekAt, height } from '../world/basin.js';

export const GAIT = [0, 29, 64, 112, 200];
const TURN = s => lerp(PI, PI / 3, clamp(s / 200, 0, 1));   // 180°/s at a walk to 60°/s at a gallop
export const WIND = { gallop: 4, regen: 8, spur: 2 };
let nextId = 5000;
/** where a road is left for waypoint `to`: of its points, the nearest the waypoint from which a straight line there can
 *  be ridden (no rise steeper than 0.9 in a 3 m step): a road through a gully is left where the gully opens, not at its
 *  floor under the wall (auto-ride circled there: the soak, riding for a pronghorn north of Painted Draw). Worked out
 *  once for each road and waypoint: { j, dj } (dj in engine units) */
const climbable = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / (3 * M))); let h0 = height(a[0], a[1]);
  for (let i = 1; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n, h = height(x, y); if ((h - h0) / (L / n) > .9) return false; h0 = h; } return true; };
function exitOf(R, to) {
  const key = Math.round(to[0]) + ',' + Math.round(to[1]), C = R._exit || (R._exit = new Map()); if (C.has(key)) return C.get(key);
  const P = R.pts, order = P.map((q, k) => [k, Math.hypot(q[0] * M - to[0], q[1] * M - to[1])]).sort((a, b) => a[1] - b[1]);
  let best = { j: order[0][0], dj: order[0][1] };
  for (const [k, d] of order.slice(0, 60)) if (climbable([P[k][0] * M, P[k][1] * M], to)) { best = { j: k, dj: d }; break; }
  if (C.size > 64) C.clear(); C.set(key, best); return best;
}
export class Horse {
  constructor(o = {}) {
    Object.assign(this, { id: o.id ?? nextId++, name: o.name || '', coat: o.coat || 'bay', x: o.x || 0, y: o.y || 0, z: o.z || 0, yaw: o.yaw || 0, vx: 0, vy: 0, vz: 0,
      speed: 0, gait: 0, gallopT: 0, yawRate: 0, actor: null, rider: null, ai: 'idle', target: null, graze: 0, alert: 0, fright: 0, horseAct: null, air: false,
      reserves: new Reserves(['health', 'wind']), bond: new Bond(o.bond ?? 0), deadHorse: false, flash: 0, backing: false, data: {} });
  }
  get wind() { return this.reserves.ring.wind; }
  get hp() { return this.reserves.ring.health; }
  spawn(world) {
    if (this.actor) return; this.world = world;
    const z = world.ground(this.x, this.y);
    this.actor = world.hero({ x: this.x, y: this.y, z: z + 1, r: 7, half: 7, visible: false, shadow: false, slope: 52, step: 6, snap: 6 });
    this.z = z;
  }
  remove(world) { if (this.actor) { world.remove(this.actor); this.actor = null; } }
  place(x, y, yaw) { this.x = x; this.y = y; if (yaw !== undefined) this.yaw = yaw; if (this.world) this.z = this.world.ground(x, y); if (this.actor) this.actor.place(x, y, this.world ? this.z + 1 : this.actor.z); this.speed = 0; }   // (on the ground where she is put)
  /** ridden: c = { move: [x, y] (a world direction, 0..1), sprint (held), spur (pressed), back (held: the stick pulled
   *  back), rear (pressed), drift (held), jump (pressed), stop }; mp: the game's rules (true: multiplayer) */
  drive(dt, c, bounds) {
    const mv = c.move || [0, 0], push = Math.min(1, Math.hypot(mv[0], mv[1])), lv = this.bond.level, oldYaw = this.yaw;
    // a fright: the horse shies and slows; a calm rider brings it round
    if (this.fright > 0) { this.fright = Math.max(0, this.fright - dt); }
    // the stride's own clock (the rig's footfalls follow it): the leading foreleg lands at the gait's beat
    const L = [1, 27, 42, 54, 96][this.gait] || 1; this.stride = ((this.stride || 0) + Math.abs(this.speed) / L * dt) % 1;
    if (c.spur) { this.onBeat = this.gait >= 3 && Math.abs(((this.stride - (this.gait === 3 ? .54 : .44) + 1.5) % 1) - .5) * L / Math.max(1, Math.abs(this.speed)) < .12;
      this.gallopT = 1.6; if (this.speed > GAIT[2] && this.wind > 0) { if (!this.onBeat) this.reserves.spend('wind', WIND.spur); else this.reserves.ring.wind = Math.min(this.reserves.max('wind'), this.reserves.ring.wind + 1); } }
    this.gallopT = Math.max(0, this.gallopT - dt);
    // the stick pulled against the way it faces: a skid stop at speed (bond 3), else it slows and backs up
    const against = push > .5 && Math.cos(Math.atan2(mv[1], mv[0]) - this.yaw) < -.5;
    if (against && this.speed > 90 && can(this.bond.points, 'skid') && !this.horseAct) { this.horseAct = 'skid'; this.skidT = .9; }
    if (this.skidT > 0) { this.skidT -= dt; this.speed = approach(this.speed, 0, 300 * dt); this.backing = false; }
    // the gait: the stick's push walks or trots; each tap of the spur bumps it a gait (to a gallop while there is
    // wind), holding the spur keeps it (cruise), letting go it eases back to the stick's after 1.6 s
    const base = push < .08 || c.stop ? 0 : push < .6 ? 1 : 2;
    if (c.spur && base) this.want = Math.min(this.wind > 0 ? 4 : 3, Math.max(this.want || 0, base) + 1);
    if (!base) this.want = 0; else if (!c.sprint && this.gallopT <= 0) this.want = base; else if ((this.want || 0) < base) this.want = base;
    if (c.gait && base) this.want = c.gait;   // (auto-ride and the bots ask for a gait outright)
    if (this.want === 4 && this.wind <= 0) this.want = 3;
    let g = this.want || base;
    if (against) g = 0;
    if (this.fright > .4) g = Math.min(g, 1);
    let top = g === 1 ? GAIT[1] * clamp(push / .3, .5, 1) : GAIT[g];
    this.backing = against && this.speed < 8 && !(this.skidT > 0);
    if (this.backing) top = -14;
    // at bond 1–2 she balks where the creek ahead runs deeper than her knees (0.45 m) until the spur is held 1 s; with
    // her health under 30 she won't gallop down a steep slope (notes/design.md S2)
    this.spurHeld = c.sprint ? (this.spurHeld || 0) + dt : 0; this.balkT = Math.max(0, (this.balkT || 0) - dt);
    if (top > 0 && lv <= 2) {
      const ax = this.x + Math.cos(this.yaw) * 2.2 * M, ay = this.y + Math.sin(this.yaw) * 2.2 * M, ck = creekAt(ax / M, ay / M);
      if (ck && ck.level - height(ax, ay) / M > .45 && this.spurHeld < 1) { top = 0; if (this.balkT <= 0) { this.horseAct = 'spook'; this.balkT = 1.5; this.balked = true; } }
    }
    if (top > GAIT[3] && this.hp < 30) { const ax = this.x + Math.cos(this.yaw) * 3 * M, ay = this.y + Math.sin(this.yaw) * 3 * M; if ((height(ax, ay) - height(this.x, this.y)) / (3 * M) < -.22) top = GAIT[3]; }
    // (a 500 kg animal: hard off the mark, easing into its top speed; it comes down from a gallop in about 1.7 s (0.75 g),
    //  1.3 s with the stick held against it)
    const sp0 = Math.abs(this.speed), acc = (Math.abs(top) > sp0 ? 112 * (1.15 - .8 * Math.min(1, sp0 / 200)) : against ? 150 : 120) * dt;
    if (!(this.skidT > 0)) this.speed = approach(this.speed, top, acc);
    if (this.speed > GAIT[3] + 4) { this.reserves.spend('wind', WIND.gallop * dt); if (this.wind <= 0) this.gallopT = 0; }
    else if (this.speed < GAIT[3] - 4) this.reserves.ring.wind = Math.min(this.reserves.max('wind'), this.reserves.ring.wind + WIND.regen * dt);
    const s = Math.abs(this.speed);
    this.gait = s < 4 ? 0 : s < 46 ? 1 : s < 88 ? 2 : s < 156 ? 3 : 4;
    // turning: the stick's way, at the gait's turn rate (a drift at a gallop turns faster, bond 4)
    if (push > .08 && !against) { const rate = TURN(s) * (c.drift && this.gait === 4 && can(this.bond.points, 'drift') ? 1.8 : 1); this.yaw = approachAng(this.yaw, Math.atan2(mv[1], mv[0]), rate * dt * (1 + (1 - push) * .3)); }
    if (c.rear && s < 8 && can(this.bond.points, 'rear') && !this.horseAct) { this.horseAct = 'rear'; this.rearT = 1.6; }
    if (this.rearT > 0) { this.rearT -= dt; this.speed = 0; }
    this.yawRate = dt > 0 ? angDiff(oldYaw, this.yaw) / dt : 0;
    this.move(dt, bounds, c.jump);
  }
  /** auto-ride (S2): the controls that ride toward a waypoint along the roads; null when there (within 20 m). A road is
   *  ridden on its line: of the roads within 60 m of her, the one that comes nearest the waypoint (nearer than she is),
   *  from her place on it toward that point, aiming 7 m on along it (its bends and switchbacks ridden, never cut: a road
   *  on a hillside has a drop beside it), at a trot where it bends hard. Below or above a road on its bank, she joins it
   *  where it runs at her height. Off the roads, straight for the waypoint, round ground too steep to climb */
  autoRide(to) {
    const dx = to[0] - this.x, dy = to[1] - this.y, d = Math.hypot(dx, dy); if (d < 20 * M) return null;
    const hz = height(this.x, this.y), was = this._rd;   // (her place on the road she rode last: a hairpin's other leg, close by, does not take her)
    let best = null;
    for (const R of roads) { const P = R.pts; let u = -1, dm = 60 * M; const { j, dj } = exitOf(R, to);
      const seg = (k0, k1) => { for (let k = Math.max(0, k0); k < Math.min(P.length - 1, k1); k++) { const ax = P[k][0] * M, ay = P[k][1] * M, sx = P[k + 1][0] * M - ax, sy = P[k + 1][1] * M - ay, l2 = sx * sx + sy * sy || 1, t = Math.max(0, Math.min(1, ((this.x - ax) * sx + (this.y - ay) * sy) / l2)), a = Math.hypot(ax + sx * t - this.x, ay + sy * t - this.y); if (a < dm) { dm = a; u = k + t; } } };
      if (was && was.id === R.id) { seg(Math.floor(was.u) - 3, Math.floor(was.u) + 4); if (dm > 12 * M) { dm = 60 * M; u = -1; } }
      if (u < 0) seg(0, P.length - 1);
      if (u < 0 || dj > d - 4 * M || Math.abs(j - u) < .5 || (best && dj + dm >= best.s)) continue;
      best = { s: dj + dm, R, u, j, dm }; }
    let aim = to, onRoad = false; this._rd = null;
    if (best) { const { R, j, dm } = best, P = R.pts; let u = best.u;
      const lineZ = v => { const k0 = Math.floor(v), f = v - k0, q0 = P[k0], q1 = P[Math.min(k0 + 1, P.length - 1)]; return (q0[2] + (q1[2] - q0[2]) * f) * M; };
      if (Math.abs(hz - lineZ(u)) > 3 * M) {   // (the road here runs on its bank above her, or below her: join it where it is at her height)
        let bk = -1, bd = 150 * M; for (let k = 0; k < P.length; k++) { if (Math.abs(P[k][2] * M - hz) > 2.5 * M) continue; const a = Math.hypot(P[k][0] * M - this.x, P[k][1] * M - this.y); if (a < bd) { bd = a; bk = k; } }
        if (bk >= 0 && bd > 6 * M) { aim = [P[bk][0] * M, P[bk][1] * M]; this._rd = { id: R.id, u: bk }; }
        else if (bk >= 0) u = bk; }
      if (!this._rd) { onRoad = dm < 10 * M && Math.abs(hz - lineZ(u)) < 3 * M; this._rd = { id: R.id, u };
        // (7 m on along the line from her place on it, toward its point nearest the waypoint and no further)
        const sg = Math.sign(j - u), k0 = Math.floor(u), f = u - k0, q0 = P[k0], q1 = P[Math.min(k0 + 1, P.length - 1)];
        let pos = u, cx = (q0[0] + (q1[0] - q0[0]) * f) * M, cy = (q0[1] + (q1[1] - q0[1]) * f) * M, left = 7 * M;
        while (left > 0) { const nx = sg > 0 ? Math.floor(pos) + 1 : Math.ceil(pos) - 1; if (sg > 0 ? nx > j : nx < j) break;
          const qx = P[nx][0] * M, qy = P[nx][1] * M, sl = Math.hypot(qx - cx, qy - cy); if (sl >= left) { cx += (qx - cx) * left / sl; cy += (qy - cy) * left / sl; break; }
          left -= sl; cx = qx; cy = qy; pos = nx; }
        aim = [cx, cy]; } }
    let want = Math.atan2(aim[1] - this.y, aim[0] - this.x);
    const A = this._ar || (this._ar = { n: 0, x: this.x, y: this.y, detour: 0, side: 1, ss: 1, clear: 30, os: 1, oclear: 30 });
    // (off the road, ground too steep to climb in her way, a bank or a cliff: the nearest heading either side that is not,
    //  the side she last bore off kept, so she works along it rather than into it)
    const steep = a => { for (const r of [1.5, 3]) { if ((height(this.x + Math.cos(a) * r * M, this.y + Math.sin(a) * r * M) - hz) / (r * M) > .9) return true; } return false; };
    //  (a new wall, after half a second clear of one: the nearer way round; the same wall: the side already taken, while
    //  any heading that way is clear. Deciding afresh each step she turned on the spot in Painted Draw for minutes)
    if (!onRoad && steep(want)) {
      const OFF = [.35, .7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8]; let found = null;
      if (A.clear >= 30) { for (const off of OFF) { for (const side of [A.ss, -A.ss]) if (!steep(want + side * off)) { found = [side, off]; break; } if (found) break; } }
      else for (const side of [A.ss, -A.ss]) { for (const off of OFF) if (!steep(want + side * off)) { found = [side, off]; break; } if (found) break; }
      if (found) { A.ss = found[0]; want += found[0] * found[1]; } A.clear = 0;
    } else A.clear++;
    // (something solid in her way that the ground does not show, on the road or off it: the outfit's wagon beside the road's
    //  first stretch south of the camp held her for minutes, sliding to and fro along it. A look 4 m ahead at her chest
    //  (the level and props, not people or animals, not the ground); blocked, the nearest clear heading either side, the
    //  side kept while it is the same thing in her way, as for steep ground)
    //  (her width: three rays, at her middle and 0.7 m either side; as far as she goes in 0.8 s, 4 m at the least; while
    //  something is ahead she trots, to turn in time)
    const W = this.world, look = Math.max(4 * M, Math.abs(this.speed) * .8), z = this.z + 1.2 * M;
    const solid = a => { if (!W || !W.ray) return false; const c = Math.cos(a), s2 = Math.sin(a);
      for (const o of [0, -.7 * M, .7 * M]) { const hit = W.ray(this.x - s2 * o, this.y + c * o, z, c, s2, 0, look, { level: true }); if (hit && !hit.ground) return true; } return false; };
    let held = false;
    if (solid(want)) {
      const OFF = [.35, .7, 1.05, 1.4, 1.75, 2.1, 2.45]; let found = null; held = true;
      if (A.oclear >= 60) { for (const off of OFF) { for (const side of [A.os, -A.os]) if (!solid(want + side * off)) { found = [side, off]; break; } if (found) break; } }
      else for (const side of [A.os, -A.os]) { for (const off of OFF) if (!solid(want + side * off)) { found = [side, off]; break; } if (found) break; }
      if (found) { A.os = found[0]; want += found[0] * found[1]; } A.oclear = 0;
    } else A.oclear++;
    // (held by something the ground does not show, a trunk, a rock or a rail: less than 1.5 m gained in 90 steps of riding
    //  on (not of turning, nor of balking at deep water, which the spur she is given carries her through), she bears off
    //  70° to one side for 90 steps, the other side next time, then heads on)
    const turning = Math.abs(angDiff(this.yaw, want)) > 1.1 || this.balkT > 0;
    if (A.detour > 0) A.detour--; else if (turning) { A.n = 0; A.x = this.x; A.y = this.y; } else if (++A.n >= 90) { if (Math.hypot(this.x - A.x, this.y - A.y) < 1.5 * M) { A.detour = 90; A.side = -A.side; } A.n = 0; A.x = this.x; A.y = this.y; }
    if (A.detour > 0) want += A.side * 1.22;
    // (a way behind her is reached by turning, not by backing: the stick held at most 63° off her head, at a trot, until
    //  she faces it; a stick pulled back is the rein-back a player asks for. A hard bend is taken at a trot too)
    const df = angDiff(this.yaw, want), turn = Math.abs(df) > 1.1, bend = Math.abs(df) > .45, dir = turn ? this.yaw + Math.sign(df) * 1.1 : want;
    return { move: [Math.cos(dir), Math.sin(dir)], sprint: !bend && !held, spur: false, gait: bend || held ? 2 : 3, auto: true };
  }
  /** on its own: idle and graze; 'follow' its person at 6 m; 'come' to a whistle; 'flee' a fright; 'lead' at the reins */
  wander(dt, ctx = {}, bounds) {
    if (this.downT > 0) { this.downT -= dt; this.speed = 0; this.gait = 0; this.yawRate = 0; this.move(dt, bounds, false); return; }   // (down after a fall)
    const T = this.target; let want = 0, dir = this.yaw;
    if ((this.ai === 'follow' || this.ai === 'come' || this.ai === 'lead') && T) {
      const dx = T.x - this.x, dy = T.y - this.y, d = Math.hypot(dx, dy), near = this.ai === 'lead' ? 2.2 * M : this.ai === 'come' ? 3 * M : 6 * M;
      dir = Math.atan2(dy, dx);
      want = d > near ? (this.ai === 'come' ? (d > 25 * M ? GAIT[4] * .8 : d > 10 * M ? GAIT[3] : d > 5 * M ? GAIT[2] : GAIT[1]) : d > 14 * M ? GAIT[2] : GAIT[1]) : 0;
      if (this.ai === 'come' && d <= near) { this.ai = 'idle'; this.target = null; }
    } else if (this.ai === 'herd' && T) {   // (the remuda driven home: each keeps its own place behind the leader, at the leader's pace)
      const k = this.slot || 0, back = (7 + (k % 4) * 3) * M, sd = ((k % 3) - 1) * 4 * M, ly = T.yaw || 0, tx = T.x - Math.cos(ly) * back - Math.sin(ly) * sd, ty = T.y - Math.sin(ly) * back + Math.cos(ly) * sd, dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy), ts = Math.abs(T.speed || 0);
      dir = Math.atan2(dy, dx); want = d > 3 * M ? Math.min(GAIT[4], Math.max(GAIT[1], ts + d / M * 5)) : Math.min(ts, GAIT[4]);
    } else if (this.ai === 'flee' && this.fleeFrom) {
      dir = Math.atan2(this.y - this.fleeFrom.y, this.x - this.fleeFrom.x); want = GAIT[3];
      if ((this.fleeT -= dt) <= 0) { this.ai = 'idle'; this.fleeFrom = null; }
    }
    this.speed = approach(this.speed, want, (want > this.speed ? 120 : 220) * dt);
    if (this.speed > 4) this.yaw = approachAng(this.yaw, dir, TURN(this.speed) * dt);
    this.gait = this.speed < 4 ? 0 : this.speed < 46 ? 1 : this.speed < 88 ? 2 : this.speed < 156 ? 3 : 4;
    // grazing now and then while it stands
    this.data.idleT = (this.data.idleT || 0) + dt;
    if (this.gait === 0 && this.ai === 'idle') { const cycle = this.data.idleT % 14; this.graze = approach(this.graze, cycle > 5 && cycle < 11 ? 1 : 0, dt * .8); } else this.graze = approach(this.graze, 0, dt * 2);
    this.alert = approach(this.alert, this.fright > 0 || this.ai === 'come' ? 1 : 0, dt * 2);
    this.reserves.ring.wind = Math.min(this.reserves.max('wind'), this.reserves.ring.wind + WIND.regen * dt);
    this.yawRate = 0; this.move(dt, bounds, false);
  }
  hitShapes() { return this.rider ? [] : horseShapes(this); }   // (a ridden horse is hit through its rider's shapes)
  hurt(h) {
    if (this.deadHorse) return false;
    this.reserves.spend('health', h.dmg * .6); this.flash = .12; this.fright = 1.5; this.calmable = true; this.horseAct = 'spook';
    if (!this.rider && h.shooter) { this.ai = 'flee'; this.fleeFrom = { x: h.shooter.x, y: h.shooter.y }; this.fleeT = 5; }
    if (this.hp <= 0) { this.deadHorse = true; this.speed = 0; if (this.rider) this.rider.dismount(this.rider.world); return true; }
    if (h.dmg >= 30 && this.speed > 150) this.stumble(h.shooter && Math.sin(Math.atan2(h.shooter.y - this.y, h.shooter.x - this.x) - this.yaw) > 0 ? -1 : 1);
    return false;
  }
  /** a hard hit at the gallop: it goes down on its side (away from the shot) and gets up 2.4 s later; the rider is put
   *  off, unhurt, and the horse waits */
  stumble(side = 1) {
    if (this.deadHorse || this.downT > 0) return;
    this.horseFall = side; this.downT = 2.4; this.speed = 0; this.gait = 0; this.horseAct = null;
    if (this.rider) this.rider.dismount(this.rider.world);
  }
  /** a fright from (x, y): a spook by chance (bond), and on its own it bolts */
  frighten(from, roll) {
    if (roll < this.bond.spookChance()) { this.horseAct = 'spook'; this.fright = 1.5; this.calmable = true; if (!this.rider) { this.ai = 'flee'; this.fleeFrom = { x: from.x, y: from.y }; this.fleeT = 4; } return true; }
    return false;
  }
  /** the whistle: within 160 m it comes (returns false out of range) */
  whistle(to) { if (Math.hypot(to.x - this.x, to.y - this.y) > 160 * M || this.deadHorse) return false; this.ai = 'come'; this.target = to; return true; }
  move(dt, bounds, jump) {
    let vx = Math.cos(this.yaw) * this.speed, vy = Math.sin(this.yaw) * this.speed;
    if (bounds) { const pad = 20 * M, nx = this.x + vx * dt, ny = this.y + vy * dt; if (nx < bounds[0] + pad && vx < 0 || nx > bounds[2] - pad && vx > 0) vx = 0; if (ny < bounds[1] + pad && vy < 0 || ny > bounds[3] - pad && vy > 0) vy = 0; }
    if (this.actor) {
      this.actor.vx = vx; this.actor.vy = vy;
      if (jump && this.actor.grounded && this.speed > 50) { this.actor.jump(165); this.air = true; this.vz = 165; }
    }
  }
  sync() {
    if (!this.actor) return;
    const a = this.actor; this.x = a.x; this.y = a.y; this.z = a.z; this.vx = a.vx; this.vy = a.vy; this.vz = a.vz;
    if (a.grounded) this.air = false;
    const s = Math.hypot(a.vx, a.vy); if (s < Math.abs(this.speed) - 30) this.speed = Math.sign(this.speed) * s;   // (blocked: it stops)
  }
}
