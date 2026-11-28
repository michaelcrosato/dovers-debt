// The ambience (plan §9): five beds and rain, made from noise with Web Audio filters on the engine's sfx bus (no files):
// wind (always, gusting, stronger up high), insects (a chirring at dusk and night on the grass), the creek (near the
// water), the town (a murmur in the street by day and evening), the fire (crackling, by the camp's) and rain. Each frame
// sets their levels from where the listener is, the hour and the weather.
import { M } from '../core.js';
import { creekDist, height } from '../world/basin.js';

const TOWN = [1240, 1040], FIRE = [680, 1250];
export class Beds {
  constructor(game) { this.game = game; this.made = false; this.g = {}; this.t = 0; this.crackleT = 0; this.levels = {}; }
  make() {
    const A = this.game.audio, ctx = A && A.ctx, bus = A && A.bus && A.bus('sfx'); if (!ctx || !bus) return false;
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = () => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(ctx.currentTime + Math.random() * .5); return s; };
    const filt = (type, f, q = 1) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
    const out = () => { const g = ctx.createGain(); g.gain.value = 0; g.connect(bus); return g; };
    const lfo = (rate, depth, target) => { const o = ctx.createOscillator(), k = ctx.createGain(); o.frequency.value = rate; k.gain.value = depth; o.connect(k); k.connect(target); o.start(); return o; };
    // wind: low noise, its filter swept slowly (gusts)
    { const s = src(), lp = filt('lowpass', 420, .6), g = out(); s.connect(lp); lp.connect(g); lfo(.07, 260, lp.frequency); lfo(.13, 120, lp.frequency); this.g.wind = g; }
    // insects: a narrow high band, pulsed fast (the chirr) and slowly (rising and falling)
    { const s = src(), bp = filt('bandpass', 5200, 9), am = ctx.createGain(); am.gain.value = .5; s.connect(bp); bp.connect(am); lfo(31, .5, am.gain); const g = out(); am.connect(g); this.g.insects = g; }
    // the creek: a mid band that wanders (water over stones)
    { const s = src(), bp = filt('bandpass', 900, 1.4), hp = filt('highpass', 300), g = out(); s.connect(bp); bp.connect(hp); hp.connect(g); lfo(2.7, 260, bp.frequency); lfo(.9, 140, bp.frequency); this.g.creek = g; }
    // the town: a low murmur of voices and wheels
    { const s = src(), lp = filt('lowpass', 520, 2), bp = filt('bandpass', 300, .8), g = out(); s.connect(lp); lp.connect(bp); bp.connect(g); lfo(.4, 120, lp.frequency); this.g.town = g; }
    // the fire: a soft roar under crackles (the crackles: the gain jumped now and then, in step())
    { const s = src(), lp = filt('lowpass', 260), g = out(); s.connect(lp); lp.connect(g); this.g.fire = g; const s2 = src(), hp = filt('highpass', 2400), g2 = out(); s2.connect(hp); hp.connect(g2); this.g.crackle = g2; }
    // rain: a broad hiss
    { const s = src(), hp = filt('highpass', 1300), lp = filt('lowpass', 7000), g = out(); s.connect(hp); hp.connect(lp); lp.connect(g); this.g.rain = g; }
    this.ctx = ctx; this.made = true; return true;
  }
  /** each frame: at = the listener (units), hour, rain (0..1), on = sound wanted (a scene that plays: the Story, a round) */
  step(dt, at, hour, rain, on = true) {
    if (!this.made && !this.make()) return; this.t += dt;
    const m = at.x / M, n = at.y / M, up = height(at.x, at.y) / M, night = hour >= 20 || hour < 5.5, dusk = (hour >= 18.5 && hour < 20) || (hour >= 5 && hour < 6.5);
    const town = Math.max(0, 1 - Math.hypot(m - TOWN[0], n - TOWN[1]) / 160) * (hour >= 6 && hour < 23 ? 1 : .25), fire = Math.max(0, 1 - Math.hypot(m - FIRE[0], n - FIRE[1]) / 22);
    const L = this.levels = on ? {
      wind: .05 + Math.min(.09, Math.max(0, up - 20) * .002) + rain * .05,
      insects: (night ? .03 : dusk ? .022 : .004) * (1 - town) * (1 - rain),
      creek: Math.max(0, 1 - creekDist(m, n) / 45) * .09,
      town: town * .07,
      fire: fire * .08,
      rain: rain * .12
    } : { wind: 0, insects: 0, creek: 0, town: 0, fire: 0, rain: 0 };
    const now = this.ctx.currentTime;
    for (const k of Object.keys(L)) this.g[k].gain.setTargetAtTime(L[k], now, .6);
    // the fire's crackles
    if (L.fire > .005 && (this.crackleT -= dt) <= 0) { this.crackleT = .08 + Math.random() * .5; const g = this.g.crackle.gain; g.cancelScheduledValues(now); g.setValueAtTime(L.fire * (1.5 + Math.random() * 2.5), now); g.setTargetAtTime(0, now + .01, .03); }
  }
}
