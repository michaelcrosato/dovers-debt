// Touch: a phone or a tablet plays the game (TOUCH-PLAN.md; the my-3D2dge controls standard, docs/CONTROLS.md: touch an
// add-on to the pad and the keys). The game's own surface over the canvas, laid out for the screen as it is held:
//  - the left half is the engine's move stick (the right half with the left hand), set down where the thumb lands;
//  - a finger anywhere else turns the camera (input.look(), and a finger dragged from FIRE: touchLook below);
//  - the buttons stand in fixed slots round FIRE in the corner, a pictogram and a word each (§4.1); a slot shows its
//    button only while it does something, and none ever moves, so nothing slides under a thumb (P3);
//  - pills by the right thumb carry the context's verbs (the prompts: mount, greet, buy, search; a hold fills them), and
//    act as the finger lifts (a flick that begins on one does nothing) (§4.2);
//  - the engine's Touch settings: Touch buttons (Automatic, Always, Hidden: stick and look stay), Button size, Button
//    opacity, Buttons on (the left hand mirrors it all), Touch assists (read by play/control.js and play/player.js).
// Only the actions' presses reach the game (input.bindButtons, 'Act:fire' and the rest): what the pad and the keys do
// is unchanged, and the scenes read the same controls whatever made them (P1).
import { E, M, T } from '../core.js';
import { WEAPONS } from '../play/combat.js';
import { icon } from './icons.js';

// the slots: the buttons each can show (one at a time), its size in u (the Button size setting) and its least size in
// CSS px (44 at the least: P5), and where its centre stands from FIRE's, in u (x right, y down; mirrored for the left hand)
const SLOT = { F: ['fire'], A: ['aim'], J: ['jump'], R: ['sprint'], W: ['wheel'], X: ['reload', 'melee'], Y: ['hush', 'camera', 'sign'], Z: ['whistle'] };
const SIZE = { F: 1.2, A: 1, J: 1, R: .9, W: .8, X: .8, Y: .8, Z: .8 }, LEAST = { F: 56, A: 48, J: 48, R: 46, W: 44, X: 44, Y: 44, Z: 44 };
const WIDE = { F: [0, 0], A: [-1.45, .05], J: [.05, -1.45], R: [-1.12, -1.12], W: [-2.55, .15], X: [-3.5, .15], Y: [-2.35, -1.05], Z: [-3.35, -1.05] };   // (on its side: an arc round FIRE, the small slots in a block to its left)
const TALL = { F: [0, 0], A: [-1.3, 0], J: [0, -1.35], R: [-1.3, -1.35], W: [0, -2.45], X: [-1.3, -2.45], Y: [0, -3.45], Z: [-1.3, -3.45] };   // (upright: two columns in the bottom-right quarter)
const ICON = { fire: 'fire', aim: 'aim', jump: 'jump', sprint: 'sprint', wheel: 'wheel', reload: 'reload', melee: 'melee', hush: 'hush', camera: 'camera', sign: 'sign', whistle: 'whistle' };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const caps = id => E.lang.upper(T(id));

/** the one surface of the page (made on first use) */
let ONE = null;
export const surface = game => ONE || (ONE = new TouchSurface(game));

