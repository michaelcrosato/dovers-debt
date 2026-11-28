// A person: a procedural skeleton posed every frame from what the body does (speed and heading, crouch, air, a vault,
// the saddle and its gait, the weapon's pose: holstered, drawn, aimed, recoil, reload, a punch, a hit, a death), then
// drawn with the pen in western clothes. Adapted from the 3D shooter kit's soldier (its feet planted by IK, stepping
// round as it turns on the spot, a spine that leans and twists, hands on the gun, the fall of a death), with a seat on a
// horse (actors/quad.js: the saddle frame, the stirrups and the reins), five weapons and the frontier's people.
import { add, sub, mul, dot, cross, nrm, mixv, UP, clamp, ease, win, TAU, ik, spring, SPR } from './vec.js';
const M = 16, lerp = (a, b, t) => a + (b - a) * t;
/** a point in a frame (the kit's order): o + f*a + u*b + r*c */
const at = (F, a, b, c = 0) => [F.o[0] + F.f[0] * a + F.u[0] * b + F.r[0] * c, F.o[1] + F.f[1] * a + F.u[1] * b + F.r[1] * c, F.o[2] + F.f[2] * a + F.u[2] * b + F.r[2] * c];
function frameYP(o, yaw, pitch, roll = 0) {
  const cp = Math.cos(pitch), f = [Math.cos(yaw) * cp, Math.sin(yaw) * cp, Math.sin(pitch)], r0 = [-Math.sin(yaw), Math.cos(yaw), 0], u0 = cross(f, r0);
  const cr = Math.cos(roll), sr = Math.sin(roll);
  return { o, f, u: add(mul(u0, cr), r0, -sr), r: add(mul(r0, cr), u0, sr) };
}
function turn(F, pitch, yaw, roll) {
  let { f, u, r } = F;
  if (pitch) { const c = Math.cos(pitch), s = Math.sin(pitch); [f, u] = [add(mul(f, c), u, s), add(mul(u, c), f, -s)]; }
  if (yaw) { const c = Math.cos(yaw), s = Math.sin(yaw); [f, r] = [add(mul(f, c), r, s), add(mul(r, c), f, -s)]; }
  if (roll) { const c = Math.cos(roll), s = Math.sin(roll); [u, r] = [add(mul(u, c), r, s), add(mul(r, c), u, -s)]; }
  return { o: F.o, f, u, r };
}
let drawT = 0;
/** the draw clock (seconds of game time at the frame drawn): breathing and idle motion follow it */
export const setDrawT = t => { drawT = t; };
/** where muzzle flashes go (the world's flash queue): set by the game */
let flashHook = null; export const onFlash = fn => { flashHook = fn; };

/** the people: clothes and colours. hat: 'stetson' | 'slouch' | 'bowler' | 'none'; coat: 'duster' | 'coat' | 'vest' |
 *  'shirt'; hair: 'tail' (tied back) | 'short' | 'long' | 'bald'; beard */
export const LOOKS = {
  jo: { hat: 'stetson', hatC: '#b08e5e', band: '#5a3a22', coat: 'vest', coatC: '#5a3e2a', shirt: '#8e3b2e', pants: '#3e4a62', boot: '#3a2a1e', skin: '#c8956c', hair: 'tail', hairC: '#4a3020', belt: '#2e2018', scarf: '#c8b28a', glove: '#6a4a30', woman: true },
  wes: { hat: 'stetson', hatC: '#5a4630', band: '#2a1a10', coat: 'coat', coatC: '#4a5a6a', shirt: '#c8b896', pants: '#4a4036', boot: '#2a2018', skin: '#b07a58', hair: 'short', hairC: '#2a1e14', belt: '#2a1a10', scarf: '#7a2a22', glove: '#4a3424' },
  hattie: { hat: 'slouch', hatC: '#6a6660', band: '#3a3632', coat: 'duster', coatC: '#8a7a62', shirt: '#b8b0a0', pants: '#4a463e', boot: '#3a2e24', skin: '#c49a7a', hair: 'tail', hairC: '#c8c4bc', belt: '#3a2a1a', scarf: '#5a6a4a', glove: '#5a4a38', woman: true },
  calder: { hat: 'stetson', hatC: '#2a2622', band: '#1a1612', coat: 'coat', coatC: '#5a5a5e', shirt: '#d8d0c0', pants: '#3a3a3e', boot: '#1e1a16', skin: '#c08c6a', hair: 'short', hairC: '#8a8478', beard: '#9a948a', belt: '#1e1612', scarf: '#3a3a5a', glove: '#3a2e24' },
  sid: { hat: 'none', coat: 'shirt', shirt: '#d8c8a0', pants: '#5a4a36', boot: '#3a2a1e', skin: '#a8724c', hair: 'short', hairC: '#1e1612', beard: '#2a2018', belt: '#3a2a1a', apron: '#e8e0d0', glove: '#a8724c' },
  strand: { hat: 'bowler', hatC: '#1e1c1e', band: '#0e0c0e', coat: 'coat', coatC: '#222024', shirt: '#e8e4dc', pants: '#262428', boot: '#121012', skin: '#d4a888', hair: 'short', hairC: '#3a2e24', belt: '#121012', scarf: '#5a1a1a', glove: '#1a1816' },
  marshal: { hat: 'stetson', hatC: '#4a3a2a', band: '#2a1a10', coat: 'coat', coatC: '#3a3226', shirt: '#9aa0a8', pants: '#3a342a', boot: '#2a2018', skin: '#c8956c', hair: 'tail', hairC: '#6a4024', belt: '#2a1a10', scarf: '#2a3a5a', glove: '#4a3424', woman: true, star: true },
  rustler: { hat: 'slouch', hatC: '#3a3028', band: '#1a1410', coat: 'duster', coatC: '#4a4038', shirt: '#6a3a2a', pants: '#3a3228', boot: '#221a14', skin: '#b08060', hair: 'long', hairC: '#2a2018', beard: '#2a2018', belt: '#1a1410', scarf: '#8a2a1e', glove: '#2a2018', mask: true },
  tom: { hat: 'none', coat: 'shirt', shirt: '#7a8a6a', pants: '#4a4234', boot: '#3a2e22', skin: '#d0a07c', hair: 'short', hairC: '#9a6a3a', belt: '#3a2a1a', glove: '#d0a07c' },
  hand: { hat: 'stetson', hatC: '#8a7458', band: '#4a3a2a', coat: 'vest', coatC: '#4a4a3a', shirt: '#9a8a6a', pants: '#4a4a52', boot: '#3a2a1e', skin: '#b88a64', hair: 'short', hairC: '#3a2a1e', belt: '#2a1e14', scarf: '#6a3a2a', glove: '#5a4430' }
};
/** a townsperson's look from a seed: hats, coats and colours from muted ramps */
export function lookOf(seed, o = {}) {
  let s = seed >>> 0 || 1; const r = () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296;
  const pick = a => a[Math.floor(r() * a.length)];
  const cloth = ['#5a4a3a', '#6a5a46', '#4a4a52', '#5e4e3e', '#3e3a36', '#6a5040', '#4e5a4a', '#5a3a2e', '#7a6a50'];
  return Object.assign({ hat: pick(['stetson', 'slouch', 'bowler', 'none', 'stetson']), hatC: pick(['#6a5a44', '#3a3028', '#8a7458', '#2a2622', '#5a4a3a']), band: '#2a1e14',
    coat: pick(['coat', 'vest', 'shirt', 'coat', 'duster']), coatC: pick(cloth), shirt: pick(['#d8d0c0', '#b8a888', '#9a8a6a', '#c8b8a0', '#7a8a9a', '#a87a5a']), pants: pick(['#3e3a36', '#4a4234', '#3a3a42', '#5a4a3a']),
    boot: pick(['#2a2018', '#3a2a1e', '#1e1a16']), skin: pick(['#e0b090', '#c8956c', '#b07a58', '#8a5a3e', '#6e4630', '#d4a888']), hair: pick(['short', 'short', 'long', 'bald', 'tail']),
    hairC: pick(['#1e1612', '#3a2a1e', '#6a4a2a', '#9a8a7a', '#2a1e14']), beard: r() < .35 ? pick(['#2a2018', '#5a4a3a', '#8a8478']) : null, belt: '#2a1e14', glove: '#5a4430', scarf: r() < .5 ? pick(['#7a2a22', '#3a4a6a', '#6a6a3a']) : null }, o);
}

