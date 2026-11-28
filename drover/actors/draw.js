// Drawing riders, people and horses: the quadruped rig (actors/quad.js) and the person (actors/human.js) posed from a
// game body each frame, then drawn with the pen. The horse's rig lives on the horse (it carries on when its rider gets
// down), the person's on the person. A frame's dt is game time between the frames drawn (t: the world's time).
import { quad, poseQuad, drawQuad } from './quad.js';
import { body, pose, drawHuman, LOOKS, lookOf, setDrawT } from './human.js';

/** the horses' coats: Juniper a buckskin (black points), Dun, the outfit's string, the rustlers' */
export const COATS = {
  juniper: { color: '#b88a4e', mane: '#2a2018', points: true },
  dun: { color: '#c4a46a', mane: '#3a2c1e', points: true, blanket: '#2a4a6a' },
  bay: { color: '#7a4a2a', mane: '#1e1612', points: true, blanket: '#5a5a3a' },
  black: { color: '#2e2824', mane: '#16120e', points: false, dark: '#16120e', blanket: '#6a2a22' },
  gray: { color: '#9a948a', mane: '#5a5650', points: false, dark: '#4a4640', blanket: '#3a4a3a' },
  chestnut: { color: '#9a5a32', mane: '#7a4422', points: false, dark: '#5a3018', blanket: '#4a3a5a' },
  sorrel: { color: '#b0683a', mane: '#d8b88a', points: false, dark: '#6a3a1e', blanket: '#7a5a2a' },
  ghost: { color: '#c8d8f0', mane: '#8aa0c8', points: false, dark: '#8aa0c8', blanket: '#a8bce0', saddle: '#9ab0d8' }
};
const COAT_OF_LOOK = { jo: 'juniper', wes: 'dun', raider: 'black', rustler: 'black', hand: 'bay', hattie: 'gray', marshal: 'chestnut' };
const dtOf = (o, t) => { const dt = o._t === undefined ? 1 / 60 : Math.min(.05, Math.max(0, t - o._t)); o._t = t; return dt; };
export function horseRig(h, coat) {
  return h._q || (h._q = quad(h.species || 'horse', { tack: !h.wild, look: COATS[coat || h.coat] || COATS[COAT_OF_LOOK[h.look]] || COATS.bay }));
}
export function personRig(p) {
  if (!p._b) { const look = typeof p.look === 'object' ? p.look : LOOKS[p.look === 'raider' ? 'rustler' : p.look] || lookOf(p.seed || p.id || 1); p._b = body(look); }
  return p._b;
}
/** pose and draw a horse body (a Horse, or a rider seen from the network); returns its rig (for the person on it) */
export function drawHorse(pen, world, h, t, o = {}) {
  const q = horseRig(h, o.coat), dt = dtOf(q, t);
  if (!h.rider && !h.mounted) q.hands = null;   /* (nobody in the saddle: the reins lie slack on her neck, not held where a rider's hands last were) */
  Object.assign(q, { x: h.x, y: h.y, z: h.z, yaw: h.yaw, vx: h.vx || 0, vy: h.vy || 0, speed: Math.abs(h.speed || 0), gait: h.gait || 0, yawRate: h.yawRate || 0, alert: h.alert || 0, graze: h.graze || 0, air: !!h.air, vz: h.vz || 0 });
  if (h.horseAct) { q.act = h.horseAct; q.actT = 0; h.horseAct = null; }   // (a rear, a skid, a spook: started once)
  if (h.deadHorse && !q.dead) q.dead = { t: 0, side: 1 };
  if (!h.deadHorse && q.dead && !q.dead.rise) q.dead = null;   // (brought back by a load: it stands)
  if (h.horseFall && !q.dead) { q.dead = { t: 0, side: h.horseFall, rise: 1.4 }; h.horseFall = null; }   // (a fall it gets up from)
  q.flash = o.ghost ? 1 : h.flash || 0;
  poseQuad(q, world, dt); drawQuad(pen, q);
  if (o.dust && q.speed > 90 && !o.ghost) for (const tc of q.touch) if (tc.t > (q.dustT ?? q.t)) o.dust(tc.p, q.speed);   // (a puff at each footfall, at a canter and faster)
  q.dustT = q.t;
  return q;
}
/** pose and draw a person, on foot or (mountQ: the horse's rig) in the saddle */
export function drawPerson(pen, world, p, t, mountQ = null, o = {}) {
  const b = personRig(p), dt = dtOf(b, t); setDrawT(t);
  Object.assign(b, { x: p.x, y: p.y, z: p.z, yaw: p.yaw, vx: mountQ ? 0 : p.vx || 0, vy: mountQ ? 0 : p.vy || 0, vz: p.vz || 0,
    grounded: p.grounded !== false, move: p.move || 'stand', sprint: !!p.sprint, ads: !!p.ads, drawn: !!p.drawn, weapon: p.weapon || 'revolver',
    aimYaw: p.aimYaw ?? p.yaw, aimPitch: p.aimPitch || 0, act: p.act2 || null, actT: p.act2T || 0, reloadDur: p.reloadDur || 1, surrender: p.surrender || 0, carry: p.carry || null, sit: !!p.sitting,
    mount: mountQ, flash: o.ghost ? 1 : p.flash || 0, gun: { flash: p.muzzle || 0 } });
  if (o.look) b.look = o.look;
  const lying = p.dead || p.tied; if (lying && !b.dead) b.dead = { t: p.tied ? 2 : p.deadT || 0, dir: p.deadDir || 0, g: p.z, kind: p.tied ? 'back' : p.deadKind || 'back', knock: p.tied ? 0 : p.knock || 0 }; if (b.dead) { b.dead.t += dt; b.dead.g = p.z; } if (!lying) b.dead = null;
  if (p.hitKick) {   // a hit: the body knocked along the shot and a reaction played on the rig (human.js: hitR)
    const hk = p.hitKick; b.hit[0] += hk[0] * 1.6; b.hit[1] += hk[1] * 1.6; b.hit[2] += hk[2];
    b.hitR = { t: 0, dir: Math.atan2(hk[1], hk[0]), zone: p.hitZone || 'chest', k: Math.min(1.4, Math.hypot(hk[0], hk[1]) / 18) }; p.hitKick = null;
  }
  if (p.recoil) { b.rec.v += p.recoil * 3.3; b.leanF.v -= p.recoil * .075; p.recoil = 0; }   // (the gun thrown back and up; a long gun rocks the shoulders)
  pose(world, b, dt); drawHuman(pen, b);
  return b;
}
/** a rider: mounted (the horse, then the person on it) or on foot; a simulated rider's horse is its own body, a
 *  rider heard from the network carries its horse with it */
