// The clock and the weather (S12): a day of 20 minutes (a game hour is 50 game seconds), its phases (dawn, day, golden
// hour, dusk, night), and rain: on a day's seeded roll, at most one spell (1.5 to 4 hours, easing in and out over half
// an hour). Sleep jumps to a chosen hour. Pure: no engine; the sky (world/sky.js) and the town's schedules read it.
export const HOUR = 50, DAY = 24 * HOUR;
/** the phases by the hour they begin */
export const PHASES = [[0, 'night'], [5, 'dawn'], [7, 'day'], [17, 'golden'], [19, 'dusk'], [20.5, 'night']];
export const SUNRISE = 6, SUNSET = 19.5;
export function phaseOf(h) { let p = 'night'; for (const [at, name] of PHASES) if (h >= at) p = name; return p; }
/** a small seeded hash: (a, b) -> 0..1 */
export function hash01(a, b = 0) { let x = (a * 374761393 + b * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; x ^= x >>> 16; return (x >>> 0) / 4294967296; }
/** a day's rain spell, or null: { from, to } in hours of that day (35% of days) */
export function rainSpell(seed, day) {
  if (hash01(seed, day * 3 + 1) >= .35) return null;
  const from = 6 + hash01(seed, day * 3 + 2) * 13, len = 1.5 + hash01(seed, day * 3 + 3) * 2.5;
  return { from, to: from + len };
}
export class Clock {
  constructor({ hour = 8, day = 1, seed = 1 } = {}) { this.t = ((day - 1) * 24 + hour) * HOUR; this.seed = seed; this.rainOverride = null; }
  /** dt game seconds */
  step(dt) { this.t += dt; }
  get day() { return Math.floor(this.t / DAY) + 1; }
  /** the hour of the day, 0..24 (fractional) */
  get hour() { return (this.t % DAY) / HOUR; }
  get phase() { return phaseOf(this.hour); }
  /** "HH:MM" */
  get hhmm() { const h = this.hour, m = Math.floor((h % 1) * 60); return String(Math.floor(h)).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
  /** daylight 0..1: the sun's height share (0 below the horizon) */
  get light() { const h = this.hour; return h <= SUNRISE || h >= SUNSET ? 0 : Math.sin(Math.PI * (h - SUNRISE) / (SUNSET - SUNRISE)); }
  /** sleep: on to the next time the clock shows hour h (at least an hour away); returns the hours slept */
  sleepTo(h) { let dh = (h - this.hour + 24) % 24; if (dh < 1) dh += 24; this.t += dh * HOUR; return dh; }
  /** jump the clock to hour h today (or tomorrow, if that hour has passed), as a cell's night does */
  setNext(h) { return this.sleepTo(h); }
  /** how hard it rains now, 0..1 (a spell eases in and out over half an hour) */
  get rain() {
    if (this.rainOverride !== null) return this.rainOverride;
    const s = rainSpell(this.seed, this.day), h = this.hour; if (!s) return 0;
    const ramp = x => Math.max(0, Math.min(1, x / .5));
    return Math.min(ramp(h - s.from), ramp(s.to - h));
  }
  state() { return { t: this.t, seed: this.seed }; }
  load(o) { if (o) { this.t = o.t; this.seed = o.seed ?? this.seed; } return this; }
}