/** the weapons as the body holds them: grip and forehand along the gun's frame (engine units, the gun's frame) */
export const ARMS = {
  revolver: { hands: 1, fore: 0, len: 4.2, holster: 'hip' }, repeater: { hands: 2, fore: 6.4, len: 12.5, holster: 'back' },
  shotgun: { hands: 2, fore: 5.6, len: 11.5, holster: 'back' }, bow: { hands: 2, fore: 0, len: 9, holster: 'back' },
  knife: { hands: 1, fore: 0, len: 2.4, holster: 'hip' }, fists: { hands: 0, fore: 0, len: 0, holster: null }
};
/** a new person's body: what the game sets (x, y, z, yaw, aim, velocity, move, weapon state, mount) and the springs
 *  and phases its pose keeps */
export function body(look, k = 1) {
  return { look: typeof look === 'string' ? LOOKS[look] : look, k, x: 0, y: 0, z: 0, yaw: 0, aimYaw: 0, aimPitch: 0, vx: 0, vy: 0, vz: 0, grounded: true, move: 'stand', sprint: false, ads: false,
    weapon: 'revolver', drawn: false, act: null, actT: 0, reloadDur: 1, reloadEmpty: false, dead: null, hit: [0, 0, 0], flash: 0, visible: true, mount: null, hands: null, carry: null, surrender: 0,
    ph: 0, amp: 0, cr: 0, sl: 0, air: 0, adsB: 0, spB: 0, drawB: 0, rideB: 0, leanF: SPR(), leanS: SPR(), dip: SPR(), jx: SPR(), jy: SPR(), jz: SPR(), rec: SPR(), post: SPR(), pvx: 0, pvy: 0, J: null, G: null, stance: null, trB: 0, lowB: 0, gun: { flash: 0 } };
}
/** the actions done low (knees bent): looting a body, skinning, picking a plant */
const LOW = { loot: 1, skin: 1, pick: 1 };
/** the hands of the everyday actions, by the action's clock t (seconds): each gives the right hand R and/or the left L.
 *  The thing acted on stands in front (a horse's neck at shoulder height, a body on the ground, a saddle bag) */
const HANDS = {
  // patting a horse's neck: the right hand out at shoulder height, three pats
  pat: (t, k, J) => { const reach = win(t, 0, .25) * (1 - win(t, 1.2, 1.5)), pat = Math.max(0, Math.sin(t * 9)) * 1.2 * k; return { R: mixv(J.R, add(add(add(J.S[1], J.fC, 6.5 * k), J.upC, 1 + pat), J.rtT, -1.5 * k), reach) }; },
  // brushing: strokes along the horse's side, forward and back
  brush: (t, k, J) => { const reach = win(t, 0, .2) * (1 - win(t, 1.8, 2.1)), s = Math.sin(t * 5.5) * 3.2 * k; return { R: mixv(J.R, add(add(add(J.C, J.fC, 6.5 * k), J.rtT, s), J.upC, -1 * k + Math.abs(s) * .15), reach) }; },
  // feeding: the right hand held out flat, low, toward the muzzle; the left on the halter
  feed: (t, k, J) => { const reach = win(t, 0, .35) * (1 - win(t, 1.6, 1.9)); return { R: mixv(J.R, add(add(J.C, J.fC, 8 * k), J.upC, -1.5 * k), reach), L: mixv(J.Lh, add(add(J.S[0], J.fC, 6 * k), J.upC, 1.5 * k), reach * .8) }; },
  // looting: bent low, both hands down to what lies in front, the right going through pockets
  loot: (t, k, J) => { const reach = win(t, 0, .3) * (1 - win(t, .9, 1.2)), dig = Math.sin(t * 8) * .8 * k; return { R: mixv(J.R, add(add(add(J.P, J.fw, 7 * k), J.rtT, 1.2 * k + dig), UP, -6.5 * k), reach), L: mixv(J.Lh, add(add(add(J.P, J.fw, 6 * k), J.rtT, -2 * k), UP, -6 * k), reach * .9) }; },
  // stowing on the horse: both hands lift a load from the chest up onto the saddle in front
  stow: (t, k, J) => { const up = ease(win(t, .1, .7)), out = win(t, 0, .2) * (1 - win(t, 1, 1.3)); const lift = (sd) => add(add(add(J.C, J.fC, 3 * k + up * 4 * k), J.upC, -2 * k + up * 6 * k), J.rtT, sd * 2 * k); return { R: mixv(J.R, lift(1), out), L: mixv(J.Lh, lift(-1), out) }; },
  // skinning: bent low, the knife hand drawing along the carcass, the other holding the hide
  skin: (t, k, J) => { const w = win(t, 0, .25), s = Math.sin(t * 7) * 2.4 * k; return { R: mixv(J.R, add(add(add(J.P, J.fw, 7 * k), J.rtT, 1 * k + s), UP, -6.5 * k), w), L: mixv(J.Lh, add(add(add(J.P, J.fw, 6.5 * k), J.rtT, -2.2 * k), UP, -5.8 * k), w) }; },
  // chopping: both hands on the axe, up over the shoulder and down onto the block, again and again
  chop: (t, k, J) => { const c = (t % .8) / .8, up = c < .55 ? ease(c / .55) : 1 - ease((c - .55) / .2), w = win(t, 0, .2); const top = add(add(J.N, J.upC, 3.5 * k), J.rtT, 2 * k), low = add(add(J.P, J.fw, 7 * k), UP, -3 * k), h = mixv(low, top, clamp(up, 0, 1)); return { R: mixv(J.R, h, w), L: mixv(J.Lh, add(h, J.fC, -1.2 * k), w) }; },
  // greeting: the right hand up to the hat's brim and down again
  greet: (t, k, J) => { const w = win(t, 0, .25) * (1 - win(t, .6, .9)); return { R: mixv(J.R, add(add(add(J.N, J.upC, 3.6 * k), J.fC, 2.2 * k), J.rtT, 1.6 * k), w) }; },
  // antagonizing: leaning in, the right hand jabbing a finger at them twice
  antagonize: (t, k, J) => { const w = win(t, 0, .2) * (1 - win(t, .75, 1)), jab = Math.max(0, Math.sin(t * 14)) * 1.6 * k; return { R: mixv(J.R, add(add(J.S[1], J.fC, 7 * k + jab), J.upC, -1 * k), w) }; },
  // eating: the left hand holds the food at the chest, the right takes it to the mouth twice
  eat: (t, k, J) => { const w = win(t, 0, .2) * (1 - win(t, 1.3, 1.6)), bite = Math.max(0, Math.sin((t - .2) * 4.6)) * (t > .2 ? 1 : 0), hold = add(add(J.C, J.fC, 4.5 * k), J.upC, -1.5 * k), mouth = add(add(J.N, J.fC, 2.6 * k), J.upC, 1.4 * k);
    return { R: mixv(J.R, mixv(add(hold, J.rtT, 1 * k), mouth, bite), w), L: mixv(J.Lh, add(hold, J.rtT, -1 * k), w) }; },
  // picking a plant: bent low, the right hand down to the ground in front, a pull, then up to the satchel at the hip
  pick: (t, k, J) => { const down = win(t, 0, .3) * (1 - win(t, .6, .85)), up = win(t, .6, .85) * (1 - win(t, 1, 1.2)), tug = win(t, .4, .5) * (1 - win(t, .5, .6)) * 1.2 * k;
    const ground = add(add(add(J.P, J.fw, 7 * k), J.rtT, 1.4 * k), UP, -6.8 * k + tug), hip = add(add(add(J.P, J.rtT, 2.6 * k), J.fC, .8 * k), J.upC, .5 * k);
    return { R: mixv(mixv(J.R, ground, down), hip, up) }; },
  // leading: the left hand forward at the shoulder holding the lead rope
  lead: (t, k, J) => ({ L: add(add(add(J.S[0], J.fC, 5 * k), J.upC, -3.5 * k), J.rtT, .5 * k) })
};
/** joints that would jump when what they do changes go there over dur seconds (carried along with the body) */
function settle(b, name, key, pts, dt, dur = .12) {
  const o = [b.x, b.y, b.z], s = b[name] || (b[name] = { key, last: null, from: null, t: 0 });
  if (key !== s.key && s.last) { s.from = s.last; s.t = 0; } s.key = key;
  if (s.from) { s.t += dt; const u = ease(clamp(s.t / dur, 0, 1)); for (let i = 0; i < pts.length; i++) if (pts[i] && s.from[i]) pts[i] = mixv(add(o, s.from[i]), pts[i], u); if (u >= 1) s.from = null; }
  s.last = pts.map(q => q && sub(q, o));
}
function footGround(world, b, x, y) { return world ? world.ground(x, y) : b.z; }

