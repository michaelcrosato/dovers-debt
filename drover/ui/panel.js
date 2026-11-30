// A one-screen list panel in HTML over the game (S11 shops, the satchel, the ledger): a title, one or two columns of
// rows (a label, a note such as a price or a count, greyed when not possible), a line of key hints at the foot. Pad and
// keys: up/down move, left/right change column, confirm acts, cancel closes; a mouse click acts on a row. Every word is
// a line (Languages v1); the caller re-fills it after each act (rows change: a price, a count).
import { E, T } from '../core.js';
import { el, setText } from './hud.js';
export class Panel {
  /** o: { title, cols: [{ head, rows: [{ label, note, off, act }] }], foot: [[action, line]], onClose } */
  constructor(game, input, o) {
    this.game = game; this.I = input; this.o = o; this.col = 0; this.row = 0; this.open = true;
    const r = this.el = el('div', 'dd-panel', document.getElementById('ui')); r.dir = E.lang.dir || 'ltr';
    this.head = el('div', 'dd-panel-title', r); this.body = el('div', 'dd-panel-cols', r); this.foot = el('div', 'dd-panel-foot', r); this.msg = el('div', 'dd-panel-msg', r);
    // by touch a flick across it closes it (down too, where it has nothing to scroll), and a press that strayed 12 px is no tap
    input.swipeOn(r, dir => { const b = this.body; if (dir === 'left' || dir === 'right' || (dir === 'down' && r.scrollTop <= 0 && b.scrollTop <= 0 && b.scrollHeight <= b.clientHeight + 2 && r.scrollHeight <= r.clientHeight + 2)) this.close(); });
    r.addEventListener('pointerdown', e => { this._p0 = [e.clientX, e.clientY]; this._moved = false; }, true); r.addEventListener('pointermove', e => { if (this._p0 && Math.hypot(e.clientX - this._p0[0], e.clientY - this._p0[1]) > 12) this._moved = true; }, true);
    this.body.addEventListener('scroll', () => this.edges(), { passive: true });
    this.fill(o);
  }
  /** (re)fill from o (keeps the cursor where it can) */
  fill(o) {
    this.o = o; setText(this.head, o.title); this.body.textContent = ''; this.rowEls = []; if (o.art) this.body.appendChild(o.art);   // (a picture beside the rows: the map)
    o.cols.forEach((c, ci) => {
      const col = el('div', 'dd-panel-col', this.body); setText(el('div', 'dd-panel-head', col), c.head); const els = [];
      if (!c.rows.length) setText(el('div', 'dd-panel-empty', col), T('panel.empty'));
      c.rows.forEach((rw, ri) => { const e = el('div', 'dd-panel-row' + (rw.off ? ' off' : ''), col); setText(el('span', '', e), rw.label); setText(el('b', '', e), rw.note || ''); e.addEventListener('click', () => { if (this._moved) return; this.col = ci; this.row = ri; this.act(); }); els.push(e); });
      this.rowEls.push(els);
    });
    this.foot.textContent = ''; for (const [a, line] of o.foot || []) { const f = el('span', 'act', this.foot); setText(el('kbd', '', f), this.I.label(a)); setText(el('span', '', f), T(line));
      f.setAttribute('role', 'button'); f.addEventListener('click', () => { if (this._moved) return; if (a === 'confirm') this.act(); else this.close(); }); }   // (a click or a tap on a hint does what its key does: the panel closes by touch and mouse too)
    this.clampCursor(); this.mark();
  }
  clampCursor() { const n = this.o.cols.length; this.col = Math.max(0, Math.min(n - 1, this.col)); for (let k = 0; k < n && !this.o.cols[this.col].rows.length; k++) this.col = (this.col + 1) % n; const rows = this.o.cols[this.col].rows; this.row = Math.max(0, Math.min(rows.length - 1, this.row)); }
  mark() { this.rowEls.forEach((els, ci) => els.forEach((e, ri) => e.classList.toggle('on', ci === this.col && ri === this.row))); this.follow(); }
  /** the cursor's row kept in view where the list scrolls (by touch its rows; on a short desktop the panel, under its foot) */
  follow() {
    const on = this.rowEls[this.col] && this.rowEls[this.col][this.row], b = this.body, sc = b.scrollHeight > b.clientHeight + 1 ? b : this.el;
    if (on && sc.scrollHeight > sc.clientHeight + 1) {
      const a = on.getBoundingClientRect(), v = sc.getBoundingClientRect(), f = sc === this.el && getComputedStyle(this.foot).position === 'sticky' ? this.foot.getBoundingClientRect().top : v.bottom, top = sc === b ? v.top : this.head.getBoundingClientRect().bottom, pad = 6;
      if (a.top < top + pad && a.bottom - a.top < f - top) sc.scrollTop -= top + pad - a.top; else if (a.bottom > f - pad) sc.scrollTop += a.bottom - (f - pad);
    }
    this.edges();
  }
  /** the rows' edges fade where more of the list scrolls past them, so a row cut at the edge reads as more to come */
  edges() { const b = this.body, more = b.scrollHeight > b.clientHeight + 1; b.classList.toggle('fade-t', more && b.scrollTop > 1); b.classList.toggle('fade-b', more && b.scrollTop + b.clientHeight < b.scrollHeight - 1); }
  /** a message under the columns for a moment (not enough money, full) */
  say(line, vals) { setText(this.msg, line ? T(line, vals) : ''); this.msgT = 2.5; }
  act() { const rw = this.o.cols[this.col] && this.o.cols[this.col].rows[this.row]; if (rw && rw.act) rw.act(); }
  /** one step of input (the game's own actions): returns false once closed */
  step(dt) {
    if (!this.open) return false; const I = this.I;
    if (!this.live) { this.live = true; return true; }   // (the press that opened it is not read again: the satchel key would shut it, d-pad left would move it)
    if (this.msgT > 0 && (this.msgT -= dt) <= 0) setText(this.msg, '');
    this.edges();   // (its rows may grow after it opens: a journal's words laid out late)
    const A = this.game.audio, mv = () => A && A.sfx('select');   // (the cursor and the choice heard: the engine's own interface sounds)
    if (I.pressed('up')) { this.row--; this.clampCursor(); this.mark(); mv(); }
    if (I.pressed('down')) { this.row++; this.clampCursor(); this.mark(); mv(); }
    if (I.pressed('left')) { this.col--; this.clampCursor(); this.mark(); mv(); }
    if (I.pressed('right')) { this.col++; this.clampCursor(); this.mark(); mv(); }
    if (I.pressed('confirm')) { if (A) A.sfx('confirm'); this.act(); }
    if (I.pressed('cancel') || I.pressed('satchel') && this.o.satchel || I.pressed('map') && this.o.art || this.o.toggle && I.pressed(this.o.toggle)) this.close();   // (the key that opened it shuts it)
    return this.open;
  }
  close() { if (!this.open) return; this.open = false; this.el.remove(); if (this.o.onClose) this.o.onClose(); }
}
