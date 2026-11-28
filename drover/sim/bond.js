// The horse's bond (S2): points earned by riding and care, four levels and what each unlocks, the cooldowns that keep
// care from being farmed, and the bravery that grows with it. Pure: no engine. (notes/design.md S2, decision 013)
export const LEVELS = [0, 60, 160, 320];       // points for bond levels 1, 2, 3, 4
export const CARE = { brush: { pts: 15, cool: 2 }, feed: { pts: 20, cool: 2 }, pat: { pts: 5, cool: 1 }, calm: { pts: 8, cool: 0 } };   // cool: game hours
export const RIDE_PER = 30;                     // metres ridden for a point
export const SPOOK = [0, .6, .3, .15, .05];     // chance a fright throws the horse into a spook, by level
export function levelOf(points) { let l = 1; for (let i = 1; i < LEVELS.length; i++) if (points >= LEVELS[i]) l = i + 1; return l; }
/** what a level allows: rear (2), skid stop and turn (3), drift (4); crossing deep water freely (3) */
export function can(points, move) { const l = levelOf(points); return ({ rear: 2, skid: 3, drift: 4, ford: 3 })[move] <= l; }
/** the share of the way to the next level (1 at level 4) */
export function progressOf(points) { const l = levelOf(points); if (l >= 4) return 1; return (points - LEVELS[l - 1]) / (LEVELS[l] - LEVELS[l - 1]); }
export class Bond {
  constructor(points = 0) { this.points = points; this.last = {}; this.rideM = 0; }
  get level() { return levelOf(this.points); }
  /** care given at game hour h: points if its cooldown has passed (returns points gained, 0 if too soon) */
  care(kind, h) {
    const c = CARE[kind]; if (!c) return 0;
    if (this.last[kind] !== undefined && h - this.last[kind] < c.cool) return 0;
    this.last[kind] = h; const before = this.level; this.points += c.pts; return { pts: c.pts, up: this.level > before };
  }
  /** metres ridden (without running the horse to empty: wind > 0) */
  ride(metres, windOk = true) { if (!windOk) return 0; this.rideM += metres; let n = 0; while (this.rideM >= RIDE_PER) { this.rideM -= RIDE_PER; this.points++; n++; } return n; }
  spookChance() { return SPOOK[this.level]; }
  state() { return { points: this.points, last: { ...this.last }, rideM: this.rideM }; }
  load(s) { if (!s) return; this.points = s.points; this.last = { ...(s.last || {}) }; this.rideM = s.rideM || 0; }
}
