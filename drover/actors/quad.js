// The quadruped rig: one procedural skeleton for the horse, the pronghorn and the canines (wolf, coyote, dog), posed
// each frame from what the body does (its speed, gait, turn, an action), then drawn with the pen. The engine has no
// quadruped (its feedback log defers one): this is the game's own.
//
// THE GAITS (legs 0 LF, 1 RF, 2 LH, 3 RH; a foot's touchdown as a share of the stride):
//   walk    4-beat lateral sequence   LH 0, LF .25, RH .5, RF .75        duty .64 (three feet down, then two)
//   trot    2-beat diagonal pairs     LF + RH 0, RF + LH .5               duty .42 (a moment of suspension)
//   canter  3-beat (right lead)       LH 0, LF + RH .3, RF .54            duty .40 (suspension after the lead foreleg)
//   gallop  4-beat transverse (right) LH 0, RH .11, LF .32, RF .44        duty .30 (suspension, legs gathered)
// Each leg keeps its own phase, eased toward the gait's offset while its foot is in the air, so a change of gait never
// makes a planted foot jump. A foot in stance is PLANTED: it stays where it touched the ground (world space) until it
// lifts, so it cannot slide; a swing carries it on an arc to where it will be needed (under its root, ahead by half a
// stance's travel). The front knee bends forward, the hind hock back; the pastern folds in the swing.
// Outputs for a rider: q.saddle (a frame at the seat), q.stirrups [L, R], q.reins (where the hands hold them), q.bit.
import { add, sub, mul, dot, cross, nrm, mixv, UP, clamp, ease, win, TAU, at, frameOf, ik, spring, SPR } from './vec.js';

/** the species: sizes (engine units, 16 a metre), leg bones, gaits' stride lengths and lift, colours */
export const SPECIES = {
  horse: { k: 1, back: 24, chest: 19.5, withers: 25.5, frontX: 9.2, hindX: -8.4, legY: 3.4, frontRootZ: 15.6, hindRootZ: 16.2,
    fL: [8, 5.4, 2.7], hL: [8.2, 6.4, 2.7], neck: [[11, 21.5], [15.5, 27.5], [19, 31.5]], head: 10, tail: [-15.5, 22], stride: [0, 27, 42, 54, 96], lift: [0, 2.6, 4.4, 6.4, 8.2],
    color: '#b88a4e', dark: '#2a2018', points: true, mane: '#2a2018', hoof: '#1e1812', belly: '#a77a44' },
  pronghorn: { k: .58, back: 23, chest: 18.5, withers: 24, frontX: 8.6, hindX: -7.8, legY: 2.6, frontRootZ: 16, hindRootZ: 16.5,
    fL: [8.4, 6.4, 2], hL: [8.4, 7.4, 2], neck: [[10, 21], [14, 27.5], [17, 31]], head: 7.5, tail: [-12.5, 21.5], stride: [0, 22, 36, 48, 88], lift: [0, 2, 3.6, 4.6, 5.4],
    color: '#c08a52', dark: '#3a2a1c', belly: '#f2ead8', hoof: '#1e1812', horns: true, rump: '#f4ecdc' },
  wolf: { k: .55, back: 22, chest: 18, withers: 23, frontX: 9, hindX: -8.5, legY: 3, frontRootZ: 15.5, hindRootZ: 16,
    fL: [8, 6.2, 2.6], hL: [8.6, 6.8, 2.6], neck: [[11.5, 20.2], [15.2, 21.8], [18.6, 22.8]], head: 8.6, tail: [-14, 19.5], stride: [0, 22, 38, 50, 90], lift: [0, 2.2, 3.8, 4.8, 5.8],
    color: '#7a7268', dark: '#3e3a36', belly: '#c8c0b2', hoof: '#2a2622', canine: true, ears: '#4a4440' },
  coyote: { k: .45, back: 22, chest: 18, withers: 23, frontX: 9, hindX: -8.5, legY: 2.9, frontRootZ: 15.5, hindRootZ: 16,
    fL: [8, 6.2, 2.6], hL: [8.6, 6.8, 2.6], neck: [[11.5, 20.2], [15.2, 21.8], [18.6, 22.8]], head: 8.8, tail: [-14, 19.5], stride: [0, 22, 38, 50, 90], lift: [0, 2.2, 3.8, 4.8, 5.8],
    color: '#a88a62', dark: '#5a4632', belly: '#e0d4bc', hoof: '#2a2622', canine: true, ears: '#7a5a3a' },
  rabbit: { k: .2, back: 20, chest: 17, withers: 21, frontX: 7, hindX: -8.6, legY: 2.6, frontRootZ: 13, hindRootZ: 16,
    fL: [6.4, 5, 2.2], hL: [9.6, 8, 3.4], neck: [[9, 19], [12, 22], [15, 24]], head: 9, tail: [-12, 18], stride: [0, 16, 30, 44, 76], lift: [0, 2.6, 4.4, 5.6, 7],
    color: '#9a8a72', dark: '#4a3e30', belly: '#e8e0d0', hoof: '#3a3028', canine: true, ears: '#8a7a62', longEars: true },
  dog: { k: .4, back: 22, chest: 18, withers: 23, frontX: 8.6, hindX: -8.2, legY: 3, frontRootZ: 15, hindRootZ: 15.6,
    fL: [7.8, 6, 2.6], hL: [8.4, 6.6, 2.6], neck: [[10.5, 20.5], [14.5, 24.5], [17.5, 26.5]], head: 8.6, tail: [-13.5, 21], stride: [0, 20, 34, 46, 80], lift: [0, 2.4, 4, 5, 6],
    color: '#6a4a32', dark: '#2a1e16', belly: '#d8c8a8', hoof: '#2a2622', canine: true, ears: '#3a2a1e', floppy: true }
};
export const GAITS = [
  null,
  { name: 'walk', off: [.25, .75, 0, .5], duty: .64, bob: .7, pitch: .018, nod: 2, sway: .035 },
  { name: 'trot', off: [0, .5, .5, 0], duty: .42, bob: 2.3, pitch: .015, nod: 0, sway: .012 },
  { name: 'canter', off: [.3, .54, 0, .3], duty: .40, bob: 3.2, pitch: .1, nod: 1, sway: .01 },
  { name: 'gallop', off: [.32, .44, 0, .11], duty: .30, bob: 3.4, pitch: .1, nod: 1, sway: .008 }   // (the barrel rising and falling, the head pumping: the weight of it)
];
/** a left lead mirrors the canter and the gallop (the left legs lead) */
const mirror = off => [off[1], off[0], off[3], off[2]];
const FRONT = i => i < 2, SIDE = i => (i % 2 ? 1 : -1);
let lb0 = () => 16;   // (set per pose: a leg's reach)

