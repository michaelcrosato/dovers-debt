// Bounty Board (parallel, 6 minutes): three bounties dealt from the same seed for everyone; bring them in alive (use,
// beside them) or shoot them (fire at them, within range): alive pays ×1.5. Score: dollars. No sends.
import { M, T, dollars } from '../core.js';
import { placeAt } from '../world/basin.js';
import { bountyPay, bountyScore } from '../sim/modes.js';

const SPOTS = [[1420, 900], [1050, 1300], [1500, 1250], [960, 820], [1180, 700]];   // hideouts round town (metres)
const PRICES = [20, 30, 40];
export default {
  id: 'bounty', kind: 'parallel', minutes: 6, bots: 0,
  spawnAt(st, i, n) { const [x, y] = placeAt('town', -10 + i * 6, 12); return [x, y, -Math.PI / 2]; },
  setup(st) {
    const rnd = st.rng('deal'), spots = SPOTS.slice();
    st.marks = PRICES.map((price, k) => { const j = Math.floor(rnd() * spots.length), s = spots.splice(j, 1)[0], [x, y, z] = placeAt('town', s[0] - 1240 + (rnd() - .5) * 20, s[1] - 1040 + (rnd() - .5) * 20); return { id: 200 + k, x, y, z, price, by: null, alive: null, yaw: rnd() * 6 }; });
    st.tally = {};
  },
  tallyOf(st, r) { return st.tally[r.id] || (st.tally[r.id] = { bounties: [], pelts: [], fines: 0 }); },
  take(st, r, m, alive) { if (st.sfx) st.sfx(alive ? 'rope' : 'body_fall', m); m.by = r.id; m.alive = alive; this.tallyOf(st, r).bounties.push({ price: m.price, alive }); },
  use(st, r) { const m = st.marks.find(m => !m.by && Math.hypot(m.x - r.x, m.y - r.y) < 6 * M); if (m) this.take(st, r, m, true); },
  /** is there a mark to take alive here (a touch screen's USE pill shows only then) */
  canUse(st, r) { return st.marks.some(m => !m.by && Math.hypot(m.x - r.x, m.y - r.y) < 6 * M); },
  /** what a shot can hit (a touch screen's aim help, modes/stage.js) */
  targets(st) { return st.marks.filter(m => !m.by); },
  fire(st, r) {
    if (st.sfx) st.sfx('gun_revolver', r); const m = st.marks.filter(m => !m.by).map(m => ({ m, d: Math.hypot(m.x - r.x, m.y - r.y), a: Math.abs(Math.atan2(m.y - r.y, m.x - r.x) - r.yaw) })).filter(o => o.d < 35 * M && (o.a < .5 || o.a > 5.78)).sort((a, b) => a.d - b.d)[0];
    if (m) this.take(st, r, m.m, false);
  },
  step(st, dt) {},
  bot(st, r, dt) {
    const m = st.marks.filter(m => !m.by).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0];
    if (!m) return { move: [0, 0] };
    const dx = m.x - r.x, dy = m.y - r.y, d = Math.hypot(dx, dy); if (d < 5 * M) this.use(st, r);
    return { move: [dx / d, dy / d], sprint: d > 30 * M, spur: d > 60 * M && Math.random() < .02 };
  },
  scoreOf(st, r) { return bountyScore(this.tallyOf(st, r)); },
  scores(st) { return Object.fromEntries(st.riders.map(r => [r.id, this.scoreOf(st, r)])); },
  progress(st) { const n = st.marks.filter(m => m.by === st.me.id).length, s = this.scoreOf(st, st.me); return { score: s, label: T('mode.bounty.progress', { dollars: dollars(s), done: n, total: PRICES.length }) }; },
  outcome(st) {
    const t = this.tallyOf(st, st.me), alive = t.bounties.filter(b => b.alive).length, dead = t.bounties.length - alive;
    const awards = [];
    if (!t.fines && t.bounties.length) awards.push({ title: T('award.clean_hands'), detail: T('award.clean_hands.detail') });
    if (alive === PRICES.length) awards.push({ title: T('award.alive_kicking'), detail: T('award.alive_kicking.detail') });
    return { score: this.scoreOf(st, st.me), stats: { [T('stat.alive')]: alive, [T('stat.dead')]: dead, [T('stat.pelts')]: t.pelts.length, [T('stat.fines')]: t.fines }, awards };
  },
  goal(st, r) { const m = st.marks.filter(m => !m.by).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0]; return m ? [m.x, m.y] : null; },
  objective(st) { return T('mode.bounty.objective'); },
  draw(st, pen) { for (const m of st.marks) if (!m.by) { pen.at(m.x, m.y, m.z, m.yaw); pen.box(0, 0, 9, 4, 6, 18, '#3a2a22', 0).ball(0, 0, 21, 3, 3, 3.4, '#b07a58').cone(0, 0, 23, 0, 0, 27, 3, '#2a2420').glow(0, 0, 34, 1.6, '#ff6a3a'); pen.at(); } }
};