/** pose a person for this frame (dt: game seconds since the last pose). Sets b.J (joints) and b.G (the weapon's frame) */
export function pose(world, b, dt) {
  const k = b.k, LT = 7.4 * k, LS = 7.1 * k, LU = 4.9 * k, LF = 4.7 * k, sp = Math.hypot(b.vx, b.vy), Q = b.mount;
  if (b.lastAt && Math.hypot(b.x - b.lastAt[0], b.y - b.lastAt[1]) > 6 * M) { b.stance = null; b.feetW = null; b.dropS = null; b.pvx = b.vx; b.pvy = b.vy; }   // (put somewhere else: the feet come too)
  b.lastAt = [b.x, b.y];
  const ap = (v, t, r) => v + (t - v) * Math.min(1, dt * r);
  // mounting (1 s) and getting down (0.8 s): rideB runs on a clock along a path (see the seat below), the rider's own
  // mountT (play/rider.js) holding the horse meanwhile; the last saddle is kept for the way down
  const QS = Q && Q.saddle ? Q : null; if (QS) b.lastQ = QS;
  const wasB = b.rideB;
  if (!b.J) b.rideB = QS ? 1 : 0; else b.rideB = QS ? Math.min(1, b.rideB + dt / 1) : Math.max(0, b.rideB - dt / .8);
  if (!QS && wasB > .04 && b.rideB <= .04 && !b.dead) b.dip.v -= 34;   // (down on the ground: the knees give)
  if (b.rideB <= 0 || (b.dead && !QS)) { b.lastQ = null; if (b.dead && !QS) b.rideB = 0; }   // (thrown, not getting down: deadPose falls from the seat)
  const Qm = QS || b.lastQ; if (!QS && !b.dead) b.footAt = [b.x, b.y];
  b.sitB = ap(b.sitB || 0, b.sit && !Q && !b.dead ? 1 : 0, 5);   // (sitting: on a boardwalk's edge or a bench)
  b.cr = ap(b.cr, b.move === 'crouch' || LOW[b.act] ? 1 : 0, 10); b.air = ap(b.air, b.move === 'air' ? 1 : 0, 9);
  b.adsB = ap(b.adsB, b.ads ? 1 : 0, 12); b.spB = ap(b.spB, b.sprint && b.move === 'stand' && !b.act && !Q ? 1 : 0, 8);
  b.drawB = ap(b.drawB, b.drawn ? 1 : 0, 10); b.lowB = ap(b.lowB, b.drawn && !b.ads && !b.act ? 1 : 0, 7);
  const walking = (b.move === 'stand' || b.move === 'crouch') && b.grounded && !Q;
  b.amp = ap(b.amp, walking ? clamp(sp / 26, 0, 1) : (b.move === 'vault' || b.move === 'air') && !Q ? b.amp : 0, 8);   // (the stride held over a vault or a jump, so the landing foot isn't dragged)
  const L = (b.move === 'crouch' ? 22 : 15) * k + sp * .32;   // a stride (two steps) grows with speed
  // (the cadence covers the ground: while the stride is short, starting off or slow, the feet step quicker, so a planted
  //  foot is never dragged)
  if (walking) b.ph = (b.ph + sp / (L * Math.max(.4, b.amp * Math.min(1, sp / 24))) * dt) % 1;
  const fw = [Math.cos(b.yaw), Math.sin(b.yaw), 0], rt = [-Math.sin(b.yaw), Math.cos(b.yaw), 0], ax = dt > 0 ? (b.vx - b.pvx) / dt : 0, ay = dt > 0 ? (b.vy - b.pvy) / dt : 0; b.pvx = b.vx; b.pvy = b.vy;
  const accF = ax * fw[0] + ay * fw[1], accS = ax * rt[0] + ay * rt[1];
  spring(b.leanF, clamp(accF * .0006 + (walking ? sp * .0026 : 0) + b.spB * .32, -.25, .5), 120, 16, dt); spring(b.leanS, clamp(accS * .0005, -.3, .3), 120, 16, dt);
  spring(b.dip, 0, 160, 15, dt); spring(b.rec, 0, 260, 22, dt);
  for (const [q, j] of [[b.jx, 0], [b.jy, 1], [b.jz, 2]]) { q.v += b.hit[j]; spring(q, 0, 140, 13, dt); } b.hit[0] = b.hit[1] = b.hit[2] = 0;
  const run = clamp((sp - 60) / 50, 0, 1), bob = walking ? Math.abs(Math.sin(b.ph * TAU)) : 0;
  // a hit's reaction: the torso rocks away from the shot, the knees give (a limb: more), a head shot snaps the head
  const HR = b.hitR; let hw = 0, hf = 0, hs = 0;
  if (HR) { HR.t += dt; hw = win(HR.t, 0, .06) * (1 - win(HR.t, .22, .6)) * HR.k; const rel = HR.dir - b.yaw; hf = Math.cos(rel) * hw; hs = Math.sin(rel) * hw; if (HR.t > .6) b.hitR = null; }
  let pz = (15.2 - b.cr * 5.2 - b.air * .6) * k + (walking ? (bob - .6) * (.5 + run * .9) * b.amp * k : 0) + b.dip.x - hw * (HR && HR.zone === 'limb' ? 3.4 : 1.8) * k * (Q ? .3 : 1);
  if (b.move === 'stand' && !walking) pz += Math.sin(drawT * 1.6) * .12 * k;   // breathing
  if (b.sitB > .001) pz = lerp(pz, 8.4 * k, b.sitB);   // (the seat: the pelvis down to a bench's height)
  let P = [b.x + b.jx.x * .3, b.y + b.jy.x * .3, b.z + pz];
  if (walking) { const sw = Math.sin(b.ph * TAU) * (.35 + run * .25) * b.amp * k; P[0] += rt[0] * sw; P[1] += rt[1] * sw; }
  // in the saddle: the seat moves the pelvis; a trot posts (rising on one diagonal), a gallop stands in the stirrups
  let seat = null, side0 = null;
  if (Qm && b.rideB > 0) {
    const S = Qm.saddle, g = QS ? Qm.gait : 0, post = g === 2 ? (.5 - .5 * Math.cos(Qm.ph * TAU)) * 2.4 * k : g === 4 ? 2.4 * k : g === 3 ? Math.max(0, Math.sin(Qm.ph * TAU)) * 1.2 * k : 0;   // (the trot posted: up for one beat, down the next, once a stride)
    spring(b.post, post, 220, 24, dt);
    seat = add(add(S.o, S.u, 1.4 * k + b.post.x), S.f, -.6 * k);
    if (g === 1) { const hrx = nrm([-S.f[1], S.f[0], 0]); seat = add(add(seat, hrx, Math.sin(Qm.ph * TAU) * 1.1 * k), S.f, Math.cos(Qm.ph * TAU * 2) * .6 * k); }   // (at the walk her hips go with the horse's back: side to side, and a push each step)
    if (b.rideB >= 1) P = seat;
    else {   // on the way up: a step to the left stirrup (where they stood, u 0–.2), up (.2–.7) and across into the seat (.4–1);
             // getting down the same path the other way, ending where the rider was put down
      const hf = nrm([S.f[0], S.f[1], 0]), hr = [-hf[1], hf[0], 0], st = [seat[0] - hr[0] * 6.5 * k, seat[1] - hr[1] * 6.5 * k];
      const from = QS ? (b.footAt && Math.hypot(b.footAt[0] - st[0], b.footAt[1] - st[1]) < 4 * M ? b.footAt : st) : [b.x, b.y];
      const u = b.rideB, us = ease(clamp(u / .2, 0, 1)), sx = lerp(from[0], st[0], us), sy = lerp(from[1], st[1], us), gz = footGround(world, b, sx, sy) + 15.2 * k;
      // (up to stand in the stirrup, above the seat, by 0.55; held there while the right leg goes over; then down into it)
      const up = ease(clamp((u - .22) / .33, 0, 1)), sit = ease(clamp((u - .8) / .2, 0, 1)), ux = ease(clamp((u - .5) / .35, 0, 1));
      const peak = seat[2] + 5.5 * k, uzZ = sit > 0 ? lerp(peak, seat[2], sit) : lerp(gz, peak, up);
      side0 = { g: [sx, sy, gz - 15.2 * k], hr, hf, u };
      // the horse takes her weight: it sinks and leans to the near side while she stands in the stirrup and swings over
      Qm.load = win(u, .2, .35) * (1 - win(u, .78, .95));   // (read by the horse's rig on its next pose)
      P = [lerp(sx, seat[0], ux), lerp(sy, seat[1], ux), uzZ];
      if (Qm.stirrups && u > .12) { const s0 = Qm.stirrups[0], hx = P[0] - hr[0] * 1.85 * k - s0[0], hy = P[1] - hr[1] * 1.85 * k - s0[1], R = (LT + LS) * .975, top = s0[2] + 1 * k + Math.sqrt(Math.max(0, R * R - hx * hx - hy * hy)); if (P[2] > top) P[2] = lerp(P[2], top, clamp((u - .12) / .1, 0, 1)); }   // (standing in the stirrup: no higher than the left leg reaches, straight)
    }
  }
  // turning on the spot: the feet keep the heading they planted at until the body has turned past it, then step round
  if (!((b.move === 'stand' || b.move === 'crouch') && !(walking && b.amp > .02)) || Q) b.stance = null;
  else {
    if (!b.stance || Math.hypot(b.x - b.stance.x, b.y - b.stance.y) > 3 * k) b.stance = { yaw: b.yaw, x: b.x, y: b.y, from: null, t: 1, lead: 0 };
    const S0 = b.stance, dyaw = ((b.yaw - S0.yaw + Math.PI * 3) % TAU) - Math.PI, turning = Math.abs(((b.yaw - (b.pyaw ?? b.yaw) + Math.PI * 3) % TAU) - Math.PI) > dt * .3;
    S0.still = turning ? 0 : (S0.still || 0) + dt; b.pyaw = b.yaw;
    if (S0.t >= 1 && (Math.abs(dyaw) > .48 || (Math.abs(dyaw) > .2 && S0.still > .3)))
      Object.assign(S0, { from: { yaw: S0.yaw, x: S0.x, y: S0.y }, yaw: b.yaw + (turning ? Math.sign(dyaw) * Math.min(.35, Math.abs(dyaw) * .45) : 0), x: b.x, y: b.y, t: 0, lead: dyaw > 0 ? 1 : 0 });
    if (S0.t < 1) {
      S0.t = Math.min(1, S0.t + dt / .32); const t = S0.t, u0 = clamp(t / .58, 0, 1), u1 = clamp((t - .42) / .58, 0, 1), sh = (Math.sin(u0 * Math.PI) * (S0.lead ? -1 : 1) + Math.sin(u1 * Math.PI) * (S0.lead ? 1 : -1)) * .5 * k;
      P[0] += rt[0] * sh; P[1] += rt[1] * sh; P[2] -= (Math.max(0, 1 - Math.abs(t - .6) / .1) + Math.max(0, 1 - Math.abs(t - .96) / .08)) * .3 * k;
    }
  }
  const standFoot = (i, yaw, x, y) => {
    const f = [Math.cos(yaw), Math.sin(yaw), 0], r = [-f[1], f[0], 0], side = i ? 1 : -1;
    return { p: add(add([x, y, 0], r, side * (2.1 + b.cr * .7) * k), f, (i ? 1.2 : -.9) * k * (1 + b.cr)), toe: nrm(add(f, r, side * .25)) };
  };
  // ---- the feet: in the stirrups, the gait, standing, crouched ----
  const footZ = (x, y) => b.visible ? footGround(world, b, x, y) : b.z, A = [null, null], toe = [fw, fw];
  if (!(walking && b.amp > .02)) b.feetW = null;
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1;
    if (side0 && Qm.stirrups) {   // mounting or getting down: the left foot in its stirrup, the right on the ground, over the croup, then in its own
      const { g, hr, hf, u } = side0, ground = add(add(g, hr, side * 2 * k), UP, 1.15 * k), stir = add(Qm.stirrups[i], UP, 1 * k);
      if (i === 0) A[i] = u < .1 ? ground : u < .22 ? mixv(ground, stir, ease((u - .1) / .12)) : stir;
      else {   // the right foot pushes off, hangs from the hip as she rises, swings over the croup and finds its stirrup
        const hang = add(add(add(P, hr, 1.85 * k), UP, -(LT + LS) * .9), hf, -2 * k), v = (u - .45) / .43, over = add(add(Qm.saddle.o, Qm.saddle.u, 7 * k), hf, -7 * k);
        A[i] = u < .2 ? ground : u < .42 ? mixv(ground, hang, ease((u - .2) / .22)) : u < .45 ? hang : u < .88 ? (v < .5 ? mixv(hang, over, ease(v * 2)) : mixv(over, stir, ease(v * 2 - 1))) : stir;
      }
      toe[i] = hf;
    } else if (Qm && Qm.stirrups && b.rideB > .5) { A[i] = add(Qm.stirrups[i], UP, 1 * k); toe[i] = nrm(add([Qm.J.F.f[0], Qm.J.F.f[1], 0], [-Qm.J.F.f[1], Qm.J.F.f[0], 0], side * .3)); }
    else if (walking && b.amp > .02) {   // the gait: stance plants the foot, swing lifts it forward
      const q = (b.ph + i * .5) % 1, duty = lerp(.6, .34, clamp((sp - 30) / 70, 0, 1)), reach = duty * L * .5, md = sp > 1 ? [b.vx / sp, b.vy / sp, 0] : fw;
      let along, lift, roll = 0;
      if (q < duty) { const t = q / duty; along = reach * (1 - 2 * t); lift = 0; roll = t > .7 ? -(t - .7) / .3 * .6 : 0; }
      else { const t = (q - duty) / (1 - duty); along = -reach + 2 * reach * ease(t); lift = Math.sin(t * Math.PI) * (2 + run * 3.2) * k; roll = lerp(-.7, .45, t); }
      const base = add(add([b.x, b.y, 0], rt, side * (2.1 - run * .5) * k * (1 + b.cr * .25)), md, along * b.amp * Math.min(1, sp / 24));
      const FW = b.feetW || (b.feetW = [null, null]); let f = FW[i], p = [base[0], base[1]];
      if (q < duty) { if (!f || !f.st) f = FW[i] = { st: true, p }; else p = f.p; }
      else { if (!f || f.st) f = FW[i] = { st: false, from: f ? f.p : p }; const u = ease((q - duty) / (1 - duty)); p = [lerp(f.from[0], p[0], u), lerp(f.from[1], p[1], u)]; }
      { const dx = p[0] - base[0], dy = p[1] - base[1], dd = Math.hypot(dx, dy), lim = (reach * .45 + 1.5 * k) * Math.min(1, b.amp * 1.5);
        if (dd > lim) { p = [base[0] + dx * lim / dd, base[1] + dy * lim / dd]; if (f.st) f.p = p; } }
      A[i] = [p[0], p[1], footZ(p[0], p[1]) + 1.15 * k + lift * b.amp]; toe[i] = nrm(add(add(fw, md, .5), UP, roll * b.amp));
    } else if ((b.move === 'stand' || b.move === 'crouch') && b.stance) {
      const S0 = b.stance, now = standFoot(i, S0.yaw, S0.x, S0.y); let base = now.p, lift = 0, tq = now.toe;
      if (S0.t < 1 && S0.from) { const u = clamp((S0.t - (i === S0.lead ? 0 : .42)) / .58, 0, 1), was = standFoot(i, S0.from.yaw, S0.from.x, S0.from.y); base = mixv(was.p, now.p, ease(u)); lift = Math.sin(u * Math.PI) * 2.3 * k; tq = nrm(mixv(was.toe, now.toe, u)); }
      A[i] = [base[0], base[1], footZ(base[0], base[1]) + 1.15 * k + lift]; toe[i] = tq;
    }
  }
  if (b.sitB > .02 && !Q) for (let i = 0; i < 2; i++) {   // seated: the feet forward on the ground, a little apart
    const base = add(add([P[0], P[1], 0], fw, 8.4 * k), rt, (i ? 1 : -1) * 2.3 * k), tg = [base[0], base[1], footZ(base[0], base[1]) + 1.15 * k];
    A[i] = A[i] ? mixv(A[i], tg, b.sitB) : tg; toe[i] = fw;
  }
  const kick = b.act === 'kick' ? win(b.actT, .04, .2) * (1 - win(b.actT, .3, .58)) : 0;
  if (kick > 0 && A[1]) A[1] = mixv(A[1], add(add([b.x, b.y, b.z + 9 * k], fw, 12.5 * k), rt, .8 * k), kick), toe[1] = nrm(mixv(toe[1], add(fw, UP, 1.2), kick));
  // the pelvis comes down until both legs reach their feet (on foot; in the saddle the seat holds it)
  if (!Q && !side0) {
    const pz0 = P[2];
    for (let i = 0; i < 2; i++) if (A[i] && !(kick > 0 && i === 1)) { const hx = P[0] + rt[0] * (i ? 1.85 : -1.85) * k - A[i][0], hy = P[1] + rt[1] * (i ? 1.85 : -1.85) * k - A[i][1], R = (LT + LS) * .985; P[2] = Math.min(P[2], A[i][2] + Math.sqrt(Math.max(0, R * R - hx * hx - hy * hy))); }
    const drop = pz0 - P[2], D = b.dropS || (b.dropS = { x: drop, v: 0 }); spring(D, drop, 900, 60, dt); P[2] = pz0 - Math.max(0, D.x);
  }
  // the torso: leaning (into the run; in the saddle with the horse, forward at a gallop), twisting toward the aim
  const tw = Q ? 1.9 : 1.3, twist = clamp(((b.aimYaw - b.yaw + Math.PI * 3) % TAU) - Math.PI, -tw, tw) * (b.drawB > .2 || b.ads ? 1 : .25);   // (in the saddle she turns further: to the side and past it)
  let lf = b.leanF.x - (b.sitB || 0) * .06 + b.cr * .18 + b.air * (b.vz > 0 ? .08 : -.05) - kick * .35 + hf * .55, ls = b.leanS.x - hs * .4;   // (hf: pushed along the shot)
  let upBase = UP;
  if (Q && Q.saddle) { const g = Q.gait; upBase = nrm(mixv(UP, Q.saddle.u, .6)); lf = lerp(lf, (g === 4 ? .5 : g === 3 ? .18 : g === 2 ? .12 : .03) - (Q.act === 'rear' ? -.4 : 0) + (Q.act === 'skid' ? -.25 : 0), b.rideB); ls = lerp(ls, -Q.rollS.x * .5, b.rideB);  lf += clamp((Q.accS || 0) * .0018, -.38, .14) * b.rideB; if (g === 1) { lf += Math.sin(Q.ph * TAU * 2) * .07; ls += Math.sin(Q.ph * TAU) * .06; } }   // (braced back against a pull-up, forward into a burst)
  const upT = nrm(add(add(add(upBase, fw, lf), rt, ls), [b.jx.x * .05, b.jy.x * .05, 0]));
  const chestYaw = b.yaw + twist * .75, cf = [Math.cos(chestYaw), Math.sin(chestYaw), 0];
  let rtT = nrm(cross(upT, cf)); rtT = nrm(sub(rtT, mul(upT, dot(rtT, upT)))); const fT = nrm(cross(rtT, upT));
  const pitchBend = b.aimPitch * (.42 + b.adsB * .1) * (1 - b.spB) * Math.max(b.drawB, b.adsB);
  const upC = nrm(add(mul(upT, Math.cos(pitchBend)), fT, Math.sin(pitchBend))), fC = nrm(cross(rtT, upC));
  const C = add(add(P, upT, 5.2 * k), [b.jx.x, b.jy.x, b.jz.x]), N = add(C, upC, 4.4 * k), Hd = add(add(N, nrm(add(upC, fC, Math.sin(b.aimPitch) * .3 * b.drawB + b.spB * .45)), 2.3 * k), HR && HR.zone === 'head' ? [Math.cos(HR.dir) * hw * 1.6 * k, Math.sin(HR.dir) * hw * 1.6 * k, 0] : [0, 0, 0]);
  const S = [add(add(N, upC, -1.3 * k), rtT, -3.0 * k), add(add(N, upC, -1.3 * k), rtT, 3.0 * k)];
  const Hp = [add(P, rt, -1.85 * k), add(P, rt, 1.85 * k)];
  // ---- the legs: hanging in the air, then the knees by IK (in the saddle: forward and out round the barrel) ----
  const feet = [];
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1;
    if ((b.move === 'air' || b.move === 'vault') && !Q) { const up = clamp(b.vz / 110, -1, 1), tuck = b.move === 'vault' ? 1 : .55 + up * .4; A[i] = add(add(P, rt, side * 2.1 * k), fw, (i ? 2 : -1.5) * k * (1 - tuck * .4)); A[i][2] = P[2] - (13.2 - tuck * 6.5 - (i ? 1.5 : 0)) * k; }
    if (!A[i]) { A[i] = add(add(P, rt, side * 2 * k), UP, -13.6 * k); toe[i] = fw; }
  }
  settle(b, 'feetB', side0 ? 'mount' : Q ? 'ride' : walking && b.amp > .02 ? 'gait' : b.stance ? b.stance : b.move, A, dt, side0 ? 1e-4 : .12);   // (into a mount or a dismount at once: its path starts where the feet are, and the body's origin jumps between the ground and the saddle)
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1, hint = Q || side0 ? nrm(add(add(fw, rt, side * .9), UP, .2)) : nrm(add(add(fw, rt, side * .25), UP, -.1));
    feet.push({ A: A[i], Kn: ik(Hp[i], A[i], LT, LS, hint)[0], toe: toe[i] });
  }
  // ---- the weapon and the hands ----
  const G = gunFrame(b, C, N, Hd, upC, fC, rtT, P);
  const hands = handTargets(b, G, C, N, Hd, fC, rtT, upC, S, P, fw);
  settle(b, 'handsB', b.drawn ? 'gun' : Q ? 'reins' : 'free', hands, dt, .16);
  const hintR = nrm(add(add(rtT, upC, -.9 + b.spB * .5), fC, -.3)), hintL = nrm(add(add(mul(rtT, -1), upC, -.9 + b.spB * .5), fC, -.3));
  const arms = [ik(S[0], hands[0], LU, LF, hintL), ik(S[1], hands[1], LU, LF, hintR)];
  b.J = { P, C, N, Hd, S, Hp, feet, arms, hands: [arms[0][1], arms[1][1]], upT, upC, rtT, fT, fC, fw, rt };
  b.G = G;
  if (Q && Q.saddle) Q.hands = b.drawn && ARMS[b.weapon].hands === 2 ? null : [b.J.hands[0], b.drawn ? add(b.J.hands[0], rtT, 1.2 * k) : b.J.hands[1]];
  if (b.dead) deadPose(world, b);
}
/** where the weapon is: holstered (the revolver on the right hip, a long gun across the back), drawn low, at the
 *  shoulder or out at arm's length (aimed), pushed back by recoil, tipped for a reload */