export class TouchSurface {
  constructor(game) {
    this.game = game; this.I = game.input; this.L = null; this.key = ''; this.state = null; this.pillEls = []; this.drag = [0, 0]; this.dragAcc = [0, 0]; this.pillFingers = new Map();
    const host = document.getElementById('stage') || document.body, root = this.root = document.createElement('div');
    root.id = 'dd-touch'; root.dataset.sys = 'dd-touch'; root.hidden = true; host.appendChild(root);
    this.btns = {}; const box = this.box = document.createElement('div'); box.className = 'dd-tbox'; root.appendChild(box);
    for (const [slot, acts] of Object.entries(SLOT)) for (const a of acts) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'dd-tb'; b.dataset.act = a; b.dataset.slot = slot; b.hidden = true;
      b.innerHTML = icon(ICON[a]) + '<span></span>'; b._icon = ICON[a]; box.appendChild(b); this.btns[a] = b;
    }
    this.I.bindButtons(box);   // (each a finger's press of its action: the engine's plumbing)
    this.fireDrag(this.btns.fire);
    this.pills = document.createElement('div'); this.pills.className = 'dd-pills'; root.appendChild(this.pills);
    this.probe = document.createElement('div'); this.probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; root.appendChild(this.probe);
    addEventListener('resize', () => { this.key = ''; });
  }
  /** is the surface up: Touch buttons Always, or Automatic while the player plays by touch (Hidden: never) */
  get wanted() { const m = this.game.settings.touch || 'auto'; return m === 'on' || (m === 'auto' && this.I.lastDevice === 'touch'); }
  /** the whole screen's arrangement for its size, the hand and the button size: slots placed, the pills' corner known */
  layout() {
    const S = this.game.settings, host = this.root.parentElement.getBoundingClientRect(), W = host.width, H = host.height, up = H > W, left = S.hand === 'left';
    const cs = getComputedStyle(this.probe), ins = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
    const u0 = clamp(+S.touchSize || 62, 44, 88), side = left ? ins.l : ins.r, u = Math.min(u0, (W / 2 - 18 - side) / (up ? 2.4 : 4.5)), m = 14;   // (the block keeps right of the middle line: two columns upright, the arc and its block on its side)
    const sz = k => Math.round(Math.max(LEAST[k], SIZE[k] * u)), fr = sz('F') / 2, dir = left ? -1 : 1;
    const fx = left ? ins.l + m + fr : W - ins.r - m - fr, fy = H - ins.b - m - fr, P = up ? TALL : WIDE;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [k, acts] of Object.entries(SLOT)) {
      const s = sz(k), cx = fx + dir * P[k][0] * u, cy = fy + P[k][1] * u, l = Math.round(cx - s / 2), t = Math.round(cy - s / 2);
      for (const a of acts) { Object.assign(this.btns[a].style, { left: l + 'px', top: t + 'px', width: s + 'px', height: s + 'px', fontSize: (Math.round(clamp(s * .155, 8, 12) * 2) / 2) + 'px' }); this.btns[a].classList.toggle('sm', s < 56); }   // (a small button's word smaller, so WHISTLE fits)
      x0 = Math.min(x0, l); y0 = Math.min(y0, t); x1 = Math.max(x1, l + s); y1 = Math.max(y1, t + s);
    }
    // the pills: a column above the block, at the thumb's side, within its half (upright) or a third of the width; as wide
    // as the screen where they stand wholly above the stick's zone (a small phone upright: one line each, clear of the radar)
    const zoneTop = up ? .5 * H : .45 * H, full = y0 - 10 <= zoneTop, small = up ? full : H < 380, pw = Math.round(full ? W - 2 * m - ins.l - ins.r : up ? W / 2 - m - 4 - side : Math.min(W * (small ? .4 : .36), 300));   // (small: the smallest phones, upright or on their side)
    const pb = full ? Math.max(H - zoneTop, H - y0 + 6) : H - y0 + 10;   // (full width: their foot on the stick's line, as near the buttons as it allows)
    const bw = !up && small ? Math.max(pw, Math.round(W / 2 - m - side - 4)) : pw;   // (on its side, the smallest phones fit one row only: it may reach the middle, so a verb's pair fits beside it; the words said keep pw's room, and a pill over them gives way)
    Object.assign(this.pills.style, { width: bw + 'px', bottom: Math.round(pb) + 'px', left: left ? Math.round(ins.l + m) + 'px' : '', right: left ? '' : Math.round(ins.r + m) + 'px', alignItems: left ? 'flex-start' : 'flex-end' });
    this.root.style.opacity = clamp(+S.touchOpacity || .8, .3, 1);
    this.root.classList.toggle('tall', up); this.root.classList.toggle('lefty', left); this.root.classList.toggle('small', small);   // (small: compact pills, two to a row where they fit)
    this.L = { W, H, up, left, small, u, cluster: { x0, y0, x1, y1 }, pills: { w: pw, box: bw, bottom: pb } };
    return this.L;
  }
  /** each step (the Story's and a round's): s = { show: { action: true }, labels: { action: word } (an action with no
   *  button too: a line's {key:mvUp}), icons: { action: pictogram }, lit: { action: true }, pills: [{ act or fn, text,
   *  key, hold }] }, or null: no surface (a title, a demo, a panel over the game) */
  frame(s) {
    const on = !!s && this.wanted;
    document.body.classList.toggle('dd-touch', this.I.lastDevice === 'touch');   // (the HUD's touch layout: ui/page.css)
    this.I.stickSide = this.game.settings.hand === 'left' ? 'right' : 'left';
    if (s) for (const a in s.labels || {}) this.I.touchSet(a, s.labels[a], false);   // (what {key:...} says by touch)
    if (this.root.hidden !== !on) { this.root.hidden = !on; if (!on) this.letGo(); }
    if (!on) { this.L = null; return; }
    const S = this.game.settings, key = [innerWidth, innerHeight, S.hand, S.touchSize, S.touchOpacity].join();
    if (key !== this.key || !this.L) { this.key = key; this.layout(); }
    for (const [a, b] of Object.entries(this.btns)) {
      const show = !!(s.show && s.show[a]), word = (s.labels && s.labels[a]) || caps('action.' + a), ic = (s.icons && s.icons[a]) || ICON[a];
      if (b.hidden === show) { b.hidden = !show; if (!show && b._inputPointers && b._inputPointers.size) { b._inputPointers.clear(); this.I.release('Act:' + a); } }   // (hidden under a finger: let go)
      if (!show) { b.classList.remove('on'); continue; }
      const sp = b.lastChild; if (sp.textContent !== word) { sp.textContent = word; b.setAttribute('aria-label', word); }
      if (b._icon !== ic) { b._icon = ic; b.firstChild.outerHTML = icon(ic); }
      const lit = !!(s.lit && s.lit[a]); if (b._lit !== lit) { b._lit = lit; b.classList.toggle('lit', lit); }
    }
    this.pillsFrame(s.pills || []);
  }
  hide() { this.frame(null); }
  /** let go of every press the surface holds (hidden, a scene ended) */
  letGo() {
    for (const [a, b] of Object.entries(this.btns)) if (b._inputPointers && b._inputPointers.size) { b._inputPointers.clear(); this.I.release('Act:' + a); b.classList.remove('on'); }
    for (const [, f] of this.pillFingers) if (f.pressed) this.I.release('Act:' + f.act);
    this.pillFingers.clear(); this.dragAcc[0] = this.dragAcc[1] = 0;
  }
  /* ---- the pills: up to four, the first (the main verb) the biggest, nearest the thumb; each acts as the finger lifts where it pressed,
   * a hold (a search, a skinning, calming her) presses while the finger is down; a finger that strays 12 CSS px is no tap
   * and lets go doing nothing (onCancel: the hold's progress dropped) ---- */
  pillsFrame(list) {
    list = list.slice(0, 4);
    while (this.pillEls.length < list.length) this.pillEls.push(this.makePill());
    this.pillEls.forEach((el, i) => {
      const p = list[i];
      if (!p) { if (!el.hidden) { el.hidden = true; this.dropPill(el); } return; }
      const sig = (p.act || p.id) + '|' + p.text;
      if (el._sig !== sig) { if (el._sig) this.dropPill(el); el._sig = sig; el._p = p; el.dataset.act2 = p.act || ''; el.dataset.text = p.text; el.className = 'dd-pill' + (i === 0 ? ' main' : ''); el.querySelector('kbd').textContent = p.act === 'use' ? p.key || '' : ''; el.querySelector('kbd').hidden = p.act !== 'use' || !p.key; el.querySelector('span').textContent = p.text; el.setAttribute('aria-label', p.text); }
      el._p = p; el.hidden = false;
      const bar = el.querySelector('i'), w = p.hold === undefined ? '' : Math.round(p.hold * 100) + '%'; if (bar.style.width !== w) { bar.style.width = w; bar.hidden = p.hold === undefined; }
    });
    // a pill that would stand over the HUD (a short screen) gives way, the last first; the main one stays (P3: none moves)
    if (list.length > 1) {
      const boxes = [...document.querySelectorAll('.dd-hud:not([hidden]) .dd-tr, .dd-hud:not([hidden]) .dd-bl, .dd-hud:not([hidden]) .dd-tl, .dd-hud:not([hidden]) .dd-say, .dd-hud:not([hidden]) .dd-tnote')].filter(e => e.style.visibility !== 'hidden').map(e => e.getBoundingClientRect()).filter(q => q.width > 0 && q.height > 0);   // (a note waiting for room is no box)
      const c = this.game._corner; if (c && c.isConnected && c.style.display !== 'none') { const q = c.getBoundingClientRect(); if (q.width) boxes.push(q); }   // (the menu's corner: a pill climbing to it on its side gives way too)
      const hits = el => { const q = el.getBoundingClientRect(); return boxes.some(b => q.left < b.right - 1 && q.right > b.left + 1 && q.top < b.bottom - 1 && q.bottom > b.top + 1); }, rest = this.pillEls.slice(1, list.length);
      for (let i = list.length - 1; i >= 1 && rest.some(e => !e.hidden && hits(e)); i--) { const el = this.pillEls[i]; if (!el.hidden) { el.hidden = true; this.dropPill(el); } }   // (measured again after each: the others close up)
    }
  }
  makePill() {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'dd-pill'; el.hidden = true; el.innerHTML = '<kbd></kbd><span></span><i hidden></i>'; this.pills.appendChild(el);
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation(); const p = el._p; if (!p) return; el.setPointerCapture(e.pointerId);
      const f = { el, act: p.act, x: e.clientX, y: e.clientY, pressed: false, hold: p.hold !== undefined, fn: p.fn };
      if (f.hold && f.act) { this.I.press('Act:' + f.act); f.pressed = true; }
      this.pillFingers.set(e.pointerId, f); el.classList.add('on');
    });
    el.addEventListener('pointermove', e => { const f = this.pillFingers.get(e.pointerId); if (!f || f.cancel) return; if (Math.hypot(e.clientX - f.x, e.clientY - f.y) > 12) this.cancelPill(e.pointerId, f); });
    const up = (e, done) => {
      const f = this.pillFingers.get(e.pointerId); if (!f) return; this.pillFingers.delete(e.pointerId); el.classList.remove('on');
      if (f.cancel) return;
      if (!done) { this.cancelPill(e.pointerId, f); return; }
      if (f.pressed) this.I.release('Act:' + f.act);
      else if (f.fn) f.fn();
      else if (f.act) { this.I.press('Act:' + f.act); this.I.release('Act:' + f.act); }   // (a tap: pressed for the next step)
    };
    el.addEventListener('pointerup', e => up(e, true)); el.addEventListener('pointercancel', e => up(e, false)); el.addEventListener('lostpointercapture', e => { if (this.pillFingers.has(e.pointerId)) up(e, false); });
    return el;
  }
  cancelPill(id, f) { f.cancel = true; if (f.pressed) { this.I.release('Act:' + f.act); f.pressed = false; } f.el.classList.remove('on'); if (this.onCancel) this.onCancel(f.act); }
  dropPill(el) { for (const [id, f] of this.pillFingers) if (f.el === el) { this.cancelPill(id, f); this.pillFingers.delete(id); } }
  /* ---- a finger dragged from FIRE turns the view as it fires (a mobile shooter's way): past 12 CSS px its moves are look ---- */
  fireDrag(b) {
    let at = null;
    b.addEventListener('pointerdown', e => { at = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; });
    b.addEventListener('pointermove', e => {
      if (!at || at.id !== e.pointerId) return; const dx = e.clientX - at.x, dy = e.clientY - at.y;
      if (!at.moved && Math.hypot(dx, dy) < 12) return;
      if (!at.moved) { at.moved = true; at.x = e.clientX; at.y = e.clientY; return; }
      this.dragAcc[0] += dx; this.dragAcc[1] += dy; at.x = e.clientX; at.y = e.clientY;
    });
    const end = e => { if (at && at.id === e.pointerId) at = null; };
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('lostpointercapture', end);
  }
  /** the FIRE finger's drag since the last read, in CSS px */
  takeDrag() { const d = [this.dragAcc[0], this.dragAcc[1]]; this.dragAcc[0] = this.dragAcc[1] = 0; return d; }
}

