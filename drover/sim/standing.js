// Standing (S6): Jo's honour, −8…+8, moved by deeds (notes/design.md S6). Greetings count only a person's first of the
// day, the n-th counted one worth 0.2 × 0.5ⁿ⁻¹ (under +0.4 a day however many are greeted: it cannot be farmed); some
// good deeds count once a day or up to a daily cap; paying a bounty gives nothing (a crime can't be turned into a gain).
// It sets shop prices (×(1 − 0.02·S), held within ±12 %), greetings warm or cold, the camp's mood and the ending's band.
// Pure: no engine.
export const MIN = -8, MAX = 8;
/** the deed table: delta, and a daily rule (once: once a day; cap: at most this much a day) */
export const DEEDS = {
  helpStranger: { d: 1 }, returnDog: { d: 1 }, spareSurrendered: { d: 1 }, surrender: { d: .5, once: true }, firewood: { d: .25, once: true },
  donate5: { d: .25, cap: 1 },
  robStranger: { d: -2 }, assault: { d: -1 }, killUnarmed: { d: -3 }, killLawman: { d: -4 }, antagonizeFight: { d: -.5 }, steal: { d: -1 },
  robLineCamp: { d: -3 }, lootDead: { d: -.25 }, lootLawman: { d: -1 }, wastefulKill: { d: -.5 },
  payBounty: { d: 0 }
};
export class Standing {
  constructor(v = 0) { this.v = v; this.day = 0; this.greeted = new Set(); this.greetN = 0; this.onceDone = new Set(); this.capUsed = {}; this.log = []; }
  /** a new day: the daily counts start again */
  newDay(day) { if (day !== this.day) { this.day = day; this.greeted.clear(); this.greetN = 0; this.onceDone.clear(); this.capUsed = {}; } }
  clamp() { this.v = Math.max(MIN, Math.min(MAX, Math.round(this.v * 1e6) / 1e6)); }
  /** a deed on day `day`: returns the change made */
  deed(kind, day, n = 1) {
    const D = DEEDS[kind]; if (!D) throw new Error('unknown deed ' + kind); this.newDay(day);
    let d = D.d * n;
    if (D.once) { if (this.onceDone.has(kind)) d = 0; else this.onceDone.add(kind); }
    if (D.cap) { const used = this.capUsed[kind] || 0; d = Math.max(0, Math.min(d, D.cap - used)); this.capUsed[kind] = used + d; }
    const before = this.v; this.v += d; this.clamp(); const got = this.v - before; if (got) this.log.push({ day, kind, d: got }); return got;
  }
  /** a greeting to person `who` on day `day`: only their first of the day counts, worth 0.2 × 0.5ⁿ⁻¹ */
  greet(who, day) {
    this.newDay(day); if (this.greeted.has(who)) return 0; this.greeted.add(who);
    const d = .2 * Math.pow(.5, this.greetN); this.greetN++; const before = this.v; this.v += d; this.clamp(); return this.v - before;
  }
  /** the band: 'low' (≤ −3), 'mid', 'high' (≥ 3) */
  get band() { return this.v <= -3 ? 'low' : this.v >= 3 ? 'high' : 'mid'; }
  /** a shop's price factor: ×(1 − 0.02·S), held within ±12 % */
  get priceK() { return Math.max(.88, Math.min(1.12, 1 - .02 * this.v)); }
  state() { return { v: this.v, day: this.day, greeted: [...this.greeted], greetN: this.greetN, once: [...this.onceDone], cap: this.capUsed }; }
  load(o) { if (o) { this.v = o.v; this.day = o.day; this.greeted = new Set(o.greeted); this.greetN = o.greetN; this.onceDone = new Set(o.once); this.capUsed = o.cap || {}; } return this; }
}
