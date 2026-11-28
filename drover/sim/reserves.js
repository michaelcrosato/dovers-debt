// Reserves (S5): rings over cores, for a person (health, wind, nerve) and a horse (health, wind). Pure: no engine.
// A ring (0–100) is what is spent and refilled moment to moment; its core (0–100) sets how fast and how far it refills,
// drains slowly with the hours, and is fed by food, tonics and sleep (notes/design.md S5).
export const FOODS = {
  beans: { health: 20 }, jerky: { wind: 15 }, coffee: { nerve: 25 }, apple: { health: 8, wind: 6 }, stew: { health: 40, wind: 40, nerve: 40 },
  meat: { health: 25, wind: 10 }, sage_meat: { health: 30, wind: 10 }, mint_meat: { health: 25, wind: 15 }, oats: { horse: { health: 20, wind: 25 } }
};
export const TONICS = { health_tonic: 'health', wind_tonic: 'wind', nerve_tonic: 'nerve', horse_tonic: 'horse' };
const DRAIN = { health: 1, wind: 1.5, nerve: 1 };   // core points per game hour
export class Reserves {
  constructor(kinds = ['health', 'wind', 'nerve'], o = {}) {
    this.kinds = kinds; this.ring = {}; this.core = {}; this.extra = {};
    for (const k of kinds) { this.ring[k] = o[k] ?? 100; this.core[k] = o.core?.[k] ?? 100; this.extra[k] = 0; }
  }
  /** the most a ring holds: 100, plus a tonic's fortification */
  max(k) { return 100 + this.extra[k]; }
  /** spend from a ring (returns what was spent) */
  spend(k, n) { const had = this.ring[k]; this.ring[k] = Math.max(0, had - n); return had - this.ring[k]; }
  /** time passing: rings refill toward their cores' level (a low core refills at a quarter speed); cores drain by the
   *  game hours (hours: game hours elapsed); fortification fades over two game hours */
  tick(dt, hours, { resting = false } = {}) {
    for (const k of this.kinds) {
      const c = this.core[k], rate = (k === 'health' ? 2.2 : k === 'wind' ? 14 : 3) * (c < 15 ? .25 : 1) * (resting ? 1.6 : 1), cap = 100 * (.45 + .55 * c / 100);
      if (this.ring[k] < cap) this.ring[k] = Math.min(cap, this.ring[k] + rate * dt);
      this.core[k] = Math.max(0, c - (DRAIN[k] || 1) * hours);
      if (this.extra[k] > 0) { this.extra[k] = Math.max(0, this.extra[k] - 10 * hours); if (this.ring[k] > this.max(k)) this.ring[k] = this.max(k); }
    }
  }
  /** eat: a food's core points */
  eat(food) { const f = FOODS[food] || {}; for (const [k, v] of Object.entries(f)) if (k in this.core) this.core[k] = Math.min(100, this.core[k] + v); return f; }
  /** a tonic: its ring full at once and fortified 20 above */
  tonic(k) { if (!(k in this.ring)) return false; this.extra[k] = 20; this.ring[k] = this.max(k); return true; }
  /** sleep: every core full, every ring full */
  sleep() { for (const k of this.kinds) { this.core[k] = 100; this.ring[k] = 100; } }
  state() { return { ring: { ...this.ring }, core: { ...this.core }, extra: { ...this.extra } }; }
  load(s) { if (!s) return; Object.assign(this.ring, s.ring); Object.assign(this.core, s.core); Object.assign(this.extra, s.extra || {}); }
}
