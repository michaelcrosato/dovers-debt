// Touch: a phone or a tablet plays the game (the my-3D2dge controls standard, docs/CONTROLS.md: touch is an add-on to
// the pad and the keys). The left half of the screen is the engine's move stick, set down wherever the thumb lands; a
// finger on the right half turns the camera (input.look(), read where the mouse is: play/control.js, modes/stage.js).
// The buttons sit in the corner, laid out as the screen is held: a row on its side, two columns upright, clear of the
// stick's half (the engine's D113). FIRE is in the corner; the buttons that come and go are at the far end, shown only
// while they do something (docs/CONTROLS-TOUCH.md 13), so the rest never move under a thumb. A verb with no button of
// its own (antagonize, brush, feed) is a tap on its prompt (ui/hud.js); the map, the satchel and the journal are in the
// pause menu (main.js). AIM is a tap to aim and a tap to stop (play/control.js), so the thumb that pressed it turns the
// view and fires. The touch assists (the engine's Settings, Touch, on at first): the aim drawn onto someone close
// to the reticle (play/player.js) and a run at the stick's rim on foot (play/control.js).
import { E, M, T } from '../core.js';
import { WEAPONS } from '../play/combat.js';

// (the ones always there last: upright, the ones that come and go stack above them, and none of these moves)
export const TOUCH = {
  story: ['sign', 'hush', 'whistle', 'camera', 'reload', 'melee', 'use', 'wheel', 'sprint', 'aim', 'jump', 'fire'],
  stage: ['use', 'sprint', 'jump', 'fire']
};
const upright = game => game.H > game.W, caps = id => E.lang.upper(T(id));
/** a scene's touch option (the engine lays the buttons out as the scene begins): its buttons, for the screen as held now */
export function touchLayout(game, buttons) { return { buttons, layout: upright(game) ? 'grid' : 'row' }; }
/** each step: the layout again if the screen has turned, then which buttons show and what they say */
export class TouchPad {
  constructor(game, buttons) { this.game = game; this.buttons = buttons; this.up = null; }
  /** a scene begins: its buttons were laid out by the engine just now */
  reset() { this.up = upright(this.game); }
  /** show: { action: true while it does something }; labels: { action: its word now (null: its own); an action with
   *  no button too, for the lines that name its key ({key:mvUp}: STICK) }; lit: { action: true while it stays on (AIM,
   *  toggled by a tap) } */
  step(show, labels = {}, lit = {}) {
    const g = this.game, I = g.input, up = upright(g);
    if (this.up === null) this.up = up; else if (up !== this.up) { this.up = up; this.packed = null; I.touchButtons(this.buttons, { layout: up ? 'grid' : 'row' }); }
    for (const a of this.buttons) I.touchSet(a, labels[a] || null, !!show[a]);
    for (const a in labels) if (!this.buttons.includes(a)) I.touchSet(a, labels[a], false);
    for (const a in lit) { const b = this.el(a); if (b && (lit[a] || !(b._inputPointers && b._inputPointers.size))) b.classList.toggle('on', !!lit[a]); }   // (lit as a press is: the engine's look)
    if (up) this.pack(show);
  }
  el(a) { return document.querySelector('[data-sys=touch] button[data-act=' + a + ']'); }
  // upright the engine's two columns keep a place for each button, shown or not, so the ones that come and go left
  // holes; here the ones showing stand together from the corner up, two to a row (the ones always there first, at the
  // bottom, where they never move)
  pack(show) {
    const box = document.querySelector('[data-sys=touch]'), bs = box ? [...box.querySelectorAll('button[data-act]')] : [], vis = this.buttons.filter(a => show[a]), key = vis.join(); if (!bs.length || (key === this.packed && box === this.packedBox)) return;   // (the box anew: the player's settings rebuilt it)
    const by = Object.fromEntries(bs.map(b => [b.dataset.act, b])), z = Math.max(...bs.map(b => b.offsetWidth)), gap = 8, rows = Math.ceil(this.buttons.length / 2), left = box.style.left !== '' && box.style.right === '';   // (the left hand: the engine puts the box on the left)
    if (!z) return; this.packed = key; this.packedBox = box;
    vis.slice().reverse().forEach((a, k) => { const b = by[a]; if (!b) return; const col = (k % 2 === 0) !== left ? 1 : 0; b.style.left = col * (z + gap) + 'px'; b.style.top = (rows - 1 - Math.floor(k / 2)) * (z + gap) + 'px'; });
  }
}
/** the Story's buttons for player 1 (p), as things stand: ui is true while a panel is open (a shop, the map) */
export function storyTouch(pad, p, S, ui) {
  const r = p.rider, A = p.arms, W = WEAPONS[A.cur] || {}, wheel = p.wheel.isOpen, play = !ui && r.alive && !wheel;
  const P = p.ctl.prompts || [], has = a => P.some(q => q.act === a), riding = r.riding, gun = !W.melee;
  const short = gun && (A.mag[A.cur] ?? 0) < (W.mag || 0) && (A.ammo[W.ammo] || 0) > 0;
  const sign = play && !riding && !r.ads && !!((S.chapter && S.chapter.trailHere && S.chapter.trailHere(r)) || S.wild.nearest(r.x, r.y, 120 * M));
  const stick = caps('engine.touch.stick'), f = p.ctl.focus || p.ctl.focusP;
  pad.step({
    fire: play, aim: play, jump: play, sprint: play,
    use: play && has('use'),
    wheel: !ui && r.alive && A.carried().length > 1,   // (shown while the wheel is open too: a second tap closes it)
    reload: play && (has('reload') || short),
    melee: play && !riding && !r.drawn && gun && !has('reload'),
    hush: play && r.ads && r.drawn,
    whistle: play && !riding && !!r.horse,
    camera: play && riding,
    sign
  }, { sprint: riding ? caps('touch.spur') : null, mvUp: stick, mvDown: stick, mvLeft: stick, mvRight: stick,
    verb: caps(f && f === r.horse ? 'prompt.brush' : 'prompt.antagonize') },   // (a line's {key:verb}: by touch it is a tap on that prompt)
  { aim: play && !!p.ctl.aimOn });
}
/** a round's buttons (modes/stage.js): spur, jump, and fire and use where the mode has them */
export function stageTouch(pad, st) {
  const me = st.me, play = !!me && !st.demo && st.phase !== 'results' && st.phase !== 'reported' && !st.ended && me.alive !== false;
  pad.step({ sprint: play, jump: play, fire: play && !!st.mode.fire, use: play && !!st.mode.use }, { sprint: me && me.riding === false ? null : caps('touch.spur') });
}
/** the camera's turn from a finger dragging on the right half, in the mouse's pixels (the engine's own 3D cameras turn
 *  0.012 radians a screen pixel; ChaseCam.look turns 0.0024 a mouse pixel) */
export const TOUCH_LOOK = 5;
export function touchLook(I, out) { if (I.lastDevice !== 'touch' || !I.look) return out; const f = I.look(); if (f) { out[0] += f[0] * TOUCH_LOOK; out[1] += f[1] * TOUCH_LOOK; } return out; }
