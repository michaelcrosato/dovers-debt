// Posse (shared world, co-op, 7 minutes): twelve horses of the remuda cross Bitter Ford and run home to Three
// Cottonwoods while raiders come at them; riders escort and fight. The host runs the horses, the raiders and the
// dollars; a client claims its hits (confirmed by the host). won: at least 8 horses home; lost: 5 gone.
import { M, T, dollars } from '../core.js';
import { placeAt, PLACES, height } from '../world/basin.js';
import { KIND } from '../sim/codec.js';
import { POSSE, posseWon, standingsOf } from '../sim/modes.js';

const ROUTE = [[960, 790], [930, 820], [860, 900], [780, 1040], [720, 1180], [690, 1240]].map(([m, n]) => [m * M, n * M]);   // ford to camp
export default {
  id: 'posse', kind: 'shared-world', minutes: 7, bots: 1,
  spawnAt(st, i, n) { const [x, y] = placeAt('ford', 30 + i * 6, -40); return [x, y, Math.PI * .75]; },
  setup(st) {
    st.horses = Array.from({ length: POSSE.horses }, (_, i) => ({ id: 300 + i, kind: KIND.horse, x: ROUTE[0][0] + (i % 4) * 40 + 200, y: ROUTE[0][1] - Math.floor(i / 4) * 40 - 300, z: 0, yaw: 2.4, state: 0, leg: 0, delay: Math.floor(i / 4) * 25 }));
    st.raiders = []; st.dollars = {}; st.wave = 0; st.waveT = 6; st.home = 0; st.lost = 0; st.won = null; st.nextShot = 1;
    for (const r of st.riders) st.dollars[r.id] = 0;
  },
  seats(st) { return st.session ? st.riders.length : st.riders.length; },
  hostStep(st, dt) {
    const t = st.t;
    for (const h of st.horses) {   // the horses: in three groups, along the route to the camp corral
      if (h.state !== 0 || t < h.delay) continue;
      const p = ROUTE[h.leg + 1] || ROUTE[ROUTE.length - 1], dx = p[0] - h.x, dy = p[1] - h.y, d = Math.hypot(dx, dy);
      if (d < 6 * M) { if (++h.leg >= ROUTE.length - 1) { h.state = 1; st.home++; for (const r of st.riders) if (Math.hypot(r.x - h.x, r.y - h.y) < 60 * M) st.dollars[r.id] += POSSE.horse; } continue; }
      h.yaw = Math.atan2(dy, dx); h.x += dx / d * 70 * dt; h.y += dy / d * 70 * dt; h.z = height(h.x, h.y);
    }
    if ((st.waveT -= dt) <= 0 && st.raiders.filter(r => r.state === 0).length < 4) {   // raiders in waves, more with more seats
      st.waveT = 22; st.wave++; const n = Math.min(4, 1 + Math.floor(POSSE.raiders(st.riders.length) / 4));
      for (let k = 0; k < n; k++) { const a = st.rnd() * 6.28, c = ROUTE[2]; st.raiders.push({ id: 400 + st.raiders.length, kind: KIND.raider, x: c[0] + Math.cos(a) * 160 * M, y: c[1] + Math.sin(a) * 160 * M, z: 0, yaw: 0, state: 0, hp: 2 }); }
    }
    for (const e of st.raiders) {
      if (e.state) continue;
      const h = st.horses.filter(h => h.state === 0 && t >= h.delay).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
      if (!h) continue;
      const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1; e.yaw = Math.atan2(dy, dx);
      if (d > 4 * M) { e.x += dx / d * 95 * dt; e.y += dy / d * 95 * dt; e.z = height(e.x, e.y); e.grab = 0; }
      else if ((e.grab = (e.grab || 0) + dt) > 2.5) { h.state = 2; st.lost++; e.grab = 0; }
    }
    if (st.won === null) { st.won = posseWon(st.home, st.lost); if (st.won !== null && !st.reported) st.report(false); }
  },
  step(st, dt) {},
  /** what a shot can hit (a touch screen's aim help, modes/stage.js) */
  targets(st) { return (st.host ? st.raiders : st.seenRaiders || []).filter(e => e.state === 0); },
  /** fire: the nearest raider ahead within 40 m is hit (the host's own shot at once; a client's as a claim) */
  fire(st, r) {
    if (st.sfx) st.sfx('gun_repeater', r); const list = st.host ? st.raiders : st.seenRaiders || [];
    const tgt = list.filter(e => e.state === 0).map(e => ({ e, d: Math.hypot(e.x - r.x, e.y - r.y), a: Math.abs(((Math.atan2(e.y - r.y, e.x - r.x) - r.yaw + 9.42) % 6.283) - 3.14) })).filter(o => o.d < 40 * M && o.a < .45).sort((a, b) => a.d - b.d)[0];
    if (!tgt) return;
    if (st.host) this.hit(st, r.id, tgt.e.id); else st.claims.push([st.nextShot++ + r.id * 100000, tgt.e.id, 1, 1]);
  },
  claim(st, from, c) { this.hit(st, from, c[1]); },
  hit(st, by, id) { const e = st.raiders.find(e => e.id === id); if (!e || e.state) return; if (--e.hp <= 0) { e.state = 1; st.dollars[by] = (st.dollars[by] || 0) + POSSE.raider; } },
  bot(st, r, dt) {
    const e = (st.raiders || []).filter(e => e.state === 0).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0];
    const tx = e ? e.x : ROUTE[2][0], ty = e ? e.y : ROUTE[2][1], dx = tx - r.x, dy = ty - r.y, d = Math.hypot(dx, dy) || 1;
    if (e && d < 30 * M && (r.data.cd = (r.data.cd || 0) - dt) <= 0) { r.data.cd = .7; this.fire(st, r); }
    return { move: d > 18 * M ? [dx / d, dy / d] : [0, 0], sprint: d > 60 * M };
  },
  extra(st) { return [st.home, st.lost]; },
  entities(st) { return [...st.horses.filter(h => h.state === 0), ...st.raiders.filter(e => e.state === 0)]; },
  heard(st, s) { st.seenHorses = s.ents.filter(e => e.kind === KIND.horse); st.seenRaiders = s.ents.filter(e => e.kind === KIND.raider); if (s.extra) { st.home = s.extra[0]; st.lost = s.extra[1]; } },
  scores(st) { return st.dollars; },
  outcome(st) {
    const ids = st.riders.filter(r => !r.left).map(r => r.id);
    return { standings: standingsOf(st.dollars, ids), scores: Object.fromEntries(ids.map(id => [id, st.dollars[id] || 0])), won: st.won === true };
  },
  progress(st) { return { score: st.dollars[st.me.id] || 0, label: '' }; },
  goal(st, r) { const h = (st.host ? st.horses : st.seenHorses || []).find(h => h.state === 0); return h ? [h.x, h.y] : null; },
  objective(st) { return T('mode.posse.objective', { home: st.home, need: POSSE.need }); },
  draw(st, pen) {
    const horses = st.host ? st.horses.filter(h => h.state === 0) : st.seenHorses || [], raiders = st.host ? st.raiders.filter(e => e.state === 0) : st.seenRaiders || [];
    for (const h of horses) { pen.at(h.x, h.y, h.z, h.yaw); pen.ball(0, 0, 17, 15, 6, 7, '#8a6a44').ball(14, 0, 26, 7, 4, 4, '#8a6a44'); for (const lx of [-9, 9]) for (const ly of [-3, 3]) pen.tube(lx, ly, 13, lx, ly, 0, 1.6, '#3a2a1a'); pen.at(); }
    for (const e of raiders) { pen.at(e.x, e.y, e.z, e.yaw); pen.ball(0, 0, 17, 14, 6, 7, '#3a2a20').box(0, 0, 32, 4, 6, 12, '#5a2a24', 0).ball(0, 0, 41, 3, 3, 3, '#a87a5a').cone(0, 0, 43, 0, 0, 47, 3, '#1a1410'); for (const lx of [-9, 9]) for (const ly of [-3, 3]) pen.tube(lx, ly, 13, lx, ly, 0, 1.6, '#1a1410'); pen.at(); }
  }
};
