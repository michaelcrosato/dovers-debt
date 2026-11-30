// The cameras: on foot over the right shoulder (closer down the sights), in the saddle behind and above the horse
// (swinging back behind it as it rides), turned by the mouse (captured) or the right stick; kept clear of walls and
// above the ground, easing between the two. One per local player (a split screen's viewport each).
import { clamp, lerp, angDiff, M } from '../core.js';
export class ChaseCam {
  constructor(o = {}) { Object.assign(this, { yaw: o.yaw || 0, pitch: -.12, orbit: 0, idle: 9, fov: 62, pose: null, k: 0, aimK: 0, base: undefined, kickX: 0, kickV: 0 }); }
  /** a shot's kick: the view jumps up by a radians and settles back (a damped spring, stable at any frame time) */
  kick(a) { this.kickV += a * 28; this.kickX += a * .35; if (this.pose) this.pose.pitch += a * .35; }   // (part of it at once: a kill's hold, which stops the steps, must not hold the kick back)
  /** turn by mouse pixels [dx, dy] and a right stick [x, y] (or null), dt seconds; returns true if the player turned it */
  look(mouse, stick, dt, sens = 1) {
    let turned = false; const s = sens * (1 - this.aimK * .45);
    if (mouse && (mouse[0] || mouse[1])) { this.orbit += mouse[0] * .0024 * s; this.pitch = clamp(this.pitch - mouse[1] * .0024 * s, -1.0, .55); turned = true; }
    if (stick && Math.hypot(stick[0], stick[1]) > .15) { const m = Math.hypot(stick[0], stick[1]), rate = (1.2 + 2.6 * m * m) * s; this.orbit += stick[0] / m * rate * m * dt; this.pitch = clamp(this.pitch - stick[1] / m * rate * .7 * m * dt, -1.0, .55); turned = true; }
    this.idle = turned ? 0 : this.idle + dt; return turned;
  }
  /** the camera's heading (what "up the stick" means, and the aim) */
  get heading() { return this.yaw; }
  /** follow a rider: o = { aim } */
  follow(r, world, dt, o = {}) {
    const riding = r.riding ?? (r.mounted !== false);
    this.k += ((riding ? 1 : 0) - this.k) * Math.min(1, dt * 4);   // (eases between the two framings)
    this.aimK += ((o.aim ? 1 : 0) - this.aimK) * Math.min(1, dt * 10);
    if (riding) {
      const moving = r.speed > 20 && !o.aim;
      if (moving && this.idle > 1.2) this.orbit *= Math.max(0, 1 - dt * 1.6);
      if (moving || this.base === undefined) this.base = r.yaw;
      this.yaw += angDiff(this.yaw, this.base + this.orbit) * Math.min(1, dt * (moving ? 3.2 : 9));
    } else {   // on foot the view holds its own heading (the mouse or stick turns it): it never chases the body's facing,
               // which turns to the view while aiming (that loop spun the camera)
      if (this.base === undefined) this.base = this.yaw - this.orbit;
      this.yaw += angDiff(this.yaw, this.base + this.orbit) * Math.min(1, dt * 14);
    }
    const sp = Math.min(1, r.speed / 200), K = this.k, A = this.aimK, asp = o.aspect || 16 / 9;
    // upright (a phone held so, TOUCH-PLAN.md §4.6): the vertical field opens until the view across is near 48° (it was 33° on
    // a phone), at most 88°, and the camera stands a little further back; on its side and on a desktop nothing changes
    const fov0 = asp < 1 ? Math.max(this.fov, Math.min(88, 2 * Math.atan(Math.tan(24 * Math.PI / 180) / asp) * 180 / Math.PI)) : this.fov, back = asp < 1 ? 1.15 : 1;
    const dist = lerp(lerp(3.7, 6.0 * (1 + sp * .18), K), lerp(2.9, 5.0, K), A) * M * back;   // (in the saddle close enough that the horse's gait reads)
    const narrow = Math.max(.25, Math.min(1, asp / (4 / 3)));   // (a phone held upright: over the shoulder is off the screen, so the view comes in behind her)
    const height = lerp(lerp(1.75, 2.55, K), lerp(1.72, 3.1, K), A) * M, side = lerp(lerp(.62, .35, K), lerp(1.05, 1.35, K), A) * M * narrow;   // (aiming in the saddle further out to the right: the gun hand clear of her head)
    const cp = Math.cos(this.pitch), f = [Math.cos(this.yaw) * cp, Math.sin(this.yaw) * cp, Math.sin(this.pitch)], rt = [-Math.sin(this.yaw), Math.cos(this.yaw), 0];
    const pv = [r.x + rt[0] * side, r.y + rt[1] * side, r.z + height];
    let d = dist;
    if (world.ray) { const hit = world.ray(pv[0], pv[1], pv[2], -f[0], -f[1], -f[2], dist + 4, { skip: r.actor, level: true }); if (hit) d = Math.max(1 * M, hit.dist - .4 * M); }
    let x = pv[0] - f[0] * d, y = pv[1] - f[1] * d, z = pv[2] - f[2] * d;
    const g = world.ground(x, y) + .9 * M; if (z < g) z = g;
    this.kickV = (this.kickV - 260 * this.kickX * dt) / (1 + 22 * dt + 260 * dt * dt); this.kickX += this.kickV * dt;
    this.pose = { x, y, z, yaw: this.yaw, pitch: this.pitch - .04 + this.kickX, roll: 0, fov: lerp(fov0 + sp * 8 * K, 48 * fov0 / this.fov, A), near: 1.2 };
    return this.pose;
  }
  /** the world direction of a stick push [x, y] (x right, y down the screen) seen from this camera */
  ground(mv) { const f = [Math.cos(this.yaw), Math.sin(this.yaw)], rt = [-f[1], f[0]], fwd = -mv[1], str = mv[0]; return [f[0] * fwd + rt[0] * str, f[1] * fwd + rt[1] * str]; }
}
/** the cinematic camera (the camera key in the saddle; with a waypoint, auto-ride drives meanwhile): set shots taken in
 *  turn, each held about six seconds: alongside the horse (tracking, at its flank), low ahead looking back as it comes
 *  on, and a wide one set off the trail that the rider passes. Kept clear of the ground and of walls */
