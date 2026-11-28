// The in-page proofs of the world systems (P4: S6–S12 and S15), run by tests/browser/systems.mjs beside S1–S5. Each
// drives the game through its own input (focus, the use key, the panels' keys) and reads the game's own state.
// Helpers from SETUP (systems.mjs): g, S, I, M, adv, fresh, aimAt, atDoor, focus, unfocus, toward, T.

import { readFileSync } from 'node:fs';
const FAKEPAD = readFileSync(new URL('./fakepad.js', import.meta.url), 'utf8');

export const WORLD = {
  // S14 Interface: the prompts in the player's own keys (and a rebinding), a pad's own glyphs, the satchel worked by
  // the pad alone, the map setting the waypoint the radar shows, the journal's objective, the text size
  S14: async tab => { await tab.addScriptTag({ content: FAKEPAD }); return tab.evaluate(() => {
    const { g, S, I, M, adv, T } = __T, out = []; let P = __T.fresh(), r = P.rider; const h = r.horse;
    const kbd = () => { g.advance(1e-6, { draw: true }); const e = document.querySelector('.dd-prompts .dd-prompt kbd'); return e ? e.textContent : ''; };
    const pad = (b, s = .05) => { window.__pad(0, { buttons: { [b]: 1 } }); adv(s); window.__pad(0, {}); adv(.05); };
    // the keys: the use key's prompt beside Juniper, then rebound to U, then back
    r.place(h.x - Math.cos(h.yaw - Math.PI / 2) * 1.2, h.y - Math.sin(h.yaw - Math.PI / 2) * 1.2); adv(.2); const k0 = kbd();
    const rb = g.input.rebind('use', 'keys', 'KeyU'); adv(.1); const k1 = kbd(); g.input.rebind('use', 'keys', 'KeyE'); adv(.1); const k2 = kbd();
    out.push([`the prompt beside Juniper reads the player's key: "${k0}"; rebound to U (${rb}): "${k1}"; back: "${k2}"`, k0 === 'E' && k1 === 'U' && k2 === 'E']);
    // a pad: its own glyph on the same prompt once the pad is used
    pad(13); const kp = kbd(), dev = g.input.lastDevice;
    out.push([`a pad pressed (device ${dev}): the prompt reads "${kp}", the pad's own button for use`, dev === 'gamepad' && kp && kp !== 'E' && kp === g.input.label('use', 'gamepad')]);
    // the satchel worked by the pad alone: open (d-pad left), down, confirm, cancel
    r.place(r.x + 6 * M, r.y); adv(.2); pad(14); const open1 = !!S.trade.panel; const row0 = open1 ? S.trade.panel.row : -1; pad(13); const row1 = open1 ? S.trade.panel.row : -1;
    const n0 = JSON.stringify(S.satchel.n); pad(0); const acted = JSON.stringify(S.satchel.n) !== n0 || (S.trade.panel && S.trade.panel.msgT > 0); pad(1); const shut = !S.trade.panel;
    out.push([`the satchel by the pad: opened ${open1} (d-pad left), the cursor ${row0} → ${row1} (d-pad down), confirm acted ${!!acted}, cancel closed it ${shut}`, open1 && row1 !== row0 && !!acted && shut]);
    // the map (the pad's back button): a found place picked becomes the waypoint, and the radar shows it
    pad(8); const mOpen = !!S.mapPanel, rows = mOpen ? S.mapPanel.o.cols[0].rows.map(x => x.label) : []; pad(0); const wp = P.waypointId; pad(1); adv(.2);
    g.advance(1e-6, { draw: true }); const goal = !!P.hud.radar.querySelector('i.goal:not([hidden])');
    out.push([`the map: open ${mOpen}, found places [${rows.join(', ')}], the first picked: waypoint ${wp}; the map shut ${!S.mapPanel}; the radar's goal dot ${goal}`, mOpen && rows.length >= 1 && !!wp && !S.mapPanel && !!P.waypoint && goal]);
    // the journal: the objective as the HUD shows it, the people met, the ledger
    I.tap('journal'); adv(.2); const jOpen = !!S.journal, jText = jOpen ? S.journal.el.textContent : '', obj = S.chapter ? S.chapter.objective() : '';
    I.tap('cancel'); adv(.2);
    out.push([`the journal (J): open ${jOpen}; it reads the objective "${obj}" and the ledger line: ${jText.includes(obj) && jText.includes(T('journal.title'))}; closed ${!S.journal}`, jOpen && !!obj && jText.includes(obj) && !S.journal]);
    // text size: the HUD's words grow with the setting
    const fs = () => parseFloat(getComputedStyle(document.querySelector('.dd-tl .obj')).fontSize); g.advance(1e-6, { draw: true }); const f0 = fs(); g.settings.set('textSize', 'largest'); adv(.1); g.advance(1e-6, { draw: true }); const f1 = fs(); g.settings.set('textSize', 'normal'); adv(.1);
    out.push([`text size: the objective at ${f0.toFixed(1)} px, "largest" ${f1.toFixed(1)} px`, f1 >= f0 * 1.45]);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }); },
  // S6 Standing: diminishing greetings (cannot be farmed), the deed table, prices and lines by band
  S6: async tab => tab.evaluate(() => {
    const { S, I, M, adv, fresh, atDoor, focus, unfocus, T } = __T, out = []; let P = fresh(), r = P.rider;
    S.clock.t = 11 * 50; adv(.1);
    const gains = [];
    for (const id of ['martha', 'tomas', 'ade', 'nell', 'otis', 'rosa']) { const q = atDoor(id).r, v0 = S.standing.v; focus(q); I.tap('use'); adv(.1); unfocus(); gains.push(Math.round((S.standing.v - v0) * 1e4) / 1e4); }
    const day1 = gains.reduce((a, b) => a + b, 0), m = atDoor('martha').r, v1 = S.standing.v; focus(m); I.tap('use'); adv(.1); unfocus(); const again = S.standing.v - v1, line = P.say && P.say.line;
    out.push([`greetings through focus: +${gains.join(', +')} (the day: +${day1.toFixed(3)}); Martha again: +${again.toFixed(2)} ("${line}")`, gains[0] === .2 && gains[1] === .1 && gains[2] === .05 && day1 < .4 && again === 0 && line === 'talk.again']);
    for (let k = 0; k < 200; k++) S.standing.greet('crowd' + k, S.clock.day);
    out.push([`two hundred more greetings the same day: the day's total +${(S.standing.v).toFixed(6)} (a series 0.2 × 0.5ⁿ⁻¹: never more than 0.4 a day, it cannot be farmed)`, S.standing.v <= .4 + 1e-9 && S.standing.v > .39]);
    // deeds: rob a stranger −2; a wasteful kill −0.5; the chore +0.25 once a day; paying a bounty 0
    const d = [S.standing.deed('robStranger', 1), S.standing.deed('wastefulKill', 1), S.standing.deed('firewood', 1), S.standing.deed('firewood', 1), S.standing.deed('payBounty', 1), S.standing.deed('donate5', 1, 9)];
    out.push([`deeds: rob ${d[0]}, wasteful kill ${d[1]}, firewood ${d[2]} then ${d[3]} the same day, a bounty paid ${d[4]}, $45 donated +${d[5]} (capped at +1)`, d[0] === -2 && d[1] === -.5 && d[2] === .25 && d[3] === 0 && d[4] === 0 && d[5] === 1]);
    // prices: the store's beans at Standing +6 and −6
    const beans = v => { P = fresh(); r = P.rider; S.clock.t = 11 * 50; S.standing.v = v; adv(.1); const dr = atDoor('martha'); r.place(dr.r.x, dr.r.y + 1.6 * M, -Math.PI / 2); adv(.2); I.tap('use'); adv(.15); const pn = S.trade.panel; if (!pn) return null; const row = pn.o.cols[0].rows.find(x => x.label === T('item.beans')); I.tap('cancel'); adv(.1); return row ? parseFloat(row.note.replace(/[^\d.]/g, '')) : null; };
    const hi = beans(6), lo = beans(-6);
    out.push([`beans at the Mercantile: $${hi} at Standing +6, $${lo} at −6 (×0.88 and ×1.12 of design §8's $0.75)`, hi === .66 && lo === .84]);
    // greetings warm or cold by band, and the outfit's talk
    const greetAt = v => { P = fresh(); r = P.rider; S.clock.t = 11 * 50; S.standing.v = v; adv(.1); const q = atDoor('otis').r; focus(q); I.tap('use'); adv(.1); unfocus(); const a = P.say && P.say.line; const sid = S.camp.folk.find(f => f.outfit === 'sid'); r.place(sid.x - 3 * M, sid.y, 0); adv(.05); focus(sid); I.tap('use'); adv(.1); unfocus(); return [a, P.say && P.say.line]; };
    const [warm, sidHi] = greetAt(4), [cold, sidLo] = greetAt(-4);
    out.push([`by band: Otis "${warm}" at +4, "${cold}" at −4; Sid "${sidHi}" / "${sidLo}"`, warm === 'talk.greet.friendly.high' && cold === 'talk.greet.friendly.low' && sidHi === 'talk.camp.sid.high' && sidLo === 'talk.camp.sid.low']);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }),

  // S7 Focus verbs: greet, antagonize, rob, defuse; temperaments; memory for the day; the bump's window to apologise
  S7: async tab => tab.evaluate(() => {
    const { S, I, M, adv, fresh, atDoor, focus, unfocus, T } = __T, out = []; let P = fresh(), r = P.rider;
    S.clock.t = 11 * 50; adv(.1);
    const ade = atDoor('ade'), seen = focus(ade.r), pr = P.ctl.prompts.map(x => x.text);
    out.push([`focus on Ade (12 m, no gun): ${pr.join(' | ')}`, seen && pr.includes(T('prompt.greet', { name: T('npc.ade') })) && pr.includes(T('prompt.antagonize', { name: T('npc.ade') })) && !pr.some(t => t === T('prompt.rob', { name: T('npc.ade') }))]);
    unfocus(); P.arms.equip('revolver'); __T.drawGun(); focus(ade.r); const pr2 = P.ctl.prompts.map(x => x.text); unfocus(); adv(4.5);   // (unaimed for 4 s, the gun goes back)
    out.push([`with a gun drawn: ${pr2.join(' | ')}`, pr2.includes(T('prompt.rob', { name: T('npc.ade') }))]);
    // temperaments: the ornery squares up (and Defuse calms him), the coward runs, the friendly bristles and remembers
    const wade = atDoor('wade'); focus(wade.r); I.tap('verb'); adv(.1); const fight = wade.fight > 0; const pr3 = P.ctl.prompts.map(x => x.text); focus(wade.r); const pr4 = P.ctl.prompts.map(x => x.text); I.tap('use'); adv(.1); unfocus();
    out.push([`antagonize Wade (ornery): squares up ${fight}; the prompt becomes "${pr4[0]}"; Defuse: fight over ${wade.fight === 0} ("${P.say && P.say.line}")`, fight && pr4[0] === T('prompt.defuse', { name: T('npc.wade') }) && wade.fight === 0 && P.say.line === 'talk.defused']);
    const fen = atDoor('fen'); focus(fen.r); I.tap('verb'); adv(.1); unfocus(); out.push([`antagonize Fen (coward): runs ${fen.flee > 0}`, fen.flee > 0]);
    const nell = atDoor('nell'); focus(nell.r); I.tap('verb'); adv(.1); const l1 = P.say.line; unfocus(); focus(nell.r); I.tap('use'); adv(.1); const l2 = P.say.line; unfocus();
    S.clock.t += 24 * 50; adv(.2); const n2 = atDoor('nell'); focus(n2.r); I.tap('use'); adv(.1); const l3 = P.say.line; unfocus();
    out.push([`Nell remembers: antagonized "${l1}", then a greeting "${l2}"; the next day "${l3}"`, l1 === 'talk.antag.friendly' && l2 === 'talk.after_antag' && l3.startsWith('talk.greet.friendly')]);
    // a bump: 3 s to apologise
    const bump = id => { const t = atDoor(id), q = t.r; r.place(q.x - 3 * M, q.y, 0); P.cam.yaw = 0; P.cam.base = 0; P.cam.orbit = 0; adv(.05); I.hold('mvUp'); I.hold('sprint'); let k = 0; while (!t.bump && k++ < 90) adv(1 / 30); I.hold('mvUp', false); I.hold('sprint', false); return t; };
    const otis = bump('otis'), got = !!otis.bump; focus(otis.r); I.tap('use'); adv(.1); unfocus();
    out.push([`bumped Otis: "${got ? 'talk.bump' : 'none'}"; a greeting within 3 s: "${P.say.line}", held against her ${otis.mem.antag}`, got && P.say.line === 'talk.apology_ok' && otis.mem.antag === 0]);
    const tomas = bump('tomas'), got2 = !!tomas.bump; adv(3.3);
    out.push([`bumped Tomas and walked on: it counts after 3 s (held against her ${tomas.mem.antag})`, got2 && tomas.mem.antag === 1]);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }),

  // S8 Law: witness → report → wanted → lawmen → surrender; stopped witness; mask; losing the search; paying; murder
  S8: async tab => tab.evaluate(() => {
    const { g, S, I, M, adv, fresh, atDoor, focus, unfocus, T } = __T, out = []; let P = fresh(), r = P.rider;
    S.clock.t = 11 * 50; S.ledger.earn(30, 'work'); adv(.1);
    const rob = id => { const t = atDoor(id); P.arms.equip('revolver'); __T.nearTo(t.r); __T.drawGun(); focus(t.r); I.tap('reload'); adv(.1); return t; };
    const v0 = S.standing.v, m = rob('martha'); const R = S.law.reports[0];
    out.push([`robbed Martha at gunpoint (${P.say && P.say.line}): Standing ${(S.standing.v - v0).toFixed(1)}; a witness runs to report (${R ? T(R.t0.r.name) + ', ' + R.t.toFixed(0) + ' s' : 'none'})`, P.say.line === 'talk.robbed' && S.standing.v - v0 === -2 && !!R && Math.abs(R.t - 12) < .5]);
    unfocus(); r.place(r.x - 60 * M, r.y); adv(12.5);
    const W = S.law.L.wanted.town; out.push([`not stopped: wanted in town (${W ? W.level : 'no'}), bounty $${S.law.L.bounty.town}; ${S.law.lawmen.length} lawmen ride out`, !!W && W.level === 'stop' && S.law.L.bounty.town === 40 && S.law.lawmen.length === 2]);
    let k = 0; while (!S.law.lawNear && k++ < 120) adv(.5); const asked = P.say && P.say.line, states = S.law.lawmen.map(gm => gm.state).join(','), pr = P.ctl.prompts.map(x => x.text);
    out.push([`lawmen within 30 m after ${(k * .5).toFixed(1)} s (${states}): "${asked}"; prompt ${pr.join(' | ')}`, S.law.lawNear && asked === 'talk.hands_up' && !states.includes('combat') && pr.includes(T('prompt.surrender'))]);
    const purse0 = S.purse; I.hold('use'); adv(1.1); I.hold('use', false); adv(.2);
    out.push([`surrendered: ${S.clock.hhmm} day ${S.clock.day}, paid $${(purse0 - S.purse).toFixed(0)} of the $40 (her purse held $${purse0.toFixed(0)}), wanted ${!!S.law.L.wanted.town}, bounty $${S.law.L.bounty.town}`, S.clock.hhmm === '07:00' && S.clock.day === 2 && purse0 - S.purse === Math.min(40, purse0) && !S.law.L.wanted.town && S.law.L.bounty.town === 0]);
    // a witness held at gunpoint for a second does not report
    P = fresh(); r = P.rider; S.clock.t = 11 * 50; adv(.1); const t2 = rob('tomas'); const R2 = S.law.reports[0]; let held = 0; for (let j = 0; j < 30; j++) { const q = R2.t0.r; if (Math.hypot(q.x - r.x, q.y - r.y) > 9 * M) r.place(q.x - 5 * M, q.y); focus(q); held = R2.held; }
    unfocus(); adv(13); out.push([`a witness held at gunpoint (${held.toFixed(1)} s): stopped ${!!R2.stopped}, wanted ${!!S.law.L.wanted.town}`, R2.stopped && !S.law.L.wanted.town]);
    // masked: wanted, but nothing on her name
    P = fresh(); r = P.rider; S.clock.t = 11 * 50; adv(.1); r.masked = true; rob('ade'); unfocus(); r.place(r.x - 60 * M, r.y); adv(12.5);
    out.push([`masked (the bandana): wanted ${!!S.law.L.wanted.town}, bounty $${S.law.L.bounty.town || 0}`, !!S.law.L.wanted.town && !(S.law.L.bounty.town > 0)]);
    // lose them: out of the 250 m zone and unseen for 30 s
    r.place(1000 * M, 1260 * M); let lost = 0; while (S.law.L.wanted.town && lost++ < 50) adv(1); out.push([`out of the 250 m zone and unseen: the search given up after ${lost} s ("${P.note}"), wanted ${!!S.law.L.wanted.town}`, !S.law.L.wanted.town && P.note === 'note.lost_law' && lost >= 30 && lost <= 33]);
    // an assault (a punch), reported: pay $5 at the marshal's post counter; no Standing for paying
    P = fresh(); r = P.rider; S.clock.t = 11 * 50; S.ledger.earn(10, 'work'); adv(.1); const o = atDoor('otis'); r.place(o.r.x - 1.2 * M, o.r.y, 0); P.cam.yaw = 0; P.cam.base = 0; P.cam.orbit = 0; adv(.05); I.tap('melee'); adv(.6); unfocus(); r.place(r.x - 50 * M, r.y); adv(12.5);
    const b5 = S.law.L.bounty.town, md = __T.door('marshal'); r.place(md[0] * M, (md[1] + 1.5) * M); adv(.2);
    const pr5 = P.ctl.prompts.map(x => x.text), sv = S.standing.v, pu = S.purse; I.tap('use'); adv(.2);
    out.push([`a punch reported: bounty $${b5}, level ${S.law.level || '-'}; at the post counter "${pr5[0]}": paid $${(pu - S.purse).toFixed(0)}, Standing ${(S.standing.v - sv).toFixed(2)}, wanted ${!!S.law.L.wanted.town}`, b5 === 5 && pu - S.purse === 5 && S.standing.v === sv && !S.law.L.wanted.town]);
    // proportionate: a killing brings lawmen who shoot
    P = fresh(); r = P.rider; S.clock.t = 11 * 50; adv(.1); const c = atDoor('cal'), wit = atDoor('nell').r; c.r.place(1300 * M, 1040 * M, Math.PI); r.place(1294 * M, 1040 * M, 0); wit.place(c.r.x + 9 * M, r.y + 3 * M, Math.PI); adv(.1);   /* (in the open middle of the street's east end: no one else on the line of fire now the town stands at its doors) */
    { let n = 0; while (c.r.alive && n++ < 10) { const o = [r.x, r.y, r.z + 24], v = [c.r.x - o[0], c.r.y - o[1], c.r.z + 20 - o[2]], l = Math.hypot(...v); S.combat.fire(r, 'revolver', o, v.map(q => q / l), { force: true }); adv(.3); } }
    const killed = !c.r.alive; r.place(r.x - 60 * M, r.y); adv(13); adv(2);
    out.push([`murder (Cal shot dead ${killed}, before witnesses): wanted level ${S.law.L.wanted.town && S.law.L.wanted.town.level}, bounty $${S.law.L.bounty.town}, the lawmen ${S.law.lawmen.map(gm => gm.state).join(',')}`, killed && S.law.L.bounty.town === 50 && S.law.L.wanted.town && S.law.L.wanted.town.level === 'shoot' && S.law.lawmen.every(gm => gm.state === 'combat')]);
    // accidents: knocked down by the horse, forgiven if she stops; ridden on, an assault
    const knock = (stop) => { P = fresh(); r = P.rider; S.clock.t = 11 * 50; adv(.1); const t = atDoor('jesse'), q = t.r; q.place(1300 * M, 1040 * M, Math.PI); const h = r.horse; h.place(q.x - 30 * M, q.y + .4 * M, 0);   /* (down the middle of the street: clear of the folk at their doors) */ r.place(h.x, h.y - 1.5 * M, 0); adv(.05); I.tap('use'); adv(1.2); P.cam.yaw = 0; P.cam.base = 0; P.cam.orbit = 0;
      I.hold('mvUp'); I.hold('sprint'); let n = 0; while (!t.bump && n++ < 240) adv(1 / 30); I.hold('sprint', false); if (stop) I.hold('mvUp', false); adv(3.4); I.hold('mvUp', false); return { t, hit: n < 240 }; };
    const a = knock(true), aLine = P.say && P.say.line, aSt = S.standing.v, aRep = S.law.reports.length; const b = knock(false), bSt = S.standing.v, bRep = S.law.reports.length + (S.law.L.wanted.town ? 1 : 0);
    out.push([`knocked Jesse with the horse and stopped: "${aLine}", Standing ${aSt}, reports ${aRep}; rode on: Standing ${bSt}, reported ${bRep > 0}`, a.hit && aLine === 'talk.knock_ok' && aSt === 0 && aRep === 0 && b.hit && bSt === -1 && bRep > 0]);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }),

  // S9 Wildlife and hunting: species and behaviours, prints and Sign, the grade rule, skin, carry, stow, sell, waste
  S9: async tab => tab.evaluate(() => {
    const { S, I, M, adv, fresh, T } = __T, out = []; let P = fresh(), r = P.rider;
    S.clock.t = 10 * 50; r.place(900 * M, 1300 * M, 0); r.horse.place(902 * M, 1301 * M); adv(9);
    const kinds = k => S.wild.animals.filter(a => a.kind === k && a.alive).length;
    out.push([`by day on the grass: ${kinds('pronghorn')} pronghorn (herds), ${kinds('rabbit')} rabbits, ${kinds('coyote')} coyotes`, kinds('pronghorn') >= 4 && kinds('rabbit') >= 1 && kinds('coyote') >= 1]);
    const herd = S.wild.animals.filter(a => a.kind === 'pronghorn' && a.alive)[0].herd, mates = S.wild.animals.filter(a => a.herd === herd).length;
    // wary: a pronghorn runs from a rider at 60 m; a crouched hunter on foot gets to 45 m
    const scare = crouch => { const a = S.wild.animals.find(x => x.kind === 'pronghorn' && x.alive); a.state = 'graze'; a.scared = 0; a.fleeFrom = null; r.place(a.x - (crouch ? 45 : 60) * M, a.y, 0); if (crouch !== r.crouch) { I.tap('crouch'); } adv(.2); const s = a.state; if (r.crouch) { I.tap('crouch'); adv(.1); } return s; };
    const stand = scare(false), low = scare(true);
    out.push([`a herd of ${mates}; standing at 60 m a pronghorn ${stand === 'flee' ? 'runs' : 'grazes'}; crouched at 45 m it ${low === 'flee' ? 'runs' : 'grazes on'}`, mates >= 4 && stand === 'flee' && low !== 'flee']);
    // prints: fresh, and gone after 180 s
    const pr0 = S.wild.prints.length, fresh0 = S.wild.prints.filter(p => S.t - p.t < 5).length;
    out.push([`prints on the ground: ${pr0} (${fresh0} from the last 5 s); the oldest is ${(S.t - Math.min(...S.wild.prints.map(p => p.t))).toFixed(0)} s old (they last 180 s)`, pr0 > 10 && S.wild.prints.every(p => S.t - p.t < 180)]);
    // Sign: the nearest animal named with its quality
    I.hold('sign'); adv(.2); __T.g.advance(1 / 60, { draw: true }); const sign = P.hud.sub.textContent; I.hold('sign', false); adv(.1);
    out.push([`Sign held: "${sign}"`, /★|☆/.test(sign)]);
    // grades: the right weapon and a clean shot keep the animal's quality; the wrong weapon or a poor hit lose stars
    const shoot = (kind, weapon, zone, dist = 25) => { const a = S.wild.animals.find(x => x.kind === kind && x.alive); if (!a) return null; a.x = r.x + dist * M; a.y = r.y; a.z = S.world.ground(a.x, a.y); a.yaw = Math.PI / 2; a.state = 'graze'; adv(1 / 60);
      let n = 0; while (a.alive && n++ < 12) { const sh = a.hitShapes().find(s => s.zone === zone), tg = [(sh.a[0] + sh.b[0]) / 2, (sh.a[1] + sh.b[1]) / 2, (sh.a[2] + sh.b[2]) / 2], o = [r.x, r.y, r.z + 24], v = [tg[0] - o[0], tg[1] - o[1], tg[2] - o[2]], l = Math.hypot(...v);
        S.combat.fire(r, weapon, o, v.map(q => q / l), { force: true }); adv(.05); } return a; };   // (aimed afresh each shot: a hit animal runs)
    const A = shoot('pronghorn', 'repeater', 'chest'), B = shoot('pronghorn', 'revolver', 'limb'), C = shoot('rabbit', 'shotgun', 'chest', 10);
    const want = (a, fit, hit) => Math.max(1, Math.min(3, a.quality + fit + hit));
    out.push([`grades: pronghorn, repeater, heart: ${A.grade}★ (quality ${A.quality}); pronghorn, revolver, haunch: ${B.grade}★ (q ${B.quality}); rabbit, shotgun: ${C ? C.grade + '★ (q ' + C.quality + ')' : '-'}`, A.grade === want(A, 0, 0) && B.grade === want(B, -1, -1) && (!C || C.grade === want(C, -1, -2)) && A.worst === 'chest']);
    __T.g.advance(1 / 60, { draw: true });
    out.push([`carrion birds over the carcasses: ${S.wild.carcasses.length} carcasses, ${S.wild.birds || 0} birds drawn`, S.wild.carcasses.length >= 2 && (S.wild.birds || 0) >= 3]);
    // skin (1.5 s): the pelt to Juniper (within 25 m), the meat to the satchel
    r.horse.place(A.x - 4 * M, A.y); r.place(A.x - 1.2 * M, A.y, 0); adv(.2); const pp = P.ctl.prompts.map(x => x.text); const t0 = S.t; I.hold('use'); let n = 0; while (!A.skinned && n++ < 200) adv(1 / 60); const took = S.t - t0; I.hold('use', false); adv(.2);
    out.push([`skinning ("${pp[0]}", held): ${took.toFixed(2)} s; pelt on Juniper ${JSON.stringify((r.horse.pelts || []).map(q => q.kind + q.grade))}, raw meat ${S.satchel.count('rawmeat')}`, A.skinned && took < 1.7 && took > 1.3 && r.horse.pelts.length === 1 && S.satchel.count('rawmeat') >= 1]);
    // carry a carcass: walk only, then over Juniper
    r.place(B.x - 1.2 * M, B.y, 0); adv(.2); const carryP = P.ctl.prompts.map(x => x.text); I.tap('use'); adv(1.4); const carried = !!(r.carry && r.carry.carcass); I.hold('mvUp'); I.hold('sprint'); adv(1.5); const sp = r.speed; I.hold('mvUp', false); I.hold('sprint', false); adv(.3);
    r.horse.place(r.x + 1.5 * M, r.y); adv(.2); I.tap('use'); adv(1.5); const stowed = r.horse.load && r.horse.load.carcass;
    out.push([`carry the second carcass ("${carryP[0]}"): carried ${carried}, at most a walk (${Math.round(sp)}); stowed on Juniper ${!!stowed}`, carried && sp <= 30 && !!stowed]);
    // sell at the butcher: the pelt and the carcass, tagged hunt
    S.clock.t = Math.floor(S.clock.t / 1200) * 1200 + 11 * 50; adv(.1); const bu = __T.door('butcher'); r.place(bu[0] * M, (bu[1] + 1.5) * M, -Math.PI / 2); r.horse.place(r.x + 3 * M, r.y + 3 * M); adv(.2); I.tap('use'); adv(.15);
    const pn = S.trade.panel, sells = pn ? pn.o.cols[1].rows.map(x => x.label + ' ' + x.note) : []; const p0 = S.purse;
    // (the prices shown: the pelt by its species and grade, the carcass its pelt and its meat, design §8's table)
    const peltRow = pn && pn.o.cols[1].rows.find(x => x.label.includes('\u2605')), carRow = pn && pn.o.cols[1].rows.find(x => x.label === T('item.carcass', { name: T('animal.pronghorn') }));
    const shown = [peltRow, carRow].reduce((a, x) => a + (x ? parseFloat(x.note.replace(/[^\d.]/g, '')) : 0), 0), stars = peltRow ? (peltRow.label.match(/\u2605/g) || []).length : 0;
    const table = [3, 7, 12][stars - 1] + ([3, 7, 12][(B.grade || 1) - 1] + 3);
    const sellRow = test => { const i = pn.o.cols[1].rows.findIndex(test); if (i < 0) return false; for (let k = 0; k < 8; k++) { I.tap('up'); adv(.02); } for (let k = 0; k < i; k++) { I.tap('down'); adv(.02); } I.tap('confirm'); adv(.05); return true; };
    if (pn) { I.tap('right'); adv(.05); sellRow(x => x.label.includes('\u2605')); sellRow(x => x.label === T('item.carcass', { name: T('animal.pronghorn') })); I.tap('cancel'); adv(.1); }
    const hunt = S.ledger.pocket.lots.filter(l => l.tag === 'hunt').reduce((a, l) => a + l.n, 0);
    out.push([`at Okafor's: ${sells.join('; ')}; sold the ${stars}★ pelt and the ${B.grade}★ carcass for $${(S.purse - p0).toFixed(2)} (shown $${shown.toFixed(2)}; design §8: $${table}), hunt money $${hunt.toFixed(2)}; left on Juniper: ${r.horse.pelts.length} pelts, a load ${!!r.horse.load}`, sells.length === 3 && S.purse - p0 === shown && shown === table && Math.abs(hunt - shown) < .01 && r.horse.pelts.length === 0 && !r.horse.load]);
    // a kill left to waste: Standing −0.5 when she rides away from it
    P = fresh(); r = P.rider; S.clock.t = 10 * 50; r.place(900 * M, 1300 * M, 0); adv(9); const D = shoot('rabbit', 'revolver', 'chest') || shoot('pronghorn', 'repeater', 'chest'); const sv = S.standing.v; r.place(r.x + 560 * M, r.y - 200 * M); r.horse.place(r.x + 2 * M, r.y); adv(61); adv(4.5);
    out.push([`a kill left unskinned, ridden away from: Standing ${(S.standing.v - sv).toFixed(2)}`, S.standing.v - sv === -.5]);
    // wolves: a pack of three at night near the rim, and they attack
    P = fresh(); r = P.rider; S.clock.t = 22 * 50; r.place(1000 * M, 600 * M, 0); r.horse.place(1003 * M, 600 * M); adv(5); const wolves = S.wild.animals.filter(a => a.kind === 'wolf'); const hp0 = r.hp + r.horse.hp; wolves.forEach((w, i) => { w.x = r.x + (20 + i * 3) * M; w.y = r.y; }); adv(6);
    out.push([`night near the rim: ${wolves.length} wolves (${wolves.map(w => w.state).join(',')}); bites taken: ${(hp0 - r.hp - r.horse.hp).toFixed(0)} health`, wolves.length === 3 && wolves.every(w => w.state === 'attack' || !w.alive) && hp0 - r.hp - r.horse.hp > 0]);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }),

  // S10 The outfit: the ledger (contributions as progress), meat and pelts, three upgrades, stew, sleep, the chore
  S10: async tab => tab.evaluate(() => {
    const { S, I, M, adv, fresh, T, spot } = __T, out = []; let P = fresh(), r = P.rider;
    S.clock.t = 9 * 50; adv(.1);
    r.place(...spot('wagon', 2.2), 0); adv(.3);
    const pr = P.ctl.prompts.map(x => x.text); I.tap('use'); adv(.2); const pn = S.camp.panel, title = pn && pn.head.textContent;
    out.push([`at the wagon "${pr[0]}": ${title}`, !!pn && title.includes('$12') && title.includes('$188')]);
    I.tap('confirm'); adv(.1); const tin1 = S.ledger.inTin; S.ledger.earn(10, 'work'); pn.fill(pn.o); I.tap('down'); adv(.05); const sv = S.standing.v; I.tap('confirm'); adv(.1);
    out.push([`gave $1 (the tin $${tin1}), then $5: the tin $${S.ledger.inTin}, Standing +${(S.standing.v - sv).toFixed(2)}; shares ${JSON.stringify(S.ledger.tin.shares())}`, tin1 === 13 && S.ledger.inTin === 18 && S.standing.v - sv === .25]);
    I.tap('cancel'); adv(.1); __T.g.advance(1 / 60, { draw: true }); const hudLine = P.hud.small.textContent;
    out.push([`the HUD keeps the debt in view: "${hudLine}"`, hudLine === T('hud.debt', { tin: 18, owed: 200, short: 182 })]);
    // meat and a pelt into the tin (half the meat's price, the pelt at 80 %), tagged hunt
    S.satchel.add('rawmeat', 4); r.horse.pelts = [{ kind: 'pronghorn', grade: 3, name: 'animal.pronghorn', pelt: true }]; r.horse.place(r.x - 3 * M, r.y + 1 * M); adv(.2); I.tap('use'); adv(.2);
    const rows = S.camp.panel.o.cols[0].rows.map(x => x.label); const meatI = rows.findIndex(l => l === T('ledger.meat', { n: 4 })), tin0 = S.ledger.inTin;
    for (let k = 0; k < meatI; k++) { I.tap('down'); adv(.03); } I.tap('confirm'); adv(.1); const afterMeat = S.ledger.inTin; I.tap('confirm'); adv(.1); const afterPelt = S.ledger.inTin;
    out.push([`meat ×4 into the tin: +$${(afterMeat - tin0).toFixed(2)}; a 3★ pronghorn pelt: +$${(afterPelt - afterMeat).toFixed(2)} (80 % of $12)`, afterMeat - tin0 === 2 && Math.abs(afterPelt - afterMeat - 9.6) < .01]);
    // the upgrades, bought from the tin
    S.ledger.toTin(60, 'work'); S.camp.panel.fill(S.camp.panel.o); I.tap('right'); adv(.05); for (let k = 0; k < 6; k++) { I.tap('up'); adv(.02); } const t0 = S.ledger.inTin; I.tap('confirm'); adv(.05); I.tap('down'); adv(.05); I.tap('confirm'); adv(.05); I.tap('down'); adv(.05); I.tap('confirm'); adv(.05);
    const ups = [...S.camp.ups].join(','), spent = Math.round((t0 - S.ledger.inTin) * 100) / 100, travel = S.camp.panel.o.cols[1].rows.length; I.tap('cancel'); adv(.1);
    out.push([`upgrades from the tin: ${ups} ($${spent} out of the tin); fast travel rows ${travel - 3}`, ups === 'provisions,medicine,tack' && spent === 60 && travel - 3 >= 3]);
    const j0 = S.satchel.count('jerky'), h0 = S.satchel.count('health_tonic'); S.clock.t += 24 * 50; adv(.2);
    out.push([`the next morning: Sid's jerky +${S.satchel.count('jerky') - j0}, Ruth's tonic +${S.satchel.count('health_tonic') - h0}; saddlebags hold ${S.peltCap} pelts`, S.satchel.count('jerky') - j0 === 1 && S.satchel.count('health_tonic') - h0 === 1 && S.peltCap === 4]);
    // stew once a day
    r.reserves.core.health = 40; r.place(...spot('fire', 2.4), 0); adv(.3); const sp = P.ctl.prompts.map(x => x.text)[0]; I.tap('use'); adv(.3); const ate = r.reserves.core.health; adv(.2); const sp2 = P.ctl.prompts.map(x => x.text)[0];
    out.push([`stew ("${sp}"): health core 40 → ${ate}; then "${sp2}"`, sp === T('prompt.stew') && ate > 40 && sp2 === T('prompt.stew_done')]);
    // the chore, once a day
    r.place(...spot('block', 1.8), 0); adv(.3); const cp = P.ctl.prompts.map(x => x.text)[0]; const sv2 = S.standing.v; I.tap('use'); adv(2.6); const cp2 = P.ctl.prompts.map(x => x.text)[0] || '';
    out.push([`the chore ("${cp}"): Standing +${(S.standing.v - sv2).toFixed(2)}; then ${cp2 === T('prompt.chop') ? 'offered again' : 'no more today'}`, cp === T('prompt.chop') && S.standing.v - sv2 === .25 && cp2 !== T('prompt.chop')]);
    // sleep to the hour she picks
    r.reserves.ring.wind = 10; r.place(...spot('bed', 1.6), 0); adv(.3); I.tap('use'); adv(.2); I.tap('down'); adv(.05); I.tap('down'); adv(.05); const d0 = S.clock.day; I.tap('confirm'); adv(.2);
    out.push([`slept until ${S.clock.hhmm} (day ${d0} → ${S.clock.day}); wind ${Math.round(r.reserves.ring.wind)}; autosave "${S.checkpointWhy}"`, S.clock.hhmm === '18:00' && r.reserves.ring.wind >= 99 && S.checkpointWhy === 'sleep']);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }),

  // S11 Economy and items: four shops, one screen to buy and sell, the satchel's stacks and pouch, ammo, cooking, gun oil, honest work
  S11: async tab => tab.evaluate(() => {
    const { S, I, M, adv, fresh, T, door, spot } = __T, out = []; let P = fresh(), r = P.rider;
    S.clock.t = 11 * 50; S.ledger.earn(60, 'work'); adv(.1);
    const open = id => { const d = door(id); r.place(d[0] * M, d[1] * M + (d[1] < 1040 ? 1.6 : -1.6) * M, 0); adv(.2); I.tap('use'); adv(.15); return S.trade.panel; };
    const shops = {}; for (const id of ['store', 'gunsmith', 'butcher', 'livery', 'saloon']) { const pn = open(id); shops[id] = pn ? pn.o.cols.length + ':' + pn.o.cols[0].rows.length : 'none'; if (pn) { I.tap('cancel'); adv(.1); } }
    out.push([`five counters (design §8), each one screen of two columns (buy | sell): ${JSON.stringify(shops)}`, Object.values(shops).every(s => s.startsWith('2:'))]);
    // buy beans with the keys; sell an apple
    S.satchel.add('sage', 2); let pn = open('store'); const rowsB = pn.o.cols[0].rows, bi = rowsB.findIndex(x => x.label === T('item.beans')); for (let k = 0; k < bi; k++) { I.tap('down'); adv(.03); } const p0 = S.purse, b0 = S.satchel.count('beans'); I.tap('confirm'); adv(.1);
    out.push([`bought beans: $${(p0 - S.purse).toFixed(2)}, beans ${b0} → ${S.satchel.count('beans')}`, Math.abs(p0 - S.purse - .75 * S.standing.priceK) < .01 && S.satchel.count('beans') === b0 + 1]);
    I.tap('right'); adv(.05); const p1 = S.purse; I.tap('confirm'); adv(.1); I.tap('cancel'); adv(.1);
    out.push([`sold a bunch of sage on the same screen: +$${(S.purse - p1).toFixed(2)} (design §8: herbs $0.25), sage ${S.satchel.count('sage')}`, Math.abs(S.purse - p1 - .25) < .001 && S.satchel.count('sage') === 1]);
    // the counters' services: the gunsmith cleans the guns, the saloon's stew, the livery brushes Juniper
    const svc = (shop, id) => { const pn2 = open(shop); const i = pn2.o.cols[0].rows.findIndex(x => x.label === T('item.' + id)); for (let k = 0; k < i; k++) { I.tap('down'); adv(.03); } const pu = S.purse; I.tap('confirm'); adv(.1); const said = pn2.msg.textContent; if (S.trade.panel) { I.tap('cancel'); adv(.1); } return { paid: Math.round((pu - S.purse) * 100) / 100, said }; };
    P.arms.cond.repeater = .5; const cl = svc('gunsmith', 'clean'); r.reserves.core.health = 50; const st = svc('saloon', 'stew'); r.horse.place(r.x + 3 * M, r.y); const pts = r.horse.bond.points; const br = svc('livery', 'brush');
    out.push([`services: cleaning $${cl.paid} (repeater ${P.arms.cond.repeater}), stew $${st.paid} (health core ${Math.round(r.reserves.core.health)}), Wade's brushing $${br.paid} (bond +${r.horse.bond.points - pts})`, cl.paid === 1 && P.arms.cond.repeater === 1 && st.paid === .75 && r.reserves.core.health > 50 && br.paid === 0 && r.horse.bond.points > pts]);
    // stacks of 10; the pouch makes them 15
    const add = S.satchel.add('jerky', 30), cap10 = S.satchel.count('jerky'); pn = open('store'); const pi = pn.o.cols[0].rows.findIndex(x => x.label === T('item.pouch')); for (let k = 0; k < pi; k++) { I.tap('down'); adv(.03); } I.tap('confirm'); adv(.1); I.tap('cancel'); adv(.1); S.satchel.add('jerky', 30);
    out.push([`a stack holds ${cap10}; with the pouch ($8) ${S.satchel.count('jerky')}`, cap10 === 10 && S.satchel.pouch && S.satchel.count('jerky') === 15]);
    // the gunsmith: ammunition to its cap
    P.arms.ammo.pistol = 40; pn = open('gunsmith'); I.tap('confirm'); adv(.1); const am = P.arms.ammo.pistol; I.tap('confirm'); adv(.1); const msg = pn.msg.textContent; I.tap('cancel'); adv(.1);
    out.push([`pistol cartridges: 40 → ${am} (the cap 48); again: "${msg}"`, am === 48 && msg.length > 0]);
    // cooking at the fire: raw meat with sage, raw meat plain
    S.satchel.take('rawmeat', S.satchel.count('rawmeat')); S.satchel.take('sage', S.satchel.count('sage')); S.satchel.add('rawmeat', 2); S.satchel.add('sage', 1); r.place(...spot('fire', 2.4), 0); adv(.3); const cp = P.ctl.prompts.map(x => x.text)[0]; I.hold('use'); adv(1); I.hold('use', false); adv(.2);
    out.push([`at the fire ("${cp}", held): sage meat ${S.satchel.count('sage_meat')}, meat ${S.satchel.count('meat')}, raw ${S.satchel.count('rawmeat')}; the stew still waits (${S.camp.stewDay !== S.clock.day})`, cp === T('prompt.stew_cook') && S.satchel.count('sage_meat') === 1 && S.satchel.count('meat') === 1 && S.satchel.count('rawmeat') === 0 && S.camp.stewDay !== S.clock.day]);
    // herbs grow wild (S11, decision 049): mint by the creek, picked with the use key; it grows back the next day
    { const pl = __T.plants().find(q => q.kind === 'mint'); r.place((pl.m - 1) * M, pl.n * M, 0); adv(.3); const pp = P.ctl.prompts.map(x => x.text)[0], m0 = S.satchel.count('mint'); I.tap('use'); adv(.3); const got = S.satchel.count('mint') - m0, again = P.ctl.prompts.map(x => x.text).includes(pp);
      S.clock.t += 24 * 50; adv(.3); const back = P.ctl.prompts.map(x => x.text)[0];
      out.push([`a mint clump by the creek ("${pp}"): +${got} mint; picked, it offers nothing (${!again}); the next day "${back}"`, pp === T('prompt.pick', { name: T('item.mint') }) && got === 1 && !again && back === pp]); }
    // the satchel: eat, oil the guns, the bandana
    P.arms.cond.revolver = .4; S.satchel.add('gun_oil', 1); adv(.2); I.tap('satchel'); adv(.15); const sp = S.trade.panel; if (!sp) throw new Error('no satchel: trade ' + !!S.trade.panel + ' camp ' + !!S.camp.panel + ' paused ' + __T.g.paused + ' alive ' + r.alive + ' ' + __T.g.sceneName); const rows = sp.o.cols[0].rows.map(x => x.label); const oi = rows.indexOf(T('item.gun_oil')); for (let k = 0; k < oi; k++) { I.tap('down'); adv(.03); } I.tap('confirm'); adv(.1);
    const bi2 = sp.o.cols[0].rows.map(x => x.label).indexOf(T('item.bandana')); for (let k = 0; k < 20; k++) { I.tap('up'); adv(.02); } for (let k = 0; k < bi2; k++) { I.tap('down'); adv(.03); } I.tap('confirm'); adv(.1); const masked = r.masked; I.tap('cancel'); adv(.1);
    out.push([`from the satchel: gun oil → the revolver's condition 0.4 → ${P.arms.cond.revolver}; the bandana → masked ${masked}`, P.arms.cond.revolver === 1 && masked === true]);
    // honest work: four crates for Martha, $2 each
    r.masked = false; pn = open('store'); const wr = pn.o.cols[0].rows[0].label; I.tap('confirm'); adv(.2); const work = !!S.trade.crates; const p2 = S.ledger.pocket.lots.filter(l => l.tag === 'work').reduce((a, l) => a + l.n, 0);
    for (let k = 0; k < 4; k++) { const dd = door('depot'); r.place(dd[0] * M, (dd[1] + 1.5) * M); adv(.2); I.tap('use'); adv(.2); const ds = door('store'); r.place(ds[0] * M, (ds[1] + 1.5) * M); adv(.2); I.tap('use'); adv(.2); }
    const p3 = S.ledger.pocket.lots.filter(l => l.tag === 'work').reduce((a, l) => a + l.n, 0);
    out.push([`"${wr}": four crates from the depot to the store: +$${(p3 - p2).toFixed(0)} work money`, work && p3 - p2 === 8 && !S.trade.crates]);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }),

  // S12 Time and weather: a 20-minute day, its phases and sky, rain, schedules, shop hours, lamps, sleep to an hour
  S12: async tab => (await tab.evaluate(async () => {
    const { S, I, M, adv, fresh, T, door, spot } = __T, out = []; let P = fresh(), r = P.rider;
    const main = [...document.scripts].find(e => /main\.js$/.test(e.src)), town = await import(new URL('world/town.js', main.src)), clock = await import(new URL('sim/clock.js', main.src));
    S.clock.t = 8 * 50; adv(.1); const h0 = S.clock.hour; adv(60); const h1 = S.clock.hour;
    out.push([`a day is ${clock.DAY / 60} minutes: one real minute moves the clock ${(h1 - h0).toFixed(2)} h (08:00 → ${S.clock.hhmm})`, clock.DAY === 1200 && Math.abs(h1 - h0 - 1.2) < .01]);
    const sky = {}; for (const [h, n] of [[5.5, 'dawn'], [12, 'day'], [18, 'golden'], [19.7, 'dusk'], [23, 'night']]) { S.clock.t = h * 50; My3D2dge.current.advance(1 / 60, { draw: true }); sky[n] = [S.clock.phase, '#' + S.world._skyU.top.value.getHexString()]; }
    const tops = Object.values(sky).map(v => v[1]);
    out.push([`phases and skies: ${Object.entries(sky).map(([n, [ph, c]]) => n + '=' + ph + ' ' + c).join(', ')}`, Object.entries(sky).every(([n, [ph]]) => n === ph) && new Set(tops).size === 5]);
    // rain: a day with a spell of rain shows it over the view; a clear hour does not
    let rd = null; for (let d = 1; d < 30 && !rd; d++) for (let h = 0; h < 24 && !rd; h += .25) { S.clock.t = ((d - 1) * 24 + h) * 50; if (S.clock.rain > .5) rd = [d, h]; }
    S.clock.t = ((rd[0] - 1) * 24 + rd[1]) * 50; My3D2dge.current.advance(1 / 60, { draw: true }); const rainOp = +getComputedStyle(document.querySelector('.dd-rain')).opacity;
    S.clock.t = 12 * 50; let clear = 0; while (S.clock.rain > 0 && clear++ < 40) S.clock.t += 24 * 50; My3D2dge.current.advance(1 / 60, { draw: true }); const dryOp = +getComputedStyle(document.querySelector('.dd-rain')).opacity;
    out.push([`rain: day ${rd[0]} at ${rd[1].toFixed(2)} h it rains (the rain layer ${rainOp.toFixed(2)}); a dry noon ${dryOp.toFixed(2)}`, !!rd && rainOp > .3 && dryOp < .05]);
    // schedules: Martha at the store's door by day, at home by night; the marshal walks the street
    P = fresh(); r = P.rider; S.clock.t = 6 * 50; adv(.1); adv(160); const m = S.town.byId.martha, day = [m.inside, m.at, Math.round(Math.hypot(m.r.x / M - door('store')[0], m.r.y / M - door('store')[1]))];
    S.clock.t += 14.5 * 50; adv(120); const night = [m.inside, m.at];
    out.push([`Martha's day plan: at 09:12 ${day[0] ? 'inside' : 'out'} at the ${day[1]} (${day[2]} m from its door); at 21:00 ${night[0] ? 'inside' : 'out'} at ${night[1]}`, !day[0] && day[1] === 'store' && day[2] < 4 && night[0] && night[1] === 'home2']);
    // shop hours: the store's prompt at noon and at 22:00
    const ds = door('store'); S.clock.t = Math.floor(S.clock.t / 1200 + 1) * 1200 + 12 * 50; r.place(ds[0] * M, (ds[1] + 1.6) * M); adv(.2); const noon = P.ctl.prompts.map(x => x.text)[0]; S.clock.t += 10 * 50; adv(.2); const late = P.ctl.prompts.map(x => x.text)[0];
    out.push([`the Mercantile at noon "${noon}", at 22:00 "${late}"`, noon === T('prompt.shop', { name: T('place.store') }) && /closed|Closed|opens|Opens/.test(late) && late !== noon]);
    // lamps at dusk
    const lit = h => town.lampsLit(h); out.push([`street lamps: 12:00 ${lit(12)}, 19:30 ${lit(19.5)}, 23:00 ${lit(23)}, 05:00 ${lit(5)}`, !lit(12) && lit(19.5) && lit(23) && !lit(6.5)]);
    // a jump of the clock (a night slept, a load): the town stands where its day plans have it at once, not walking from hours ago
    { P = fresh(); r = P.rider; r.place(1220 * M, 1040 * M); S.clock.t = 5 * 50; adv(.5); S.clock.t = 10 * 50; adv(.2);
      const out2 = S.town.folk.filter(t => !t.inside), placed = out2.filter(t => { const w2 = t.wants(S.clock.hour), b = town.byId[w2.at]; return w2.how === 'patrol' ? Math.abs(t.r.y / M - town.STREET.y) < 3 : b && Math.hypot(t.r.x / M - b.door[0], t.r.y / M - b.door[1]) < 2.5; });
      out.push([`the clock jumped 05:00 → 10:00: ${out2.length} townsfolk out, ${placed.length} of them already at their places (their doors, the marshal on the street)`, out2.length >= 8 && placed.length === out2.length]); }
    // sleep to the hour she chooses
    P = fresh(); r = P.rider; S.clock.t = 15 * 50; r.place(...spot('bed', 1.6), 0); adv(.3); I.tap('use'); adv(.2); I.tap('confirm'); adv(.2);
    out.push([`sleeping at 15:00, chose dawn: woke ${S.clock.hhmm} on day ${S.clock.day}`, S.clock.hhmm === '06:00' && S.clock.day === 2]);
    return out;
  })).map(([detail, pass]) => ({ detail, pass })),

  // S13 Encounters and jobs: the director, and each of the six kinds resolved all three ways (the bounty and the robbery: S13b)
  S13: async tab => tab.evaluate(() => {
    const { g, S, I, M, adv, fresh, aimAt, unfocus, drawGun, T } = __T, out = []; let P, r;
    const at = [812, 1166, 0];   // (on the main road east of the camp, well clear of the places)
    const begin = kind => { P = fresh(); r = P.rider; S.clock.t = 10 * 50; r.place((at[0] - 14) * M, at[1] * M, 0); r.horse.place((at[0] - 17) * M, (at[1] + 2) * M, 0); adv(.1); const C = S.enc.start(kind, { at }); adv(.2); return C; };
    const face = (q, d = 2.6) => { r.place(q.x - d * M, q.y, d < 0 ? Math.PI : 0); adv(.05); I.hold('aim'); aimAt(q); g.advance(1 / 120); return P.ctl.focusP === q; };   // (d < 0: from the east)
    const walkAway = () => { r.place(r.x - 200 * M, r.y); adv(.5); };
    const pr = () => P.ctl.prompts.map(x => x.text).join(' | ');
    const res = () => S.enc.last ? S.enc.last.outcome : (S.enc.cur && S.enc.cur.done);
    // the director: riding on a road, away from the places, starts one (a 25% roll each 90 s of riding)
    { P = fresh(); r = P.rider; adv(.1); r.horse.place(850 * M, 1140 * M, 0); r.place(848 * M, 1140 * M, 0); adv(.05); I.tap('use'); adv(1.2); let k = 0; S.enc.D.ridden = 0;
      P.cam.yaw = 0; P.cam.base = 0; P.cam.orbit = 0; I.hold('mvUp'); adv(1); while (!S.enc.cur && k++ < 40) { S.enc.D.ridden = 89.9; adv(.25); } I.hold('mvUp', false);
      out.push([`the director, riding on the main road: an encounter after ${S.enc.D.rolls} rolls (${S.enc.cur && S.enc.cur.kind})`, !!S.enc.cur && S.enc.D.rolls >= 1]); }
    const rows = [];
    // the stranded rider: help (a tonic; $5 in town later), exploit (rob him at gunpoint), leave
    { let C = begin('stranded'), m = C.who.man; face(m); const p1 = pr(), st = S.standing.v; I.tap('use'); adv(.2); unfocus(); const owed = S.enc.owed, tonic = S.satchel.count('health_tonic');
      r.place(1240 * M, 1060 * M); adv(.3); rows.push(['stranded', 'help', res(), `"${p1}": Standing +${(S.standing.v - st).toFixed(0)}, a tonic given (${tonic} left), $${owed} paid in town ("${P.note}")`, res() === 'help' && S.standing.v - st === 1 && tonic === 0 && P.note === 'note.stranded_paid']); }
    { let C = begin('stranded'), m = C.who.man; P.arms.equip('revolver'); r.place(m.x - 2.6 * M, m.y, 0); drawGun(); face(m); const pu = S.purse, st = S.standing.v; I.tap('verb'); adv(.2); unfocus();
      rows.push(['stranded', 'exploit', res(), `robbed: +$${(S.purse - pu).toFixed(0)} (found), Standing ${S.standing.v - st}`, res() === 'exploit' && S.purse - pu === 6 && S.standing.v - st === -2]); }
    { begin('stranded'); walkAway(); rows.push(['stranded', 'leave', res(), 'rode on', res() === 'leave']); }
    // the road agents: fight, pay, get clear
    const ambush = () => { const C = begin('ambush'); r.place((at[0] - 30) * M, at[1] * M, 0); r.horse.place((at[0] - 36) * M, (at[1] + 3) * M, 0); adv(.3); return C; };
    { const C = ambush(), dem = !!C.demand, st0 = C.gunmen.map(q => q.state).join(); for (const q of C.gunmen) { let n = 0; while (q.r.alive && q.state !== 'flee' && q.state !== 'surrender' && n++ < 40) { for (let k = 0; k < 18 && !S.world.clear(r.x, r.y, S.world.ground(r.x, r.y) + 24, q.r.x, q.r.y, q.r.z + 15); k++) { const a = Math.atan2(r.y - q.r.y, r.x - q.r.x) + .35, d = Math.hypot(r.x - q.r.x, r.y - q.r.y); r.place(q.r.x + Math.cos(a) * d, q.r.y + Math.sin(a) * d, a + Math.PI); }   /* (a man in cover: Jo works round him to a clear line) */ const o = [r.x, r.y, S.world.ground(r.x, r.y) + 24], v = [q.r.x - o[0], q.r.y - o[1], q.r.z + (q.r.crouch ? 11 : 20) - o[2]], l = Math.hypot(...v); S.combat.fire(r, 'repeater', o, v.map(z => z / l), { force: true }); adv(.2); } }
      adv(.2); rows.push(['ambush', 'fight', res(), `the call at 30 m (demand ${dem}, ${st0}); after the fight: ${C.gunmen.map(q => q.r.alive ? q.state : 'down').join(', ')}`, dem && res() === 'fight']); }
    { const C = ambush(), pu = S.purse; const p1 = pr(); I.hold('use'); adv(1); I.hold('use', false); adv(.3); rows.push(['ambush', 'pay', res(), `"${p1}": paid $${(pu - S.purse).toFixed(0)}, they run (${C.gunmen.map(q => q.state).join()})`, res() === 'pay' && pu - S.purse === Math.min(5, pu) && C.gunmen.every(q => q.state === 'flee')]); }
    { ambush(); r.place(r.x - 170 * M, r.y); adv(.3); rows.push(['ambush', 'escape', res(), 'rode clear of them', res() === 'escape']); }
    { P = fresh(); r = P.rider; S.clock.t = 10 * 50; r.place((at[0] - 130) * M, at[1] * M, 0); r.horse.place((at[0] - 133) * M, (at[1] + 2) * M, 0); adv(.1); const C = S.enc.start('ambush', { at }); const seen = new Set(); for (let k = 0; k < 15; k++) { adv(.2); for (const q of C.gunmen) seen.add(q.state); } const far = [...seen].join(); r.place((at[0] - 26) * M, at[1] * M, 0); adv(.4);
      rows.push(['ambush', 'seen from afar', C.demand ? 'call' : '-', `in sight at 130 m for 3 s: ${far}; at 26 m the call (${C.gunmen.map(q => q.state).join()})`, far === 'idle' && C.demand && C.gunmen.every(q => q.state === 'arrest')]); }
    // the snakebite: help (a tonic: $3), exploit (sold dear: $8), leave
    { const C = begin('snakebite'), m = C.who.man; face(m); const pu = S.purse, st = S.standing.v; I.tap('use'); adv(.2); unfocus(); rows.push(['snakebite', 'help', res(), `+$${(S.purse - pu).toFixed(0)}, Standing +${S.standing.v - st}`, res() === 'help' && S.purse - pu === 3 && S.standing.v - st === 1]); }
    { const C = begin('snakebite'), m = C.who.man; face(m); const pu = S.purse; I.tap('verb'); adv(.2); unfocus(); rows.push(['snakebite', 'exploit', res(), `sold the tonic for $${(S.purse - pu).toFixed(0)}`, res() === 'exploit' && S.purse - pu === 8]); }
    { begin('snakebite'); walkAway(); rows.push(['snakebite', 'leave', res(), 'rode on', res() === 'leave']); }
    // the prisoner: help (ride along 45 s: $5 from the marshal's fund), exploit (cut him loose: $10; the deputy fights), leave
    { const C = begin('prisoner'), d = C.who.deputy; face(d, -2.6); I.tap('use'); adv(.2); unfocus(); const pu = S.purse, st = S.standing.v; for (let k = 0; k < 48; k++) { adv(1); r.place(d.x - 6 * M, d.y, 0); }
      rows.push(['prisoner', 'help', res(), `escorted 45 s: +$${(S.purse - pu).toFixed(0)} (bounty), Standing +${S.standing.v - st}`, res() === 'help' && S.purse - pu === 5 && S.standing.v - st === 1]); }
    { const C = begin('prisoner'), q = C.who.prisoner; face(q); const pu = S.purse; I.tap('verb'); adv(.3); unfocus(); rows.push(['prisoner', 'exploit', res(), `cut loose: +$${(S.purse - pu).toFixed(0)}; the deputy ${C.gunmen && C.gunmen[0].state}`, res() === 'exploit' && S.purse - pu === 10 && C.gunmen && C.gunmen[0].state === 'combat']); }
    { begin('prisoner'); walkAway(); rows.push(['prisoner', 'leave', res(), 'rode on', res() === 'leave']); }
    // the lost dog: called, followed to the Mercantile: given back ($4) or held for more ($8); or left
    const dogHome = () => { const C = begin('dog'), d = C.dog; face(d); I.tap('use'); adv(.2); unfocus(); const fol = d.follow; const sd = __T.door('store'); r.place(sd[0] * M, (sd[1] + 1.4) * M, -Math.PI / 2); d.x = r.x + 2 * M; d.y = r.y + 1 * M; adv(.3); return { C, fol }; };
    { const { fol } = dogHome(), p1 = pr(), pu = S.purse, st = S.standing.v; I.tap('use'); adv(.3); rows.push(['dog', 'help', res(), `called (${fol}); at the Mercantile "${p1}": +$${(S.purse - pu).toFixed(0)}, Standing +${S.standing.v - st}`, fol && res() === 'help' && S.purse - pu === 4 && S.standing.v - st === 1]); }
    { dogHome(); const pu = S.purse; I.hold('use'); adv(1); I.hold('use', false); adv(.3); rows.push(['dog', 'exploit', res(), `held out for $${(S.purse - pu).toFixed(0)}`, res() === 'exploit' && S.purse - pu === 8]); }
    { begin('dog'); walkAway(); rows.push(['dog', 'leave', res(), 'left it where it was', res() === 'leave']); }
    // the rival hunter: lend a hand (2 cuts of meat), take his kill at gunpoint (a pelt), leave
    { const C = begin('hunter'), m = C.who.man; face(m); const mt = S.satchel.count('rawmeat'); I.tap('use'); adv(.3); unfocus(); rows.push(['hunter', 'help', res(), `+${S.satchel.count('rawmeat') - mt} raw meat`, res() === 'help' && S.satchel.count('rawmeat') - mt === 2]); }
    { const C = begin('hunter'), m = C.who.man; P.arms.equip('revolver'); r.place(m.x - 2.6 * M, m.y, 0); drawGun(); face(m); r.horse.place(r.x - 2 * M, r.y); const pe = (r.horse.pelts || []).length; I.tap('verb'); adv(.3); unfocus(); rows.push(['hunter', 'exploit', res(), `a pelt to Juniper (${(r.horse.pelts || []).length - pe})`, res() === 'exploit' && (r.horse.pelts || []).length - pe === 1]); }
    { begin('hunter'); walkAway(); rows.push(['hunter', 'leave', res(), 'rode on', res() === 'leave']); }
    for (const [k, o, got, d, ok] of rows) out.push([`${k} · ${o}: ${got} — ${d}`, ok]);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }),

  // S13b the jobs: the bounty on Cyrus Pell brought in alive ($40) and dead ($20); the line camp's strongbox robbed ($120)
  S13b: async tab => tab.evaluate(() => {
    const { g, S, I, M, adv, fresh, door, T } = __T, out = []; let P, r;
    const shoot = (q, zone, max = 30) => { let n = 0; while (q.alive && !q.surrendered && n++ < max) { const z = zone === 'head' ? 26 : zone === 'limb' ? 8 : 18, o = [r.x, r.y, S.world.ground(r.x, r.y) + 24], v = [q.x - o[0], q.y - o[1], S.world.ground(q.x, q.y) + z - o[2]], l = Math.hypot(...v); S.combat.fire(r, 'revolver', o, v.map(x => x / l), { force: true }); adv(.35); } return n; };
    const bring = alive => {
      P = fresh(); r = P.rider; S.clock.t = 10 * 50; const d = door('marshal'); r.place(d[0] * M, (d[1] + 1.4) * M, -Math.PI / 2); adv(.3); const p1 = P.ctl.prompts.map(x => x.text)[0]; I.tap('use'); adv(.2); const taken = !!S.jobs.bounty;
      r.place(1500 * M, 1425 * M, 0); r.horse.place(1497 * M, 1428 * M); adv(.5); const c = S.jobs.cyrus && S.jobs.cyrus.r; if (!c) return { p1, taken, c: null };
      r.place(c.x - 10 * M, c.y, 0); adv(.2); shoot(c, alive ? 'limb' : 'head'); adv(.6); const st = S.jobs.cyrus.state;
      if (alive) { r.place(c.x - 1.4 * M, c.y, 0); adv(.2); I.hold('use'); adv(1.4); I.hold('use', false); adv(.2); }
      const tied = !!c.tied; r.place(c.x - 1.4 * M, c.y, 0); adv(.2); const pc = P.ctl.prompts.map(x => x.text)[0]; I.tap('use'); adv(.4); const carried = r.carry === c;
      r.horse.place(r.x + 1.6 * M, r.y); adv(.2); I.tap('use'); adv(1.4); const onHorse = r.horse.load === c;
      r.place(d[0] * M, (d[1] + 1.4) * M, -Math.PI / 2); r.horse.place(d[0] * M + 3 * M, (d[1] + 3) * M); adv(.4); const pd = P.ctl.prompts.map(x => x.text)[0], pu = S.purse, st0 = S.standing.v, hunt = l => S.ledger.pocket.lots.filter(q => q.tag === l).reduce((a, q) => a + q.n, 0), b0 = hunt('bounty'), bd0 = hunt('bounty_dead'); I.tap('use'); adv(.3);
      return { p1, taken, c, st, tied, pc, carried, onHorse, pd, paid: S.purse - pu, stand: S.standing.v - st0, bounty: hunt('bounty') - b0, dead: hunt('bounty_dead') - bd0, alive: c.alive };
    };
    const A = bring(true);
    out.push([`the poster ("${A.p1}"): taken ${A.taken}; Cyrus Pell at the windmill, hurt: ${A.st}; tied ${A.tied}; "${A.pc}" ${A.carried}; on Juniper ${A.onHorse}; at the marshal "${A.pd}": +$${A.paid} (bounty $${A.bounty}), Standing +${A.stand}`, A.taken && A.st === 'surrender' && A.tied && A.carried && A.onHorse && A.paid === 40 && A.bounty === 40 && A.stand === 1]);
    const B = bring(false);
    out.push([`dead: alive ${B.alive}; "${B.pc}" ${B.carried}; on Juniper ${B.onHorse}; "${B.pd}": +$${B.paid} (bounty_dead $${B.dead})`, !B.alive && B.carried && B.onHorse && B.paid === 20 && B.dead === 20]);
    // the robbery: the guards, the strongbox, Standing −3 always, a guard rides for the marshal
    const rob = masked => { P = fresh(); r = P.rider; S.clock.t = 11 * 50; r.place(1180 * M, 1570 * M, Math.PI / 2); r.masked = masked; adv(.6); const guards = S.jobs.guards.length; r.place(1180 * M, (1620 - 5.2) * M, -Math.PI / 2); adv(.3);
      const pr = P.ctl.prompts.map(x => x.text)[0], pu = S.purse, st = S.standing.v; I.hold('use'); adv(2.1); I.hold('use', false); adv(.2); const fight = S.jobs.guards.map(q => q.state).join(), got = S.purse - pu, ds = S.standing.v - st;
      r.place(1500 * M, 1900 * M); adv(21); return { guards, pr, got, ds, fight, wanted: !!S.law.L.wanted.town, bounty: S.law.L.bounty.town || 0, tag: S.ledger.pocket.lots.some(l => l.tag === 'robbery') }; };
    // a peaceful visit: Jo in the yard, a shot fired at the sky, then one guard shot (the rest of them fight)
    { P = fresh(); r = P.rider; S.clock.t = 11 * 50; r.place(1180 * M, 1570 * M, Math.PI / 2); adv(.6); const G = S.jobs.guards, q0 = G[0].r; r.place(q0.x - 11 * M, q0.y, 0); P.say = null; const seen = new Set(); let said = null;
      for (let k = 0; k < 40; k++) { adv(.2); for (const q of G) seen.add(q.state); if (P.say && !said) said = P.say.line; }
      const o = [r.x, r.y, S.world.ground(r.x, r.y) + 24]; S.combat.fire(r, 'revolver', o, [0, .2, .98], { force: true }); adv(2); for (const q of G) seen.add(q.state); const calm = [...seen].join();
      const v = [q0.x - o[0], q0.y - o[1], S.world.ground(q0.x, q0.y) + 18 - o[2]], l = Math.hypot(...v); S.combat.fire(r, 'revolver', o, v.map(x => x / l), { force: true }); adv(1.2);
      out.push([`a peaceful visit 11 m from the guards for 8 s and a shot at the sky: their states ${calm}; the warning "${said}"; then one shot: ${G.map(q => q.state).join()}`, calm === 'patrol' && said === 'job.guard.warn' && G.filter(q => q.r.alive).every(q => q.state === 'combat')]); }
    const R1 = rob(false), R2 = rob(true);
    out.push([`the line camp: ${R1.guards} guards; "${R1.pr}": +$${R1.got} (robbery ${R1.tag}), Standing ${R1.ds}; the guards ${R1.fight}; reported: wanted ${R1.wanted}, bounty $${R1.bounty}`, R1.guards === 3 && R1.got === 120 && R1.tag && R1.ds === -3 && /combat|alert/.test(R1.fight) && R1.wanted && R1.bounty === 40]);
    out.push([`masked: Standing ${R2.ds} all the same; wanted ${R2.wanted}, bounty $${R2.bounty}`, R2.ds === -3 && R2.wanted && R2.bounty === 0]);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }),

  // S15 Saves and options: three slots and the autosave (arrivals, sleep), load, a retry from the checkpoint in under 2 s, the assists
  S15: async tab => tab.evaluate(() => {
    const { g, S, I, M, adv, fresh, T, spot } = __T, out = []; let P = fresh(), r = P.rider;
    for (const s of ['auto', 0, 1, 2]) g.saves.erase(s);
    const slots = g.saves.list().map(s => s.slot).join(',');
    out.push([`the save screen's slots: ${slots}; saving allowed in the Story: ${g.saves.canSave}`, slots === 'auto,0,1,2' && g.saves.canSave]);
    // arriving at a place autosaves (named by the place); sleeping autosaves
    S.ledger.earn(9, 'work'); r.place(930 * M, 900 * M, 0); adv(.2); r.place(930 * M, 860 * M, 0); adv(.2); const a1 = g.saves.get('auto');
    out.push([`rode to Bitter Ford: autosave "${a1 && a1.place}", day ${a1 && a1.level}`, a1 && a1.place === T('where.ford') && a1.level === 1]);
    // a manual save in slot 2, then changes, then a load
    r.horse.bond.points = 150; S.satchel.add('apple', 3); S.standing.v = 1.25; S.clock.t += 300; adv(.1); const at = [Math.round(r.x / M), Math.round(r.y / M)], purse = S.purse, hhmm = S.clock.hhmm; g.saves.save(2);
    S.ledger.spend(5); S.satchel.take('apple', 3); S.standing.v = -2; r.horse.bond.points = 10; r.place(1100 * M, 1100 * M); S.clock.t += 600; adv(.1);
    const t0 = performance.now(); const sv = g.saves.load(2); let k = 0; const back = () => g.sceneName === 'story' && S.players[0] && Math.round(S.players[0].rider.x / M) === at[0]; while (!back() && k++ < 120) adv(1 / 60); const ms = performance.now() - t0; const r2 = S.players[0].rider;
    out.push([`loaded slot 3 in ${ms.toFixed(0)} ms: at ${Math.round(r2.x / M)},${Math.round(r2.y / M)} (saved ${at}), purse $${S.purse} ($${purse}), apples ${S.satchel.count('apple')}, Standing ${S.standing.v}, bond ${r2.horse.bond.points}, ${S.clock.hhmm} (${hhmm})`, !!sv && ms < 2000 && Math.round(r2.x / M) === at[0] && S.purse === purse && S.satchel.count('apple') === 3 && S.standing.v === 1.25 && r2.horse.bond.points === 150 && S.clock.hhmm === hhmm]);
    // she falls: back at the checkpoint in under 2 s of play
    P = S.players[0]; r = P.rider; const cp = [Math.round(r.x / M), Math.round(r.y / M)]; S.autosave('test'); S.ledger.spend(3); r.place(r.x + 40 * M, r.y); adv(.1); r.hurt({ dmg: 999, zone: 'head', weapon: 'rifle', shooter: { x: r.x + 50, y: r.y, kind: 'gunman' }, p: [r.x, r.y, r.z + 30] }); const dead = !r.alive;
    let n = 0; while (!r.alive && n++ < 600) adv(1 / 60); const shown = n / 60;
    out.push([`fell (dead ${dead}); after ${shown.toFixed(1)} s on the ground she is back at the checkpoint ${Math.round(r.x / M)},${Math.round(r.y / M)} (${cp}) with $${S.purse}; the restart itself took ${S.retryMs.toFixed(1)} ms`, dead && r.alive && Math.round(r.x / M) === cp[0] && S.purse === purse && S.retryMs < 2000 && shown < 4]);
    // sleep: an autosave
    r.place(...spot('bed', 1.6), 0); adv(.3); I.tap('use'); adv(.2); I.tap('confirm'); adv(.2); const a2 = g.saves.get('auto');
    out.push([`slept: autosave "${a2.place}", day ${a2.level} (${S.checkpointWhy})`, S.checkpointWhy === 'sleep' && a2.level === S.clock.day && a2.place === T('where.camp')]);
    // the assists in Settings
    const st = g.settings, keys = st.keys('Game');
    st.set('textSize', 'largest'); const ts = getComputedStyle(document.getElementById('ui')).getPropertyValue('--ts').trim(); st.set('textSize', 'normal');
    st.set('safeMarks', true); const safe = document.body.classList.contains('dd-safe'); st.set('safeMarks', false);
    st.set('sprintMode', 'toggle'); P = fresh(); r = P.rider; I.hold('mvUp'); adv(.6); const jog = r.speed; I.tap('sprint'); adv(.8); const run = r.speed; I.hold('mvUp', false); adv(.4); I.hold('mvUp'); adv(.8); const after = r.speed; I.hold('mvUp', false); st.set('sprintMode', 'hold');
    st.set('autoRide', false); P = fresh(); r = P.rider; P.waypoint = [1240 * M, 1040 * M]; r.horse.place(r.x + 1.5 * M, r.y); adv(.1); I.tap('use'); adv(1.2); I.tap('camera'); adv(.1); const offAuto = P.auto; I.tap('camera'); adv(.1); st.set('autoRide', true); I.tap('camera'); adv(.1); const onAuto = P.auto; I.tap('camera'); adv(.1);
    out.push([`assists (${keys.join(', ')}): text ×${ts}; colour-safe markers ${safe}; run as a toggle: jog ${Math.round(jog)} → run ${Math.round(run)} without holding, stops with her (${Math.round(after)}); auto-ride off ${offAuto}, on ${onAuto}`, ['aimAssist', 'sprintMode', 'autoRide', 'textSize', 'safeMarks'].every(x => keys.includes(x)) && ts === '1.5' && safe && run > jog + 25 && after < run - 20 && offAuto === false && onAuto === true]);
    for (const s of ['auto', 0, 1, 2]) g.saves.erase(s);
    return out.map(([detail, pass]) => ({ detail, pass }));
  })
};
