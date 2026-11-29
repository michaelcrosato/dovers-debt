// The player's controls for a rider (notes/design.md §7): the stick turned by the camera, the context keys (use:
// mount, dismount and the focused target's verb; whistle; the horse's verbs while it is focused), the aim and the
// look. Returns the controls a Rider steps with, and the prompts the HUD shows (with the player's own keys).
import { E, M, T } from '../core.js';
import { moveOf } from '../input.js';
import { interaction, HOLD } from './interact.js';
import { touchLook } from '../ui/touch.js';

/** the prompt for an action on this input: its key, its verb line and the action (by touch the prompt is its button) */
export const prompt = (I, action, line, vals) => ({ key: I.label(action), text: T(line, vals), act: action });
export class Control {
  constructor(game, input, rider, cam) { Object.assign(this, { game, input, rider: rider, cam, prompts: [], focus: null, sense: 1 }); }
  /** read the input for one step: returns the controls; ctx: { world, live, horses, mp (multiplayer rules), hour } */
  read(dt, ctx) {
    const I = this.input, r = this.rider, w = ctx.world, live = ctx.live !== false, mouse = [0, 0];
    if (ctx.mouse !== false) { w.camera.takeMouse(mouse); if (I === this.game.input) touchLook(I, mouse); }   // (a finger on the right half of a touch screen turns it as the mouse does)
    if (ctx.look !== false) this.cam.look(mouse, I.padAim, ctx.realDt ?? dt, this.sense);   // (the view turns in real time: slow motion never slows the hand)
    const mv = live ? this.cam.ground(moveOf(I)) : [0, 0];
    // aim: held; by touch a tap on AIM toggles it, so the thumb that pressed it is free to turn the view and fire
    const tapAim = I === this.game.input && I.lastDevice === 'touch';
    if (!tapAim || !live || !r.alive) this.aimOn = false; else if (I.pressed('aim')) this.aimOn = !this.aimOn;
    const aim = live && (tapAim ? !!this.aimOn : I.down('aim'));
    // run on foot: held, or (Settings, an assist) toggled by a press until she stops or aims
    const st = this.game.settings || {}, toggle = st.sprintMode === 'toggle' && !r.riding;
    if (!toggle || !live || aim || Math.hypot(mv[0], mv[1]) < .2) this.runOn = false; else if (I.pressed('sprint')) this.runOn = !this.runOn;
    const rim = I.assist && !r.riding && !aim && Math.hypot(mv[0], mv[1]) > .95;   // (the touch assists: on foot the stick pushed to its rim runs)
    const c = { move: mv, sprint: live && (rim || (toggle ? !!this.runOn : I.down('sprint'))), spur: live && I.pressed('sprint'), jump: live && I.pressed('jump'), crouch: live && !r.riding && I.pressed('crouch'),
      walk: live && I.pressed('walk'), rear: live && r.riding && I.pressed('crouch'), drift: live && r.riding && I.down('crouch'), aim, aimYaw: this.cam.yaw, fire: live && I.pressed('fire'), fireHeld: live && I.down('fire'),
      reload: false, melee: false, use: false, whistle: false, mouseD: mouse };
    this.prompts = [];
    if (!live) return c;
    const h = r.horse, nearHorse = h && !r.riding && Math.hypot(h.x - r.x, h.y - r.y) < 3.2 * M;
    // focus: aiming at the horse within 12 m with no gun drawn (its verbs take the context keys)
    const V0 = this.cam.pose || { x: r.x, y: r.y, yaw: this.cam.yaw };
    const ang = q => Math.abs(E.angDiff(V0.yaw, Math.atan2(q.y - V0.y, q.x - V0.x)));   // (how far from the reticle)
    let pa = 9, pd = 1e9; if (aim && !r.riding && ctx.people) for (const q of ctx.people) { const dq = Math.hypot(q.x - r.x, q.y - r.y); if (!q.alive || q === r || dq >= 12 * M) continue; const a = ang(q); if (a < pa) { pa = a; pd = dq; } }
    const hd = h ? Math.hypot(h.x - r.x, h.y - r.y) : 1e9, ha = h ? ang(h) : 9;
    // (the horse only if no one is nearer the reticle: aiming at Sid beside her is aiming at Sid; with her and someone
    //  both on it, whichever of them is nearer Jo, as a line of sight would meet first)
    this.focus = aim && !r.drawn && h && !r.riding && hd < 12 * M && ha < .35 && (ha < pa - .08 || (ha <= pa + .08 && hd < pd)) ? h : null;
    if (this.focus) {
      this.focusP = null;   // (no one else is in focus meanwhile)
      // frightened, she wants calming: hold use (0.8 s) instead of a pat
      const scared = h.fright > 0 || h.ai === 'flee';
      if (scared) { const held = I.down('use'); this.calmT = held ? (this.calmT || 0) + dt : 0; this.prompts.push({ ...prompt(I, 'use', 'prompt.calm'), hold: Math.min(1, this.calmT / .8) }); if (this.calmT >= .8) { c.care = 'calm'; this.calmT = 0; } }
      else this.prompts.push(prompt(I, 'use', 'prompt.pat'));
      this.prompts.push(prompt(I, 'verb', 'prompt.brush'), prompt(I, 'reload', 'prompt.feed'), prompt(I, 'whistle', h.ai === 'follow' ? 'prompt.stay' : 'prompt.follow'));
      if (!scared && I.pressed('use')) c.care = 'pat'; if (I.pressed('verb')) c.care = 'brush'; if (I.pressed('reload')) c.care = 'feed';
      if (I.pressed('whistle')) c.follow = h.ai === 'follow' ? 'stay' : 'follow';
      return c;
    }
    // focus on a person (S7): aiming at someone on foot within 12 m, the gun drawn or not; their verbs take the context
    // keys: Greet (Defuse if they are squared up), Antagonize, and Rob while a gun is drawn on someone unarmed or
    // surrendered (then the reload key robs)
    this.focusP = null;
    if (aim && !r.riding && ctx.people) {
      let best = null, bd = .3;
      const V = this.cam.pose || { x: r.x, y: r.y, yaw: this.cam.yaw };   // (measured from the view: the reticle is its centre)
      // (the one under the reticle: of those the line of sight passes within half a metre of, the nearest, as a ray would
      //  strike them first; else the one closest to the reticle)
      let onLine = null, od = 1e9;
      for (const q of ctx.people) { if (!q.alive || q === r) continue; const d = Math.hypot(q.x - r.x, q.y - r.y); if (d > 12 * M) continue; const dv = Math.hypot(q.x - V.x, q.y - V.y), a = Math.abs(E.angDiff(V.yaw, Math.atan2(q.y - V.y, q.x - V.x))); if (a < bd) { bd = a; best = q; } if (a < .3 && dv * Math.sin(a) < .45 * M && dv < od) { od = dv; onLine = q; } }
      if (onLine) best = onLine;
      if (best) {
        const T0 = best.townie, hostile = T0 && T0.fight > 0, robbable = r.drawn && (best.surrendered || (T0 && !T0.armed));
        this.focusP = best; const vals = { name: T(best.name || 'npc.stranger') };
        if (best.enc) {   // (someone met on the road: the encounter's own verbs: Greet helps, the second exploits)
          const V = best.enc.verbs(best, r) || {}; if (V.help) this.prompts.push(prompt(I, 'use', V.help, vals)); if (V.exploit) this.prompts.push(prompt(I, 'verb', V.exploit, vals));
          if (V.help && I.pressed('use')) c.talk = { verb: 'help', who: best }; else if (V.exploit && I.pressed('verb')) c.talk = { verb: 'exploit', who: best };
          c.reload = I.pressed('reload'); c.melee = false; return c;
        }
        this.prompts.push(prompt(I, 'use', hostile ? 'prompt.defuse' : 'prompt.greet', vals), prompt(I, 'verb', 'prompt.antagonize', vals));
        if (robbable) this.prompts.push(prompt(I, 'reload', 'prompt.rob', vals));
        if (I.pressed('use')) c.talk = { verb: hostile ? 'defuse' : 'greet', who: best };
        else if (I.pressed('verb')) c.talk = { verb: 'antagonize', who: best };
        else if (robbable && I.pressed('reload')) c.talk = { verb: 'rob', who: best };
        c.reload = robbable ? false : I.pressed('reload'); c.melee = false; return c;
      }
    }
    // the use key: the interaction that applies now (one prompt; a hold fills its progress)
    const it = interaction(r, ctx.interact || {});
    // a press spent on a held action (a skinning, a search) does nothing more until the key is let go: the release
    // after skinning beside the horse is not a tap to mount
    if (!I.down('use')) this.spent = false;
    if (it && this.spent) { this.holdT = 0; this.prompts.push(prompt(I, 'use', it.line, it.vals || { name: it.target && it.target.name ? T(it.target.name) : h && h.name ? h.name : T('npc.horse') })); }
    else if (it) {
      const vals = it.vals || { name: it.target && it.target.name ? T(it.target.name) : h && h.name ? h.name : T('npc.horse') };   // (a candidate's own values first)
      if (it.hold) {
        const held = I.down('use'); if (held) this.holdT = (this.holdT || 0) + dt;
        const done = this.holdT >= it.hold, all = it.verb === 'loot' && this.holdT >= HOLD.lootAll;
        this.prompts.push({ ...prompt(I, 'use', it.line, vals), hold: Math.min(1, this.holdT / it.hold) });
        // (a search: let go once the bar is full for one body, hold on for everything near; the rest: when full)
        if (it.verb === 'loot' ? (all || (done && !held)) : done) { c.interact = { ...it, all }; this.holdT = 0; this.spent = held; }
        if (held && this.holdT > 0) c.holding = { verb: it.verb, t: this.holdT, target: it.target };   // (the body acts it out: a search, a tie)
        if (!held) this.holdT = 0;
      } else if (it.alt) {   // a tap does it, a hold does the other (mount, or hold to lead): decided on release or when the hold fills
        const held = I.down('use'); if (held) this.holdT = (this.holdT || 0) + dt;
        this.prompts.push({ ...prompt(I, 'use', it.line, vals), hold: Math.min(1, (this.holdT || 0) / it.alt.hold) });
        if (held && this.holdT > .2) c.holding = { verb: it.alt.verb, t: this.holdT, target: it.alt.target };   // (a skinning acted out while held)
        if (held && this.holdT >= it.alt.hold) { c.interact = it.alt; this.holdT = 0; this.spent = true; }
        else if (!held && this.holdT > 0) { c.interact = it; this.holdT = 0; }
        else if (!held) this.holdT = 0;
      } else { this.holdT = 0; this.prompts.push(prompt(I, 'use', it.line, vals)); if (I.pressed('use')) { c.interact = it; this.spent = true; } }   // (spent: the same press, still down, does nothing more until let go: getting down was followed by a remount on its release, or the reins on a longer press)
    } else this.holdT = 0;
    if (!r.riding && h && I.pressed('whistle')) c.whistle = true;
    c.reload = I.pressed('reload'); c.melee = !r.drawn && (I.pressed('melee'));
    return c;
  }
}
