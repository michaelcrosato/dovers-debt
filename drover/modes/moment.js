// Moments (52in1's Session Protocol v1, *Moments*): short stretches of the game it opens straight into, one goal each,
// cleared or failed in seconds. The hub deals three in a round, every player on their own copy from the same start, and
// each copy reports result({ won, time }) once. Each moment is made of a round's own pieces: the Mail Run's posts, the
// Showdown's street, its gunfire and its gunmen. Nothing is drawn at random: the start is the same on every copy.
// The local rider can be handed to the autopilot (its kind 'bot': the verify does, to show each moment can be won).
import { M, T } from '../core.js';
import { height } from '../world/basin.js';
import { Rider } from '../play/rider.js';
import { POSTS } from './mail.js';
import { MOMENTS, lineOf } from '../sim/moments.js';

const P = POSTS.map(([m, n]) => [m * M, n * M]);
const SHOT = { range: 45 * M, cone: .4, damage: 50, every: .45, gunman: 1.1, draw: 1.2 };   // (the Showdown's gunfire; her own gun every .45 s)
const HUNT = { range: 30 * M, damage: 25, gunman: 1.6 };   // (outlast: riders from afar, shooting shorter, slower and lighter than her)
const cfg = st => MOMENTS[st.momentId] || MOMENTS['first-post'];
const gunmen = st => st.riders.filter(r => r.data.gunman);
const aimAt = (r, o) => { const a = Math.atan2(o.y - r.y, o.x - r.x) - r.yaw; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };

