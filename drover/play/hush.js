// Hush (S4): Jo's word for the calm in which she slows the world to aim. Press it while aiming (and holding nerve): in
// single player time runs at 0.35 and the Nerve ring drains 22 a second (real time); rank 1 paints every target the
// reticle sweeps over (up to six), rank 2 paints by hand (each press of fire), rank 3 shows the fatal zones (head and
// heart) on what is painted. Press it again, or run out of nerve, and every painted shot is fired, one after another.
// In multiplayer (couch co-op, every session and bot mode) time never slows: Hush steadies the aim (spread × 0.25) and
// paints by sweep, draining 30 a second.
export const HUSH = { slow: .35, drain: 22, drainMp: 30, max: 6, gap: .12 };
export class Hush {
  constructor(r, rank = 1) { this.r = r; this.rank = rank; this.on = false; this.paints = []; this.queue = null; this.gapT = 0; }
  /** one step: dtReal (real seconds), c = { hush (pressed), fire (pressed), aim (held) }, ctx = { mp, aimHit (the
   *  reticle's trace this step), fireAt(paint) (shoots one painted target), setSlow(k) } */
  step(dtReal, c, ctx) {
    const r = this.r, nerve = r.reserves.ring.nerve;
    if (this.queue) {   // the painted shots, one after another
      this.gapT -= dtReal;
      if (this.gapT <= 0 && this.queue.length) { const p = this.queue.shift(); if (p.who.alive !== false) ctx.fireAt(p); this.gapT = HUSH.gap; }
      if (!this.queue.length && this.gapT <= 0) { this.queue = null; ctx.setSlow(1); }
      return;
    }
    if (!this.on) {
      if (c.hush && c.aim && nerve > 10 && this.rank >= 1 && r.drawn) { this.on = true; this.paints = []; if (!ctx.mp) ctx.setSlow(HUSH.slow); return 'on'; }
      return;
    }
    r.reserves.spend('nerve', (ctx.mp ? HUSH.drainMp : HUSH.drain) * dtReal);
    const h = ctx.aimHit, can = this.paints.length < HUSH.max && h && h.who && h.who.alive !== false && h.shape && h.shape.part === 'person';
    if (can && (this.rank === 1 || ctx.mp ? true : false) && !this.paints.some(p => p.who === h.who)) this.paints.push(this.paint(h));
    if (can && this.rank >= 2 && !ctx.mp && c.fire) this.paints.push(this.paint(h));
    if (c.hush || r.reserves.ring.nerve <= 0 || !c.aim) return this.release(ctx);
  }
  paint(h) { const zoneZ = h.p[2] - h.who.z; return { who: h.who, zone: this.rank >= 3 ? 'head' : h.zone, dz: zoneZ }; }
  release(ctx) { this.on = false; if (this.paints.length) { this.queue = this.paints.slice(); this.gapT = 0; } else ctx.setSlow(1); this.paints = []; return 'off'; }
}
