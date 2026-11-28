// The title (outside a session): the basin at golden hour behind an HTML menu, the same order in every edition, the
// edition's own mode highlighted and focused (notes/design.md §6). Keys, the d-pad, the stick, a click or a tap move
// and pick; every word is a line. On a device with touch alone (ui/devices.js) the entries that play are shown but
// can't be picked, the notice that the game needs a gamepad, or a keyboard and mouse, stands under the name, and
// "Watch a demo", Settings and Credits are what a tap opens.
import { E, T, EDITION } from '../core.js';
import { el, setText } from './hud.js';
import { Panel } from './panel.js';

const ENTRIES = [
  { id: 'story', line: 'menu.story', edition: 'story', play: true }, { id: 'load', line: 'menu.load', play: true }, { id: 'couch', line: 'menu.couch', play: true },
  { id: 'mail', line: 'menu.mail', edition: 'mail', play: true }, { id: 'posse', line: 'menu.posse', edition: 'posse', play: true },
  { id: 'showdown', line: 'menu.showdown', edition: 'showdown', play: true }, { id: 'demo', line: 'menu.demo' }, { id: 'settings', line: 'menu.settings' }, { id: 'credits', line: 'menu.credits' }
];
export class Title {
  constructor(game, onPick) {
    this.game = game; this.onPick = onPick;
    const s = this.el = el('div', 'dd-screen', document.getElementById('ui')); s.dir = E.lang.dir || 'ltr'; s.hidden = true;
    const col = el('div', 'col', s);
    setText(el('div', 'dd-title', col), T('title.name'));
    setText(el('div', 'dd-tag', col), T('title.tagline'));
    this.needs = el('div', 'dd-needs', col); this.needs.setAttribute('role', 'status'); this.needs.hidden = true;   // (a device with touch alone)
    setText(el('div', 'h', this.needs), T('title.needs')); setText(el('div', 'p', this.needs), T('title.needs_more'));
    const menu = this.menu = el('div', 'dd-menu', col);
    this.items = ENTRIES.map((e, i) => {
      const b = el('button', '', menu); b.type = 'button';
      setText(el('span', '', b), T(e.line));
      if (e.edition === EDITION) { b.classList.add('ed'); setText(el('span', 'mark', b), T('menu.this_edition')); }
      b.addEventListener('click', () => { if (!this.can(i)) { this.needsFlash(); return; } this.i = i; this.pick(); });
      b.addEventListener('mouseenter', () => { if (this.can(i)) { this.i = i; this.mark(); } });
      return { ...e, b };
    });
    this.req = el('div', 'dd-req', col); setText(this.req, T('title.needs'));   // (said to everyone, small: the game plays with these)
    this.foot = el('div', 'dd-foot', col);
    this.i = Math.max(0, this.items.findIndex(e => e.edition === EDITION)); this.viewOnly = false;
  }
  show(on) { this.el.hidden = !on; if (on) { this.mark(); setText(this.foot, T('title.foot', { version: E.version })); } }
  mark() { this.items.forEach((e, k) => e.b.classList.toggle('on', k === this.i)); }
  /** a device with touch alone (or no longer): the entries that play shown but off, the notice up, the focus off them */
  setViewOnly(v) {
    if (v === this.viewOnly) return; this.viewOnly = v; this.needs.hidden = !v; this.req.hidden = v; this.menu.classList.toggle('viewonly', v);   // (what a tap can open listed first)
    for (const e of this.items) if (e.play) { e.b.classList.toggle('off', v); e.b.setAttribute('aria-disabled', v ? 'true' : 'false'); }
    if (v && this.items[this.i].play) this.i = this.items.findIndex(e => e.id === 'demo');
    this.mark();
  }
  /** can entry k be picked here */
  can(k) { const e = this.items[k]; return !!e && !(this.viewOnly && e.play); }
  /** the notice, drawn to the eye: a tap on an entry that plays, on a device with touch alone */
  needsFlash() { const n = this.needs; n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash'); this.game.audio.sfx('select'); }
  pick() { const e = this.items[this.i]; if (!e) return; if (!this.can(this.i)) { this.needsFlash(); return; } if (e.id === 'credits') this.credits(); else this.onPick(e.id); }
  /** who made it and what it is built on (the licences ship beside the page) */
  credits() {
    if (this.panel) return; const row = (a, b) => ({ label: T(a), note: b ? T(b) : '' });
    this.panel = new Panel(this.game, this.game.input, { title: T('credits.title'), cols: [
      { head: T('title.name'), rows: [row('credits.made', ''), row('credits.by', ''), row('credits.original', '')] },
      { head: T('credits.built_on'), rows: [row('credits.engine', 'credits.engine_note'), row('credits.three', 'credits.three_note'), row('credits.rapier', 'credits.rapier_note'), row('credits.licences', '')] }
    ], foot: [['cancel', 'shop.close']], onClose: () => { this.panel = null; this.mark(); } });
  }
  /** each step while shown: the menu keys */
  update() {
    if (this.el.hidden) return;
    if (this.panel) { this.panel.step(1 / 60); return; }   // (the credits over the menu: cancel closes them)
    const I = this.game.input, n = this.items.length;
    const step = d => { let k = this.i; do k = (k + d + n) % n; while (!this.can(k) && k !== this.i); this.i = k; this.mark(); this.game.audio.sfx('select'); };   // (past the entries that can't be picked here)
    if (I.pressed('down')) step(1);
    if (I.pressed('up')) step(-1);
    if (I.pressed('confirm') || I.pressed('start')) { I.consumeAll(); this.game.audio.sfx('confirm'); this.pick(); }
  }
}