function gunFrame(b, C, N, Hd, upC, fC, rtT, P) {
  const k = b.k, W = ARMS[b.weapon] || ARMS.fists, aim = frameYP([0, 0, 0], b.aimYaw, b.aimPitch);
  if (W.hands === 0) return null;
  let F;
  if (W.hands === 2 && b.weapon !== 'bow') {   // a long gun: the stock in the right shoulder's pocket; down the sights, the cheek on it
    F = { o: add(add(add(N, fC, 3.1 * k), rtT, 2.8 * k), upC, -3 * k), f: aim.f, u: aim.u, r: aim.r };
    if (b.adsB > .01) F.o = mixv(F.o, add(add(add(Hd, aim.f, 3 * k), aim.u, -2.4 * k), aim.r, 1.1 * k), b.adsB);
    if (b.lowB > .01) { const lo = turn(F, -.4 * b.lowB, .2 * b.lowB, .1 * b.lowB); lo.o = mixv(F.o, add(add(add(C, fC, 2.6 * k), rtT, 3.6 * k), upC, -2 * k), b.lowB); F = lo; }
  } else if (b.weapon === 'bow') {   // the bow held out in the left hand, the string drawn back by the right
    F = { o: add(add(add(N, aim.f, 7.6 * k), rtT, -.4 * k), upC, -.6 * k), f: aim.f, u: aim.u, r: aim.r };
    if (b.lowB > .01) { const lo = turn(F, -.7 * b.lowB, -.3 * b.lowB, .4 * b.lowB); lo.o = mixv(F.o, add(add(add(C, fC, 4.5 * k), rtT, -2.4 * k), upC, -2.5 * k), b.lowB); F = lo; }
  } else {   // the revolver (or the knife): out at arm's length when aimed, low at the side when drawn
    F = { o: add(add(add(N, aim.f, 8.6 * k), rtT, 1.4 * k), upC, -1.2 * k), f: aim.f, u: aim.u, r: aim.r };
    if (b.lowB > .01) { const lo = turn(F, -.9 * b.lowB, .2 * b.lowB, 0); lo.o = mixv(F.o, add(add(add(C, fC, 2.2 * k), rtT, 3.6 * k), upC, -4.6 * k), b.lowB); F = lo; }
  }
  // holstered: the revolver and knife on the right hip, a long gun or the bow across the back, muzzle up
  if (b.drawB < .99) {
    let H;
    if (W.holster === 'hip') { const f = nrm(add(mul(upC, -1), fC, .25)); H = { o: add(add(add(P, rtT, 3.4 * k), fC, .6 * k), upC, .4 * k), f, u: fC, r: cross(f, fC) }; }
    else { const f = nrm(add(add(upC, rtT, -.7), fC, 0)), u = nrm(cross(fC, f)); H = { o: add(add(add(C, fC, -2.8 * k), upC, 1 * k), rtT, 1.6 * k), f, u: mul(fC, -1), r: u }; }
    const d = b.drawB; F = { o: mixv(H.o, F.o, d), f: nrm(mixv(H.f, F.f, d)), u: nrm(mixv(H.u, F.u, d)), r: nrm(mixv(H.r, F.r, d)) };
  }
  const a = b.act, t = b.actT;
  if (a === 'reload') { const R = reloadCurve(b.weapon, t, b.reloadDur); F = turn(F, R.pitch, R.yaw, R.roll); F.o = add(F.o, F.u, R.lift * k); }
  else if (a === 'melee' && W.hands === 2) { const d = win(t, 0, .07) * (1 - win(t, .32, .5)); F = turn(F, -.7 * d, .5 * d, .6 * d); F.o = add(add(F.o, F.r, 1.5 * d * k), F.u, -2.2 * d * k); }
  F.o = add(F.o, F.f, -b.rec.x * 1.1 * k);
  if (b.rec.x) F = turn(F, b.rec.x * (b.weapon === 'revolver' ? .16 : .07), 0, 0);   // (a revolver kicks up at the wrist)
  return F;
}
/** a reload's motion: tipped and lifted (the revolver's gate open toward the eye; the repeater's loading gate; the
 *  double-barrel broken open) */
