// A DualSense's extras, through the engine's dualsense module (over WebHID, or inside 52in1 the hub's own channel, each
// only while the player allows it): the light bar and R2 as drover/sim/pad.js says. Extras only: the game plays the same
// on any controller and on the keys. Set when they change, not each step; with no player (the title, a demo, the lab)
// they let go: the triggers free, the light bar back to the hub's glow (or blue on a page of its own).
import { E } from '../core.js';
import { lightOf, triggerOf } from '../sim/pad.js';
export class PadExtras {
  constructor(game) { this.ds = E.DualSense ? E.DualSense.attach(game, { light: true, triggers: true }) : null; this.t = 0; this.light = undefined; this.trig = undefined; }
  /** each frame: the local player's state { hp (0..1), wanted, hush, aiming, weapon }, or null */
  step(dt, s) {
    const ds = this.ds; if (!ds) return;
    if (!s) { if (this.light !== null) { ds.clear(); this.light = null; this.trig = 'null'; } return; }
    this.t += dt;
    const l = lightOf(s, this.t), r = triggerOf(s), rk = JSON.stringify(r);
    if (l !== this.light) { this.light = l; ds.light(l); }
    if (rk !== this.trig) { this.trig = rk; ds.trigger('right', r); }
  }
}
