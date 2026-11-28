// Encounters on the road (S13), pure: the director's rules and what each outcome pays (notes/design.md S13, decision
// 053). One roll per 90 s of riding on or within 60 m of a road, a 25% chance, never within 120 m of the town, the camp,
// the Notch, the line camp or the windmill, each kind once a day. Six kinds, each with three ways out: help, exploit,
// and leave (or fight).
export const KINDS = ['stranded', 'ambush', 'snakebite', 'prisoner', 'dog', 'hunter'];
export const ROLL_S = 90, CHANCE = .25, ROAD_M = 60, CLEAR_M = 120;
export const NO_GO = { town: [1240, 1040], camp: [680, 1250], notch: [1640, 430], linecamp: [1180, 1620], windmill: [1540, 1420] };
/** the outcomes: money (n dollars, its ledger tag), the Standing deed, what it takes from the satchel, a crime */
export const OUTCOMES = {
  stranded: { help: { takes: ['horse_tonic', 'health_tonic'], deed: 'helpStranger', later: { n: 5, tag: 'work' } }, exploit: { n: 6, tag: 'found', deed: 'robStranger', crime: 'robbery' }, leave: {} },
  ambush: { fight: { deed: null }, pay: { pays: 5 }, escape: {} },
  snakebite: { help: { takes: ['health_tonic'], deed: 'helpStranger', n: 3, tag: 'work' }, exploit: { takes: ['health_tonic'], n: 8, tag: 'found' }, leave: {} },
  prisoner: { help: { deed: 'helpStranger', n: 5, tag: 'bounty' }, exploit: { n: 10, tag: 'found', deed: 'assault' }, leave: {} },
  dog: { help: { deed: 'returnDog', n: 4, tag: 'work' }, exploit: { n: 8, tag: 'found', deed: 'robStranger' }, leave: {} },
  hunter: { help: { deed: 'helpStranger', meat: 2 }, exploit: { pelt: 2, deed: 'robStranger' }, leave: {} }
};
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export class Director {
  constructor(seed = 11) { this.ridden = 0; this.done = {}; this.seed = seed; this.r = rng(seed); this.rolls = 0; }
  /** a step of play: dt seconds; o = { riding, roadM (metres to the nearest road), m, n (metres), day, busy (an encounter
   *  under way) }. Returns the kind to start, or null */
  step(dt, o) {
    if (!o.riding || o.busy || o.roadM > ROAD_M) return null;
    this.ridden += dt; if (this.ridden < ROLL_S) return null;
    this.ridden -= ROLL_S;
    if (Object.values(NO_GO).some(([pm, pn]) => Math.hypot(o.m - pm, o.n - pn) < CLEAR_M)) return null;
    this.rolls++; if (this.r() >= CHANCE) return null;
    const left = KINDS.filter(k => this.done[k] !== o.day); if (!left.length) return null;
    const k = left[Math.floor(this.r() * left.length)]; this.done[k] = o.day; return k;
  }
  state() { return { ridden: this.ridden, done: { ...this.done }, rolls: this.rolls }; }
  load(s) { if (s) { this.ridden = s.ridden || 0; this.done = { ...(s.done || {}) }; this.rolls = s.rolls || 0; this.r = rng(this.seed + this.rolls * 7919); } return this; }
}