export { MOMENTS };
export default {
  id: 'moment', kind: 'moments', minutes: 1, bots: 0,
  spawnAt(st, i) {
    const m = cfg(st);
    if (m.posts) { const a = P[m.from], b = P[m.from + 1]; return [a[0] - 8 * M + i * 5 * M, a[1] + 10 * M, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
    return [m.at[0] * M, m.at[1] * M + i * 3 * M, m.at[2]];
  },
  setup(st) {
    const m = cfg(st); st.roundMs = m.seconds * 1000; st.next = (m.from || 0) + 1; st.won = null; st.doneMs = null; st.cd = 0;
    for (const r of st.riders) { r.hp = 100; r.alive = true; }
    (m.guns || []).forEach((g, k) => {
      const r = new Rider({ id: 100 + k, slot: 1 + k, name: T('mode.bot.name', { n: k + 1 }), color: '#7a5a3a', kind: 'bot', x: g[0] * M, y: g[1] * M, yaw: g[2], look: 'hand' });
      r.data.gunman = true; r.data.cd = SHOT.draw + k * .35; r.spawn(st.world); st.riders.push(r);
    });
  },
  /** cleared or failed: once, then the report (a session's result(); alone, the results) */
  end(st, won) { if (st.won !== null) return; st.won = won; st.doneMs = Math.max(1, Math.round(st.clock())); st.report(false); },
  step(st, dt) {
    const m = cfg(st), me = st.me; if (!me || st.won !== null) return;
    st.cd = Math.max(0, st.cd - dt);
    if (!me.alive) return this.end(st, false);
    if (m.posts) {
      const p = P[st.next];
      if (p && Math.hypot(p[0] - me.x, p[1] - me.y) < 12 * M && ++st.next > m.from + m.posts) this.end(st, true);
    } else if (gunmen(st).every(g => !g.alive)) this.end(st, true);   // (outlast too: none left to hunt her)
  },
  /** what Jo's shot can hit (a touch screen's aim help, modes/stage.js) */
  targets(st) { return gunmen(st).filter(g => g && g.alive); },
  /** a shot from r: the first rider alive within the cone ahead of it (the Showdown's gunfire) */
  fire(st, r) {
    if (!r.alive || st.won !== null) return;
    if (r === st.me) { if (st.cd > 0) return; st.cd = SHOT.every; }
    if (st.sfx) st.sfx('gun_revolver', r);
    const foes = r === st.me ? gunmen(st) : [st.me];
    const hunt = r !== st.me && cfg(st).hunt, range = hunt ? HUNT.range : SHOT.range;
    const t = foes.filter(o => o && o.alive && Math.hypot(o.x - r.x, o.y - r.y) < range && aimAt(r, o) < SHOT.cone).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0];
    if (t) { t.hp -= hunt ? HUNT.damage : SHOT.damage; if (t.hp <= 0) { t.hp = 0; t.alive = false; } }
  },
  bot(st, r, dt) {
    const m = cfg(st), me = st.me;
    if (!r.alive || st.won !== null) return { move: [0, 0] };
    if (r === me) return this.autopilot(st, r, m);
    if (!me || !me.alive) return { move: [0, 0] };
    const dx = me.x - r.x, dy = me.y - r.y, d = Math.hypot(dx, dy) || 1;
    if (d < (m.hunt ? HUNT.range : 40 * M) && (r.data.cd -= dt) <= 0) { r.data.cd = m.hunt ? HUNT.gunman : SHOT.gunman; this.fire(st, r); }
    const k = m.hunt ? (d > 16 * M ? .8 : .15) : (d > 24 * M ? .6 : .12);   // (a gunman who stands walks a step toward her, to keep her in front of him; hunters ride in, never at a gallop)
    return { move: [dx / d * k, dy / d * k], sprint: false };
  },
  /** the local rider played by the game: to the posts at a gallop; at the nearest gunman, the gun up (her shot reaches
   *  further than a hunter's: she can drop them as they ride in) */
  autopilot(st, r, m) {
    if (m.posts) { const p = P[st.next]; if (!p) return { move: [0, 0] }; const dx = p[0] - r.x, dy = p[1] - r.y, d = Math.hypot(dx, dy) || 1; return { move: [dx / d, dy / d], sprint: true, gait: r.wind > 30 ? 4 : r.wind > 8 && r.data.gal ? 4 : 3 }; }
    const g = gunmen(st).filter(o => o.alive).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0];
    if (!g) return { move: [0, 0] };
    const dx = g.x - r.x, dy = g.y - r.y, d = Math.hypot(dx, dy) || 1;
    if (aimAt(r, g) < SHOT.cone * .8) this.fire(st, r);
    return { move: [dx / d * .15, dy / d * .15] };
  },
  outcome(st, timeUp) {
    const m = cfg(st), over = timeUp || st.clock() >= st.roundMs;
    const won = st.won !== null ? st.won : over && m.verb === 'survive' && !!(st.me && st.me.alive);
    return { won, time: st.doneMs || Math.max(1, Math.round(Math.min(st.clock(), st.roundMs))) };
  },
  scores(st) { return st.me ? { [st.me.id]: st.won ? 1 : 0 } : {}; },
  progress(st) { return { score: st.won ? 1 : 0, label: '' }; },
  /** the HUD's big line: the post, or the gunmen still standing */
  big(st) { const m = cfg(st); if (m.posts) return T('hud.posts', { post: Math.min(st.next - m.from, m.posts + 1) - 1, total: m.posts }); if (m.hunt) return ''; return T('moment.guns_left', { count: gunmen(st).filter(g => g.alive).length }); },
  goal(st, r) { const m = cfg(st); if (m.posts) return st.next <= m.from + m.posts ? P[st.next] : null; const g = !m.hunt && gunmen(st).find(o => o.alive); return g ? [g.x, g.y] : null; },
  objective(st) { return T(lineOf(st.momentId in MOMENTS ? st.momentId : 'first-post')); },
  draw(st, pen) {
    const m = cfg(st); if (!m.posts) return;
    for (let i = m.from + 1; i <= m.from + m.posts; i++) { const p = P[i], z = height(p[0], p[1]); pen.at(p[0], p[1], z); pen.tube(0, 0, 0, 0, 0, 30, 1.2, '#6a4a2a').box(0, 0, 31, 6, 2, 5, i === st.next ? '#ffd24a' : i < st.next ? '#7a8a6a' : '#c8b48a', 0); }
  }
};