/** a new body of a species: what the game sets (x, y, z, yaw, vx, vy, gait, act) and what the pose keeps */
export function quad(species = 'horse', o = {}) {
  const sp = SPECIES[species];
  return Object.assign({ species, sp, k: sp.k * (o.size || 1), x: 0, y: 0, z: 0, yaw: 0, vx: 0, vy: 0, speed: 0, gait: 0, lead: 1, yawRate: 0,
    act: null, actT: 0, alert: 0, graze: 0, dead: null, flash: 0, look: o.look || {}, tack: !!o.tack, bridle: !!o.bridle,
    ph: 0, legs: [0, 1, 2, 3].map(i => ({ ph: 0, stance: true, foot: null, from: null, to: null, lift: 0, lastDown: -1 })),
    bobS: SPR(), pitchS: SPR(), rollS: SPR(), headS: SPR(), neckS: SPR(), tailS: [SPR(), SPR()], earT: 0, swish: 0, idleT: 0, touch: [], t: 0, J: null }, o.init || {});
}
/** where a leg's root is (the elbow or the stifle) in the body frame */
const rootOf = (q, i, F) => { const s = q.sp, k = q.k; return at(F, (FRONT(i) ? s.frontX : s.hindX) * k, SIDE(i) * s.legY * k, ((FRONT(i) ? s.frontRootZ : s.hindRootZ) - s.back) * k); };
/** pose the body for this frame: world gives the ground under the feet (world.ground), dt the frame's seconds */
export function poseQuad(q, world, dt) {
  const s = q.sp, k = q.k; q.t += dt;
  // a body put somewhere else (a load, a retry, fast travel, a tool's view): its planted feet come with it, not left behind
  const snap = !!(q.lastAt && Math.hypot(q.x - q.lastAt[0], q.y - q.lastAt[1]) > 96); q.lastAt = [q.x, q.y];   // (6 m)
  const sp = q.speed, g = GAITS[q.gait] || null, fw = [Math.cos(q.yaw), Math.sin(q.yaw), 0], md = sp > 1 ? [q.vx / sp, q.vy / sp, 0] : fw;
  // the stride: its frequency from the speed and the gait's stride length (a standing body's legs keep their phase)
  const L = g ? s.stride[q.gait] * k : 1, freq = g ? Math.max(.4, sp / L) : 0;
  q.ph = (q.ph + freq * dt) % 1;
  const movingOff = g && !q.prevGait; q.prevGait = q.gait;
  if (q.gait >= 3 && Math.abs(q.yawRate) > .5) q.lead = q.yawRate > 0 ? 1 : -1;   // (a flying change of lead into a turn)
  // (backing up: a rein-back is two-beat, the diagonal pairs moving together)
  const backing = g && sp > 1 && q.vx * fw[0] + q.vy * fw[1] < 0;
  const off = backing ? [0, .5, .5, 0] : g ? (q.gait >= 3 && q.lead < 0 ? mirror(g.off) : g.off) : [0, .5, .5, 0], duty = backing ? .55 : g ? g.duty : 1;
  if (movingOff) q.legs.forEach((Lg, i) => { Lg.ph = (q.ph - off[i] + 1) % 1; });   // (moving off: each leg on its beat at once)
  // the body: its height, the gait's bob and pitch, the lean into a turn, an action's pose
  // (the body answers its footfalls: at the trot it sinks as each diagonal pair takes the weight and rises into the
  //  moment of suspension between them; at the walk it rises over each planted foreleg and sways from side to side;
  //  the canter and gallop rock it nose-down onto the leading fore and up off the hind)
  const bobT = !g ? 0 : (q.gait === 2 ? 1 - Math.abs(Math.cos((q.ph - duty / 2) * TAU)) : g.nod === 2 ? Math.abs(Math.sin(q.ph * TAU)) : .5 + .5 * Math.sin((q.ph - .15) * TAU)) * g.bob * k;
  const load = q.load || 0; q.load = 0;   // (a rider climbing on or off: her weight in one stirrup)
  spring(q.bobS, bobT - load * 1.3 * k, 520, 36, dt);
  let pitchT = g ? Math.sin((q.ph - .2) * TAU) * g.pitch : 0, rollT = clamp(-q.yawRate * sp * .0016, -.22, .22) + (g ? Math.sin(q.ph * TAU) * g.sway : 0) - load * .06, liftZ = 0;
  // actions: rear, skid, spook, buck, jump (air), graze, fall and death
  const a = q.act, tA = q.actT; let rear = 0, skid = 0, buck = 0, spook = 0, lunge = 0;
  if (a === 'rear') { rear = win(tA, 0, .45) * (1 - win(tA, 1.15, 1.6)); pitchT += rear * .62; }
  else if (a === 'skid') { skid = win(tA, 0, .15) * (1 - win(tA, .7, 1)); pitchT -= skid * .16; liftZ -= skid * 3.5 * k; }
  else if (a === 'buck') { buck = Math.sin(clamp(tA / .7, 0, 1) * Math.PI); pitchT -= buck * .35; liftZ += buck * 3 * k; }
  else if (a === 'lunge') { lunge = Math.sin(clamp(tA / .45, 0, 1) * Math.PI); pitchT += lunge * .26; liftZ += lunge * 4.5 * k; }   // (a wolf's spring: up off the hind legs and forward)
  else if (a === 'spook') { spook = Math.sin(clamp(tA / .5, 0, 1) * Math.PI); liftZ += spook * 2.5 * k; }
  if (q.air) { pitchT += clamp(q.vz / 400, -.25, .25); }
  // on a slope the body follows the ground between the fore and hind feet
  let slope = 0, gMid = q.z;
  if (world && !q.air) { const gF = world.ground(q.x + fw[0] * s.frontX * k, q.y + fw[1] * s.frontX * k), gH = world.ground(q.x + fw[0] * s.hindX * k, q.y + fw[1] * s.hindX * k); slope = clamp(Math.atan2(gF - gH, (s.frontX - s.hindX) * k), -.5, .5); gMid = (gF + gH) / 2; }
  pitchT += slope;
  // a fall it gets up from (q.dead.rise: seconds down): the forehand comes up first, then it heaves up behind
  const D = q.dead, up = D && D.rise ? ease(clamp((D.t - D.rise) / 1, 0, 1)) : 0;
  if (up > 0) pitchT += Math.sin(up * Math.PI) * .38;
  // (speeding up it reaches forward; pulling up it sits back on its haunches, the forehand rising)
  if (dt > 0) { const acc = (sp - (q.prevSp ?? sp)) / dt; q.accS = (q.accS || 0) + (acc - (q.accS || 0)) * Math.min(1, dt * 8); } q.prevSp = sp;
  pitchT += clamp(-(q.accS || 0) * .0009, -.05, .16);
  spring(q.pitchS, pitchT, 160, 20, dt); spring(q.rollS, rollT, 90, 16, dt);
  const death = D ? ease(clamp(D.t / 1.1, 0, 1)) * (1 - up) : 0; q.deathK = death;
  const bodyZ = Math.max(q.z, gMid) + s.back * k + q.bobS.x - .5 * (g ? g.bob : 0) * k + liftZ - death * (s.back - 7.5) * k;
  // rearing pivots on the hind roots: the body frame's origin moves back and up
  let O = [q.x, q.y, bodyZ];
  if (rear > 0) { const piv = s.hindX * k, th = q.pitchS.x * rear; O = add(O, fw, piv * (1 - Math.cos(th))); O[2] -= piv * Math.sin(th); }   // (pitched about the hind roots, not the middle)
  const F = frameOf(O, q.yaw, q.pitchS.x, q.rollS.x + death * 1.45 * (q.dead ? q.dead.side : 1));
  // ---- the legs: phases, stance (planted) and swing (an arc to the next footfall) ----
  if (q.wasAir && !q.air) { q.landT = .14; q.landAt = q.t; q.legs.forEach(Lg => { if (Lg.foot) Lg.from = Lg.foot.slice(); }); }   // (landed: each leg swings on from where it is, not from where it left the ground)
  const feet = [], ground = (x, y) => world ? world.ground(x, y) : q.z;
  lb0 = i => { const b = FRONT(i) ? s.fL : s.hL; return b[0] + b[1] + b[2]; };
  for (let i = 0; i < 4; i++) {
    const Lg = q.legs[i], R = rootOf(q, i, F), restXY = add(add([q.x, q.y, 0], fw, ((FRONT(i) ? s.frontX : s.hindX) + (FRONT(i) ? .6 : 1.2)) * k), [-fw[1], fw[0], 0], SIDE(i) * s.legY * .92 * k);
    if (snap) { const z0 = world ? world.ground(restXY[0], restXY[1]) : q.z; Lg.foot = [restXY[0], restXY[1], z0]; Lg.from = Lg.foot.slice(); Lg.downAt = Lg.foot.slice(); Lg.step = null; }
    // the leg's phase eases toward the gait's (fastest in the air), so no planted foot is hurried off
    const want = (q.ph - off[i] + 1) % 1, d = ((want - Lg.ph + 1.5) % 1) - .5;   // (touchdown, phase 0, comes at the stride's share off[i])
    // (a planted leg eases its phase either way; a leg in the air only ever hurries on to land: run back, it hung there
    //  through a change of gait)
    const dd = Lg.stance ? d : d < 0 ? d + 1 : d;
    Lg.ph = (Lg.ph + freq * dt + clamp(dd, -1, 1) * Math.min(1, dt * (Lg.stance ? 1.2 : 6)) + 1) % 1;
    let stanceNow = g ? Lg.ph < duty : true;
    if (skid > .2) stanceNow = true;   // (a skid: every foot down, braced)
    if (q.air || death > .2 || lunge > .3 || (rear > .3 && FRONT(i)) || (buck > .4 && !FRONT(i)) || (q.landT > 0 && !FRONT(i))) stanceNow = false;   // (a landing: the forelegs first)
    if (!g && !q.air && !(rear > .3 && FRONT(i)) && !(buck > .4 && !FRONT(i)) && Lg.foot) {   // standing: a foot left far from where it should stand steps there
      const dx = Lg.foot[0] - restXY[0], dy = Lg.foot[1] - restXY[1];
      if (Math.hypot(dx, dy) > 3.5 * k && !q.legs.some((o, j) => j !== i && o.step)) { Lg.step = { from: Lg.foot.slice(), t: 0 }; }
    }
    if (Lg.step) {   // a single step round (turning on the spot, settling): lifted, carried, put down
      Lg.step.t += dt / (.28 + .1 * k); const u = ease(clamp(Lg.step.t, 0, 1)), tz = ground(restXY[0], restXY[1]);
      const p = mixv(Lg.step.from, [restXY[0], restXY[1], tz], u); p[2] += Math.sin(u * Math.PI) * 2.6 * k;
      Lg.foot = p; Lg.lift = Math.sin(u * Math.PI); if (Lg.step.t >= 1) { Lg.step = null; Lg.foot = [restXY[0], restXY[1], tz]; q.touch.push({ leg: i, t: q.t, p: Lg.foot.slice() }); }
    } else if (stanceNow) {
      if (!Lg.stance || !Lg.foot) {   // touchdown: plant it ahead of the root by half a stance's travel
        const ahead = g ? sp * (duty / Math.max(.4, freq)) * .5 : 0, base = add(restXY, md, ahead - (FRONT(i) ? .6 : 1.2) * k * 0), tz = ground(base[0], base[1]);
        const near = Lg.to && Math.hypot(Lg.to[0] - R[0], Lg.to[1] - R[1]) < (lb0(i) + 2) * k && !(q.t - (q.landAt ?? -9) < .5);   // (a stale target, after a jump or a stop: plant under the root)
        Lg.foot = Lg.to && g && near ? [Lg.to[0], Lg.to[1], ground(Lg.to[0], Lg.to[1])] : [base[0], base[1], tz];
        Lg.downAt = Lg.foot.slice(); Lg.lastDown = q.t; if (g) q.touch.push({ leg: i, t: q.t, p: Lg.foot.slice(), gait: q.gait });
      }
      // a planted foot stays (it cannot slide), except in a skid, where the hind feet slide under the body on purpose
      Lg.lift = 0;
      if (skid > .2 && !FRONT(i)) { const sl = add(restXY, fw, 7 * k * skid); Lg.foot = [sl[0], sl[1], ground(sl[0], sl[1])]; Lg.downAt = Lg.foot.slice(); }
      if (skid > .2 && FRONT(i)) { const br = add(restXY, fw, 4 * k * skid); Lg.foot = [br[0], br[1], ground(br[0], br[1])]; Lg.downAt = Lg.foot.slice(); }
      if (Math.hypot(Lg.foot[0] - R[0], Lg.foot[1] - R[1]) > (s.fL[0] + s.fL[1]) * k * 1.05 && g) { Lg.stance = false; Lg.from = Lg.foot.slice(); }
    } else {
      if (Lg.stance || !Lg.from) Lg.from = (Lg.foot || restXY).slice();
      // the swing: from where it lifted to where it will touch down (predicted from the body's way and speed)
      const u = g ? clamp((Lg.ph - duty) / (1 - duty), 0, 1) : 0, toGo = g ? (1 - Lg.ph) / Math.max(.4, freq) : 0;
      const ahead = g ? sp * (duty / Math.max(.4, freq)) * .5 : 0, tgt = add(add(restXY, md, sp * toGo + ahead - 0), [0, 0, 0], 0);
      tgt[2] = ground(tgt[0], tgt[1]); Lg.to = tgt;
      const e = ease(u), p = mixv(Lg.from, tgt, e);
      const lift = (q.air ? 6 * k : (s.lift[q.gait] || 2) * k) * Math.sin(u * Math.PI);
      p[2] = Math.max(p[2], mixv(Lg.from, tgt, e)[2]) + lift;
      if (q.air || q.landT > 0) {   // over a jump: forelegs folded and hind legs trailing as it rises; on the way down the forelegs reach for the ground and the hind legs fold under
        const dn = q.air ? clamp((60 - (q.vz || 0)) / 180, 0, 1) : 1, F0 = FRONT(i);
        const ax = F0 ? lerp(3, 5.5, dn) : lerp(-7, 1, dn), az = F0 ? lerp(5, lb0(i) * .93, dn) : lerp(7.5, 7, dn);
        if (q.air || !F0) { p[0] = R[0] + fw[0] * ax * k; p[1] = R[1] + fw[1] * ax * k; p[2] = Math.max(ground(p[0], p[1]), R[2] - az * k); }
      }
      if (rear > .3 && FRONT(i)) { const pad = Math.sin(q.t * 9 + i * 1.7); p[0] = R[0] + fw[0] * (4 + pad * 2.5) * k; p[1] = R[1] + fw[1] * (4 + pad * 2.5) * k; p[2] = R[2] - (6 + pad * 2) * k; }
      if (lunge > .3) { const reach = FRONT(i) ? [10, -4.5] : [-9, -lb0(i) * .78]; p[0] = R[0] + fw[0] * reach[0] * k; p[1] = R[1] + fw[1] * reach[0] * k; p[2] = Math.max(ground(p[0], p[1]), R[2] + reach[1] * k); }   // (forelegs reaching, hind legs driving back)
      if (buck > .4 && !FRONT(i)) { p[0] = R[0] - fw[0] * 9 * k; p[1] = R[1] - fw[1] * 9 * k; p[2] = R[2] - 4 * k; }
      if (death > .2) { const down = add(add(R, F.u, -10 * k), F.f, (FRONT(i) ? 3 : -3) * k); p[0] = down[0]; p[1] = down[1]; p[2] = Math.max(q.z + 1, down[2]); }
      Lg.foot = p; Lg.lift = Math.sin(u * Math.PI);
    }
    Lg.stance = stanceNow && !Lg.step;
    if (q.hung) { Lg.foot = add(R, [0, 0, -lb0(i) * k * .8]); Lg.lift = .35; Lg.stance = false; }   // (a carcass carried: the legs hang from their roots)
    // the bones: the root to the fetlock by IK (the front knee bends forward, the hind hock back), the pastern folding
    const lb = FRONT(i) ? s.fL : s.hL, T = Lg.foot, fold = Lg.lift;
    const pv = nrm(add(add(mul(UP, .82 - fold * .4), F.f, FRONT(i) ? -.57 + fold * 1.2 : -.5 + fold * .4), [0, 0, 0]));
    const Fet = add(T, pv, lb[2] * k);
    const hint = FRONT(i) ? add(F.f, F.u, -.2) : add(mul(F.f, -1), F.u, -.15);
    const [Kn, FetR] = ik(R, Fet, lb[0] * k, lb[1] * k, hint);
    feet.push({ R, Kn, Fet: FetR, T, front: FRONT(i), side: SIDE(i), lift: fold });
  }
  // ---- the neck, the head (nodding with the walk and the canter, low at a gallop, down to graze, up when alert),
  // the tail (a spring that trails and swishes), the ears ----
  const nodT = g ? (g.nod ? Math.sin((q.ph * g.nod - .1) * TAU) * (g.nod === 2 ? .06 : q.gait >= 3 ? .17 : .1) : 0) : 0;
  spring(q.headS, nodT, 120, 14, dt);
  const grazeT = q.graze, gal = q.gait === 4 ? 1 : q.gait === 3 ? .5 : 0;
  spring(q.neckS, clamp(grazeT * 1 - q.alert * .35 + gal * .35 + q.headS.x * 3 + spook * -.4 + buck * .8, -.6, 1.2), 70, 12, dt);
  const nb = q.neckS.x, N0 = at(F, s.neck[0][0] * k, 0, (s.neck[0][1] - s.back) * k);
  const N1 = at(F, (s.neck[1][0] + nb * 3) * k, 0, (s.neck[1][1] - s.back - nb * 5) * k);
  const neckTurn = clamp(q.yawRate * .25, -.4, .4) + (q.lookSide || 0);
  const poll = at(F, (s.neck[2][0] + nb * 7) * k, neckTurn * 4 * k, (s.neck[2][1] - s.back - nb * 13) * k);
  const headDir = nrm(add(add(F.f, F.u, (s.canine && !s.longEars ? -.4 : -1.3) - nb * 1.2 + q.alert * .5), F.r, neckTurn * .8));   /* (a horse's head hangs from the poll; a wolf's points ahead, level with its back) */
  const muzzle = add(poll, headDir, s.head * k);
  // the tail: its root on the croup, a spring behind (it lifts at a gallop and swishes now and then)
  q.swish = Math.max(0, q.swish - dt); if (!q.swish && q.t > (q.nextSwish || 2)) { q.swish = .7; q.nextSwish = q.t + 3 + ((q.t * 7.3) % 5); }
  spring(q.tailS[0], gal * .6 + (q.swish ? Math.sin(q.swish * 14) * .5 : 0), 40, 6, dt);
  const T0 = at(F, s.tail[0] * k, 0, (s.tail[1] - s.back) * k), td = nrm(add(add(mul(F.f, -1), F.u, -2.6 + q.tailS[0].x * 2.2), F.r, q.swish ? Math.sin(q.swish * 14) * .8 : -q.yawRate * .2));
  const T1 = add(T0, td, 5 * k), T2 = add(T1, nrm(add(td, UP, -1.4)), 7.5 * k);
  // the ears: forward when alert, flicking now and then
  q.earT = (q.earT + dt) % 4;
  const earF = q.alert ? .6 : Math.sin(q.earT * 3) > .97 ? -.4 : .2;
  // ---- what a rider needs: the seat, the stirrups, the reins and the bit ----
  const seat = frameOf(at(F, 1.5 * k, 0, 1.6 * k), q.yaw, q.pitchS.x * .8, q.rollS.x);
  q.saddle = seat;
  q.stirrups = [-1, 1].map(sd => at(F, 2.6 * k, sd * 5.4 * k, -9.4 * k));
  q.reins = [-1, 1].map(sd => at(F, 8.5 * k, sd * 1.6 * k, 3.6 * k));
  q.bit = add(muzzle, headDir, -1.2 * k);
  q.J = { F, feet, N0, N1, poll, muzzle, headDir, T0, T1, T2, earF };
  q.wasAir = q.air; q.landT = Math.max(0, (q.landT || 0) - dt);
  if (q.touch.length > 48) q.touch.splice(0, q.touch.length - 32);   // (the footfall log: the latest only)
  if (q.dead) { q.dead.t += dt; if (q.dead.rise && q.dead.t > q.dead.rise + 1) q.dead = null; }
  if (q.act) { q.actT += dt; if (q.actT > ({ rear: 1.6, skid: 1, buck: .8, spook: .55, lunge: .5 })[q.act]) { q.act = null; q.actT = 0; } }
  return q;
}