export function reloadCurve(weapon, t, dur) {
  const u = clamp(t / Math.max(.1, dur), 0, 1), inOut = win(u, 0, .15) * (1 - win(u, .85, 1));
  if (weapon === 'revolver') return { pitch: .5 * inOut, yaw: -.3 * inOut, roll: -.6 * inOut, lift: 1.5 * inOut, hand: [-.5, .6, -1.6] };
  if (weapon === 'shotgun') return { pitch: -.35 * inOut, yaw: .25 * inOut, roll: .5 * inOut, lift: -1.2 * inOut, hand: [1.5, -.5, -1.3], open: inOut };
  if (weapon === 'bow') return { pitch: -.2 * inOut, yaw: 0, roll: .2 * inOut, lift: 0 };
  return { pitch: .15 * inOut, yaw: .35 * inOut, roll: .7 * inOut, lift: .6 * inOut, hand: [1.2, -.4, .9] };   // the repeater: rounds into the side gate
}
/** the hands: on the weapon when drawn; on the reins in the saddle; else swinging with the walk */
function handTargets(b, G, C, N, Hd, fC, rtT, upC, S, P, fw) {
  const k = b.k, W = ARMS[b.weapon] || ARMS.fists, Q = b.mount || b.lastQ;
  const swing = i => { const s = Math.sin((b.ph + (i ? .5 : 0)) * TAU) * b.amp * (2.6 + b.spB * 2), h = add(add(add(S[i], upC, -9 * k + b.spB * 3 * k), fC, s * k + b.spB * 1.5 * k), rtT, (i ? 1 : -1) * .6 * k); return h; };
  let Lh = swing(0), R = swing(1);
  if (Q && Q.reins && b.rideB > .3) { Lh = mixv(Lh, Q.reins[0], b.rideB); R = mixv(R, Q.reins[1], b.rideB); }
  if (G && b.drawB > .05) {
    const grip = at(G, -.5 * k, -1.5 * k, 0);
    if (W.hands === 2 && b.weapon !== 'bow') { R = mixv(R, grip, b.drawB); Lh = mixv(Lh, at(G, W.fore * k, -.35 * k, -.2 * k), b.drawB);
      if (b.act === 'lever') R = mixv(R, at(G, .4 * k, -1.5 * k, -2.8 * k), Math.sin(clamp(b.actT / .45, 0, 1) * Math.PI));   // (the lever worked down and back up)
    }
    else if (b.weapon === 'bow') { Lh = mixv(Lh, at(G, 0, -.4 * k, 0), b.drawB); const drawn = b.act === 'draw' ? win(b.actT, 0, .7) : b.ads ? 1 : .3; R = mixv(R, add(add(at(G, -7.5 * k * drawn - 1.5 * k, 0, 0), upC, .3 * k), rtT, .5 * k), b.drawB); }
    else { R = mixv(R, grip, b.drawB); if (b.ads && !Q) Lh = mixv(Lh, add(grip, rtT, -1 * k), b.adsB * .8); }
    if (b.act === 'reload') { const R2 = reloadCurve(b.weapon, b.actT, b.reloadDur); if (R2.hand) Lh = at(G, R2.hand[0] * k, R2.hand[1] * k, R2.hand[2] * k); }
  }
  if (b.act === 'melee' && (!G || W.hands !== 2)) {   // a punch with the left (the right holds a revolver), a slash with the knife
    const t = b.actT, wind = win(t, 0, .06), hit = win(t, .06, .12), back = win(t, .2, .42), aim = [Math.cos(b.aimYaw), Math.sin(b.aimYaw), Math.sin(b.aimPitch) * .6];
    const cock = add(add(C, rtT, -3.5 * k), fC, -.5 * k), strike = add(add(C, aim, 9 * k), upC, 1.6 * k);
    if (b.weapon === 'knife') R = mixv(mixv(mixv(R, add(add(C, rtT, 4 * k), upC, 2 * k), wind), add(add(C, aim, 9.5 * k), rtT, -1 * k), hit), R, back);
    else Lh = mixv(mixv(mixv(Lh, cock, wind), strike, hit), Lh, back);
  }
  if (b.surrender > .01) { const up = b.surrender; Lh = mixv(Lh, add(add(S[0], upC, 7 * k), rtT, -2 * k), up); R = mixv(R, add(add(S[1], upC, 7 * k), rtT, 2 * k), up); }
  if (b.sitB > .05 && !Q) { const knee = sd => add(add(add(P, fw, 6 * k), rtT, sd * 2.1 * k), UP, 1.6 * k); Lh = mixv(Lh, knee(-1), b.sitB); R = mixv(R, knee(1), b.sitB); }   // (hands on the knees)
  if (b.carry) { Lh = add(add(S[0], upC, 1.5 * k), fC, 1.5 * k); R = add(add(S[1], upC, 1.5 * k), fC, 1.5 * k); }
  if (b.act === 'use') { const t = win(b.actT, 0, .2) * (1 - win(b.actT, .5, .8)); R = mixv(R, add(add(C, fC, 7 * k), upC, -3 * k), t); }
  const H = HANDS[b.act]; if (H) { const o = H(b.actT, k, { C, N, S, P, fC, rtT, upC, fw, Lh, R }); if (o.R) R = o.R; if (o.L) Lh = o.L; }
  return [Lh, R];
}
/** a death: the knees fold and the pelvis drops, then the body falls back from the hips until it lies on the ground */
function deadPose(world, b) {
  // three deaths: 'back' (the knees fold, then back from the hips, away from the shot), 'head' (dropped where they
  // stood: quicker, turning as they go) and 'saddle' (thrown from the horse: from the seat's height, twisting)
  const D = b.dead, kind = D.kind || 'back', k = b.k, J = b.J, g = D.g ?? b.z, dir = [Math.cos(D.dir), Math.sin(D.dir), 0], axis = nrm(cross(UP, dir));
  const t = D.t * (kind === 'head' ? 1.7 : kind === 'saddle' ? 1.25 : 1);
  const sink = ease(win(t, 0, .4)), fall = clamp((t - (kind === 'saddle' ? 0 : .16)) / .52, 0, 1), phi = fall * fall * 1.5 + Math.sin(clamp((t - .68) / .22, 0, 1) * Math.PI) * .07;
  const spin = kind === 'head' ? .8 * ease(clamp(t / .6, 0, 1)) : kind === 'saddle' ? -.6 * fall : 0, lift = kind === 'saddle' ? 10 * k * Math.max(0, 1 - (D.t / .42) ** 2) : 0;
  const cs = Math.cos(spin), ss = Math.sin(spin), turnZ = v => [v[0] * cs - v[1] * ss, v[0] * ss + v[1] * cs, v[2]];
  const kn = -(D.knock || 0) * 16 * Math.pow(1 - clamp(t / .5, 0, 1), 2);   // (a heavy shot threw the body back along it: it lies where it landed, seen sliding there from where it stood)
  const P0 = J.P, P = add(mixv(P0, [P0[0] + dir[0] * 4 * k, P0[1] + dir[1] * 4 * k, g + 2.4 * k], sink), [dir[0] * kn, dir[1] * kn, 0]), dP = sub(P, P0);
  const c = Math.cos(phi), sn = Math.sin(phi), tilt = v => turnZ(add(add(mul(v, c), cross(axis, v), sn), axis, dot(axis, v) * (1 - c)));
  const rot = q => { const o = add(add(P, tilt(sub(q, P0))), [0, 0, lift]); o[2] = Math.max(o[2], g + 1.3 * k); return o; };
  for (const key of ['C', 'N', 'Hd']) J[key] = rot(J[key]);
  J.P = add(P, [0, 0, lift]); J.S = J.S.map(rot); J.Hp = J.Hp.map(q => add(add(J.P, turnZ(sub(q, P0))), [0, 0, 0]));
  for (const key of ['upT', 'upC', 'fT', 'fC', 'rtT']) J[key] = tilt(J[key]);
  const fw = turnZ(J.fw), rt = turnZ(J.rt);
  J.feet = [0, 1].map(i => { const side = i ? 1 : -1, A = add(add(add([b.x + dir[0] * kn, b.y + dir[1] * kn, g + 1.15 * k], rt, side * (2.3 + sink) * k), fw, (i ? 1 : -1) * sink * 1.5 * k), [0, 0, lift * .6]); return { A, Kn: ik(J.Hp[i], A, 7.4 * k, 7.1 * k, nrm(add(add(fw, UP, .5), rt, side * .4)))[0], toe: nrm(add(fw, UP, .4)) }; });
  const limp = [0, 1].map(i => { const h = add(add(J.S[i], J.rtT, (i ? 1 : -1) * 3.5 * k), J.upC, -4.5 * k); h[2] = Math.max(g + 1.1 * k, h[2] - win(t, .22, .5) * 6 * k); return h; });
  J.hands = limp; J.arms = [0, 1].map(i => ik(J.S[i], J.hands[i], 4.9 * k, 4.7 * k, nrm(add(mul(J.upC, -1), J.rtT, (i ? 1 : -.4)))));
  b.G = null;
}

