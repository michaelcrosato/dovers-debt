// The animation lab: one body on Bone Flats seen from the side, playing one set (#lab/horse/gallop), for the
// filmstrips (build/filmstrip3d.mjs) and the rigs' proofs: each foot's touchdowns (the beat order of a gait) and how far
// a planted foot moves while it is down (it must not: no foot slide).
import { M, clamp } from './core.js';
import { quad, poseQuad, drawQuad } from './actors/quad.js';
import { drawRider, drawHorse, drawPerson, leadRope } from './actors/draw.js';
import { placeAt } from './world/basin.js';
import { Wildlife, Animal, hangOn } from './play/wildlife.js';
import { FAUNA } from './sim/fauna.js';

const SETS = {
  idle: { speed: 0, gait: 0 }, walk: { speed: 29, gait: 1 }, trot: { speed: 64, gait: 2 }, canter: { speed: 112, gait: 3 }, gallop: { speed: 200, gait: 4 },
  turn: { speed: 64, gait: 2, yawRate: 1.2 }, back: { speed: -14, gait: 1 }, graze: { speed: 0, gait: 0, graze: 1 },
  rear: { speed: 0, gait: 0, act: 'rear' }, skid: { speed: 112, gait: 3, act: 'skid', stopAt: .2 }, spook: { speed: 0, gait: 0, act: 'spook' },
  buck: { speed: 0, gait: 0, act: 'buck' },
  stand: { speed: 0, gait: 0 }, jog: { speed: 60, gait: 2 }, sprint: { speed: 105, gait: 3, sprint: true }, crouch: { speed: 22, gait: 1, move: 'crouch' },
  aim: { speed: 0, gait: 0, drawn: true, ads: true }, fire: { speed: 0, gait: 0, drawn: true, ads: true, fire: true }, rifle: { speed: 0, gait: 0, drawn: true, ads: true, weapon: 'repeater', fire: true },
  shotgun: { speed: 0, gait: 0, drawn: true, ads: true, weapon: 'shotgun', fire: true }, bow: { speed: 0, gait: 0, drawn: true, ads: true, weapon: 'bow' },
  reload: { speed: 0, gait: 0, drawn: true, act2: 'reload', actLen: 1.4 }, punch: { speed: 0, gait: 0, weapon: 'fists', act2: 'melee', actLen: .6 }, knife: { speed: 0, gait: 0, weapon: 'knife', drawn: true, act2: 'melee', actLen: .6 },
  hands: { speed: 0, gait: 0, surrender: true }, die: { speed: 0, gait: 0, dead: true },
  ridefire: { speed: 112, gait: 3, drawn: true, ads: true, fire: true }, jump: { speed: 112, gait: 3, jump: true }, fall: { speed: 0, gait: 0, fall: true }, alert: { speed: 0, gait: 0, alert: 1 },
  rise: { speed: 0, gait: 0, fall: true, rise: 1.4 },
  // off the gaits' own speeds, and the changes between them (the ride's speeds: foot slide measured there too)
  walkfast: { speed: 44, gait: 1 }, trotslow: { speed: 48, gait: 2 }, trotfast: { speed: 86, gait: 2 }, canterfast: { speed: 150, gait: 3 }, gallopslow: { speed: 160, gait: 4 },
  speedup: { speed: 0, gait: 0, ramp: [0, 200, 3] }, slowdown: { speed: 200, gait: 4, ramp: [200, 0, 1.6] },
  // a person's other sets: on the spot, the gun, hit and the deaths, and with a horse or a body beside them
  pivot: { speed: 0, gait: 0, yawRate: 2.2 }, vault: { speed: 40, gait: 2, vault: true }, holster: { speed: 0, gait: 0, holster: true }, hit: { speed: 0, gait: 0, hit: true },
  diehead: { speed: 0, gait: 0, dead: 'head' }, thrown: { speed: 0, gait: 0, saddle: 'thrown', cam: -1 },
  mount: { speed: 0, gait: 0, saddle: 'mount', cam: -1 }, dismount: { speed: 0, gait: 0, saddle: 'dismount', cam: -1 },
  pat: { speed: 0, gait: 0, prop: 'horse', act2: 'pat', actLen: 1.5, cam: .7 }, brush: { speed: 0, gait: 0, prop: 'horse', act2: 'brush', actLen: 2.1, cam: .7 },
  feed: { speed: 0, gait: 0, prop: 'horse', act2: 'feed', actLen: 1.9, cam: .7 }, stow: { speed: 0, gait: 0, prop: 'horse', act2: 'stow', actLen: 1.3, cam: .7 },
  loot: { speed: 0, gait: 0, prop: 'body', act2: 'loot', actLen: 1.2, cam: .7 }, lead: { speed: 29, gait: 1, prop: 'lead', act2: 'lead', actLen: 99 },
  // the everyday actions of P4: at a carcass, a plant, a bench, a meal, the chopping block, with people
  skin: { speed: 0, gait: 0, prop: 'carcass', act2: 'skin', actLen: 1.6, cam: .7 }, pick: { speed: 0, gait: 0, prop: 'sage', act2: 'pick', actLen: 1.2, cam: .7 },
  sit: { speed: 0, gait: 0, prop: 'bench', sit: true }, eat: { speed: 0, gait: 0, act2: 'eat', actLen: 1.6, cam: .5 }, chop: { speed: 0, gait: 0, prop: 'block', act2: 'chop', actLen: 2.4, cam: .7 },
  greet: { speed: 0, gait: 0, act2: 'greet', actLen: .9, cam: .5 }, antagonize: { speed: 0, gait: 0, act2: 'antagonize', actLen: 1, cam: .5 },
  carry: { speed: 22, gait: 1, prop: 'carried' },
  // the wildlife's: running from danger, the lope, the wolf's lunge, a death, the birds over a carcass
  flee: { speedOf: 4, gait: 4 }, lope: { speedOf: 3, gait: 3 }, lunge: { speed: 0, gait: 0, act: 'lunge' }, death: { speed: 0, gait: 0, fall: true }, birds: { speed: 0, gait: 0, fall: true, birds: true }
};
const HORSE_AT = { horse: [1.25, .75, -Math.PI / 2] };   // (a prop horse: metres ahead, to the right, and its heading off the person's)
export function makeLab(game, ctx) {
  const L = { q: null, world: null, set: null, t: 0, slide: [0, 0, 0, 0], down: [null, null, null, null], dt: 0, lastT: null };
  /** the proof for a person: on foot, each foot's touchdowns and how far a planted foot moved; in the saddle, the horse's */
  const proofOf = p => {
    const b = p._b, H = p._q;
    if (H && p.mounted) { L.proofQ = H; if (H.legs) H.legs.forEach((Lg, i) => { if (Lg.stance && Lg.downAt && H.gait) L.slide[i] = Math.max(L.slide[i], Math.hypot(Lg.foot[0] - Lg.downAt[0], Lg.foot[1] - Lg.downAt[1], Lg.foot[2] - Lg.downAt[2])); }); }
    else if (b && b.J) {
      const P = L.proofQ || (L.proofQ = { touch: [], gait: p.speed > 0 ? 'biped' : 0, was: [null, null], at: [null, null] }), FW = b.feetW;
      for (let i = 0; i < 2; i++) {
        const f = FW && FW[i] && FW[i].st ? FW[i] : null, A = b.J.feet[i].A;
        if (!f) { P.was[i] = null; continue; }
        if (P.was[i] !== f) { P.was[i] = f; P.at[i] = A.slice(); P.touch.push({ leg: i, t: L.t }); }
        else L.slide[i] = Math.max(L.slide[i], Math.hypot(A[0] - P.at[i][0], A[1] - P.at[i][1]));
      }
    }
  };
  const scene = {
    enter(d = {}) {
      L.world = ctx.basin().world; L.world.camera.set('fixed');
      const species = d.subject || 'horse', set = SETS[d.set] || SETS.walk; L.set = set; L.name = d.set; L.species = species;
      const [x, y, z] = placeAt('bones', -40, 0); L.x0 = x;
      L.q = quad(species === 'rider' || species === 'person' ? 'horse' : species, { tack: species === 'horse', look: species === 'horse' ? { color: '#b88a4e' } : {} });
      L.who = species === 'rider' || species === 'person' ? { id: 1, look: d.look || 'jo', x, y, z, yaw: 0, vx: 0, vy: 0, speed: 0, gait: 0, mounted: species === 'rider', horse: species === 'rider' ? undefined : false, weapon: set.weapon || 'revolver', drawn: !!set.drawn, ads: !!set.ads, move: set.move || 'stand', sprint: !!set.sprint } : null;
      Object.assign(L.q, { x, y, z, yaw: 0, gait: set.gait, speed: set.speedOf ? FAUNA[species].speed[set.speedOf] : Math.abs(set.speed), graze: set.graze || 0, alert: set.alert || 0 });
      L.wild = null; L.far = set.birds ? 34 : null;   // (the birds wheel high: the camera stands back)
      L.t = 0; L.slide = [0, 0, 0, 0]; L.proofQ = null; L.fell = false; L.acted = false; L.jumped = false; L.h = null; L.body = null; L.down = [null, null, null, null]; L.lastT = null; L.q.touch = [];
    },
    update(dt) {
      const q = L.q, s = L.set; L.t += dt;
      if (s.act && L.t > .3 && !q.act && !L.acted) { q.act = s.act; q.actT = 0; L.acted = true; }
      if (s.stopAt && L.t > .3 + s.stopAt) { q.speed = Math.max(0, q.speed - 240 * dt); if (q.speed < 4) q.gait = 0; }
      if (s.fall && L.t > .3 && !q.dead && !L.fell) { q.dead = { t: 0, side: 1, rise: s.rise }; L.fell = true; }
      if (s.yawRate) { q.yaw += s.yawRate * dt; q.yawRate = s.yawRate; }
      if (s.ramp) { const u = clamp((L.t - .3) / s.ramp[2], 0, 1), v = s.ramp[0] + (s.ramp[1] - s.ramp[0]) * u; q.speed = v; q.gait = v < 4 ? 0 : v < 46 ? 1 : v < 88 ? 2 : v < 156 ? 3 : 4; }   // (the gait by speed, as play/horse.js)
      if (s.jump && L.t > .4 && !L.jumped) { L.jumped = true; q.air = true; q.vz = 115; }
      if (q.air) { q.vz -= 480 * dt; q.z += q.vz * dt; const g = L.world.ground(q.x, q.y); if (q.z <= g) { q.z = g; q.air = false; } }
      const dir = s.speed < 0 ? -1 : 1;
      q.vx = Math.cos(q.yaw) * q.speed * dir; q.vy = Math.sin(q.yaw) * q.speed * dir; q.x += q.vx * dt; q.y += q.vy * dt;
      if (!q.air) q.z = L.world.ground(q.x, q.y);
      L.world.step(dt);
      // the camera: beside the body, level with it, following
      const up = L.who && L.who.mounted && !L.set.saddle ? 1.15 : L.set.saddle ? 1.2 : 1, side = q.yaw + Math.PI / 2 * (L.set.cam === -1 ? -1 : 1) + (L.set.cam > 0 ? L.set.cam : 0), d = (L.far || 6.2) * M * Math.max(.55, q.k) * up;   // (a rider framed whole: further and higher)
      L.world.camera.fixed = { x: q.x + Math.cos(side) * d, y: q.y + Math.sin(side) * d, z: L.world.ground(q.x, q.y) + 13 * q.k + (up > 1 ? 9 : 0),   // (held to the ground: a jump rises in the picture)
        yaw: side + Math.PI, pitch: L.set.birds ? .55 : -.04, roll: 0, fov: L.set.birds ? 60 : 42, near: 2 };
    },
    draw(r) { L.world.draw(r); },
    onDraw(w) {
      const q = L.q, t = w.time, dt = L.lastT === null ? 1 / 60 : clamp(t - L.lastT, 0, .05); L.lastT = t;
      if (L.who) {   // a person, on foot or in the saddle: the body follows the lab's mover
        const p = L.who, s = L.set; Object.assign(p, { x: q.x, y: q.y, z: q.z, yaw: q.yaw, vx: q.vx, vy: q.vy, speed: q.speed, gait: q.gait, yawRate: q.yawRate || 0 });
        if (s.act2 && L.t > .3) { if (p.act2 !== s.act2) { p.act2 = s.act2; p.act2T = 0; } p.act2T += dt; if (p.act2T > (s.actLen || .8)) p.act2T = 0; }
        if (s.dead && L.t > .3) p.dead = true; if (s.surrender) p.surrender = Math.min(1, (p.surrender || 0) + dt * 3);
        if (s.fire && L.t > .3 && (L.fireT = (L.fireT || 0) + dt) > .5) { L.fireT = 0; p.recoil = 18; p.muzzle = 1; } else p.muzzle = Math.max(0, (p.muzzle || 0) - dt * 30);
        if (s.holster) p.drawn = L.t % 1.6 > .8;
        if (s.hit && L.t > .3 && (L.hitT = (L.hitT || 0) + dt) > .7) { L.hitT = 0; p.hitKick = [-22, 6, 0]; p.flash = .12; } else p.flash = Math.max(0, (p.flash || 0) - dt);
        if (s.dead && s.dead !== true) p.deadKind = s.dead;
        if (s.vault) {   // over a rail every 1.2 s: up, tucked, down
          const u = ((L.t + .6) % 1.2) / .5;   // (the first at 0.6 s: taken from a run, as in play) p.move = u < 1 ? 'vault' : 'stand'; p.z = q.z + (u < 1 ? Math.sin(u * Math.PI) * .55 * M : 0); p.vz = u < 1 ? Math.cos(u * Math.PI) * 70 : 0; p.grounded = u >= 1;
          const rx = q.x - (q.x - L.x0 + .6 * 40) % (1.2 * 40) + 1.2 * 40 * .2; w.pen.at(rx, q.y, q.z).box(0, 0, 13.6, 1.2, 30, 1.4, '#7a5a36').box(0, -12, 7, 1.4, 1.4, 14, '#6a4a2a').box(0, 12, 7, 1.4, 1.4, 14, '#6a4a2a'); w.pen.at();
        }
        if (s.saddle) {   // mounting, getting down, thrown: the horse stands there; the person beside it or in its saddle
          const H = L.h || (L.h = { x: q.x, y: q.y, z: q.z, yaw: q.yaw, speed: 0, gait: 0, look: 'jo' }), on = s.saddle === 'mount' ? L.t > .35 : L.t <= .35;
          const hq = drawHorse(w.pen, w, H, t), left = q.yaw - Math.PI / 2;
          if (s.saddle === 'thrown' && !on) { p.dead = true; p.deadKind = 'saddle'; p.deadDir = left; }
          Object.assign(p, on ? { x: H.x, y: H.y } : { x: H.x + Math.cos(left) * 1.15 * M, y: H.y + Math.sin(left) * 1.15 * M }); p.mounted = on;
          drawPerson(w.pen, w, p, t, on ? hq : null); return;
        }
        if (s.prop === 'horse') { const [f, r, dy] = HORSE_AT.horse, fw = [Math.cos(q.yaw), Math.sin(q.yaw)], H = L.h || (L.h = { x: q.x + fw[0] * f * M - fw[1] * r * M, y: q.y + fw[1] * f * M + fw[0] * r * M, z: q.z, yaw: q.yaw + dy, speed: 0, gait: 0 }); drawHorse(w.pen, w, H, t); }
        if (s.sit) p.sitting = true;
        if (s.prop === 'bench') { const bx = q.x - Math.cos(q.yaw) * .1 * M, by = q.y - Math.sin(q.yaw) * .1 * M; w.pen.at(bx, by, q.z, q.yaw).box(0, 0, 6.9, 7, 26, 1.1, '#7a5a36').box(0, -11, 3.2, 5, 1.4, 6.4, '#5a4026').box(0, 11, 3.2, 5, 1.4, 6.4, '#5a4026'); w.pen.at(); }
        if (s.prop === 'block') { const bx = q.x + Math.cos(q.yaw) * 1.05 * M, by = q.y + Math.sin(q.yaw) * 1.05 * M; w.pen.at(bx, by, q.z).tube(0, 0, 0, 0, 0, 7, 5.2, '#8a6a46').tube(0, 0, 7, 0, 0, 7.3, 4.8, '#c8a878'); w.pen.at(); }
        if (s.prop === 'sage') { const bx = q.x + Math.cos(q.yaw) * .95 * M, by = q.y + Math.sin(q.yaw) * .95 * M; w.pen.at(bx, by, q.z).ball(0, 0, 1.6, 3, 3, 2.2, '#7a8a6a').ball(1.4, .8, 2.4, 2, 2, 1.6, '#8a9a76').ball(-1.2, -.6, 2.2, 1.8, 1.8, 1.5, '#6e7e60'); w.pen.at(); }
        if (s.prop === 'carcass' || s.prop === 'carried') {   // a pronghorn carcass: on the ground in front, or across her shoulders (play/wildlife.js hangOn)
          if (!L.wild) { L.wild = new Wildlife(1); const a = new Animal('pronghorn', q.x + Math.cos(q.yaw) * 1.25 * M, q.y + Math.sin(q.yaw) * 1.25 * M, { yaw: q.yaw + Math.PI / 2, seed: 4 }); a.alive = false; a.carcass = true; a.state = 'dead'; L.wild.animals.push(a); }
          const a = L.wild.animals[0]; if (s.prop === 'carried') { p.carry = a; hangOn(a, p); }
          L.wild.draw(w.pen, w, w.camera.fixed, t, false, dt);
        }
        if (s.prop === 'body') { const B = L.body || (L.body = { id: 7, look: 'rustler', x: q.x + Math.cos(q.yaw) * 1.05 * M, y: q.y + Math.sin(q.yaw) * 1.05 * M, z: q.z, yaw: q.yaw + Math.PI / 2, dead: true, deadDir: q.yaw + Math.PI / 2, deadT: 3, weapon: 'fists' }); drawPerson(w.pen, w, B, t); }
        if (s.prop === 'lead') {   // the horse led behind on the reins
          const H = L.h || (L.h = { x: q.x, y: q.y, z: q.z, yaw: q.yaw, speed: 29, gait: 1 }); H.x = q.x - Math.cos(q.yaw) * 2.3 * M; H.y = q.y - Math.sin(q.yaw) * 2.3 * M; H.z = L.world.ground(H.x, H.y); H.vx = q.vx; H.vy = q.vy; H.speed = q.speed; H.gait = 1;
          drawRider(w.pen, w, p, t); const hq = drawHorse(w.pen, w, H, t); if (p._b && p._b.J && hq.bit) leadRope(w.pen, p._b.J.hands[0], hq.bit); proofOf(p); return;
        }
        drawRider(w.pen, w, p, t); proofOf(p);
        return;
      }
      poseQuad(q, w, dt);
      if (L.set.birds) { if (!L.wild) { L.wild = new Wildlife(1); const a = new Animal(FAUNA[L.species] ? L.species : 'pronghorn', q.x, q.y, { seed: 2 }); a.alive = false; a.carcass = true; L.wild.animals.push(a); }
        const a = L.wild.animals[0]; a.x = q.x; a.y = q.y; a._q = q; L.wild.draw(w.pen, w, w.camera.fixed, t, false, 0); return; }   // (the birds: drawn by the game's own wildlife over this carcass)
      // the proof: a planted foot must stay where it touched down
      q.legs.forEach((Lg, i) => { if (Lg.stance && Lg.downAt && q.gait) { L.slide[i] = Math.max(L.slide[i], Math.hypot(Lg.foot[0] - Lg.downAt[0], Lg.foot[1] - Lg.downAt[1], Lg.foot[2] - Lg.downAt[2])); } });
      drawQuad(w.pen, q);
    }
  };
  return { L, scene };
}
