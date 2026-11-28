// Small vector helpers for the rigs (engine units: x east, y south, z up), from the 3D shooter kit's soldier.
export const v3 = (x = 0, y = 0, z = 0) => [x, y, z];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.hypot(a[0], a[1], a[2]);
export const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mixv = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const UP = [0, 0, 1];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const ease = t => t * t * (3 - 2 * t);
export const win = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
export const TAU = Math.PI * 2;
/** a point in a frame { o, f (ahead), r (right), u (up) }: o + f*a + r*b + u*c */
export const at = (F, a, b = 0, c = 0) => [F.o[0] + F.f[0] * a + F.r[0] * b + F.u[0] * c, F.o[1] + F.f[1] * a + F.r[1] * b + F.u[1] * c, F.o[2] + F.f[2] * a + F.r[2] * b + F.u[2] * c];
/** a frame from yaw (about z), pitch (nose up, about its right axis) and roll (its right side down, about ahead) */
export function frameOf(o, yaw, pitch = 0, roll = 0) {
  const cp = Math.cos(pitch), f = [Math.cos(yaw) * cp, Math.sin(yaw) * cp, Math.sin(pitch)], r0 = [-Math.sin(yaw), Math.cos(yaw), 0], u0 = cross(f, r0);   // (left-handed axes: up is f × r)
  const cr = Math.cos(roll), sr = Math.sin(roll);
  return { o, f, u: add(mul(u0, cr), r0, -sr), r: add(mul(r0, cr), u0, sr) };
}
/** two-bone IK: the joint between a and the end b (lengths L1, L2), bending toward hint; b pulled in if out of reach */
export function ik(a, b, L1, L2, hint) {
  let d = sub(b, a), dist = len(d); const mx = (L1 + L2) * .999;
  if (dist > mx) { d = mul(d, mx / dist); b = add(a, d); dist = mx; }
  dist = Math.max(dist, .01); const n = mul(d, 1 / dist);
  let h = sub(hint, mul(n, dot(hint, n))); const hl = len(h); h = hl < 1e-4 ? [n[1], -n[0], 0] : mul(h, 1 / hl);
  const x = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist), y = Math.sqrt(Math.max(0, L1 * L1 - x * x));
  return [add(add(a, n, x), h, y), b];
}
/** a damped spring toward a target: s = { x, v }. Integrated implicitly (backward Euler), so it is stable at any frame
 *  time: the stiff ones (k 900, d 60) blew up at 1/30 s with the explicit step and threw a body's pelvis off the map */
export const spring = (s, target, k, d, dt) => { s.v = (s.v + k * (target - s.x) * dt) / (1 + d * dt + k * dt * dt); s.x += s.v * dt; return s.x; };
export const SPR = (x = 0) => ({ x, v: 0 });
