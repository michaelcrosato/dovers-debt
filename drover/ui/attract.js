// The attract mode (a kiosk's demo): after ATTRACT.idle seconds at the title with no input, a round of one of the modes
// plays itself, bots only, under the cinematic camera, letterboxed, with the mode's name and "press any key or
// button"; ATTRACT.demo seconds on (or at the round's end) it goes back to the title, and the next idle plays the next
// mode. Any key, button, click, touch, wheel, mouse move or stick goes back to the title at once, and that input does
// nothing else. The clock is the scenes' own steps (it stops while the game is paused or a menu is open).
export const ATTRACT = { idle: 15, demo: 45, order: ['mail', 'showdown', 'posse', 'bounty'] };

export class Attract {
  /** first: the mode the first demo plays (the Story's own round, Bounty Board), then the rest in ATTRACT.order */
  constructor(game, first) {
    this.game = game; this.idle = 0; this.poked = false; this.mouseT = null; this.stale = new Set();
    this.queue = [first, ...ATTRACT.order.filter(m => m !== first)]; this.k = 0;
    // (the page's own events as well as the engine's: the title is an HTML menu over the canvas, whose pointer events
    //  never reach the engine's mouse, and a key the controls do not use is still a key)
    const poke = () => { this.poked = true; }, o = { passive: true, capture: true };
    if (typeof addEventListener === 'function') {
      for (const ev of ['keydown', 'pointerdown', 'wheel', 'touchstart']) addEventListener(ev, poke, o);
      addEventListener('pointermove', e => { if (Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0) > 1) poke(); }, o);
    }
  }
  /** any input since the last step: the page's events, a key or button pressed or held (not one held since arm() until it
   *  is let go), a click, the mouse moved, a stick */
  input() {
    const I = this.game.input, moved = this.mouseT !== null && I.mouse.t !== this.mouseT; this.mouseT = I.mouse.t;
    for (const k of this.stale) if (!I.held.has(k)) this.stale.delete(k);
    const held = I.held.size > this.stale.size;
    const any = this.poked || I.anyPressed() || held || !!I.clicked() || moved || Math.hypot(I.padMove[0], I.padMove[1]) > 0 || !!I.padAim;
    this.poked = false; return any;
  }
  /** a demo begins: the input that chose it is spent. (The title freezes while it fades out, so a tap's touch, a click's
   *  press or the mouse's last move could be left over for the demo's first step, which took it as input and ended at
   *  once: a demo chosen by a tap on a phone, now and then) */
  arm() { const I = this.game.input; this.poked = false; this.mouseT = I.mouse.t; this.stale = new Set(I.held); I.consumeAll(); }
  /** each step at the title: the mode a demo now plays (it has stood idle long enough), else null */
  title(dt) {
    if (this.input()) { this.idle = 0; return null; }
    this.idle += dt; if (this.idle < ATTRACT.idle) return null;
    this.idle = 0; return this.next();
  }
  /** the next mode a demo plays (the title's "Watch a demo" asks for one too) */
  next() { const m = this.queue[this.k % this.queue.length]; this.k++; return m; }
  /** back at the title: its idle clock from zero, the input that woke it spent */
  reset() { this.idle = 0; this.arm(); }
}