export class CineCam {
  constructor() { this.shot = 0; this.t = 0; this.pose = null; this.anchor = null; }
  start(r) { this.t = 0; this.anchor = null; this.pose = null; this.shot = (this.shot + 1) % 3; }
  follow(r, world, dt) {
    this.t += dt; if (this.t > 6.5) { this.t = 0; this.shot = (this.shot + 1) % 3; this.anchor = null; this.pose = null; }
    const f = [Math.cos(r.yaw), Math.sin(r.yaw)], rt = [-f[1], f[0]], at = (a, b, z) => [r.x + f[0] * a * M + rt[0] * b * M, r.y + f[1] * a * M + rt[1] * b * M, z];
    let p, look = [r.x + f[0] * 1.5 * M, r.y + f[1] * 1.5 * M, r.z + 1.9 * M], fov = 46;
    if (this.shot === 0) p = at(-.6, 7.2, r.z + 1.7 * M);   // alongside, the right flank
    else if (this.shot === 1) { p = at(10, -2.2, 0); p[2] = world.ground(p[0], p[1]) + .8 * M; look = [r.x, r.y, r.z + 2 * M]; fov = 40; }   // low ahead
    else {   // wide, set: off the trail ahead, on whichever side has a clear view of the rider (no hill between)
      if (!this.anchor) {
        const eye = [r.x, r.y, r.z + 1.4 * M]; let pick = null;
        for (const [a0, b0] of [[34, 16], [34, -16], [24, 22], [24, -22], [16, 10]]) { const c = at(a0, b0, 0); c[2] = world.ground(c[0], c[1]) + 6 * M; const dx = c[0] - eye[0], dy = c[1] - eye[1], dz = c[2] - eye[2], d = Math.hypot(dx, dy, dz); if (!world.ray || !world.ray(eye[0], eye[1], eye[2], dx / d, dy / d, dz / d, d, { skip: r.actor, level: true })) { pick = c; break; } }
        this.anchor = pick || (() => { const c = at(14, 6, 0); c[2] = world.ground(c[0], c[1]) + 6 * M; return c; })();
      }
      p = this.anchor; look = [r.x, r.y, r.z + 1.4 * M]; fov = 34;
    }
    if (world.ray) { const dx = p[0] - look[0], dy = p[1] - look[1], dz = p[2] - look[2], d = Math.hypot(dx, dy, dz) || 1, hit = world.ray(look[0], look[1], look[2], dx / d, dy / d, dz / d, d, { skip: r.actor, level: true }); if (hit) { const k = Math.max(1 * M, hit.dist - .5 * M) / d; p = [look[0] + dx * k, look[1] + dy * k, look[2] + dz * k]; } }
    p[2] = Math.max(p[2], world.ground(p[0], p[1]) + .6 * M);
    const yaw = Math.atan2(look[1] - p[1], look[0] - p[0]), pitch = Math.atan2(look[2] - p[2], Math.hypot(look[0] - p[0], look[1] - p[1]));
    const w = this.pose, k = Math.min(1, dt * 6);   // (eased, so the tracking shots ride smoothly)
    this.pose = w ? { x: lerp(w.x, p[0], k), y: lerp(w.y, p[1], k), z: lerp(w.z, p[2], k), yaw: w.yaw + angDiff(w.yaw, yaw) * k, pitch: lerp(w.pitch, pitch, k), roll: 0, fov, near: 1.2 } : { x: p[0], y: p[1], z: p[2], yaw, pitch, roll: 0, fov, near: 1.2 };
    return this.pose;
  }
}
