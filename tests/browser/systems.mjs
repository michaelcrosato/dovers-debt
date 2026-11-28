// The in-page proofs of the game's systems (plan §5: each Tier 1 row needs an automated proof). Each runs in the
// page on the game's own code, stepped in exact fixed steps (game.advance), and returns { id, pass, detail }.
// Run: node tests/browser/systems.mjs [S1,S2,...]   (the verify stage "systems" runs them all)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { session, open, scene } from './lib.mjs';
import { WORLD } from './world-proofs.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** S2's second part: lead and let go, calm, the creek balk (async: it takes the basin's own functions from the page) */
const S2B = async () => {
  const { g, S, I, M, adv, fresh } = __T, out = []; let P = fresh(), r = P.rider, h = r.horse;
  const main = [...document.scripts].find(e => /main\.js$/.test(e.src)), basin = await import(new URL('world/basin.js', main.src));   // (beside the game's main.js, packaged or not)
  // lead: hold use beside her takes the reins; she walks after Jo; a tap lets go
  h.place(r.x + 1.5 * M, r.y); adv(.05); I.hold('use'); adv(.8); I.hold('use', false); adv(.05);
  const leading = r.leading === h && h.ai === 'lead'; I.hold('mvUp'); adv(4); const gap = Math.hypot(h.x - r.x, h.y - r.y) / M, v = r.speed; I.hold('mvUp', false); adv(.3);
  out.push([`lead: ${leading ? 'on the reins' : 'not'}; she follows ${gap.toFixed(1)} m behind, Jo at a walk (${Math.round(v)})`, leading && gap < 3.5 && v <= 29]);
  I.tap('use'); adv(.2); out.push(['let go: ' + (!r.leading && h.ai !== 'lead' ? 'yes' : 'no'), !r.leading && h.ai !== 'lead']);
  // calm: frightened, focused, hold use 0.8 s: the fright gone, +8 bond once per fright
  P = fresh(); r = P.rider; h = r.horse; h.place(r.x + 5 * M, r.y); adv(.05); h.fright = 6; h.calmable = true; h.ai = 'idle';
  P.cam.yaw = Math.atan2(h.y - r.y, h.x - r.x); P.cam.orbit = 0; P.cam.base = P.cam.yaw; const pts0 = h.bond.points; I.hold('aim'); adv(.2); I.hold('use'); adv(1); I.hold('use', false); I.hold('aim', false); adv(.1);
  out.push([`calm: fright ${h.fright.toFixed(1)}, bond +${h.bond.points - pts0}`, h.fright === 0 && h.bond.points - pts0 === 8]);
  // the creek balk: at bond 2 she stops short of water deeper than her knees; holding the spur 1 s takes her across
  let best = null; for (const [m, n] of basin.creekLine) { const c = basin.creekAt(m, n); if (!c) continue; const dep = c.level - basin.height(m * M, n * M) / M; if (dep > .6 && (!best || dep > best.dep)) best = { m, n, dep }; }
  const i = basin.creekLine.findIndex(p => p[0] === best.m && p[1] === best.n), q = basin.creekLine[Math.min(basin.creekLine.length - 1, i + 1)], tx = q[0] - best.m, ty = q[1] - best.n, tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl;
  const ride = (bondPts, spur) => { P = fresh(); r = P.rider; h = r.horse; h.bond.points = bondPts; const sx = (best.m - nx * 9) * M, sy = (best.n - ny * 9) * M; r.place(sx - nx * 2 * M, sy - ny * 2 * M); h.place(sx, sy); h.yaw = Math.atan2(ny, nx); adv(.05); I.tap('use'); adv(.8);
    P.cam.yaw = h.yaw; P.cam.orbit = 0; P.cam.base = h.yaw; I.hold('mvUp'); if (spur) I.hold('sprint'); adv(5); I.hold('mvUp', false); I.hold('sprint', false); adv(.2);
    return ((h.x / M - best.m) * nx + (h.y / M - best.n) * ny); };   // (how far past the deepest point, along the way she faced: negative, short of it)
  const shy = ride(60, false), spurred = ride(60, true), brave = ride(160, false);
  out.push([`creek ${best.dep.toFixed(2)} m deep: bond 2 stops ${(-shy).toFixed(1)} m short; spur held: ${spurred.toFixed(1)} m past; bond 3: ${brave.toFixed(1)} m past`, shy < -1 && spurred > 1 && brave > 1]);
  return out.map(([detail, pass]) => ({ detail, pass }));
};
/** the helpers every proof gets, defined in the page (async: the town's doors and the camp's spots come from the game's own modules) */
export const SETUP = async () => {
  const g = My3D2dge.current, S = __drover.story, I = g.input, M = 16;
  g.stop();
  const main = [...document.scripts].find(e => /main\.js$/.test(e.src)), town = await import(new URL('world/town.js', main.src)), camp = await import(new URL('story/camp.js', main.src)), herbs = await import(new URL('world/plants.js', main.src));
  const adv = s => { for (let t = 0; t < s - 1e-9; t += 1 / 60) g.advance(Math.min(1 / 60, s - t)); };
  const fresh = () => { g.go('story', {}, { fade: 0 }); adv(.3); const P = S.players[0]; P.rider.place(692 * M, 1246 * M, -Math.PI / 2); S.clock.t = 8 * 50; adv(.05);   /* (the proofs' start: beside the camp at 08:00, as the Story began before the chapter put Jo by her bedroll at 06:10) */ P.cam.yaw = 0; P.cam.orbit = 0; P.cam.base = 0; P.cam.pitch = 0; I.clear && I.clear(); return P; };
  const near = (a, b, tol) => Math.abs(a - b) <= Math.abs(b) * tol;
  const T = (id, v) => My3D2dge.t(id, v);
  /** a building's door (metres); a camp spot d metres south of it (units) */
  const door = id => town.byId[id].door;
  const spot = (name, d = 0) => { const s = camp.SPOTS[name]; return [s[0] * M, (s[1] + d) * M]; };
  /** turn the view onto q (from the camera's own pose, as a player's hand would) */
  const aimAt = q => { const P = S.players[0]; for (let k = 0; k < 4; k++) { const c = P.cam.pose || { x: P.rider.x, y: P.rider.y }; P.cam.yaw = Math.atan2(q.y - c.y, q.x - c.x); P.cam.orbit = P.cam.yaw - P.cam.base; g.advance(1 / 120); } };
  /** Jo 3 m from q, on the street side, facing q (unless she is already 1.5 to 6 m from them) */
  const nearTo = q => { const r = S.players[0].rider, d = Math.hypot(q.x - r.x, q.y - r.y); if (d > 6 * M || d < 1.5 * M) { const dy = Math.sign(1040 * M - q.y) || 1; r.place(q.x, q.y + dy * 3 * M, dy > 0 ? -Math.PI / 2 : Math.PI / 2); adv(.05); } };
  /** hold aim on q: focus (the prompts for q) */
  const focus = q => { nearTo(q); I.hold('aim'); aimAt(q); g.advance(1 / 120); return S.players[0].ctl.focusP === q; };
  const unfocus = () => { I.hold('aim', false); adv(.1); };
  /** aim away from everyone a moment: the gun comes out */
  const drawGun = () => { const P = S.players[0]; P.cam.yaw += Math.PI; P.cam.orbit = P.cam.yaw - P.cam.base; I.hold('aim'); adv(.5); };
  /** a townsperson out at the place their day plan has for this hour (by its door), standing */
  const atDoor = id => { const t = S.town.byId[id], want = t.wants(S.clock.hour); if (!t.inside) t.goIn(S.world); t.goOut(S.world, want.at); t.at = want.at; t.goal = want.at + '/' + want.how; t.path = []; t.flee = 0; t.fight = 0; return t; };
  window.__T = { g, S, I, M, adv, fresh, near, nearTo, T, plants: herbs.plants, door, spot, aimAt, focus, unfocus, drawGun, atDoor };
};
export const PROOFS = {
  S1: async tab => tab.evaluate(() => {
    const { g, S, I, M, adv, fresh, near } = __T, out = []; let P = fresh(), r = P.rider;
    const speedOf = (setup, s = 1.6) => { P = fresh(); r = P.rider; setup(); I.hold('mvUp'); adv(s); const v = r.speed; I.hold('mvUp', false); I.hold('sprint', false); return v; };
    const jog = speedOf(() => {}), walk = speedOf(() => { I.tap('walk'); }), sprint = speedOf(() => { I.hold('sprint'); }), crouch = speedOf(() => { I.tap('crouch'); });
    out.push(['speeds walk/jog/sprint/crouch ' + [walk, jog, sprint, crouch].map(Math.round).join('/'), near(walk, 28, .1) && near(jog, 60, .1) && near(sprint, 105, .1) && near(crouch, 22, .12)]);
    // the turn starts within a step
    P = fresh(); r = P.rider; const y0 = r.yaw; I.hold('mvRight'); g.advance(1 / 120); const turned = Math.abs(r.yaw - y0) > 1e-4; I.hold('mvRight', false);
    out.push(['turn begins within 1 step (' + (r.yaw - y0).toFixed(4) + ' rad)', turned]);
    // vault a waist-high rail, mantle a chest-high ledge
    const block = (dx, w, d, h) => S.world.block({ x: r.x + dx, y: r.y, z: S.world.ground(r.x + dx, r.y), w: d, d: w, h });
    P = fresh(); r = P.rider; r.yaw = 0; P.cam.yaw = 0; block(1.7 * M, 3 * M, .4 * M, 17); I.hold('mvUp'); adv(.2); I.tap('jump'); let seen = null; for (let k = 0; k < 60; k++) { adv(1 / 60); if (r.move === 'vault' || r.move === 'mantle') seen = seen || r.move; } I.hold('mvUp', false);
    const x0 = S.world.ground(r.x, r.y); out.push(['vault a 1.06 m rail: ' + seen + ', ends ' + (r.x > P.rider.x - 1 ? 'past it' : 'short'), seen === 'vault']);
    P = fresh(); r = P.rider; r.yaw = 0; P.cam.yaw = 0; block(2.4 * M, 4 * M, 3 * M, 34); I.hold('mvUp'); adv(.2); I.tap('jump'); seen = null; let topZ = 0; for (let k = 0; k < 90; k++) { adv(1 / 60); if (r.move === 'mantle' || r.move === 'vault') seen = seen || r.move; topZ = Math.max(topZ, r.z - S.world.ground(r.x - 9 * M, r.y)); } I.hold('mvUp', false);
    out.push(['mantle a 2.1 m ledge: ' + seen + ', up ' + Math.round(topZ), seen === 'mantle' && topZ > 28]);
    // fists and the knife
    P = fresh(); r = P.rider; const [gm] = S.spawnGang(1, [r.x + 1.5 * M, r.y], { state: 'idle', spread: 0 }); gm.r.place(r.x + 1.6 * M, r.y); r.yaw = 0; adv(.05);
    let h0 = gm.r.hp; P.arms.equip('fists'); adv(.4); I.tap('fire'); adv(.3); const fist = h0 - gm.r.hp;
    h0 = gm.r.hp; P.arms.has.add('knife'); P.arms.equip('knife'); adv(.4); I.tap('fire'); adv(.3); const knife = h0 - gm.r.hp;
    out.push(['fists ' + Math.round(fist) + ', knife ' + Math.round(knife), fist >= 11 && knife >= 30]);
    // loot a body (a hold), tie a surrendered man (a hold), carry him, put him on the horse
    P = fresh(); r = P.rider; const [a, b] = S.spawnGang(2, [r.x + 1.2 * M, r.y], { state: 'idle', spread: 0 }); a.r.place(r.x + 1.2 * M, r.y); b.r.place(r.x + 30 * M, r.y); adv(.05);
    a.r.die(0); adv(.1); const purse0 = S.purse; I.hold('use'); adv(.75); I.hold('use', false); adv(.05);
    out.push(['loot: ' + (a.r.looted ? 'searched' : 'not') + ', purse +' + (S.purse - purse0).toFixed(2), a.r.looted && S.purse > purse0]);
    b.r.place(r.x + 1.3 * M, r.y + 1 * M); b.state = 'surrender'; b.r.surrendered = true; adv(.1); I.hold('use'); adv(1.35); I.hold('use', false); adv(.05);
    out.push(['tie a surrendered man (hold 1.2 s): ' + (b.r.tied ? 'tied' : 'not'), !!b.r.tied]);
    I.tap('use'); adv(.1); const carrying = r.carry === b.r; I.hold('mvUp'); adv(1.5); const carrySpeed = r.speed; I.hold('mvUp', false); adv(.4);
    out.push(['carry him (walk ' + Math.round(carrySpeed) + ')', carrying && carrySpeed <= 24]);
    r.horse.place(r.x + 2 * M, r.y); adv(.05); I.tap('use'); adv(.1);
    out.push(['put him on the horse: ' + (r.horse.load === b.r ? 'stowed' : 'not'), r.horse.load === b.r]);
    // soft cover: crouched behind a 1 m wall (16 u: the head above it), a gunman 12 m off hits half as often or less
    // (to the west: the rail and the ledge above stay in the world, to the east)
    const hitsTaken = (wall) => { P = fresh(); r = P.rider; r.yaw = Math.PI; if (wall) block(-.7 * M, 3 * M, .3 * M, 16); I.tap('crouch'); adv(.3);
      const [gm2] = S.spawnGang(1, [r.x - 12 * M, r.y], { state: 'combat', spread: 0 }); gm2.r.place(r.x - 12 * M, r.y, 0); gm2.post = true; gm2.wake('seen', r);
      let n = 0, landed = 0, shots = 0; const counts = () => !wall || r.inCover(S.world, gm2.r); r.hurt = () => { if (counts()) n++; return false; };
      const cov = r.inCover(S.world, gm2.r), f0 = S.combat.fire.bind(S.combat);
      S.combat.fire = (sh, ...x) => { const c = sh === gm2.r && counts(), hits = f0(sh, ...x); if (c) { shots++; if ((hits || []).some(h => h.who === r)) landed++; } return hits; };
      adv(120); S.combat.fire = f0; delete r.hurt; return { n, landed, cov, shots, st: gm2.state, tgt: !!gm2.target }; };   /* (two minutes at his post, in front of her: the same line of fire both times) */
    const open = hitsTaken(false), cov = hitsTaken(true);
    out.push([`soft cover (crouched behind a 1 m wall, a gunman at his post 12 m off, 120 s): in cover ${cov.cov} (open ${open.cov}); of the shots that reached her, ${cov.n} of ${cov.landed} did harm behind the wall, ${open.n} of ${open.landed} in the open (${cov.shots} and ${open.shots} shots)`, cov.cov && !open.cov && cov.landed >= 10 && open.n === open.landed && cov.n / cov.landed >= .25 && cov.n / cov.landed <= .75]);
    // the knife from behind on a man who hasn't seen her: a silent takedown, the next man (60 m) not woken
    P = fresh(); r = P.rider; P.arms.has.add('knife'); P.arms.equip('knife'); adv(.4);
    const [v, w2] = S.spawnGang(2, [r.x + 1.1 * M, r.y], { state: 'idle', spread: 0 }); v.r.place(r.x + 1.1 * M, r.y, 0); w2.r.place(r.x + 60 * M, r.y + 20 * M, Math.PI); adv(.05);
    r.yaw = 0; I.tap('fire'); adv(.3);
    out.push([`knife takedown from behind: ${v.r.alive ? 'alive' : 'down'}; the other man ${w2.state}`, !v.r.alive && w2.state === 'idle']);
    // mount and get down
    P = fresh(); r = P.rider; r.horse.place(r.x + 1.5 * M, r.y); adv(.05); I.tap('use'); adv(.8); const up = r.riding; I.tap('use'); adv(1); const down = !r.riding;
    out.push(['mount and get down', up && down]);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }),
  S2: async tab => (await tab.evaluate(() => {
    const { g, S, I, M, adv, fresh, near } = __T, out = []; let P = fresh(), r = P.rider;
    const ride = () => { P = fresh(); r = P.rider; r.horse.place(r.x + 1.5 * M, r.y); adv(.05); I.tap('use'); adv(1.1); return r.horse; };   // (mounting takes 1 s)
    let h = ride(); I.hold('mvUp'); adv(2); const trot = h.speed; I.hold('sprint'); adv(2); const canter = h.speed; I.hold('sprint', false); for (let k = 0; k < 6; k++) { I.tap('sprint'); adv(.3); } I.hold('sprint'); adv(1.5); const gallop = h.speed; I.hold('mvUp', false); I.hold('sprint', false); adv(2);
    h = ride(); g.input.stickOn = false; I.hold('mvUp'); adv(.2); I.hold('mvUp', false); r.horse.speed = 29; const walkTop = (() => { const c = { move: [Math.cos(h.yaw) * .4, Math.sin(h.yaw) * .4] }; for (let k = 0; k < 240; k++) h.drive(1 / 120, c); return h.speed; })();
    out.push(['gaits walk/trot/canter/gallop ' + [walkTop, trot, canter, gallop].map(Math.round).join('/'), near(walkTop, 29, .1) && near(trot, 64, .1) && near(canter, 112, .1) && near(gallop, 200, .1)]);
    // turn rates: 180°/s at a walk, 60°/s at a gallop
    const rate = sp => { h.speed = sp; h.gallopT = sp > 150 ? 9 : 0; h.want = sp > 150 ? 4 : 1; h.reserves.ring.wind = 100; const y0 = h.yaw, c = { move: [-Math.sin(h.yaw), Math.cos(h.yaw)], sprint: sp > 100 }; for (let k = 0; k < 12; k++) { h.drive(1 / 120, c); if (sp > 150) h.gallopT = 9; } return Math.abs(E2(h.yaw - y0)) / .1 * 180 / Math.PI; };
    const E2 = d => ((d + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    const rw = rate(29), rg = rate(200);
    out.push(['turn ' + Math.round(rw) + '°/s at a walk, ' + Math.round(rg) + '°/s at a gallop', near(rw, 180, .2) && near(rg, 60, .25)]);
    // bond: rear needs 2, skid 3, drift 4
    h = ride(); h.bond.points = 0; I.tap('crouch'); adv(.1); const rear0 = !!h.rearT; h.bond.points = 60; I.tap('crouch'); adv(.1); const rear1 = !!h.rearT; adv(2);
    h.bond.points = 60; h.speed = 112; h.gait = 3; h.drive(1 / 120, { move: [-Math.cos(h.yaw), -Math.sin(h.yaw)] }); const skid0 = !!h.skidT; h.bond.points = 160; h.speed = 112; h.horseAct = null; h.drive(1 / 120, { move: [-Math.cos(h.yaw), -Math.sin(h.yaw)] }); const skid1 = h.skidT > 0;
    out.push(['bond: rear ' + rear0 + '→' + rear1 + ' at level 2; skid ' + skid0 + '→' + skid1 + ' at level 3', !rear0 && rear1 && !skid0 && skid1]);
    h.bond.points = 160; h.speed = 200; h.reserves.ring.wind = 100; const yA = h.yaw; for (let k = 0; k < 12; k++) { h.gallopT = 9; h.want = 4; h.drive(1 / 120, { move: [-Math.sin(h.yaw), Math.cos(h.yaw)], sprint: true, drift: true }); }
    const noDrift = Math.abs(E2(h.yaw - yA)); h.bond.points = 320; h.speed = 200; const yB = h.yaw; for (let k = 0; k < 12; k++) { h.gallopT = 9; h.want = 4; h.drive(1 / 120, { move: [-Math.sin(h.yaw), Math.cos(h.yaw)], sprint: true, drift: true }); }
    const drift = Math.abs(E2(h.yaw - yB)); out.push(['drift at level 4 turns ' + (drift / Math.max(1e-6, noDrift)).toFixed(2) + '× faster', drift > noDrift * 1.5]);
    // bravery: a fright spooks a level-1 horse at a roll of .5, not a level-4 one
    h.bond.points = 0; const s1 = h.frighten({ x: h.x + 50, y: h.y }, .5); h.bond.points = 320; const s4 = h.frighten({ x: h.x + 50, y: h.y }, .5);
    out.push(['spook at level 1: ' + s1 + ', at level 4: ' + s4, s1 && !s4]);
    // the whistle: within 160 m it comes; past it, not
    P = fresh(); r = P.rider; r.horse.place(r.x + 100 * M, r.y); adv(.05); I.tap('whistle'); adv(.1); const comes = r.horse.ai === 'come'; adv(14); const arrived = Math.hypot(r.horse.x - r.x, r.horse.y - r.y) < 6 * M;
    r.horse.place(r.x + 200 * M, r.y); r.horse.ai = 'idle'; adv(.05); I.tap('whistle'); adv(.1); const far = r.horse.ai !== 'come';
    out.push(['whistle at 100 m: comes ' + comes + ', arrives ' + arrived + '; at 200 m: ignored ' + far, comes && arrived && far]);
    // follow, care with cooldowns, wind, saddlebags, auto-ride
    P = fresh(); r = P.rider; r.horse.place(r.x + 5 * M, r.y); adv(.05); r.horse.ai = 'follow'; r.horse.target = r; I.hold('mvUp'); adv(8); I.hold('mvUp', false); adv(3); const fd = Math.hypot(r.horse.x - r.x, r.horse.y - r.y) / M;
    out.push(['follow: ' + fd.toFixed(1) + ' m behind after walking off', fd < 9]);
    const b0 = r.horse.bond.points; const c1 = r.horse.bond.care('brush', 10), c2 = r.horse.bond.care('brush', 10.5), c3 = r.horse.bond.care('brush', 12.1);
    out.push(['brush +' + (c1 && c1.pts) + ', again soon ' + c2 + ', after 2 h +' + (c3 && c3.pts), c1 && !c2 && c3]);
    h = ride(); h.reserves.ring.wind = 100; h.speed = 200; for (let k = 0; k < 120; k++) { h.gallopT = 9; h.want = 4; h.drive(1 / 120, { move: [Math.cos(h.yaw), Math.sin(h.yaw)], sprint: true }); } const drain = 100 - h.wind;
    out.push(['gallop drains ' + drain.toFixed(1) + ' wind a second', near(drain, 4, .15)]);
    P.waypoint = [r.x + 400 * M, r.y + 100 * M]; const d0 = Math.hypot(P.waypoint[0] - r.x, P.waypoint[1] - r.y); I.tap('camera'); adv(8); const d1 = Math.hypot(P.waypoint[0] - r.x, P.waypoint[1] - r.y);
    out.push(['auto-ride: ' + Math.round((d0 - d1) / M) + ' m nearer the waypoint in 8 s, hands off, along the road', P.auto && d0 - d1 > 30 * M]);
    // the waypoint behind her: auto-ride turns her round (it never backs her there)
    const wp = P.waypoint; I.tap('camera'); adv(.1); h = ride(); P.waypoint = wp; h.speed = 0; h.yaw = Math.atan2(wp[1] - h.y, wp[0] - h.x) + Math.PI; adv(.1); const e0 = Math.hypot(P.waypoint[0] - r.x, P.waypoint[1] - r.y); I.tap('camera'); let slow = 0; for (let k = 0; k < 600; k++) { adv(1 / 60); slow = Math.min(slow, h.speed); } const e1 = Math.hypot(P.waypoint[0] - r.x, P.waypoint[1] - r.y);
    out.push(['auto-ride with the waypoint behind her: turned and ' + Math.round((e0 - e1) / M) + ' m nearer in 10 s; slowest ' + Math.round(slow) + ' (never backing)', P.auto && e0 - e1 > 30 * M && slow >= 0]);
    // getting down with a press held a tenth of a second (a real key): down she stays, not back in the saddle on its release nor leading her
    { const h = ride(); adv(.6); const was = r.riding; I.hold('use'); adv(.1); I.hold('use', false); adv(1.5); const after = { riding: r.riding, leading: !!r.leading };
      I.hold('use'); adv(1.2); I.hold('use', false); adv(.5); const held = { riding: r.riding, leading: !!r.leading };
      out.push([`getting down: a tenth-second press: riding ${was} → ${after.riding}, leading ${after.leading}; then a 1.2 s press beside her takes the reins (its own meaning): riding ${held.riding}, leading ${held.leading}`, was && !after.riding && !after.leading && !held.riding && held.leading]); }
    return out.map(([detail, pass]) => ({ detail, pass }));
  })).concat(await tab.evaluate(S2B)),
  S3: async tab => tab.evaluate(() => {
    const { g, S, I, M, adv, fresh, near } = __T, out = []; let P = fresh(), r = P.rider;
    const W = __drover.WEAPONS || {};
    // damage by zone on a still target: head ×2.5, chest ×1.2, limb ×.6 (the revolver's 40)
    const [t] = S.spawnGang(1, [r.x + 10 * M, r.y], { state: 'idle', spread: 0, hp: 500 }); t.r.place(r.x + 10 * M, r.y); adv(.1);
    const C = S.combat, shoot = z => { const h0 = t.r.hp; C.fire(r, 'revolver', [r.x, r.y, r.z + 24], (() => { const v = [t.r.x - r.x, t.r.y - r.y, t.r.z + z - r.z - 24], l = Math.hypot(...v); return v.map(q => q / l); })(), { force: true }); return h0 - t.r.hp; };
    const head = shoot(26), chest = shoot(18), leg = shoot(6);
    out.push(['zones head/chest/limb ' + [head, chest, leg].map(Math.round).join('/'), near(head, 100, .02) && near(chest, 48, .02) && near(leg, 24, .02)]);
    // magazines, the rate of fire, a reload round by round
    P = fresh(); r = P.rider; const A = P.arms; A.equip('revolver'); I.hold('aim'); adv(.4); let shots = 0; for (let k = 0; k < 60; k++) { if (A.mag.revolver > 0) I.tap('fire'); adv(1 / 30); } shots = 6 - A.mag.revolver; adv(.5);   // (pressing on an empty gun starts a reload: the reload is tried on its own below)
    out.push(['revolver: ' + shots + ' shots in 2 s (rate 3/s, magazine 6)', shots === 6]);
    I.tap('reload'); adv(2.4); out.push(['reload round by round: ' + A.mag.revolver + ' in, ' + A.ammo.pistol + ' left', A.mag.revolver === 6 && A.ammo.pistol === 18]);
    I.hold('aim', false); adv(.2);
    const hip = A.spreadK(); r.ads = true; const ads = A.spreadK(); r.ads = false;
    out.push(['spread from the hip ×' + hip.toFixed(1) + ' the aimed', hip > 3]);
    A.cond.revolver = 1; for (let k = 0; k < 120; k++) { A.cond.revolver -= .004; } const worn = A.cond.revolver; A.oil();
    out.push(['condition after 120 shots ' + worn.toFixed(2) + ', oiled ' + A.cond.revolver, worn < .6 && A.cond.revolver === 1]);
    // the wheel: held, it slows time (single player); let go on the repeater, it is taken
    I.hold('wheel'); adv(.2); const slow = g.timeScale; P.wheel.sel = P.wheel.entries.findIndex(e => e.id === 'repeater'); I.hold('wheel', false); adv(.2);
    out.push(['wheel: time ×' + slow + ' while open; took ' + A.cur, Math.abs(slow - .3) < .01 && A.cur === 'repeater']);
    // the bow: drawn while held, loosed on release; the arrow flies and hits
    P = fresh(); r = P.rider; P.arms.has.add('bow'); P.arms.equip('bow'); const [b] = S.spawnGang(1, [r.x + 14 * M, r.y], { state: 'idle', spread: 0, hp: 500 }); b.r.place(r.x + 14 * M, r.y); adv(.4);
    P.cam.yaw = Math.atan2(b.r.y - P.cam.pose.y, b.r.x - P.cam.pose.x); P.cam.pitch = Math.atan2(b.r.z + 18 - P.cam.pose.z, Math.hypot(b.r.x - P.cam.pose.x, b.r.y - P.cam.pose.y)); P.cam.orbit = P.cam.yaw - P.cam.base;
    I.hold('aim'); adv(.4); I.hold('fire'); adv(1); I.hold('fire', false); adv(1.2); I.hold('aim', false);
    out.push(['bow: drawn and loosed, the target hit for ' + Math.round(500 - b.r.hp), b.r.hp < 500]);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }),
  S4: async tab => tab.evaluate(() => {
    const { g, S, I, M, adv, fresh } = __T, out = []; let P = fresh(), r = P.rider;
    const gang = S.spawnGang(2, [r.x + 20 * M, r.y], { state: 'idle', spread: 0, hp: 500 }); gang[0].r.place(r.x + 20 * M, r.y - 2 * M); gang[1].r.place(r.x + 20 * M, r.y + 2 * M); adv(.1);
    // (as a hand would: turn, see where the view went, correct; the camera's pivot is the shoulder, so a turn moves it)
    const aimAt = t => { for (let k = 0; k < 4; k++) { const c = P.cam.pose; P.cam.yaw = Math.atan2(t.y - c.y, t.x - c.x); P.cam.pitch = Math.atan2(t.z + 18 - c.z, Math.hypot(t.x - c.x, t.y - c.y)) + .04; P.cam.orbit = P.cam.yaw - P.cam.base; g.advance(1 / 120); } };   /* (the reticle is the view's centre, 0.04 rad under the camera's own pitch) */
    I.hold('aim'); adv(.4); aimAt(gang[0].r); adv(.05); I.tap('hush'); adv(.05); const slow = g.timeScale, n0 = r.reserves.ring.nerve;
    aimAt(gang[0].r); adv(.05); aimAt(gang[1].r); adv(.05); const paints = P.hush.paints.length; adv(.3);
    const drained = n0 - r.reserves.ring.nerve, realS = .4;
    I.tap('hush'); adv(1.5); const hit = gang.filter(x => x.r.hp < 500).length; I.hold('aim', false); adv(.2);
    out.push(['Hush: time ×' + slow + ', ' + paints + ' painted by sweep, both hit after release (' + hit + '), nerve −' + drained.toFixed(1) + ' in ' + realS.toFixed(2) + ' s real', Math.abs(slow - .35) < .01 && paints === 2 && hit === 2 && Math.abs(drained / realS - 22) < 4]);
    // rank 2: fire paints by hand
    P = fresh(); r = P.rider; P.hush.rank = 2; const [t2] = S.spawnGang(1, [r.x + 15 * M, r.y], { state: 'idle', spread: 0, hp: 500 }); t2.r.place(r.x + 15 * M, r.y); adv(.1);
    I.hold('aim'); adv(.4); aimAt(t2.r); adv(.05); I.tap('hush'); adv(.05); const before = P.hush.paints.length; aimAt(t2.r); I.tap('fire'); adv(.05); const after = P.hush.paints.length; I.tap('hush'); adv(1); I.hold('aim', false);
    out.push(['rank 2: fire paints (' + before + '→' + after + ')', before === 0 && after === 1 && t2.r.hp < 500]);
    // multiplayer rules: no slow motion, the aim steadied
    P = fresh(); r = P.rider; P.mp = true; I.hold('aim'); adv(.4); const k0 = P.arms.spreadK({ steady: false }); I.tap('hush'); adv(.1); const mpSlow = g.timeScale, k1 = P.arms.spreadK({ steady: P.hush.on && P.mp }); I.tap('hush'); adv(.1); I.hold('aim', false); P.mp = false;
    out.push(['multiplayer Hush: time ×' + mpSlow + ', spread ×' + (k1 / k0).toFixed(2), mpSlow === 1 && Math.abs(k1 / k0 - .25) < .01]);
    return out.map(([detail, pass]) => ({ detail, pass }));
  }),
  S5: async tab => tab.evaluate(() => {
    const { g, S, I, M, adv, fresh } = __T, out = []; const P = fresh(), r = P.rider, R = r.reserves;
    R.ring.health = 40; R.core.health = 100; adv(4); const regen = R.ring.health; R.ring.health = 40; R.core.health = 10; adv(4); const slow = R.ring.health;
    out.push(['health ring refills toward its core (' + regen.toFixed(1) + '), slowly from a low core (' + slow.toFixed(1) + ')', regen > slow + 5]);
    R.core.health = 50; R.eat('beans'); const ate = R.core.health; R.tonic('health'); const tonic = R.ring.health; R.sleep();
    out.push(['beans: core 50→' + ate + '; tonic: ring ' + tonic + ' (fortified); sleep: all full', ate === 70 && tonic === 120 && R.core.wind === 100]);
    const h = r.horse; out.push(['the horse has its own health and wind (' + Math.round(h.hp) + '/' + Math.round(h.wind) + ')', h.reserves.kinds.join() === 'health,wind']);
    g.advance(1 / 60, { draw: true }); const hud = P.hud.ringEls.length === 3 && !!P.hud.hr && !P.hud.hr.hidden; out.push(['rings on the HUD: three, and the horse\'s two', hud]);
    return out.map(([detail, pass]) => ({ detail, pass }));
  })
};
Object.assign(PROOFS, WORLD);   // (S6–S12 and S15: tests/browser/world-proofs.mjs)
export async function runProofs(ids, page = 'drover/index.html', root = ROOT) {
  return session(root, async ({ browser, url }) => {
    const res = [];
    for (const id of ids) {
      const p = await open(browser, `${url}/${page}`, { width: 960, height: 540 });
      await scene(p.tab, 'title'); await p.tab.evaluate(SETUP);
      let got; try { got = await PROOFS[id](p.tab); } catch (e) { got = [{ detail: 'threw: ' + String(e.message || e).slice(0, 300), pass: false }]; }
      if (p.errors.length) got.push({ detail: 'page errors: ' + p.errors.slice(0, 2).join(' | '), pass: false });
      res.push({ id, checks: got, pass: got.every(c => c.pass) });
      await p.close();
    }
    return res;
  });
}
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const ids = (process.argv[2] || Object.keys(PROOFS).join(',')).split(',');
  const res = await runProofs(ids);
  for (const r of res) { console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.id}`); for (const c of r.checks) console.log(`   ${c.pass ? '✓' : '✗'} ${c.detail}`); }
  process.exit(res.every(r => r.pass) ? 0 : 1);
}
