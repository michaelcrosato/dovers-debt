// Showdown (shared world, versus, 5 minutes): every rider against every other through Tallow Springs. A kill adds $10
// to the killer's bounty and claims half the victim's; the leader is worth double. The host confirms hits and keeps
// the bounties; the victim respawns at a free edge spot after 4 s. Standings by bounty.
import { M, T, dollars } from '../core.js';
import { placeAt } from '../world/basin.js';
import { showdownKill, leaderOf, standingsOf } from '../sim/modes.js';

const EDGE = [[-150, -120], [150, -120], [-150, 130], [150, 130], [0, -150], [0, 150], [-170, 0], [170, 0]];
export default {
  id: 'showdown', kind: 'shared-world', minutes: 5, bots: 3,
  spawnAt(st, i, n) { const e = EDGE[(i * 3) % EDGE.length], [x, y] = placeAt('town', e[0], e[1]); return [x, y, Math.atan2(-e[1], -e[0])]; },
  setup(st) { st.bounty = {}; st.dead = {}; st.nextShot = 1; for (const r of st.riders) { st.bounty[r.id] = 0; r.hp = 100; r.alive = true; } },
  hostStep(st, dt) {
    for (const r of st.riders) {
      if (r.alive || r.left) continue;
      if ((st.dead[r.id] = (st.dead[r.id] || 0) + dt) > 4) {   // respawn at the edge spot farthest from the others
        st.dead[r.id] = 0; r.alive = true; r.hp = 100;
        const spot = EDGE.map(e => placeAt('town', e[0], e[1])).sort((a, b) => far(st, b) - far(st, a))[0];
        if (r.sim) r.place(spot[0], spot[1]); else st.send({ t: 'rs', id: r.id, x: Math.round(spot[0]), y: Math.round(spot[1]) });
      }
    }
  },
  step(st, dt) {},
  onReliable(st, m) { if (m.t === 'rs' && st.me && m.id === st.me.id) { st.me.place(m.x, m.y); st.me.alive = true; } },
  /** what a shot can hit (a touch screen's aim help, modes/stage.js) */
  targets(st, r) { return st.riders.filter(o => o !== r && o.alive && !o.left); },
  fire(st, r) {
    if (!r.alive) return; if (st.sfx) st.sfx('gun_revolver', r);
    const tgt = st.riders.filter(o => o !== r && o.alive && !o.left).map(o => ({ o, d: Math.hypot(o.x - r.x, o.y - r.y), a: Math.abs(((Math.atan2(o.y - r.y, o.x - r.x) - r.yaw + 9.42) % 6.283) - 3.14) })).filter(q => q.d < 45 * M && q.a < .4).sort((a, b) => a.d - b.d)[0];
    if (!tgt) return;
    if (st.host) this.hit(st, r.id, tgt.o.id); else st.claims.push([st.nextShot++ + r.id * 100000, tgt.o.id, 1, 50]);
  },
  claim(st, from, c) { this.hit(st, from, c[1]); },
  hit(st, by, id) {
    const v = st.byId(id), k = st.byId(by); if (!v || !v.alive || !k || !k.alive) return;
    v.hp -= 50; if (v.hp <= 0) { v.alive = false; v.hp = 0; st.bounty = showdownKill(st.bounty, by, id); }
  },
  bot(st, r, dt) {
    if (!r.alive) return { move: [0, 0] };
    const o = st.riders.filter(o => o !== r && o.alive).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0];
    if (!o) return { move: [0, 0] };
    const dx = o.x - r.x, dy = o.y - r.y, d = Math.hypot(dx, dy) || 1;
    if (d < 40 * M && (r.data.cd = (r.data.cd || 0) - dt) <= 0) { r.data.cd = 1.1; this.fire(st, r); }
    return { move: d > 14 * M ? [dx / d, dy / d] : [-dy / d, dx / d], sprint: d > 50 * M };
  },
  scores(st) { return st.bounty; },
  leader(st) { return leaderOf(st.session && !st.host ? st.netScores || {} : st.bounty); },
  outcome(st) { const ids = st.riders.filter(r => !r.left).map(r => r.id); return { standings: standingsOf(st.bounty, ids), scores: Object.fromEntries(ids.map(id => [id, st.bounty[id] || 0])) }; },
  progress(st) { return { score: st.bounty[st.me.id] || 0, label: '' }; },
  goal(st, r) { const id = this.leader(st); const o = id !== null && id !== r.id ? st.byId(id) : null; return o ? [o.x, o.y] : null; },
  objective(st) { return T('mode.showdown.objective'); }
};
function far(st, p) { return Math.min(...st.riders.filter(r => r.alive).map(r => Math.hypot(r.x - p[0], r.y - p[1])), 1e9); }
