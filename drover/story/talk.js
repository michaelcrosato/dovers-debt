// Talking to people (S7): what a townsperson says and does when Jo greets, antagonizes, robs or defuses them, by
// their temperament (friendly, wary, ornery, coward), Jo's Standing band and what she did to them today; and bumps:
// walking into someone gives a 3 s window to apologise (Greet) before it counts against her. Standing moves here
// (sim/standing.js); a robbery or a punch is a crime for the law (story/law.js).
import { M } from '../core.js';
/** one person's answer: { line (an id), vals } shown as a subtitle with their name */
function say(p, who, line, vals) { p.say = { name: who.name, line, vals, t: 3.2 }; }
/** a focus verb on someone: S the story, p the player, req { verb, who }, ctx { day } */
export function talk(S, p, req, ctx) {
  const r = p.rider, who = req.who, T0 = who.townie, day = ctx.day, band = S.standing.band;
  if (who.outfit) { r.yaw = Math.atan2(who.y - r.y, who.x - r.x); const n = who.greetN = (who.greetN || 0) + (req.verb === 'antagonize' ? 0 : 1); say(p, who, req.verb === 'antagonize' ? 'talk.camp_antag' : n <= 1 ? `talk.camp.${who.outfit}.${band}` : `talk.camp.again.${(n - 2) % 4}`);   /* (the second greeting and after: not the same line again) */ r.act2 = req.verb === 'antagonize' ? 'antagonize' : 'greet'; r.act2T = 0; return; }   // (the outfit: their talk follows her Standing)
  if (!T0) return;
  r.yaw = Math.atan2(who.y - r.y, who.x - r.x);
  switch (req.verb) {
    case 'greet': {
      if (T0.bump && T0.bump.t > 0) { T0.bump = null; say(p, who, 'talk.apology_ok'); return; }   // (an apology in time: no harm done)
      if (T0.mem.robbed) { say(p, who, 'talk.after_rob'); return; }
      if (T0.mem.antag) { say(p, who, 'talk.after_antag'); return; }
      if (T0.mem.greeted) { say(p, who, 'talk.again'); return; }
      T0.mem.greeted = true; const got = S.standing.greet(T0.id, day);
      say(p, who, `talk.greet.${T0.temper}.${band}`); p.standingNote = got; r.act2 = 'greet'; r.act2T = 0;
      return;
    }
    case 'antagonize': {
      T0.mem.antag = (T0.mem.antag || 0) + 1; r.act2 = 'antagonize'; r.act2T = 0;
      if (T0.temper === 'coward') { T0.flee = 6; T0.fleeFrom = r; say(p, who, 'talk.antag.coward'); return; }
      if (T0.temper === 'ornery' || T0.mem.antag >= 3) { T0.fight = 14; S.standing.deed('antagonizeFight', day); say(p, who, 'talk.antag.fight'); return; }
      say(p, who, `talk.antag.${T0.temper}${T0.mem.antag > 1 ? '2' : ''}`);
      return;
    }
    case 'defuse': {
      if (T0.fight > 0) { T0.fight = 0; T0.mem.antag = Math.max(0, T0.mem.antag - 1); say(p, who, 'talk.defused'); }
      return;
    }
    case 'rob': {
      if (T0.mem.robbed) { say(p, who, 'talk.robbed_again'); return; }
      T0.mem.robbed = true; who.surrender = 1; T0.flee = 4; T0.fleeFrom = r;
      const cash = 2 + Math.floor(S.rnd() * 7); S.ledger.earn(cash, 'found');   // (robbing a stranger: 'found', the hard share)
      S.standing.deed('robStranger', day); say(p, who, 'talk.robbed', { dollars: cash });
      if (S.law) S.law.crime('robbery', r, who);
      return;
    }
  }
}
/** accidents (S7, S8): walking into someone gives a 3 s window to apologise (Greet) before it counts (they remember
 *  it); knocking someone down with the horse is forgiven if she stops (or greets them) within 3 s, else it is an assault */
export function bumps(S, p, dt) {
  const r = p.rider; if (!r.alive) return;
  for (const T0 of S.town.out) {
    const q = T0.r; if (!q.alive) continue;
    if (T0.bump) {
      T0.bump.t -= dt; if (T0.bump.horse && r.speed < 12) { T0.bump = null; say(p, q, 'talk.knock_ok'); continue; }   // (she stopped: an accident)
      if (T0.bump.t <= 0) { const B = T0.bump; T0.bump = null; T0.mem.antag = (T0.mem.antag || 0) + 1; if (B.horse) { S.standing.deed('assault', S.clock.day); if (S.law) S.law.crime('assault', r, q); } }
      continue;
    }
    if (T0.bumpCool > S.t) continue;
    const d = Math.hypot(q.x - r.x, q.y - r.y);
    if (!r.riding && r.speed > 45 && d < .85 * M) { T0.bump = { t: 3 }; T0.bumpCool = S.t + 6; say(p, q, 'talk.bump'); }
    else if (r.riding && r.speed > 70 && d < 1.5 * M) { T0.bump = { t: 3, horse: true }; T0.bumpCool = S.t + 6; T0.flee = 3; T0.fleeFrom = r; { const a = Math.atan2(q.y - r.y, q.x - r.x); q.hitKick = [Math.cos(a) * 22, Math.sin(a) * 22, 4]; q.hitZone = 'chest'; } say(p, q, 'talk.knocked'); }
  }
}