/* ---- drawing a person with the pen (engine units, world positions; the pen at the origin) ---- */
export function drawHuman(pen, b) {
  const J = b.J; if (!J) return;
  const c = b.look, k = b.k, tube = (a, e, r, col) => pen.tube(a[0], a[1], a[2], e[0], e[1], e[2], r * k, col), ball = (p, r, col) => pen.ball(p[0], p[1], p[2], r * k, r * k, r * k, col);
  const slab = (a, e, ac, w, t, col) => pen.slab(a[0], a[1], a[2], e[0], e[1], e[2], ac[0], ac[1], ac[2], w * k, t * k, col);
  pen.at(); pen.flash = b.flash > 0;
  const { P, C, N, Hd, upT, upC, rtT, fT, fC } = J;
  // legs: boots, trousers (chaps on a rider), the knees
  J.feet.forEach(({ A, Kn, toe }, i) => {
    const fr = nrm(cross(toe, UP)), heel = add(add(A, toe, -1.3 * k), UP, -.55 * k), tip = add(add(A, toe, 2.4 * k), UP, -.7 * k);
    slab(heel, tip, fr, 1.9, 1.6, c.boot); tube(A, add(lerpP(A, Kn, .38), UP, .2 * k), 1.15, c.boot);   // the boot and its shaft
    tube(lerpP(A, Kn, .35), Kn, 1.2, c.pants); ball(Kn, 1.25, c.pants); tube(Kn, J.Hp[i], 1.6, c.pants);
  });
  // the hips, the belt and its holster, the torso (shirt, then the coat or vest over it), the long coat's tails
  slab(add(P, rtT, -2.4 * k), add(P, rtT, 2.4 * k), fT, 3.6, 2.6, c.pants);
  slab(add(add(P, upT, .9 * k), rtT, -2.6 * k), add(add(P, upT, .9 * k), rtT, 2.6 * k), fT, 3.9, 1.1, c.belt);
  if (ARMS[b.weapon] && ARMS[b.weapon].holster === 'hip' && b.weapon === 'revolver') slab(add(add(P, rtT, 3.1 * k), upT, .6 * k), add(add(add(P, rtT, 3.3 * k), upT, -2.8 * k), fT, .4 * k), fT, 1.4, .9, c.belt);
  slab(add(P, upT, .6 * k), add(N, upC, -.6 * k), rtT, 5.6, 3.4, c.shirt);
  if (c.coat === 'vest') { slab(add(add(P, upT, 1.6 * k), fC, .15 * k), add(add(N, upC, -1 * k), fC, .15 * k), rtT, 5.8, 3.5, c.coatC); slab(add(add(P, upT, 2.4 * k), fC, 1.8 * k), add(add(N, upC, -1.6 * k), fC, 1.8 * k), rtT, 1.4, .3, c.shirt); }
  else if (c.coat === 'coat' || c.coat === 'duster') {
    slab(add(add(P, upT, .2 * k), fC, .1 * k), add(add(N, upC, -.8 * k), fC, .1 * k), rtT, 6, 3.7, c.coatC);
    slab(add(add(P, upT, 2.2 * k), fC, 1.95 * k), add(add(N, upC, -1.5 * k), fC, 1.95 * k), rtT, 1.6, .25, c.shirt);
    const len = c.coat === 'duster' ? 9.5 : 4.5, sway = Math.sin(b.ph * TAU) * b.amp * .2;
    for (const sd of [-1, 1]) { const top = add(add(P, rtT, sd * 2.3 * k), upT, .4 * k), bot = add(add(add(top, upT, -len * k), fT, (-.6 - b.rideB * 1.2 + sway * sd) * k), rtT, sd * (.6 + b.rideB * 2.6) * k); slab(top, bot, rtT, 2.6, .5, c.coatC); }
    if (b.rideB > .3 && c.coat === 'duster') slab(add(P, fT, -2 * k), add(add(P, fT, -5 * k), upT, -4 * k), rtT, 4.6, .5, c.coatC);
  }
  if (c.apron) slab(add(add(P, upT, 3.5 * k), fC, 1.9 * k), add(add(add(P, upT, -6 * k), fC, 2.2 * k), fT, .4 * k), rtT, 4.6, .3, c.apron);
  if (c.star) ball(add(add(add(N, upC, -2.6 * k), fC, 1.9 * k), rtT, -1.3 * k), .55, '#d8c070');
  // the arms: sleeves (the coat's), the hands
  const sleeve = c.coat === 'coat' || c.coat === 'duster' ? c.coatC : c.shirt;
  J.arms.forEach(([El, Hn], i) => { const Sh = J.S[i]; ball(Sh, 1.6, sleeve); tube(Sh, El, 1.12, sleeve); ball(El, 1.02, sleeve); tube(El, Hn, 1.0, sleeve); tube(lerpP(El, Hn, .7), Hn, 1.02, c.glove); ball(Hn, .95, c.glove); });
  // the neck, a bandana, the head (hair, a beard), the hat
  tube(N, Hd, .9, c.skin);
  const hf = nrm(sub(Hd, N)), hfw = nrm(add(fC, hf, -dot(fC, hf))), hr = nrm(cross(hf, hfw));
  if (c.scarf) slab(add(add(N, hf, .1 * k), hfw, .2 * k), add(add(N, hf, .9 * k), hfw, .3 * k), hr, 2.6, 2.3, c.scarf);
  if (c.mask && b.masked !== false) slab(add(add(Hd, hf, -1.2 * k), hfw, 1.1 * k), add(add(Hd, hf, .2 * k), hfw, 1.5 * k), hr, 3, .6, c.scarf || '#5a2a22');
  ball(add(Hd, hfw, .25 * k), 1.75, c.skin);
  pen.ball(...add(add(add(Hd, hfw, 1.85 * k), hf, .35 * k), hr, -.62 * k), .26 * k, .26 * k, .26 * k, '#1a1410').ball(...add(add(add(Hd, hfw, 1.85 * k), hf, .35 * k), hr, .62 * k), .26 * k, .26 * k, .26 * k, '#1a1410');
  if (c.beard) ball(add(add(Hd, hfw, 1 * k), hf, -1 * k), 1.35, c.beard);
  if (c.hair !== 'bald') { ball(add(add(Hd, hfw, -.4 * k), hf, .5 * k), 1.75, c.hairC); if (c.hair === 'tail') tube(add(add(Hd, hfw, -1.6 * k), hf, -.1 * k), add(add(Hd, hfw, -2.4 * k), hf, -3.2 * k), .6, c.hairC); if (c.hair === 'long') tube(add(Hd, hfw, -1.2 * k), add(add(Hd, hfw, -1.4 * k), hf, -3 * k), 1.3, c.hairC); }
  const crown = add(Hd, hf, 1.5 * k);
  if (c.hat === 'stetson' || c.hat === 'slouch') {
    const brim = c.hat === 'slouch' ? 3.3 : 3.4, droop = c.hat === 'slouch' ? -.5 : .15;
    pen.slab(...add(crown, hfw, -brim * .85 * k), ...add(crown, hfw, brim * k), hr[0], hr[1], hr[2], brim * 1.7 * k, .3 * k, c.hatC);
    pen.slab(...add(add(crown, hr, -brim * k), hf, droop * k), ...add(add(crown, hr, brim * k), hf, droop * k), hfw[0], hfw[1], hfw[2], 3.6 * k, .3 * k, c.hatC);
    tube(add(crown, hf, .1 * k), add(crown, hf, (c.hat === 'slouch' ? 1.6 : 1.8) * k), 1.62, c.hatC); tube(add(crown, hf, .2 * k), add(crown, hf, .7 * k), 1.68, c.band);
    if (c.hat === 'stetson') { pen.ball(...add(crown, hf, 1.75 * k), 1.6 * k, 1.6 * k, .7 * k, c.hatC); pen.slab(...add(add(crown, hf, 2.2 * k), hfw, -.9 * k), ...add(add(crown, hf, 2.2 * k), hfw, .9 * k), hr[0], hr[1], hr[2], .45 * k, .4 * k, c.band); }   // (the crown's crease)
  } else if (c.hat === 'bowler') { tube(crown, add(crown, hf, 2 * k), 1.85, c.hatC); ball(add(crown, hf, 2 * k), 1.85, c.hatC); pen.slab(...add(crown, hfw, -2.6 * k), ...add(crown, hfw, 2.6 * k), hr[0], hr[1], hr[2], 5 * k, .3 * k, c.hatC); }
  if (b.G) drawWeapon(pen, b.G, b.weapon, b, k);
  // the tools of the everyday actions: the axe (both hands, out from the shoulders), the skinning knife, a bite of food
  if (J.hands && b.act === 'chop') { const mid = lerpP(J.hands[0], J.hands[1], .5), d = nrm(sub(mid, N)), end = add(mid, d, 7.5 * k), side = nrm(cross(d, rtT));
    tube(add(mid, d, -1.4 * k), end, .32, '#8a6a46'); slab(add(end, side, -.3 * k), add(end, side, 2 * k), rtT, 1.9, .5, '#5c6168'); }
  if (J.hands && b.act === 'skin') { const h = J.hands[1], d = nrm(add(J.fw, UP, -.7)); tube(h, add(h, d, 2.4 * k), .22, '#c9cdd2'); }
  if (J.hands && b.act === 'eat') ball(J.hands[0], .75, '#b8864e');
  pen.flash = false;
}
const lerpP = (a, e, t) => [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t, a[2] + (e[2] - a[2]) * t];
/** the weapons in their frames (o: the grip's top, f along the barrel, u up, r right): a revolver, a lever repeater, a
 *  double-barrel, a bow (its string drawn to the right hand), a knife */