/** the Story's surface for player 1 (p), as things stand: ui is true while a panel is open (a shop, the map) */
export function storyTouch(p, S, ui) {
  const g = p.game, s = surface(g), r = p.rider, I = p.input;
  if (I !== g.input) return;
  const A = p.arms, W = WEAPONS[A.cur] || {}, wheel = p.wheel.isOpen, alive = r.alive && !p.deadT, play = !ui && alive && !wheel, riding = r.riding, gun = !W.melee;
  const short = gun && (A.mag[A.cur] ?? 0) < (W.mag || 0) && (A.ammo[W.ammo] || 0) > 0, h = r.horse, hd = h ? Math.hypot(h.x - r.x, h.y - r.y) : 1e9;
  const sign = play && !riding && !r.ads && !!((S.chapter && S.chapter.trailHere && S.chapter.trailHere(r)) || S.wild.nearest(r.x, r.y, 120 * M));
  const ys = play && r.ads && r.drawn ? 'hush' : play && riding ? 'camera' : sign ? 'sign' : null;
  const out = r.drawn || r.ads;
  const f = p.ctl.focus || p.ctl.focusP || p.ctl.touchWho, stick = caps('engine.touch.stick');
  const prompts = r.ads && !p.ctl.focus && !p.ctl.focusP ? [] : (p.ctl.prompts || []);
  const pills = prompts.map((q, i) => ({ act: q.act, id: q.act + i, text: q.text, key: q.key, hold: q.hold }));
  const verbs = (p.ctl.touchVerbs || []).map(v => ({ id: 'v' + v.talk.verb, text: T(v.line, v.vals), fn: () => { p.ctl.touchTalk = v.talk; } }));   // (someone close in front, or tapped)
  if (p.ctl.tapTarget && p.ctl.tapTarget.who === p.ctl.touchWho) pills.unshift(...verbs); else pills.push(...verbs);   // (one tapped is what the player asked for: their verbs first)
  s.onCancel = act => { if (act === 'use') { p.ctl.holdT = 0; p.ctl.calmT = 0; } };   // (a hold's finger strayed: nothing done)
  if (play && !riding && h && h.alive !== false && hd < 3.2 * M && !p.ctl.focus && !p.ctl.focusP) pills.splice(1, 0, { id: 'care', text: T('touch.care'), fn: () => { p.ctl.careOpen = true; } });   // (Juniper's own verbs, a tap away: beside her Mount, the main pill, where a small phone has room for it)
  s.frame(ui || !alive ? null : {
    show: { fire: play, aim: play, jump: play, sprint: play, wheel: !ui && alive && A.carried().length > 1, reload: play && out && short, melee: play && !out && !riding && gun, hush: ys === 'hush', camera: ys === 'camera', sign: ys === 'sign', whistle: play && !riding && !!h && h.alive !== false && hd >= 3.2 * M },
    labels: { sprint: riding ? caps('touch.spur') : null, mvUp: stick, mvDown: stick, mvLeft: stick, mvRight: stick, verb: caps(f && f === h ? 'prompt.brush' : 'prompt.antagonize') },
    icons: { sprint: riding ? 'spur' : 'sprint' },
    lit: { aim: !!p.ctl.aimOn },
    pills: play ? pills : []
  });
}
/** a round's surface (modes/stage.js): FIRE where the mode shoots, SPUR (RUN on foot) and JUMP, a USE pill where there is
 *  something to use; nothing in a demo or over the results */
