// The law's bookkeeping (S8), pure: which region a place belongs to, what a crime costs, a region's wanted state and
// the bounty on Jo's name. A witnessed crime reported in time makes the region wanted: a search zone (250 m round where
// she was last seen) that she loses by leaving it and staying unseen 30 s. A bounty is paid at the marshal's post
// counter, or by surrendering (the night in the cell skipped). Masked (the bandana), a reported crime still makes the
// region wanted but puts nothing on her name. Lawmen ask her to stop for the lesser crimes and shoot for murder.
export const REGIONS = { town: { at: [1240, 1040], r: 420 }, rim: { at: [1600, 500], r: 520 } };
/** the bounty (dollars) and the law's answer, by crime */
export const CRIMES = {
  assault: { bounty: 5, level: 'stop' }, theft: { bounty: 10, level: 'stop' }, trespass: { bounty: 5, level: 'stop' },
  horseTheft: { bounty: 25, level: 'stop' }, robbery: { bounty: 40, level: 'stop' }, murder: { bounty: 50, level: 'shoot' }, lawman: { bounty: 80, level: 'shoot' }
};
export const ZONE = 250, LOSE_S = 30, REPORT_S = 12, SIGHT = 40;
/** the region (metres), or null in the open country */
export function regionOf(x, y) { for (const [id, R] of Object.entries(REGIONS)) if (Math.hypot(x - R.at[0], y - R.at[1]) < R.r) return id; return null; }
export class Law {
  constructor() { this.bounty = {}; this.wanted = {}; this.log = []; }
  /** a crime reported (witnessed, the witness reached the law): wanted in the region, the bounty unless masked */
  report(kind, region, at, masked) {
    const C = CRIMES[kind]; if (!C || !region) return null;
    const W = this.wanted[region] || (this.wanted[region] = { level: 'stop', at: at.slice(), unseen: 0 });
    if (C.level === 'shoot') W.level = 'shoot'; W.at = at.slice(); W.unseen = 0;
    if (!masked) this.bounty[region] = (this.bounty[region] || 0) + C.bounty;
    this.log.push({ kind, region, masked: !!masked }); return W;
  }
  /** one step for a region's search: seen (by a lawman) at (x, y) or not; returns 'lost' when the search ends */
  search(region, dt, seen, x, y) {
    const W = this.wanted[region]; if (!W) return null;
    if (seen) { W.at = [x, y]; W.unseen = 0; return 'seen'; }
    const out = Math.hypot(x - W.at[0], y - W.at[1]) > ZONE;
    W.unseen = out ? W.unseen + dt : 0;
    if (W.unseen >= LOSE_S) { delete this.wanted[region]; return 'lost'; }
    return 'searching';
  }
  /** a lawman shot at, or a killing in the search: the law now shoots */
  harden(region) { const W = this.wanted[region]; if (W) W.level = 'shoot'; }
  /** pay a region's bounty from a purse (dollars): returns what was paid, or 0 if the purse is short */
  pay(region, purse) { const b = this.bounty[region] || 0; if (!b || purse < b) return 0; this.bounty[region] = 0; delete this.wanted[region]; return b; }
  /** surrender: the bounty paid as far as the purse goes, the search over */
  surrender(region, purse) { const b = Math.min(purse, this.bounty[region] || 0); this.bounty[region] = 0; delete this.wanted[region]; return b; }
  isWanted(region) { return !!(region && this.wanted[region]); }
  state() { return { bounty: this.bounty, wanted: this.wanted }; }
  load(o) { if (o) { this.bounty = o.bounty || {}; this.wanted = o.wanted || {}; } return this; }
}
