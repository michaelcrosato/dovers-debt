// The HUD in HTML over the canvas (Languages v1: text drawn as text, grows and wraps; never innerHTML with a line).
// One Hud per local player; in a split screen each sits over its own viewport. It shows state and holds none: the
// scene passes what to show every frame.
import { E, M, T, dollars } from '../core.js';
export const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
export const setText = (e, s) => { s = s == null ? '' : String(s); if (e.textContent !== s) e.textContent = s; };
const root = () => document.getElementById('ui');
// the vitals' inked icons (drawn here: an ink line under a pale one, as the world's cards are inked)
const INK = '#1b130c', PALE = '#f4ead6';
const shape = (d, fill) => fill ? `<path d="${d}" fill="${PALE}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/>` : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${PALE}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const ICONS = {
  heart: shape('M12 20.5C6.2 16.3 2.8 12.9 2.8 8.8 2.8 5.9 5 3.8 7.5 3.8c1.9 0 3.5 1.1 4.5 2.8 1-1.7 2.6-2.8 4.5-2.8 2.5 0 4.7 2.1 4.7 5 0 4.1-3.4 7.5-9.2 11.7z', true),
  wind: shape('M3.5 8.5h10.5a2.8 2.8 0 1 0-2.8-2.8M3.5 12.5h14a2.8 2.8 0 1 1-2.8 2.8M3.5 16.5h6'),
  eye: shape('M2.5 12c3.4-5.4 15.6-5.4 19 0-3.4 5.4-15.6 5.4-19 0z', true) + `<circle cx="12" cy="12" r="2.6" fill="${INK}"/>`,
  shoe: shape('M6.5 4.5v7a5.5 5.5 0 0 0 11 0v-7') + `<circle cx="7.6" cy="9" r=".9" fill="${INK}"/><circle cx="16.4" cy="9" r=".9" fill="${INK}"/>`,
};
const icon = (g, k) => { const b = el('b', '', g); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`; return b; };
const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return E.lang.num(Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0'); };
const MODE_NAME = { bounty: 'menu.bounty', mail: 'menu.mail', posse: 'menu.posse', showdown: 'menu.showdown' };   // (each mode's name: the title menu's)
export class Hud {
  constructor(game, o = {}) {
    this.game = game; const r = this.el = el('div', 'dd-hud', root());
    r.dir = E.lang.dir || 'ltr'; r.lang = E.lang.code || 'en';
    this.tl = el('div', 'dd-tl', r); this.obj = el('div', 'obj', this.tl); this.sub = el('div', 'sub', this.tl);
    this.tr = el('div', 'dd-tr', r); this.big = el('div', 'big', this.tr); this.small = el('div', 'sub', this.tr);
    this.bl = el('div', 'dd-bl', r); this.radar = el('div', 'dd-radar', this.bl); this.rings = el('div', 'dd-rings', this.bl);
    this.ringEls = [['#e8e0d0', 'heart'], ['#9fd06a', 'wind'], ['#ffb347', 'eye']].map(([c, k]) => { const g = el('div', 'dd-ring', this.rings); g.style.setProperty('--c', c); icon(g, k); return g; });
    this.center = el('div', 'dd-center', r); this.count = el('div', 'dd-count', this.center); this.note = el('div', 'dd-note', this.center);
    this.prompts = el('div', 'dd-prompts', r);
    this.cross = el('div', 'dd-cross dot', r);
    this.bars = el('div', 'dd-bars', r); el('i', '', this.bars); el('i', '', this.bars);   // (the cinematic camera's letterbox)
    this.demo = el('div', 'dd-demo', r); this.demoName = el('div', 'h', this.demo); this.demoTag = el('div', 'tag', this.demo); this.demoPress = el('div', 'p', this.demo); this.demo.hidden = true;   // (the attract mode's)
    this.card = null; this.dots = []; this.view = null;
    this.show(false);
  }
  text(e, s) { setText(e, s); }
  /** the prompts: [{ key, text }] (the player's own key or button, then the verb). By touch they give way to the touch
   *  surface's pills (ui/touch.js; hidden here by ui/page.css) */
  setPrompts(list = []) {
    const key = list.map(p => p.key + '|' + p.text + '|' + (p.hold === undefined ? '' : Math.round(p.hold * 20))).join(';'); if (key === this._pk) return; this._pk = key;
    this.prompts.replaceChildren(...list.map(p => { const d = el('div', 'dd-prompt'); setText(el('kbd', '', d), p.key); setText(el('span', '', d), p.text); if (p.hold !== undefined) { const bar = el('i', 'hold', d); bar.style.width = Math.round(p.hold * 100) + '%'; } return d; }));
  }
  /** a short-lived note (a whistle unheard, a waypoint set; Sign's reading while held): under the objective, or by touch
   *  a toast of its own that a flick takes away (TOUCH-PLAN.md §4.3) */
  noteText(text) {
    const touch = document.body.classList.contains('dd-touch');
    if (!this.toastEl) { this.toastEl = el('div', 'dd-tnote', this.el); this.toastEl.hidden = true; }
    setText(this.sub, touch ? '' : text); setText(this.toastEl, touch ? text : ''); this.toastEl.hidden = !(touch && text);
  }
  /** by touch: what a flick or a tap does here (TOUCH-PLAN.md §4.3, §4.7): o = { input, say(), note() (a flick takes them
   *  away), map(), journal() (a tap on the radar, on the objective) } */
  touchWire(o) {
    if (this._wired) { this._wire = o; return; } this._wired = true; this._wire = o;
    const I = o.input, w = () => this._wire;
    if (!this.sub2) this.subtitle('', ''); if (!this.toastEl) this.noteText('');   // (the boxes a flick takes away, made if this frame has not: never emptied, the frame's words are in them)
    I.swipeOn(this.sub2, () => { if (w().say) w().say(); }); I.swipeOn(this.toastEl, () => { if (w().note) w().note(); });
    this.radar.dataset.tap = 'map'; this.tl.dataset.tap = 'journal';
    const tap = (e2, k) => { let at = null; e2.addEventListener('pointerdown', e => { at = e.pointerType === 'mouse' ? null : [e.clientX, e.clientY]; }); e2.addEventListener('pointerup', e => { if (at && Math.hypot(e.clientX - at[0], e.clientY - at[1]) < 12 && document.body.classList.contains('dd-touch') && w()[k]) w()[k](); at = null; }); };
    tap(this.radar, 'map'); tap(this.tl, 'journal');
  }
  /** by touch: the HUD laid out round the touch surface (L: its layout, or null without its buttons). Upright a band at the
   *  top (the objective, the money under it, the radar at the right under them) and what is said below it; on its side
   *  the objective and the radar at the top left, the money at the top right, what is said between them and the pills.
   *  Off touch nothing is set (the desktop's HUD stands as it always has) */
  touchLayout(L) {
    const on = document.body.classList.contains('dd-touch'); this.el.classList.toggle('touch', on);
    for (const e of [this.radar, this.tl]) e.classList.toggle('dd-tap', on && !!this._wired);   // (tapped only where a tap does something: the Story's)
    const props = ['top', 'left', 'right', 'bottom', 'maxWidth', 'transform'], set = (e, o) => { if (!e) return; for (const k of props) { const v = o[k] === undefined ? '' : typeof o[k] === 'number' ? Math.round(o[k]) + 'px' : o[k]; if (e.style[k] !== v) e.style[k] = v; } };
    const els = [this.tl, this.tr, this.bl, this.sub2, this.toastEl];
    const vis = (e, show) => { if (e && e.style.visibility !== (show ? '' : 'hidden')) e.style.visibility = show ? '' : 'hidden'; };
    const pe = (e, take) => { if (e && e.style.pointerEvents !== (take ? '' : 'none')) e.style.pointerEvents = take ? '' : 'none'; };
    if (!on || this.el.hidden) { this.noteWaits = false; if (this._laid) { this._laid = false; this.el.classList.remove('small'); for (const e of els) if (e) { set(e, {}); vis(e, true); pe(e, true); e.classList.remove('joined'); } } return; }
    this._laid = true;
    // the weapon wheel open: the words said and the note wait under it (on its side they stand where its top weapon is)
    const wheel = !!this.el.querySelector(':scope > .dd-wheel:not([hidden])'); vis(this.sub2, !wheel);
    const B = this.el.getBoundingClientRect(), W = B.width, H = B.height, up = H > W, left = !!(L && L.left), m = 14;
    this.el.classList.toggle('small', !!(L && L.small));   // (the smallest phones, either way: a compact radar block, ui/page.css)
    vis(this.tl, true);
    const R = e => { if (!e || e.hidden || !e.offsetParent) return null; const q = e.getBoundingClientRect(); return { x0: q.left - B.left, y0: q.top - B.top, x1: q.right - B.left, y1: q.bottom - B.top, w: q.width, h: q.height }; };
    const ca = this.game.cornerArea && this.game.cornerArea(), cw = ca ? Math.max(52, W - ca.x0 * W / (this.game.W || W)) : 52;   // (the corner's buttons: the menu, and full screen when it shows)
    set(this.tl, up ? { right: cw + 8 } : {});
    const tl = R(this.tl) || { y1: 8, x1: m };
    let x0, x1, top;   // (where the words said and a note stand)
    if (up) {   // (the money at the right under the objective, the radar at the left: a drawn gun's rounds lengthen the money's box, never the radar's place)
      set(this.bl, { top: tl.y1 + 6, left: m, right: 'auto', bottom: 'auto' });
      const bl0 = R(this.bl) || { x1: m };
      set(this.tr, { top: tl.y1 + 6, right: m, left: 'auto', maxWidth: Math.max(120, W - m - bl0.x1 - 10) });   // (beside the radar, wrapping in the room it leaves)
      const tr = R(this.tr) || { y1: tl.y1 }, bl = R(this.bl) || { y1: tl.y1 };
      x0 = m; x1 = W - m; top = Math.max(tl.y1, tr.y1, bl.y1) + 8;
    } else {   // (the objective and the radar under it at the left, the money at the right; the words said between the radar and the pills)
      set(this.tr, { top: 8, right: cw + 8, left: 'auto' });
      const bt = Math.max(66, tl.y1 + 6);   // (under the objective: its third line on the smallest phones moves it down, still in the top 45%)
      set(this.bl, left ? { top: bt, right: m, left: 'auto', bottom: 'auto' } : { top: bt, left: m, right: 'auto', bottom: 'auto' });
      const bl = R(this.bl) || { x1: m, x0: W - m }, pw = L ? L.pills.w : 0;
      x0 = left ? m + pw + 12 : bl.x1 + 12; x1 = left ? bl.x0 - 12 : W - m - pw - 12; top = Math.max(66, tl.y1 + 8);
    }
    // the words said, and a note under them as one box with them, or in their place; on its side a box alone keeps to its words' width
    const note = !!(this.toastEl && !this.toastEl.hidden && this.toastEl.textContent), join = note && !!this.sub2 && !this.sub2.hidden;
    const span = o => up || join ? { left: x0, right: W - x1, transform: 'none', maxWidth: 'none', bottom: 'auto', ...o } : { left: (x0 + x1) / 2, right: 'auto', transform: 'translateX(-50%)', maxWidth: Math.max(140, x1 - x0), bottom: 'auto', ...o };
    set(this.sub2, span({ top }));
    const sy = R(this.sub2);
    set(this.toastEl, span({ top: sy ? sy.y1 + (join ? 0 : 6) : top }));
    // a note with no room waits, its seconds with it (the scene reads noteWaits), and shows when the words said go: no room
    // is over the main pill, or in the stick's half, where a resting thumb would flick it (the smallest phones, someone speaking)
    const zone = up ? .5 * H : .45 * H, inZone = r => !!r && r.y1 > zone + 1 && (left ? r.x1 > W / 2 + 1 : r.x0 < W / 2 - 1);
    const mp = document.querySelector('#dd-touch .dd-pill.main:not([hidden])'), mq = mp && mp.getBoundingClientRect(), t = R(this.toastEl);
    const over = !!(t && mq && mq.width && t.x0 < mq.right - B.left && t.x1 > mq.left - B.left && t.y1 > mq.top - B.top - 6);   // (above the main pill and too low for it)
    const wait = note && !!t && (over || inZone(t));
    for (const e of [this.sub2, this.toastEl]) if (e) e.classList.toggle('joined', join && !wait);
    pe(this.sub2, !inZone(sy));   // (words said long enough to reach the stick's half let the thumb through there; they go with their time)
    this.noteWaits = wait && !wheel; vis(this.toastEl, !wheel && !wait);
  }
  /** the horse's own rings beside the rider's (health and wind) and its bond level, or none */
  horse(h) {
    if (!this.hr) { this.hr = el('div', 'dd-rings dd-hrings', this.bl); this.hrEls = [['#e8e0d0', 'shoe'], ['#9fd06a', 'wind']].map(([c, k]) => { const g = el('div', 'dd-ring small', this.hr); g.style.setProperty('--c', c); icon(g, k); return g; }); this.bondEl = el('div', 'dd-bond', this.hr); }
    this.hr.hidden = !h; if (!h) return;
    this.hrEls[0].style.setProperty('--v', Math.round(h.hp)); this.hrEls[0].firstChild.style.setProperty('--k', 100);
    this.hrEls[1].style.setProperty('--v', Math.round(h.wind)); this.hrEls[1].firstChild.style.setProperty('--k', 100);
    setText(this.bondEl, '♥'.repeat(h.bond));
  }
  /** the weapon in hand and its rounds (top right, under the money), shown while it is drawn */
  weapon(name, ammo, show) {
    if (!this.wp) { this.wp = el('div', 'dd-weap', this.tr); this.wpN = el('div', '', this.wp); this.wpA = el('div', 'ammo', this.wp); }
    this.wp.hidden = !show; if (show) { setText(this.wpN, name); setText(this.wpA, ammo); }
  }
  /** the reticle: a dot, a ring while aiming (opening with the spread), red over a target */
  aim(on, hot, spread = 1) {
    this.markTick();
    this.cross.className = 'dd-cross' + (on ? '' : ' dot') + (on && hot ? ' hot' : '');
    if (on) { const s = Math.round(14 + Math.min(40, spread * 6)); if (s !== this._cs) { this._cs = s; this.cross.style.width = this.cross.style.height = s + 'px'; this.cross.style.margin = (-s / 2) + 'px'; } } else if (this._cs) { this._cs = 0; this.cross.style.width = this.cross.style.height = this.cross.style.margin = ''; }
  }
  /** the name over whoever is in focus (at [x, y] in this HUD's CSS pixels), or none */
  focusTag(text, at) { if (!this.ft) this.ft = el('div', 'dd-focustag', this.el); const on = !!(text && at); this.ft.hidden = !on; if (!on) return; setText(this.ft, text); this.ft.style.left = Math.round(at[0]) + 'px'; this.ft.style.top = Math.round(at[1]) + 'px'; }
  /** the names over the people the objective is about: [{ text, at }] (CSS pixels), up to four */
  markTags(list) { this.mts = this.mts || []; while (this.mts.length < Math.min(4, list.length)) this.mts.push(el('div', 'dd-focustag dd-marktag', this.el)); this.mts.forEach((d, i) => { const m = list[i]; d.hidden = !m; if (m) { setText(d, m.text); d.style.left = Math.round(m.at[0]) + 'px'; d.style.top = Math.round(m.at[1]) + 'px'; } }); this.unstackTags(); }
  /** names that would cover each other stand one above the other: the one in focus keeps its place, then the nearer to the
   *  screen's foot (the nearer person); a lifted name loses its pointer. Widths are measured when a name's text changes */
  unstackTags() {
    const tags = [this.ft, ...(this.mts || [])].filter(d => d && !d.hidden), placed = [];
    for (const d of tags) { if (d._t !== d.textContent) { d._t = d.textContent; d._w = d.offsetWidth; d._h = d.offsetHeight; } d._y = parseFloat(d.style.top) || 0; }
    const order = tags.slice(0, this.ft && !this.ft.hidden ? 1 : 0).concat(tags.filter(d => d !== this.ft).sort((a, b) => b._y - a._y));
    let boxes = null;   // (the HUD's corners and the pills, measured only when there is a mark to place: a name never covers them)
    for (const d of order) {
      const x = parseFloat(d.style.left) || 0, w = d._w + 4, h = d._h + 2; let y = d._y;
      for (let n = 0; n < 6; n++) { const o = placed.find(q => Math.abs(q.x - x) < (q.w + w) / 2 && y > q.y - q.h && y - h < q.y); if (!o) break; y = o.y - o.h; }   // (a name's box: [x ± w/2, y - h, y])
      if (d !== this.ft) {   // (an objective's name over the HUD or a pill waits: the focus tag alone keeps its place)
        if (!boxes) { const B = this.el.getBoundingClientRect(); boxes = [...this.el.querySelectorAll(':scope > .dd-tl, :scope > .dd-tr, :scope > .dd-bl'), ...document.querySelectorAll('#dd-touch .dd-pill:not([hidden])')].map(e => e.getBoundingClientRect()).filter(q => q.width > 0).map(q => ({ x0: q.left - B.left, y0: q.top - B.top, x1: q.right - B.left, y1: q.bottom - B.top })); }
        if (boxes.some(b => x - w / 2 < b.x1 && x + w / 2 > b.x0 && y - h < b.y1 && y > b.y0)) { d.hidden = true; continue; }
      }
      placed.push({ x, y, w, h }); const lift = y < d._y - .5; if (lift) d.style.top = Math.round(y) + 'px'; d.classList.toggle('lift', lift);
    }
  }
  /** "Saved", small in the corner for 2 s (an autosave) */
  saved() { const e = this.sv || (this.sv = el('div', 'dd-saved', this.el)); setText(e, T('hud.saved')); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  /** a hit marker on the reticle: a white cross, red for a kill */
  hitMark(kill) { const e = this.hm || (this.hm = el('div', 'dd-hitmark', this.el)); e.className = 'dd-hitmark' + (kill ? ' kill' : ''); this.hmAt = this.game.time; this.hmDur = kill ? .45 : .28; this.markTick(); }
  /** the hit marker fades on the game's clock (so it shows the same in a stepped film as in play) */
  markTick() { const e = this.hm; if (!e) return; const u = (this.game.time - this.hmAt) / this.hmDur; const o = u < 0 || u >= 1 ? 0 : 1 - u; e.style.opacity = o.toFixed(2); e.style.transform = 'scale(' + (.75 + u * .45).toFixed(2) + ')'; }
  /** Hush's veil */
  hush(on) { if (!this.hv) { this.hv = el('div', 'dd-hush', this.el); } this.hv.hidden = !on; }
  /** rain over the picture: two layers of streaks drifting down at different speeds, a grey wash; amount 0..1 */
  rain(amount) { if (!this.rn) { this.rn = el('div', 'dd-rain', this.el); el('i', '', this.rn); el('i', '', this.rn); } const o = Math.round(Math.min(1, amount) * 100) / 100; if (o !== this._rain) { this._rain = o; this.rn.style.opacity = o; this.rn.hidden = o <= 0; } }
  /** what someone says: their name and the words, over the prompts (text nodes: Languages v1) */
  subtitle(name, text) { if (!this.sub2) { this.sub2 = el('div', 'dd-say', this.el); this.sayN = el('b', '', this.sub2); this.sayT = el('span', '', this.sub2); } this.sub2.hidden = !text; if (text) { setText(this.sayN, name); setText(this.sayT, text); } }
  /** the law's mark under the money: wanted here, and the bounty on her name */
  wanted(text) { if (!this.wt) this.wt = el('div', 'dd-wanted', this.tr); this.wt.hidden = !text; setText(this.wt, text); }
  /** the letterbox bars of the cinematic camera, sliding in and out */
  letterbox(on) { this.bars.classList.toggle('on', !!on); this.el.classList.toggle('cine', !!on); }
  show(on) { this.el.hidden = !on; if (!on && this.card) { this.card.remove(); this.card = null; } }
  /** where on the screen this HUD sits: a viewport { x, y, w, h } in CSS pixels, or the whole stage */
  place(v) { const s = this.el.style; if (!v) { s.left = s.top = '0'; s.width = s.height = '100%'; } else { s.left = v.x + 'px'; s.top = v.y + 'px'; s.width = v.w + 'px'; s.height = v.h + 'px'; } }
  ring(i, v, core = 100) { const g = this.ringEls[i]; g.style.setProperty('--v', Math.round(v)); g.firstChild.style.setProperty('--k', Math.round(core)); }
  /** the radar: markers [{ x, y, kind }] round the rider, turned with the camera (up = where it looks) */
  radarDots(me, yaw, list, range = 150 * M) {
    while (this.dots.length < list.length + 1) this.dots.push(el('i', '', this.radar));
    const R = (this.radar.clientWidth || 112) / 2 - 2, c = Math.cos(-yaw - Math.PI / 2), s = Math.sin(-yaw - Math.PI / 2);
    const mine = this.dots[0]; mine.className = 'me'; mine.style.left = R + 'px'; mine.style.top = R + 'px'; mine.hidden = false;
    for (let i = 0; i < this.dots.length - 1; i++) {
      const d = this.dots[i + 1], m = list[i]; if (!m) { d.hidden = true; continue; }
      let dx = (m.x - me.x) / range * R, dy = (m.y - me.y) / range * R; const rx = dx * c - dy * s, ry = dx * s + dy * c, l = Math.hypot(rx, ry), k = l > R - 5 ? (R - 5) / l : 1;
      d.hidden = false; d.className = m.kind; d.style.left = (R + rx * k) + 'px'; d.style.top = (R + ry * k) + 'px';
    }
  }
  /** the stage's HUD: objective, score and clock, radar, the countdown, results outside a session */
  render(st) {
    if (this.el.hidden) return;
    const me = st.me, ms = st.clock();
    // the attract mode's round: letterboxed under the cinematic camera, the mode's name and how to play instead of the HUD
    const demo = !!st.demo; this.el.classList.toggle('cine', demo); this.bars.classList.toggle('on', demo); this.demo.hidden = !demo;
    if (demo) { setText(this.demoName, T(MODE_NAME[st.modeId] || 'menu.mail')); setText(this.demoTag, T('demo.tag')); setText(this.demoPress, T(this.game.input.lastDevice === 'touch' ? 'demo.tap' : 'demo.press')); }
    this.touchLayout(st.touchL || null);   // (a touch screen: the HUD round the touch surface)
    setText(this.obj, st.mode.objective(st));
    const scores = st.host ? st.mode.scores(st) : st.netScores || st.mode.scores(st);
    const mine = me ? scores[me.id] || 0 : 0;
    setText(this.big, st.mode.big ? st.mode.big(st) : st.mode.kind === 'ghost' ? T('hud.posts', { post: Math.max(0, Math.min(7, (st.next && me ? st.next[me.id] : 1) - 1)), total: 7 }) : T('hud.money', { dollars: dollars(mine) }));
    setText(this.small, ms > -Infinity ? clock(st.roundMs - Math.max(0, ms)) : '');
    if (me) {
      this.ring(0, me.hp, 100); this.ring(1, me.wind, 100); this.ring(2, 100, 100);
      const list = st.riders.filter(r => r !== me && !r.left && (r.kind !== 'ghost' || r.ghostArea === st.mode.area(st, me))).map(r => ({ x: r.x, y: r.y, kind: r.kind === 'ghost' ? 'ghost' : st.mode.kind === 'shared-world' && st.mode.id === 'posse' ? 'ally' : 'foe' }));
      const g = st.mode.goal(st, me); if (g) list.push({ x: g[0], y: g[1], kind: 'goal' });
      this.radarDots(me, st.cams[0] ? st.cams[0].yaw : me.yaw, list);
    }
    this.bl.hidden = !me; this.cross.hidden = !me;
    if (ms < 0 && ms > -10000) { setText(this.count, E.lang.num(Math.ceil(-ms / 1000))); setText(this.note, T('hud.get_ready')); }
    else if (st.ended && st.session) { setText(this.count, ''); setText(this.note, T('hud.round_over')); }
    else if (st.phase === 'reported' && st.session) { setText(this.count, ''); setText(this.note, T('hud.waiting')); }
    else if (ms >= 0 && ms < 1200) { setText(this.count, T('hud.go')); setText(this.note, ''); }
    else { setText(this.count, ''); setText(this.note, st.server ? T('hud.server') : ''); }
    if (st.phase === 'results' && !this.card) this.results(st);
  }
  results(st) {
    const o = st.results || {}, wrap = this.card = el('div', 'dd-screen dd-results', this.el), card = el('div', 'dd-card', wrap);
    setText(el('h2', '', card), T('mode.results.title'));
    const tb = el('table', '', card), sc = st.mode.scores(st);
    const fin = r => (st.mode.kind === 'ghost' && st.done && st.done[r.id] != null ? st.done[r.id] : Infinity);   // (a race by its finishing times, the riders still out last)
    for (const r of st.riders.slice().sort((a, b) => st.mode.kind === 'ghost' ? (fin(a) - fin(b)) || 0 : (sc[b.id] || 0) - (sc[a.id] || 0))) { const tr = el('tr', '', tb); setText(el('td', '', tr), r.name); setText(el('td', '', tr), st.mode.kind === 'ghost' ? (st.done && st.done[r.id] !== null ? clock(st.done[r.id]) : T('mode.mail.unfinished')) : T('hud.money', { dollars: dollars(sc[r.id] || 0) })); }
    if (o.won !== undefined) setText(el('p', '', card), o.won ? T('mode.posse.won') : T('mode.posse.lost'));
    { const t0 = performance.now(); this.game.input.swipeOn(wrap, () => { if (this.game.sceneName === 'stage' && !st.session && performance.now() - t0 > 400) this.game.go('title'); }); }   // (by touch a flick takes the card away, after a moment: TOUCH-PLAN.md §4.3)
    const back = el('p', 'dd-foot act', card); setText(back, T('mode.results.back')); back.setAttribute('role', 'button'); back.addEventListener('click', () => { if (this.game.sceneName === 'stage') this.game.go('title'); });   // (a click does what Enter does)
  }
}
