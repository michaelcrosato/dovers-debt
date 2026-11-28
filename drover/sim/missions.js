// The chapter's five missions (notes/design.md §4), pure: each mission is a list of objectives, each objective a state
// of the world that the Story reports as flags. An objective is met when its state holds, however it came about (a
// greeting given before it was asked for counts; taking another road or doing it early never fails it), and the
// chapter moves on through every objective already met in the same check. Only death (a retry), Tom Ferris lost or
// the deadline fail anything, and the deadline only before the Notch is taken. The ending (both of them, coloured by
// Standing and by how the money was raised) is read here too.
export const PELT_MEAT = 1.5;   // (half the butcher's price for a cut of meat ($3), credited to the tin by Sid)
export const REMUDA = 12, HOME_NEEDED = 8, HEAD_PRICE = 25, REWARD = 100;
export const DEADLINE = { day: 3, hour: 18.5 }, DAWN3 = { day: 3, hour: 6 };

/** each mission: its id, and its objectives (id, the flag test, a count to show "n of k") */
export const MISSIONS = [
  { id: 'm1', steps: [
    { id: 'wake', test: f => f.woke },
    { id: 'greet', test: f => f.greet_hattie && f.greet_sid && f.greet_calder, count: f => [!!f.greet_hattie + !!f.greet_sid + !!f.greet_calder, 3] },
    { id: 'tend', test: f => f.brushed && f.fed },
    { id: 'ledger', test: f => f.ledger_seen },
    { id: 'corral', test: f => f.corral_seen },
    { id: 'track', test: f => f.trail_lost },
    { id: 'calder', test: f => f.calder_orders }
  ] },
  { id: 'm2', steps: [
    { id: 'ride', test: f => f.stranger_met || f.in_town },
    { id: 'stranger', test: f => f.stranger_done || f.in_town },
    { id: 'draw', test: f => f.ambush_done || f.in_town },
    { id: 'town', test: f => f.in_town },
    { id: 'marshal', test: f => f.marshal_heard }
  ] },
  { id: 'm3', steps: [
    { id: 'sid', test: f => f.meat_asked || f.clean_kill },
    { id: 'kill', test: f => f.clean_kill },
    { id: 'skin', test: f => f.meat_taken },
    { id: 'bring', test: f => f.meat_home || f.meat_sold }
  ] },
  { id: 'm4', steps: [
    { id: 'sentinel', test: f => f.hattie_met || f.notch_taken },   // (straight to the Notch without her: the lesson missed, the mission not failed)
    { id: 'take', test: f => f.notch_taken },
    { id: 'gate', test: f => f.gate_open },
    { id: 'tom', test: f => f.tom_tied },
    { id: 'load', test: f => f.tom_loaded }
  ] },
  { id: 'm5', steps: [
    { id: 'drive', test: f => f.at_ford || f.ford_held },
    { id: 'ford', test: f => f.ford_held },
    { id: 'home', test: f => (f.home_count || 0) >= HOME_NEEDED, count: f => [f.home_count || 0, HOME_NEEDED] },
    { id: 'choose', test: f => !!f.choice }
  ] }
];

export class Chapter {
  constructor(o = {}) { this.m = o.m ?? 0; this.s = o.s ?? 0; this.flags = { ...(o.flags || {}) }; this.done = (o.done || []).slice(); this.failed = o.failed || null; this.over = !!o.over; }
  get mission() { return MISSIONS[this.m] || null; }
  get step() { const M = this.mission; return M ? M.steps[this.s] : null; }
  /** the current objective's line id and count (for the HUD and the journal) */
  objective() { const M = this.mission, st = this.step; if (!M || !st) return null; return { mission: M.id, id: st.id, line: `${M.id}.obj.${st.id}`, count: st.count ? st.count(this.flags) : null }; }
  /** a flag from the world (true, a number, a string) */
  set(k, v = true) { this.flags[k] = v; }
  /** move on through every objective met: returns what happened ([{ type: 'step' | 'mission' | 'chapter', … }]) */
  check() {
    const out = [];
    while (!this.over && this.mission) {
      const M = this.mission, st = M.steps[this.s];
      if (!st.test(this.flags)) break;
      out.push({ type: 'step', mission: M.id, step: st.id });
      this.s++;
      if (this.s >= M.steps.length) { this.done.push(M.id); out.push({ type: 'mission', mission: M.id }); this.m++; this.s = 0; if (!this.mission) { this.over = true; out.push({ type: 'chapter' }); } }
    }
    return out;
  }
  /** the deadline: the chapter is failed at day 3, 18:30 if the Notch has not been taken by then */
  late(day, hour) { return !this.over && !this.done.includes('m4') && (day > DEADLINE.day || (day === DEADLINE.day && hour >= DEADLINE.hour)); }
  state() { return { m: this.m, s: this.s, flags: { ...this.flags }, done: this.done.slice(), failed: this.failed, over: this.over }; }
}

/** the ending: choice 'A' (Tom handed over: the reward goes into the tin) or 'B' (let go); the tin's shares and total
 *  before the choice, Standing's band, the horses home. Short of $200, Calder sells Strand horses at $25 a head (as many
 *  as it takes, of those home). Returns what the closing scene reads, as line ids with their values. */
export function ending({ choice, band, shares, tin, owed = 200, home = REMUDA }) {
  const sh = { ...shares }; let total = tin;
  if (choice === 'A') { sh.bought = (sh.bought || 0) + REWARD; total += REWARD; }
  const short = Math.max(0, Math.round((owed - total) * 100) / 100), heads = Math.min(home, Math.ceil(short / HEAD_PRICE)), raised = heads * HEAD_PRICE;
  const largest = Object.entries(sh).sort((a, b) => b[1] - a[1] || ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]))[0][0];
  const paid = short <= 0 ? 'full' : raised >= short ? 'sold' : 'short';
  const k = choice === 'A' ? 'a' : 'b';
  const lines = [
    [`end.${k}.open`, {}],
    ['end.ledger.read', { honest: sh.honest || 0, hard: sh.hard || 0, stolen: sh.stolen || 0, bought: sh.bought || 0 }],
    [`end.share.${largest}`, { dollars: sh[largest] || 0 }],
    [paid === 'full' ? 'end.paid' : paid === 'sold' ? 'end.sold' : 'end.short', { count: heads, dollars: short }],
    [`end.${k}.band.${band}`, {}],
    [`end.${k}.close`, {}]
  ];
  return { kind: choice, band, largest, shares: sh, total, short, heads, paid, lines, title: `end.${k}.title` };
}
const ORDER = ['honest', 'hard', 'stolen', 'bought'];
