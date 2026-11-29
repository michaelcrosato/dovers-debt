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
  /** the prompts: [{ key, text, act }] (the player's own key or button, then the verb; by touch the prompt is a button
   *  for its action, and its key shows only where the action has a touch button of its own) */
  setPrompts(list = []) {
    const I = this.tapIn, touch = !!I && this.el.classList.contains('touch');
    const key = touch + ';' + list.map(p => p.key + '|' + p.text + '|' + p.act + '|' + (p.hold === undefined ? '' : Math.round(p.hold * 20))).join(';'); if (key === this._pk) return; this._pk = key;
    this.prompts.replaceChildren(...list.map(p => { const d = el('div', 'dd-prompt'); if (p.act) d.dataset.act = p.act; if (!touch || !p.act || I.bound(p.act, 'touch')) setText(el('kbd', '', d), p.key); setText(el('span', '', d), p.text); if (p.hold !== undefined) { const bar = el('i', 'hold', d); bar.style.width = Math.round(p.hold * 100) + '%'; } if (this._taps && [...this._taps.values()].includes(p.act)) d.classList.add('on'); return d; }));
  }
  /** a touch screen (input: the player whose screen it is, or null in a split screen): the prompts become buttons (a
   *  finger on one holds its action down until it lifts: a tap, or a hold for what fills a bar), and the pieces at the
   *  bottom stand clear of the touch buttons: above them on a screen held on its side, beside them upright (where the
   *  buttons stand in two tall columns), the words someone says above the prompts. Reads input.touchArea() */
  touchFit(input) {
    const on = !!input && input.lastDevice === 'touch'; if (!on && !this._fitted) return; this._fitted = on; this.el.classList.toggle('touch', on);
    if (on && !this._taps) this.tapsFor(input);
    const g = this.game, W = this.el.clientWidth, H = this.el.clientHeight, k = W / (g.W || 1), ta = on && W ? input.touchArea() : null;
    const tall = !!ta && H > W, P = this.prompts.style, top = ta ? Math.round(H - ta.y0 * k) : 0;   // (top: how high the buttons reach, from the bottom)
    this.el.classList.toggle('tall', tall);
    const pb = !ta ? '' : tall ? Math.round(14 + (this.bl.hidden ? 0 : this.bl.offsetHeight) + 10) + 'px' : top + 10 + 'px';
    const fit = (st, k2, v) => { if (st[k2] !== v) st[k2] = v; };
    fit(P, 'bottom', pb); fit(P, 'right', tall ? Math.round(W - ta.x0 * k + 10) + 'px' : ''); fit(P, 'maxWidth', tall ? Math.max(120, Math.round(ta.x0 * k - 24)) + 'px' : '');
    const ph = this.prompts.childElementCount ? this.prompts.offsetHeight + 8 : 0;
    if (this.sub2) fit(this.sub2.style, 'bottom', !ta ? '' : Math.round(Math.max(parseInt(pb) + ph, tall ? top + 10 : 0)) + 'px');
    if (this.sv) fit(this.sv.style, 'bottom', ta ? top + 8 + 'px' : '');
  }
  // the prompts' taps (touchFit): each finger's press is its prompt's action, let go as it lifts (or is cancelled),
  // whatever the prompts became meanwhile (a hold's bar redraws them)
  tapsFor(input) {
    const taps = this._taps = new Map(), P = this.prompts; this.tapIn = input;
    const mark = () => { for (const d of P.children) d.classList.toggle('on', [...taps.values()].includes(d.dataset.act)); };
    P.addEventListener('pointerdown', e => {
      if (!this.el.classList.contains('touch')) return; const d = e.target.closest && e.target.closest('.dd-prompt'), a = d && d.dataset.act; if (!a) return;
      e.preventDefault(); e.stopPropagation(); taps.set(e.pointerId, a); input.press('Act:' + a); mark();
    });
    const up = e => { const a = taps.get(e.pointerId); if (a === undefined) return; taps.delete(e.pointerId); if (![...taps.values()].includes(a)) input.release('Act:' + a); mark(); };
    addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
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
  markTags(list) { this.mts = this.mts || []; while (this.mts.length < Math.min(4, list.length)) this.mts.push(el('div', 'dd-focustag dd-marktag', this.el)); this.mts.forEach((d, i) => { const m = list[i]; d.hidden = !m; if (m) { setText(d, m.text); d.style.left = Math.round(m.at[0]) + 'px'; d.style.top = Math.round(m.at[1]) + 'px'; } }); }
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
    this.touchFit(this.game.input);   // (a touch screen: the HUD clear of the buttons)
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
    const back = el('p', 'dd-foot act', card); setText(back, T('mode.results.back')); back.setAttribute('role', 'button'); back.addEventListener('click', () => { if (this.game.sceneName === 'stage') this.game.go('title'); });   // (a click does what Enter does)
  }
}
