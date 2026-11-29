// The title (outside a session): the basin at golden hour behind an HTML menu, the Story first and focused
// (notes/design.md §6). Keys, the d-pad, the stick, a click or a tap move
// and pick; every word is a line. A phone or a tablet plays it too, by touch (ui/touch.js).
import { E, T, VERSION } from '../core.js';
import { el, setText } from './hud.js';
import { Panel } from './panel.js';

const ENTRIES = [
  { id: 'story', line: 'menu.story' }, { id: 'load', line: 'menu.load' }, { id: 'couch', line: 'menu.couch' },
  { id: 'mail', line: 'menu.mail' }, { id: 'posse', line: 'menu.posse' },
  { id: 'showdown', line: 'menu.showdown' }, { id: 'demo', line: 'menu.demo' }, { id: 'settings', line: 'menu.settings' }, { id: 'credits', line: 'menu.credits' }
];
export class Title {
  constructor(game, onPick) {
    this.game = game; this.onPick = onPick;
    const s = this.el = el('div', 'dd-screen', document.getElementById('ui')); s.dir = E.lang.dir || 'ltr'; s.hidden = true;
    const col = el('div', 'col', s);
    setText(el('div', 'dd-title', col), T('title.name'));
    setText(el('div', 'dd-tag', col), T('title.tagline'));
    const menu = this.menu = el('div', 'dd-menu', col);
    this.items = ENTRIES.map((e, i) => {
      const b = el('button', '', menu); b.type = 'button';
      setText(el('span', '', b), T(e.line));
      b.addEventListener('click', () => { this.i = i; this.pick(); });
      b.addEventListener('mouseenter', () => { this.i = i; this.mark(); });
      return { ...e, b };
    });
    this.foot = el('div', 'dd-foot', col);
    this.i = 0;
  }
  show(on) { this.el.hidden = !on; if (on) { this.mark(); setText(this.foot, T('title.foot', { version: VERSION })); } }
  mark() { this.items.forEach((e, k) => e.b.classList.toggle('on', k === this.i)); }
  pick() { const e = this.items[this.i]; if (!e) return; if (e.id === 'credits') this.credits(); else this.onPick(e.id); }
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
    const step = d => { this.i = (this.i + d + n) % n; this.mark(); this.game.audio.sfx('select'); };
    if (I.pressed('down')) step(1);
    if (I.pressed('up')) step(-1);
    if (I.pressed('confirm') || I.pressed('start')) { I.consumeAll(); this.game.audio.sfx('confirm'); this.pick(); }
  }
}