export function drawWeapon(pen, F, weapon, b, k = 1) {
  const L = (a, b2, c2 = 0) => at(F, a * k, b2 * k, c2 * k), slab = (a, e, ac, w, t, col) => pen.slab(a[0], a[1], a[2], e[0], e[1], e[2], ac[0], ac[1], ac[2], w * k, t * k, col);
  const tube = (a, e, r, col) => pen.tube(a[0], a[1], a[2], e[0], e[1], e[2], r * k, col);
  const STEEL = '#3a3c42', DK = '#1e1e22', WOOD = '#7a4a2a', BRASS = '#b8902e', flash = b.gun && b.gun.flash || 0;
  if (weapon === 'revolver') {
    slab(L(-.6, -.2), L(-1.6, -2.4), F.r, .7, 1, WOOD); slab(L(-.6, .3), L(.9, .3), F.r, .75, 1.3, STEEL);
    tube(L(.2, .35), L(1.3, .35), .62, DK); tube(L(.9, .55), L(4.4, .55), .28, STEEL); slab(L(-.2, -.6), L(.6, -.7), F.r, .2, .2, STEEL);
    if (flash > 0) muzzle(pen, L(4.6, .55), F, flash, k);
  } else if (weapon === 'repeater') {
    slab(L(-1.2, .2), L(-6.2, -.6), F.r, .8, 1.5, WOOD); slab(L(-1.2, .2), L(1.8, .25), F.r, .85, 1.3, BRASS);
    tube(L(1.8, .55), L(12.4, .55), .3, STEEL); tube(L(1.8, -.05), L(10.6, -.05), .26, DK); slab(L(2, -.05), L(7.4, .05), F.r, .9, .9, WOOD);
    slab(L(-.6, -.6), L(.8, -1.4), F.r, .25, .25, STEEL);   // the lever
    if (flash > 0) muzzle(pen, L(12.7, .55), F, flash, k * 1.2);
  } else if (weapon === 'shotgun') {
    const op = b.act === 'reload' ? reloadCurve('shotgun', b.actT, b.reloadDur).open || 0 : 0, bF = turn(F, -.55 * op, 0, 0), B = (a, b2, c2 = 0) => at(bF, a * k, b2 * k, c2 * k);
    slab(L(-1, .1), L(-6, -.8), F.r, .85, 1.6, WOOD); slab(L(-1, .3), L(1.2, .3), F.r, 1, 1.2, STEEL);
    for (const s of [-.28, .28]) tube(B(1.2, .55, s), B(11.4, .55, s), .3, DK);
    slab(B(1.6, -.05), B(6, -.05), F.r, 1, .7, WOOD);
    if (flash > 0) muzzle(pen, B(11.7, .55), bF, flash, k * 1.5);
  } else if (weapon === 'bow') {
    const top = L(0, 7.6, 0), bot = L(0, -7.6, 0), mid = L(.9, 0, 0);
    tube(L(.6, 4, 0), top, .3, WOOD); tube(L(.6, -4, 0), bot, .3, WOOD); tube(L(.6, 4, 0), L(.6, -4, 0), .36, '#5a3a20');
    const hand = b.J && b.J.hands ? b.J.hands[1] : L(-2, 0, 0);
    tube(top, hand, .08, '#e8e0c8'); tube(bot, hand, .08, '#e8e0c8');
    if (b.ads || b.act === 'draw') tube(hand, add(mid, F.f, 2 * k), .14, '#c8b080');   // the arrow
  } else if (weapon === 'knife') { slab(L(-.4, 0), L(-2, 0), F.r, .6, .8, WOOD); slab(L(-.2, 0), L(2.8, .1), F.u, .55, .12, '#c8ccd2'); }
}
function muzzle(pen, p, F, s, k) { if (flashHook) flashHook(p, F, s, k); else pen.glow(p[0], p[1], p[2], 1.4 * k * s, '#ffd27a'); }
