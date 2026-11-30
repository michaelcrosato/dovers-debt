// The weapon wheel (S3, S14): hold Tab / L1 and point (the mouse or the right stick) at a weapon; let go to take it. By
// touch WEAPON opens it and a tap on a weapon takes it.
// In single player the world slows to 0.3 while it is open; in multiplayer it runs on. HTML over the canvas, words
// from the lines, each entry with what it has loaded and carried.
import { E, T } from '../core.js';
import { el, setText } from './hud.js';
export class Wheel {
  constructor(parent) { this.el = el('div', 'dd-wheel', parent); this.el.hidden = true; this.items = []; this.sel = -1; this.acc = [0, 0]; }
  /** open with entries [{ id, name, sub }] */
  open(entries, cur) {
    this.el.hidden = false; this.entries = entries; this.acc = [0, 0]; this.tapped = false;
    this.sel = Math.max(0, entries.findIndex(e => e.id === cur));
    this.el.replaceChildren(...entries.map((e, i) => { const a = (i / entries.length) * Math.PI * 2 - Math.PI / 2, d = el('div', 'dd-wedge'); d.style.left = (50 + Math.cos(a) * 36) + '%'; d.style.top = (50 + Math.sin(a) * 36) + '%'; setText(el('b', '', d), e.name); setText(el('small', '', d), e.sub || ''); let at = null; d.addEventListener('pointerdown', ev => { at = [ev.clientX, ev.clientY]; }); d.addEventListener('pointerup', ev => { if (at && Math.hypot(ev.clientX - at[0], ev.clientY - at[1]) < 12) { this.sel = i; this.mark(); this.tapped = true; } at = null; }); return d; }));   // (a tap or a click on a weapon takes it, as it lifts where it pressed: play/player.js)
    this.mark();
  }
  /** by touch a flick across the open wheel takes the weapon that way (input.swipeOn: a finger's, never the mouse's) */
  flicks(I) { if (this._fl) return; this._fl = true; I.swipeOn(this.el, dir => { if (!this.entries) return; this.point(null, { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir]); this.tapped = true; }); }
  /** point: a mouse move [dx, dy] or a stick [x, y] (pushed past a third) */
  point(mouse, stick) {
    if (!this.entries) return;
    let v = null;
    if (stick && Math.hypot(stick[0], stick[1]) > .35) v = stick;
    else if (mouse && (mouse[0] || mouse[1])) { this.acc[0] = (this.acc[0] + mouse[0]) * .9; this.acc[1] = (this.acc[1] + mouse[1]) * .9; if (Math.hypot(this.acc[0], this.acc[1]) > 25) v = this.acc; }
    if (!v) return;
    const a = Math.atan2(v[1], v[0]) + Math.PI / 2, n = this.entries.length;
    this.sel = ((Math.round(a / (Math.PI * 2) * n) % n) + n) % n; this.mark();
  }
  /** step the choice round the wheel by k (the movement keys or the d-pad: a wheel chosen without a mouse) */
  turn(k) { const n = this.items.length || (this.entries ? this.entries.length : 0); if (!n) return; this.sel = ((this.sel + k) % n + n) % n; this.mark(); }
  mark() { [...this.el.children].forEach((d, i) => d.classList.toggle('on', i === this.sel)); }
  /** close: returns the chosen entry's id */
  close() { this.el.hidden = true; const e = this.entries && this.entries[this.sel]; this.entries = null; return e ? e.id : null; }
  get isOpen() { return !this.el.hidden; }
}