export function stageTouch(st) {
  const g = st.game, s = surface(g), me = st.me, play = !!me && !st.demo && st.phase !== 'results' && st.phase !== 'reported' && !st.ended && me.alive !== false;
  if (!play) { s.frame(null); return; }
  const use = !!st.mode.use && (!st.mode.canUse || st.mode.canUse(st, me)), riding = me.riding !== false;
  s.frame({ show: { fire: !!st.mode.fire, sprint: true, jump: true }, labels: { sprint: riding ? caps('touch.spur') : null }, icons: { sprint: riding ? 'spur' : 'sprint' },
    pills: use ? [{ act: 'use', id: 'use', text: T('action.use'), key: '' }] : [] });
}
/** the camera's turn from a finger dragging on the look side or from FIRE, in the mouse's pixels (the engine's own 3D
 *  cameras turn 0.012 radians a screen pixel; ChaseCam.look turns 0.0024 a mouse pixel) */
export const TOUCH_LOOK = 5;
export function touchLook(I, out) {
  if (I.lastDevice !== 'touch') return out;
  const f = I.look && I.look(); if (f) { out[0] += f[0] * TOUCH_LOOK; out[1] += f[1] * TOUCH_LOOK; }
  if (ONE) { const d = ONE.takeDrag(), g = ONE.game, cv = g.screen && g.screen.canvas, k = cv && cv.clientWidth ? (g.W || 1) / cv.clientWidth : 1; if (d[0] || d[1]) { out[0] += d[0] * k * TOUCH_LOOK; out[1] += d[1] * k * TOUCH_LOOK; } }
  return out;
}
