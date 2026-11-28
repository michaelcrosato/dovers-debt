// What the use key does now (notes/design.md §5, "Use precedence"): one prompt at a time, the first that applies:
// a focused target's verb; revive a downed partner; surrender to the law; tie a surrendered or downed man (hold);
// loot a body (hold; longer: everything within 3 m); pick up or put down what is carried; stow it on the horse; mount
// or dismount; lead the horse (hold use beside her: the mount prompt's alternative); pick up, talk, shop. Each candidate is { verb, line, target, hold }.
import { M, angDiff, PI } from '../core.js';
export const HOLD = { tie: 1.2, loot: .6, lootAll: 1.4, revive: 2, surrender: .8, lead: .6, skin: 1.5 };
/** the interaction a rider has now: ctx = { bodies: [people and carcasses], horse, extra: [candidates from the
 *  scene: talk, shop, pick up...], wanted, lawNear } */
export function interaction(r, ctx) {
  const near = (b, m) => Math.hypot(b.x - r.x, b.y - r.y) < m * M;
  const C = [];
  if (r.riding) {
    if (r.carry === null && r.horse && r.horse.load && false) {}
    C.push({ verb: 'dismount', line: 'prompt.dismount', p: 60 });
  } else {
    for (const b of ctx.bodies || []) {
      if (b === r || b.carried || b.kind === 'local' && b.alive) continue;   // (what she carries, or Juniper does, offers nothing of its own)
      if (b.down && b.partner && near(b, 2)) C.push({ verb: 'revive', line: 'prompt.revive', target: b, hold: HOLD.revive, p: 10 });
      if ((b.surrendered || (b.alive && b.stunned)) && !b.tied && near(b, 2)) C.push({ verb: 'tie', line: 'prompt.tie', target: b, hold: HOLD.tie, p: 30 });
      if (b.dead && !b.looted && near(b, 2)) C.push({ verb: 'loot', line: 'prompt.loot', target: b, hold: HOLD.loot, p: 40 });
      // a carcass: a tap lifts it whole (the butcher pays for the pelt and the meat), a hold skins it (1.5 s)
      if (b.carcass && !b.skinned && !b.carried && near(b, 2)) C.push(r.carry ? { verb: 'skin', line: 'prompt.skin', target: b, hold: HOLD.skin, p: 42 } : { verb: 'carry', line: 'prompt.carry_skin', target: b, p: 42, alt: { verb: 'skin', target: b, hold: HOLD.skin } });
      if ((b.tied || (b.bountyMan && b.dead)) && !b.carried && !r.carry && near(b, 2)) C.push({ verb: 'carry', line: b.dead ? 'prompt.carry_body' : 'prompt.carry', target: b, p: b.dead ? 29 : 45 });   // (a wanted man is brought in tied, or his body)
    }
    { let best = null, bd = 1e9; for (const c of C) { const d = Math.hypot(c.target.x - r.x, c.target.y - r.y); if (d < bd) { bd = d; best = c.target; } } for (let i = C.length - 1; i >= 0; i--) if (C[i].target !== best) C.splice(i, 1); }   // (only the body beside her offers its actions: lifting the tied man, not searching the dead one behind him)
    if (ctx.wanted && ctx.lawNear) C.push({ verb: 'surrender', line: 'prompt.surrender', hold: HOLD.surrender, p: 20 });
    if (r.carry) {
      if (r.horse && near(r.horse, 3.2) && !r.horse.load) C.push({ verb: 'stow', line: 'prompt.stow', target: r.horse, p: 48 });
      C.push({ verb: 'drop', line: 'prompt.put_down', p: 49 });
    }
    // beside the horse: a tap mounts, a hold takes the reins and leads her (alt); leading, a tap lets go
    if (r.leading) C.push({ verb: 'unlead', line: 'prompt.let_go', target: r.leading, p: 46 });
    if (r.horse && near(r.horse, 3.2) && !r.carry && !r.horse.deadHorse && !(r.horse.downT > 0)) C.push(r.horse.load ? { verb: 'mount', line: 'prompt.mount_unstow', target: r.horse, p: 50, alt: { verb: 'unstow', target: r.horse, hold: HOLD.lead } } : { verb: 'mount', line: r.leading ? 'prompt.mount' : 'prompt.mount_lead', target: r.horse, p: 50, alt: r.leading ? null : { verb: 'lead', target: r.horse, hold: HOLD.lead } });   // (with a load on her: a tap still mounts, a hold takes the load down)
    if (r.horse && r.horse.load && near(r.horse, 3.2) && !r.carry && (r.horse.deadHorse || r.horse.downT > 0)) C.push({ verb: 'unstow', line: r.horse.load.carcass ? 'prompt.unstow_carcass' : 'prompt.unstow', target: r.horse, p: 47 });   // (she can't be mounted: the load comes down with a tap)
    // (beside the horse at a place's own spot, the fire, a bed, the chopping block, a shop's door: the key does what she
    //  faces. Against Juniper, or facing her (within 45°) more squarely than the spot (its at, when it has one), it
    //  mounts; else the spot's verb. Whichever came first, one was out of reach: at the camp the stew took the key from
    //  the mount, and at a door the mount would take it from the shop)
    const off = (x, y) => Math.abs(angDiff(r.yaw, Math.atan2(y - r.y, x - r.x)));
    const mt = C.find(c => c.verb === 'mount'), h = mt && mt.target, hOff = h ? off(h.x, h.y) : PI, against = !!h && Math.hypot(h.x - r.x, h.y - r.y) < 1.2 * M;
    for (const e of ctx.extra || []) C.push(h && e.p < mt.p && (against || (hOff < PI / 4 && (!e.at || hOff < off(e.at[0], e.at[1])))) ? { ...e, p: mt.p + .5 } : e);
  }
  const d = c => c.target ? Math.hypot(c.target.x - r.x, c.target.y - r.y) : 0;
  C.sort((a, b) => a.p - b.p || d(a) - d(b));   // (of two alike, the nearer: two men with their hands up, the key ties the one beside her)
  return C[0] || null;
}
/** the effect of an interaction once its key is pressed (or held long enough): returns a note's line or null */
export function act(r, it, ctx) {
  const t = it.target, w = ctx.world;
  switch (it.verb) {
    case 'mount': r.leading = null; return r.mount(w) ? null : null;
    case 'lead': t.ai = 'lead'; t.target = r; r.leading = t; return 'note.leading';
    case 'unlead': if (r.leading) { r.leading.ai = 'idle'; r.leading.target = null; } r.leading = null; return null;
    case 'dismount': r.data.getDown = true; return null;
    case 'tie': t.tied = true; t.surrendered = false; t.stunned = false; t.alive = true; if (t.brain) t.brain.state = 'tied'; t.surrender = 0; return 'note.tied';
    case 'loot': {
      const all = it.all ? (ctx.bodies || []).filter(b => b.dead && !b.looted && Math.hypot(b.x - r.x, b.y - r.y) < 3 * M) : [t];
      let cash = 0, rounds = 0;
      for (const b of all) { b.looted = true; cash += b.loot ? b.loot.cash || 0 : 0; rounds += b.loot ? b.loot.rounds || 0 : 0; }
      if (ctx.purse) ctx.purse(cash, 'found'); if (r.arms && rounds) r.arms.ammo.pistol += rounds;
      return { line: 'note.looted', vals: { dollars: cash.toFixed(2), rounds } };
    }
    case 'carry': r.carry = t; t.carried = r; return null;
    case 'drop': { const b = r.carry; if (b) { b.carried = null; b.x = r.x + Math.cos(r.yaw) * 1.4 * M; b.y = r.y + Math.sin(r.yaw) * 1.4 * M; b.z = w.ground(b.x, b.y); if (b.actor) b.actor.place(b.x, b.y, b.z + 1); } r.carry = null; return null; }
    case 'stow': { const b = r.carry; if (b && b.pelt) { (t.pelts || (t.pelts = [])).push(b); r.carry = null; return 'note.pelt_stowed'; } if (b) { b.carried = t; t.load = b; } r.carry = null; return 'note.stowed'; }
    case 'skin': if (ctx.skin) return ctx.skin(t); return null;
    case 'unstow': { const b = t.load; t.load = null; if (b) { r.carry = b; b.carried = r; } return null; }
    case 'revive': t.down = false; if (t.revive) t.revive(40); return 'note.revived';
    case 'surrender': r.surrender = 1; if (ctx.surrender) ctx.surrender(r); return null;
    default: return it.act ? it.act(r, ctx) : null;
  }
}