/** draw a posed body with the pen: the trunk and the tack in the body's own frame (so its ellipsoids lie along it at
 *  any heading, pitch and lean), the legs, neck, head and tail from their world joints */
export function drawQuad(pen, q) {
  const J = q.J; if (!J) return;
  const s = q.sp, k = q.k, c = Object.assign({}, s, q.look), F = J.F, top = s.back, flash = q.flash > 0;
  const tube = (a, b, r, col) => pen.tube(a[0], a[1], a[2], b[0], b[1], b[2], r * k, col);
  const ball = (p, r, col) => pen.ball(p[0], p[1], p[2], r * k, r * k, r * k, col);
  // the trunk, in the body frame (x ahead, y right, z up from the line of the back)
  pen.at(F.o[0], F.o[1], F.o[2], q.yaw, k, q.pitchS.x, -(q.rollS.x + (q.dead ? (q.deathK || 0) * 1.45 * q.dead.side : 0)));
  pen.flash = flash;
  const fx = s.frontX, hx = s.hindX, can = s.canine, slim = can ? .78 : s.horns ? .82 : 1;
  pen.ball(fx - 1.5, 0, can ? -5.9 : -5.4, 6.6 * slim, 5.2 * slim, can ? 6.3 : 5.6, c.color);   // the chest and shoulders (a canine's deep)
  pen.ball((fx + hx) / 2, 0, can ? -4.6 : -5.3, 9.6, 5.6 * slim, can ? 4 : 5.1, c.color);   // the barrel (a canine's tucked up behind the chest)
  pen.ball(hx + 1.2, 0, -4.8, 6.8, 5.5 * slim, 5.7, c.rump && !q.tack ? c.rump : c.color); // the rump
  for (const sd of [-1, 1]) {
    pen.ball(fx + .4, sd * 3, -8.2, 3.4, 2.5 * slim, 4.6, c.color);                          // the forearm's top, the point of the shoulder
    pen.ball(hx - .6, sd * 3.2, -7.8, 4.4, 2.6 * slim, 5, c.color);                        // the thigh
  }
  if (c.belly) pen.ball((fx + hx) / 2, 0, -9.6, 8.4, 4.4 * slim, 2, c.belly);
  if (!can && !s.horns) pen.ball(fx - 2.6, 0, .2, 3.6, 2.4, 1.6, c.color);                    // the withers
  if (q.tack) drawSaddle(pen, q, c);
  pen.at();
  // the neck (thick at its base) and the mane
  tube(J.N0, J.N1, can ? 3.9 : 4.4, c.color); tube(J.N1, J.poll, can ? 3.1 : 3.2, c.color); ball(J.N0, can ? 4.8 : 5, c.color); ball(J.N1, can ? 3.6 : 3.7, c.color);   // (a canine's thick ruff)
  if (c.mane && !can) { tube(add(J.N0, F.u, 4.4 * k), add(J.N1, F.u, 3.3 * k), 1.3, c.mane); tube(add(J.N1, F.u, 3.3 * k), add(J.poll, F.u, 2.4 * k), 1.1, c.mane); }
  // the head, in its own frame (along the head's way, its top up)
  const hd = J.headDir, hyaw = Math.atan2(hd[1], hd[0]), hp = Math.asin(clamp(hd[2], -1, 1));
  pen.at(J.poll[0], J.poll[1], J.poll[2], hyaw, k, hp, 0);
  const hl = s.head;
  if (can) {
    if (c.longEars) pen.ball(1.6, 0, .4, 3.2, 2.9, 2.8, c.color).ball(hl * .7, 0, -.5, 3.4, 1.3, 1.3, c.color).ball(hl * .96, 0, -.4, .9, .9, .8, '#1a1612');
    else pen.ball(1.6, 0, .6, 3.8, 3.4, 3.2, c.color).ball(hl * .52, 0, -.5, 2.9, 1.8, 1.7, c.color).ball(hl * .82, 0, -.8, 2.4, 1.2, 1.05, c.belly || c.color).ball(hl * 1.05, 0, -.6, .95, .9, .8, '#1a1612');   // (a wolf's or a coyote's broad skull and long pale muzzle)
    for (const sd of [-1, 1]) { if (c.floppy) pen.tube(.8, sd * 2.1, 1.6, 1.4, sd * 2.9, -1.4, .8, c.ears); else if (c.longEars) pen.cone(.2, sd * 1.2, 2, -2.4, sd * 1.8, 9 + q.alert * 2, 1.1, c.ears); else pen.cone(.4, sd * 1.7, 2.4, -.6, sd * 2.1, 6.4 + q.alert, 1.35, c.ears); /* (pricked ears) */ pen.ball(3.1, sd * 1.4, 1.2, .45, .45, .45, '#1a1612'); }
  } else {
    pen.ball(2, 0, .3, 3.2, 2.4, 2.9, c.color).ball(hl * .55, 0, -.7, 3.6, 1.8 * slim, 2.1, c.color).ball(hl * .9, 0, -1.1, 1.8, 1.7 * slim, 1.8, s.points ? '#3a2c22' : c.dark);
    for (const sd of [-1, 1]) { pen.cone(-.4, sd * 1.4, 2.2, -1 - J.earF, sd * 1.8, 5.3, .7, s.points ? c.mane : c.dark || c.color); pen.ball(2.6, sd * 2.1, 1.2, .5, .4, .5, '#140f0c'); }
    if (s.horns) for (const sd of [-1, 1]) { pen.tube(.9, sd * 1.1, 2.4, .5, sd * 1.3, 6.6, .5, '#1a1410').tube(.5, sd * 1.3, 6.6, 1.5, sd * 1.2, 7.5, .35, '#1a1410'); }
    if (s.points) pen.tube(.8, 0, 2.4, -.6, 0, 2.9, .9, c.mane);   // the forelock
    if (q.bridle || q.tack) { pen.tube(.2, -1.9, .4, .2, 1.9, .4, .3, '#2a1a10').tube(hl * .72, -1.9, -1, hl * .72, 1.9, -1, .28, '#2a1a10'); }
  }
  pen.at();
  // the tail
  if (can && !c.longEars) { tube(J.T0, J.T1, 1.7, c.color); tube(J.T1, J.T2, 2.4, c.color); ball(J.T2, 2, c.dark); }   // (a canine's brush, hung low)
  else if (can) { tube(J.T0, J.T1, 1.3, c.color); tube(J.T1, J.T2, 1.6, c.dark); }
  else if (s.horns) ball(J.T0, 1.5, c.rump);
  else { tube(J.T0, J.T1, 1.2, c.mane); tube(J.T1, J.T2, 1.5, c.mane); ball(J.T2, 1.2, c.mane); }
  // the legs: forearm or gaskin, the cannon, the fetlock, the pastern, the hoof (the horse's points dark from the knee)
  for (const L of J.feet) {
    const lo = s.points ? c.mane : c.color, up = L.front ? 1.55 : 1.75;
    tube(L.R, L.Kn, up * (can ? .78 : 1), c.color); ball(L.Kn, 1.15, s.points ? lo : c.color);
    tube(L.Kn, L.Fet, can ? .75 : .95, lo); ball(L.Fet, 1.1, lo);
    tube(L.Fet, add(L.T, UP, .9 * k), can ? .65 : .82, lo);
    const hf = nrm([F.f[0], F.f[1], 0]);
    pen.box(L.T[0] + hf[0] * .3 * k, L.T[1] + hf[1] * .3 * k, L.T[2] + .5 * k, 2 * k, 1.8 * k, 1.1 * k, c.hoof, Math.atan2(hf[1], hf[0]));
  }
  if (q.tack) drawReins(pen, q);
  pen.flash = false;
}
const lerp = (a, b, t) => a + (b - a) * t;
/** the saddle, in the body frame: the blanket and the skirts down both flanks, the seat, the horn and the cantle, the cinch */
function drawSaddle(pen, q, c) {
  const leather = c.saddle || '#5a3820', blanket = c.blanket || '#7a2a22', dk = '#3a2416';
  pen.box(1.2, 0, .55, 13, 9.6, .8, blanket, 0);
  for (const sd of [-1, 1]) {
    pen.box(1.2, sd * 5.15, -3, 13, .7, 6.2, blanket, 0);       // the blanket down the flank
    pen.box(1.4, sd * 5.55, -2.4, 9.4, .7, 5, leather, 0);      // the skirt
    pen.box(2.4, sd * 5.9, -6.8, 1.1, .5, 6.4, dk, 0);          // the cinch strap
  }
  pen.box(1.4, 0, 1.25, 9, 8.4, 1.3, leather, 0);                // the seat
  pen.box(-2.6, 0, 2.6, 1.6, 7, 2.6, leather, 0);                // the cantle
  pen.tube(5.3, 0, 1.6, 5.8, 0, 4.4, .55, leather).ball(5.9, 0, 4.7, .95, .95, .7, leather);   // the horn
}
/** the stirrups on their leathers and the reins from the bit to the rider's hands (or slack on the neck) */
function drawReins(pen, q) {
  const J = q.J, F = J.F, k = q.k, dk = '#3a2416';
  for (let i = 0; i < 2; i++) {
    const sd = i ? 1 : -1, hang = at(F, 2.4 * k, sd * 5.9 * k, -.8 * k), st = q.stirrups[i];
    pen.slab(hang[0], hang[1], hang[2], st[0], st[1], st[2], F.f[0], F.f[1], F.f[2], 1 * k, .3 * k, dk);
    pen.box(st[0], st[1], st[2] - .4 * k, 2.2 * k, 1.3 * k, .6 * k, '#4a3a2a', q.yaw);
  }
  const hands = q.hands || [at(F, 7.6 * k, -1.3 * k, 3.4 * k), at(F, 7.6 * k, 1.3 * k, 3.4 * k)];
  for (let i = 0; i < 2; i++) { const b = add(q.bit, cross(J.headDir, UP), (i ? 1 : -1) * 1.3 * k); pen.tube(b[0], b[1], b[2], hands[i][0], hands[i][1], hands[i][2], .2 * k, '#2a1a10'); }
}
