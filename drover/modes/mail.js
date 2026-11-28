// Mail Run (ghost, 4 minutes): eight posts in order (notes/design.md §2); each copy rides its own round and shows the
// others' riders as ghosts in the same quarter of the course: no collider, no effect. Finish: result({ time });
// time-up: result({ score }) by posts and the share of the leg covered.
import { E, M, T } from '../core.js';
import { height } from '../world/basin.js';
import { mailScore } from '../sim/modes.js';

export const POSTS = [[1240, 1040], [1250, 920], [950, 830], [920, 930], [930, 1080], [1030, 1150], [1225, 1170], [1220, 1060]];
const P = POSTS.map(([m, n]) => [m * M, n * M]);
export default {
  id: 'mail', kind: 'ghost', minutes: 4, bots: 3,
  spawnAt(st, i, n) { return [P[0][0] - 8 * M + i * 5 * M, P[0][1] + 10 * M, -Math.PI / 2]; },
  setup(st) { st.next = {}; st.done = {}; for (const r of st.riders) { st.next[r.id] = 1; st.done[r.id] = null; } },
  step(st, dt) {
    for (const r of st.riders) {
      if (!(r.kind === 'local' || r.kind === 'bot') || st.done[r.id] !== null) continue;
      const k = st.next[r.id], p = P[k];
      if (Math.hypot(p[0] - r.x, p[1] - r.y) < 12 * M) { st.next[r.id] = k + 1; if (k + 1 >= P.length) { st.done[r.id] = Math.max(0, st.clock()); if (r === st.me) st.report(false); } }
    }
  },
  /** the share of the current leg covered (0..1) */
  share(st, r) { const k = st.next[r.id]; if (k >= P.length) return 1; const a = P[k - 1], b = P[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = Math.hypot(b[0] - r.x, b[1] - r.y); return Math.max(0, 1 - d / L); },
  scoreOf(st, r) { return mailScore(Math.min(P.length, st.next[r.id]) - 1, this.share(st, r)); },
  scores(st) { return Object.fromEntries(st.riders.map(r => [r.id, this.scoreOf(st, r)])); },
  area(st, r) { const b = st.bounds, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; return (r.x < cx ? 0 : 1) + (r.y < cy ? 0 : 2); },
  bot(st, r, dt) {
    if (st.done[r.id] !== null) return { move: [0, 0] };
    const p = P[st.next[r.id]], dx = p[0] - r.x, dy = p[1] - r.y, d = Math.hypot(dx, dy) || 1;
    return { move: [dx / d, dy / d], sprint: true, gait: r.wind > 30 ? 4 : r.wind > 8 && r.data.gal ? 4 : 3, spur: false };
  },
  progress(st) { const k = Math.min(P.length, st.next[st.me.id]); return { score: this.scoreOf(st, st.me), label: T('mode.mail.progress', { post: Math.min(k, P.length - 1), total: P.length - 1 }) }; },
  outcome(st, timeUp) { const t = st.done[st.me.id]; return t !== null ? { time: Math.round(t) } : { score: this.scoreOf(st, st.me) }; },
  goal(st, r) { const k = st.next[r.id]; return k < P.length ? P[k] : null; },
  objective(st) { return T('mode.mail.objective'); },
  draw(st, pen) {
    const k = st.me ? st.next[st.me.id] : 1;
    P.forEach((p, i) => { if (i === 0) return; const z = height(p[0], p[1]); pen.at(p[0], p[1], z); pen.tube(0, 0, 0, 0, 0, 30, 1.2, '#6a4a2a').box(0, 0, 31, 6, 2, 5, i === k ? '#ffd24a' : i < k ? '#7a8a6a' : '#c8b48a', 0); if (i === k) pen.glow(0, 0, 40, 2.4, '#ffd24a'); pen.at(); });
  }
};