export function drawRider(pen, world, r, t, o = {}) {
  const sim = r.sim === true, mounted = sim ? r.riding : r.mounted !== false;
  if (mounted) { const q = drawHorse(pen, world, sim ? r.horse : r, t, o); drawPerson(pen, world, r, t, q, o); }
  else drawPerson(pen, world, r, t, null, o);
}
/** a lead rope from a hand to a horse's bit, sagging between (engine units) */
export function leadRope(pen, a, e) {
  const mid = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2, Math.min(a[2], e[2]) - 5.6]; pen.at();
  pen.tube(a[0], a[1], a[2], mid[0], mid[1], mid[2], .22, '#5a3e24').tube(mid[0], mid[1], mid[2], e[0], e[1], e[2], .22, '#5a3e24');
}
/** where a person's drawn gun has its muzzle (its rig's weapon frame as last drawn), or null: a shot's flash and tracer start there */
export function muzzleOf(p) {
  const b = p._b, G = b && b.G, len = { revolver: 4.2, repeater: 12.5, shotgun: 11.5, bow: 2 }[b && b.weapon];
  if (!G || !len || !(b.drawB > .5)) return null;
  return [G.o[0] + G.f[0] * len * b.k, G.o[1] + G.f[1] * len * b.k, G.o[2] + G.f[2] * len * b.k];
}
