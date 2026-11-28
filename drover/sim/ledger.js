// The money and the debt (S10, notes/design.md §4), pure. Every dollar keeps the tag it was earned with — work, hunt,
// bounty (alive) / bounty_dead, found (loot, robbing a stranger), robbery (the line camp), reward (Tom Ferris), gift (the
// tin's savings and Jo's starting money) — in Jo's pocket as lots, spent first in, first out; put into the tin the lots
// keep their tags. Upgrades are bought from the tin (first in, first out too), which lowers what there is for the
// $200 note. The ending reads four shares of the tin: honest (work, hunt, bounty, gift), hard (bounty_dead, found),
// stolen (robbery), bought (reward).
export const OWED = 200;
export const SHARE = { work: 'honest', hunt: 'honest', bounty: 'honest', gift: 'honest', bounty_dead: 'hard', found: 'hard', robbery: 'stolen', reward: 'bought' };
const r2 = n => Math.round(n * 100) / 100;
export class Lots {
  constructor(lots = []) { this.lots = lots.map(l => ({ ...l })); }
  get total() { return r2(this.lots.reduce((a, l) => a + l.n, 0)); }
  add(n, tag) { if (n > 0) this.lots.push({ n: r2(n), tag }); return this; }
  /** take n off the oldest lots first: returns the lots taken (with their tags), or null if short */
  take(n) {
    n = r2(n); if (n <= 0) return []; if (this.total + 1e-9 < n) return null;
    const out = [];
    while (n > 1e-9) { const l = this.lots[0], k = Math.min(l.n, n); out.push({ n: r2(k), tag: l.tag }); l.n = r2(l.n - k); n = r2(n - k); if (l.n <= 1e-9) this.lots.shift(); }
    return out;
  }
  /** the total by share */
  shares() { const s = { honest: 0, hard: 0, stolen: 0, bought: 0 }; for (const l of this.lots) s[SHARE[l.tag] || 'honest'] = r2(s[SHARE[l.tag] || 'honest'] + l.n); return s; }
}
export class Ledger {
  constructor(o = {}) { this.pocket = new Lots(o.pocket || [{ n: 4, tag: 'gift' }]); this.tin = new Lots(o.tin || [{ n: 12, tag: 'gift' }]); this.entries = o.entries ? o.entries.slice() : []; this.owed = OWED; }
  get purse() { return this.pocket.total; }
  get inTin() { return this.tin.total; }
  get short() { return r2(Math.max(0, this.owed - this.inTin)); }
  /** money into Jo's pocket, tagged */
  earn(n, tag) { this.pocket.add(n, tag); this.entries.push({ n: r2(n), tag, where: 'pocket' }); return n; }
  /** money out of her pocket (a purchase, a bounty paid): false if she hasn't enough */
  spend(n, why = 'spent') { const t = this.pocket.take(n); if (!t) return false; this.entries.push({ n: -r2(n), tag: why, where: 'pocket' }); return true; }
  /** as much as she has, up to n (a surrender's bounty): returns what was paid */
  spendUpTo(n, why) { const k = Math.min(n, this.purse); this.spend(k, why); return r2(k); }
  /** into the tin from her pocket: the lots go in with their tags */
  contribute(n) { const t = this.pocket.take(n); if (!t) return false; for (const l of t) this.tin.add(l.n, l.tag); this.entries.push({ n: r2(n), tag: 'contribute', where: 'tin' }); return true; }
  /** into the tin directly (Sid's sales of meat and pelts) */
  toTin(n, tag) { this.tin.add(n, tag); this.entries.push({ n: r2(n), tag, where: 'tin' }); }
  /** an upgrade bought from the tin: false if there isn't enough */
  fromTin(n, why) { const t = this.tin.take(n); if (!t) return false; this.entries.push({ n: -r2(n), tag: why, where: 'tin' }); return true; }
  /** the ending's reading: the largest share of the tin */
  verdict() { const s = this.tin.shares(); return Object.entries(s).sort((a, b) => b[1] - a[1])[0][0]; }
  state() { return { pocket: this.pocket.lots, tin: this.tin.lots, entries: this.entries.slice(-200) }; }
}
