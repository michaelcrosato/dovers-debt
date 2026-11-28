// The sound check (plan §9, notes/sound-map.md; the polish rubric's "every action sounds"): plays the Story through
// its own controls and records the name of every sound the game asks the audio for (the engine's sfx, wrapped to log
// the name, then played as usual), action by action. It cannot hear: it proves each action asks for its sound.
//   node tests/browser/sounds.mjs   (writes evidence/p8/sounds.txt)
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { session, open, scene } from './lib.mjs';
import { SETUP } from './systems.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export const SOUNDS_RUN = part => {   // (in parts, one call each: a single call running many minutes is fragile on a loaded machine)
  const { g, S, I, M, fresh, focus, unfocus, drawGun, atDoor } = __T; const w0 = S.world;
  const A = g.audio; if (!window.__heard) { window.__heard = []; const sfx0 = A.sfx.bind(A); A.sfx = (what, o) => { window.__heard.push(typeof what === 'string' ? what : Array.isArray(what) ? 'voice' : 'tone'); return sfx0(what, o); }; } const heard = window.__heard;
  const frames = s => { for (let t = 0; t < s; t += 1 / 60) g.advance(1 / 60, { draw: true }); };
  const out = [];
  const act = (name, f, want) => { console.info('sound act: ' + name); heard.length = 0; f(); const got = [...new Set(heard)]; out.push({ name, want, got, ok: want.every(w => got.includes(w)) }); };
  const P = part === 1 || part === 5 ? fresh() : S.players[0], r = P.rider, w = S.world;   // (part 5 after part 4's round: the Story again)
  if (part === 1) {
  frames(.3);
  act('walk on dirt', () => { I.hold('mvUp'); frames(1.5); I.hold('mvUp', false); frames(.2); }, ['step_dirt']);
  act('mount', () => { const h = r.horse; h.place(r.x + 1.2 * M, r.y, r.yaw); frames(.1); r.mount(w); frames(1.3); }, ['mount']);
  act('ride at a gallop', () => { I.hold('mvUp'); I.hold('sprint'); frames(3); I.hold('sprint', false); I.hold('mvUp', false); frames(1.5); }, ['hoof_dirt']);
  act('dismount', () => { r.dismount(w); frames(1.2); }, ['dismount']);
  act('the whistle and the answer', () => { r.horse.place(r.x + 40 * M, r.y, 0); frames(.1); I.tap('whistle'); frames(1.2); }, ['whinny']);
  act('a revolver shot into the ground', () => { drawGun(); P.cam.pitch = -.5; frames(.3); I.tap('fire'); frames(.4); I.hold('aim', false); frames(.3); }, ['gun_revolver', 'impact_dirt']);
  act('Hush on and off', () => { drawGun(); I.hold('hush'); frames(1.2); I.hold('hush', false); frames(.4); I.hold('aim', false); frames(.3); }, ['hush_in', 'heart', 'hush_out']);
  act('the satchel: open, move, close', () => { I.tap('satchel'); frames(.3); I.tap('down'); frames(.2); I.tap('cancel'); frames(.3); }, ['paper', 'select', 'paper_close']);
  act('money in, money out', () => { S.ledger.earn(5, 'test'); frames(.1); S.ledger.spend(2, 'test'); frames(.1); }, ['coins_in', 'coins_out']);
  act('a greeting in town (dialogue, Standing)', () => { const t = atDoor('martha'); frames(.1); focus(t.r); I.tap('use'); frames(.6); unfocus(); frames(.3); }, ['voice', 'standing_up']);
  { const a = S.wild.animals.filter(q => q.alive).sort((p0, q0) => Math.hypot(p0.x - r.x, p0.y - r.y) - Math.hypot(q0.x - r.x, q0.y - r.y))[0];   // (the nearest animal, and a shot near it: it bolts)
    const call = a ? (a.kind === 'rabbit' ? 'squeal' : a.kind === 'pronghorn' ? 'alarm' : 'yip') : 'alarm';
    act(`an animal bolts at a shot (${a ? a.kind : 'none'})`, () => { if (!a) return; r.place(a.x - 35 * M, a.y, 0); frames(.5); drawGun(); P.cam.yaw = Math.atan2(a.y - r.y, a.x - r.x) + .6; P.cam.orbit = P.cam.yaw - P.cam.base; P.cam.pitch = .3; frames(.3); I.tap('fire'); frames(.6); I.hold('aim', false); frames(.3); }, [call]); }

  }
  // ---- the wider sweep: the ground underfoot, the guns, the verbs, the interface, a round ----
  const tryAct = (name, f, want) => { try { act(name, f, want); } catch (e) { out.push({ name, want, got: ['error: ' + String(e.message || e).slice(0, 80)], ok: false }); } };
  const walk = s => { I.hold('mvUp'); frames(s); I.hold('mvUp', false); frames(.2); };
  const face = q => { P.cam.yaw = Math.atan2(q[1] - r.y, q[0] - r.x); P.cam.base = P.cam.yaw; P.cam.orbit = 0; };
  const aimAtBody = q => { for (let k = 0; k < 20; k++) { const c = P.cam.pose || { x: r.x, y: r.y, z: r.z + 24 }; P.cam.yaw = Math.atan2(q.y - c.y, q.x - c.x); P.cam.pitch = Math.atan2(q.z + 18 - c.z, Math.hypot(q.x - c.x, q.y - c.y)) + .04; P.cam.orbit = P.cam.yaw - P.cam.base; frames(1 / 30); } };
  const dismountIf = () => { if (r.riding) { r.dismount(w); frames(1.2); } };
  if (part === 2) { dismountIf(); S.clock.t = Math.floor(S.clock.t / 1200) * 1200 + 10 * 50;
  tryAct('walk on the boardwalk', () => { r.place(1236 * M, (1040 + 10.6) * M, 0); face([r.x + 50 * M, r.y]); frames(.2); walk(1.4); }, ['step_wood']);
  tryAct('walk in the creek', () => { r.place(800 * M, 945 * M, 0); face([r.x + 20 * M, r.y + 20 * M]); frames(.2); walk(1.4); }, ['step_water']);
  tryAct('ride through Bitter Ford', () => { r.place(922 * M, 812 * M, .8); r.horse.place(r.x + 1.2 * M, r.y, .8); frames(.1); r.mount(w); frames(1.3); face([938 * M, 828 * M]); I.hold('sprint');   /* (across the crossing, spurred: a young horse balks at water) */ I.hold('mvUp'); frames(2.5); I.hold('mvUp', false); I.hold('sprint', false); frames(1); dismountIf(); }, ['hoof_water']);
  tryAct('the repeater and the double-barrel', () => { r.place(900 * M, 1300 * M, 0); for (const k of ['repeater', 'shotgun']) { P.arms.has.add(k); P.arms.equip(k); P.arms.ammo.rifle = 20; P.arms.ammo.shells = 10; frames(.6); drawGun(); P.cam.pitch = -.3; frames(.6); I.tap('fire'); frames(.8); I.hold('aim', false); frames(.4); } P.arms.equip('revolver'); frames(.6); }, ['gun_repeater', 'gun_shotgun']);
  tryAct('an empty gun, then a reload', () => { drawGun(); P.arms.mag.revolver = 0; frames(.2); I.tap('fire'); frames(.5); I.hold('aim', false); I.tap('reload'); frames(2.5); }, ['dry', 'reload_round']);
  tryAct('a shot into a wall', () => { r.place(1236 * M, (1040 + 5) * M, 0); frames(.2); drawGun(); face([r.x, r.y + 30 * M]); P.cam.pitch = 0; frames(.5); I.tap('fire'); frames(.4); I.hold('aim', false); frames(.3); }, ['impact_wood']);
  tryAct('a shot into the creek', () => { r.place(800 * M, 939 * M, 0); frames(.2); drawGun(); face([800 * M, 949 * M]); P.cam.pitch = -.45; frames(.5); I.tap('fire'); frames(.4); I.hold('aim', false); frames(.3); }, ['impact_water']);
  }
  if (part === 3) {
  tryAct('a kill: the marker and the fall', () => { r.place(900 * M, 1300 * M, 0); frames(.2); [window.__man] = S.spawnGang(1, [r.x + 9 * M, r.y], { state: 'idle', spread: 0, hp: 20 }); window.__man.r.place(r.x + 9 * M, r.y, 0); frames(.2); drawGun(); aimAtBody(window.__man.r); I.tap('fire'); frames(1); I.hold('aim', false); frames(.5); }, ['kill_mark', 'body_fall']);
  tryAct('searching a body', () => { const man = window.__man; if (!man) throw new Error('no body'); r.place(man.r.x - 1.2 * M, man.r.y, 0); frames(.3); I.hold('use'); frames(1); I.hold('use', false); frames(.3); }, ['rustle']);
  tryAct('tying a man who has given up', () => { const [g2] = S.spawnGang(1, [r.x + 6 * M, r.y + 4 * M], { state: 'idle', spread: 0 }); g2.state = 'surrender'; g2.r.surrendered = true; g2.r.surrender = 1; r.place(g2.r.x - 1.2 * M, g2.r.y, 0); frames(.3); I.hold('use'); frames(1.6); I.hold('use', false); frames(.3); }, ['rope']);
  tryAct('picking a herb', () => { const pl = __T.plants().find(q => q.kind === 'mint'); r.place((pl.m - 1) * M, pl.n * M, 0); frames(.3); I.tap('use'); frames(.4); }, ['rustle']);
  tryAct('skinning a carcass', () => { r.place(900 * M, 1300 * M, 0); for (let k = 0; k < 12 && !S.wild.animals.some(q => q.alive); k++) frames(1); const a = S.wild.animals.find(q => q.alive && q.kind === 'pronghorn') || S.wild.animals.find(q => q.alive); a.x = r.x + 2 * M; a.y = r.y; a.hurt({ dmg: 999, zone: 'chest', weapon: 'repeater', shooter: r }); frames(.3); r.place(a.x - 1.2 * M, a.y, 0); frames(.3); I.hold('use'); frames(1.8); I.hold('use', false); frames(.3); }, ['cut']);
  tryAct('the camp: stew', () => { const [fx, fy] = __T.spot('fire', 2.4); r.place(fx, fy, -Math.PI / 2); frames(.3); I.tap('use'); frames(.6); }, ['crunch']);
  tryAct('brushing and feeding Juniper', () => { r.place(900 * M, 1300 * M, 0); r.horse.place(r.x + 3 * M, r.y, 0); frames(.3); I.hold('aim'); for (let k = 0; k < 20; k++) { const c = P.cam.pose || { x: r.x, y: r.y }; P.cam.yaw = Math.atan2(r.horse.y - c.y, r.horse.x - c.x); P.cam.orbit = P.cam.yaw - P.cam.base; frames(1 / 30); }   /* (from the camera, as a player's view lines up) */ I.tap('verb'); frames(.6); I.tap('reload'); frames(.6); I.hold('aim', false); frames(.3); }, ['brush', 'crunch']);
  tryAct('the map and the journal', () => { I.tap('map'); frames(.4); I.tap('cancel'); frames(.4); I.tap('journal'); frames(.4); I.tap('journal'); frames(.4); }, ['paper', 'paper_close']);
  }
  if (part === 4) {
  tryAct('a shop: open, buy', () => { S.ledger.earn(20, 'test'); frames(.1); const d = __T.door('store'); r.place(d[0] * M, (d[1] + 1.6) * M, -Math.PI / 2); frames(.4); I.tap('use'); frames(.4); const pn = S.trade.panel; if (pn) { const rows = pn.o.cols[0].rows, i = rows.findIndex(x => !x.off && x.label === __T.T('item.beans')); for (let k = 0; k < i; k++) { I.tap('down'); frames(1 / 30); } } I.tap('confirm'); frames(.4); I.tap('cancel'); frames(.4); }, ['paper', 'coins_out']);   /* (the first thing on the shelf she can pay for) */
  tryAct('greeting the outfit: Standing and the objective', () => { const t0 = S.town && S.town.byId.martha ? atDoor('martha') : null; if (t0) { frames(.1); focus(t0.r); I.tap('use'); frames(.6); unfocus(); frames(.3); } for (const id of ['hattie', 'sid', 'calder']) { const q = S.camp.folk.find(f => f.outfit === id); if (!q) continue; focus(q); I.tap('use'); frames(.6); unfocus(); frames(.3); } }, ['voice', 'objective']);
  tryAct('a round: the countdown, the start, the bell', () => { g.go('stage', { mode: 'mail', session: false }, { fade: 0 }); frames(.3); for (let k = 0; k < 6; k++) frames(.75); for (let k = 0; k < 60 && __drover.stage.phase !== 'results'; k++) { g.advance(5); frames(1 / 30); } frames(.2); }, ['beep', 'go', 'bell']);
  }
  if (part === 5) {
    if (r.riding) { r.dismount(w); frames(1.2); } S.clock.t = Math.floor(S.clock.t / 1200) * 1200 + 14 * 50;
    tryAct('sleeping at the bedroll', () => { const [bx, by] = __T.spot('bed', 1.6); r.place(bx, by, 0); frames(.4); I.tap('use'); frames(.4); I.tap('confirm'); frames(1.2); }, ['paper', 'sleep']);
    tryAct('the ledger: money into the tin', () => { S.ledger.earn(10, 'test'); frames(.1); const [wx, wy] = __T.spot('wagon', 2.2); r.horse.place(wx + 30 * M, wy, 0); r.place(wx, wy, -Math.PI / 2); frames(.4); I.tap('use'); frames(.4); I.tap('confirm'); frames(.4); I.tap('cancel'); frames(.4); }, ['paper', 'coins_out']);
    tryAct('a shot beside the horse, and calming her', () => { r.place(900 * M, 1300 * M, 0); r.horse.place(r.x + 3 * M, r.y, 0); frames(.4); drawGun(); face([r.x - 30 * M, r.y]); P.cam.pitch = -.4; frames(.3); for (let k = 0; k < 12 && !(r.horse.fright > 0); k++) { I.tap('fire'); frames(.5); P.arms.mag.revolver = 6; } I.hold('aim', false); frames(.4); I.hold('aim'); for (let k = 0; k < 20; k++) { const c = P.cam.pose || { x: r.x, y: r.y }; P.cam.yaw = Math.atan2(r.horse.y - c.y, r.horse.x - c.x); P.cam.orbit = P.cam.yaw - P.cam.base; frames(1 / 30); } I.hold('use'); frames(1); I.hold('use', false); I.hold('aim', false); frames(.4); }, ['snort']);   /* (shots until she spooks: a spook is a chance by the bond) */
    tryAct('a crime in town: the witness, then wanted', () => { S.clock.t = Math.floor(S.clock.t / 1200) * 1200 + 11 * 50; frames(.2); const t0 = atDoor('martha'); __T.nearTo(t0.r); drawGun(); focus(t0.r); I.tap('reload'); frames(.2); unfocus(); r.place(r.x - 60 * M, r.y); for (let k = 0; k < 30 && !Object.keys(S.law.L.wanted || {}).length; k++) frames(1); frames(.5); }, ['witness', 'wanted']);   /* (a robbery at gunpoint, as the law proof does it) */
    tryAct('dying, and back at the checkpoint', () => { r.hurt({ dmg: 999, zone: 'chest', shooter: null, weapon: 'revolver' }); frames(4.5); }, ['body_fall', 'retry']);
    tryAct('wolves at night', () => { S.clock.t = Math.floor(S.clock.t / 1200) * 1200 + 23 * 50; r.place(1000 * M, 520 * M, 0); for (let k = 0; k < 240 && !heard.includes('howl'); k++) { for (let j = 0; j < 15; j++) g.advance(1 / 60, { draw: j % 4 === 0 }); } }, ['howl']);   /* (a minute of night: they call every 14 to 36 s) */
    tryAct('a horse killed', () => { if (r.riding) { r.dismount(w); frames(1.2); } r.place(900 * M, 1300 * M, 0); r.horse.place(r.x + 6 * M, r.y, Math.PI / 2); frames(.5); r.horse.hurt({ dmg: 999, zone: 'chest', weapon: 'revolver', shooter: null }); frames(1); }, ['horse_down']);   /* (her health spent directly: the check is that the death is heard) */
  }
  return out;
};

if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const res = await session(ROOT, async ({ browser, url }) => {
    const p = await open(browser, `${url}/drover/index.html`, { width: 960, height: 540 });
    p.tab.on('console', m => { if (m.type() === 'info' && m.text().startsWith('sound act')) console.error(m.text()); }); p.tab.on('crash', () => console.error('PAGE CRASHED'));
    await scene(p.tab, 'title'); await p.tab.evaluate(SETUP);
    const out = []; for (const part of (process.env.SOUND_PARTS || '1,2,3,4,5').split(',').map(Number)) out.push(...await p.tab.evaluate(`(${SOUNDS_RUN.toString()})(${part})`));
    return { out, errors: p.errors };
  });
  const lines = res.out.map(o => `${o.ok ? 'PASS' : 'FAIL'} ${o.name}: wanted ${o.want.join(', ')}; heard ${o.got.join(', ') || 'nothing'}`);
  lines.push(`page errors: ${res.errors.length}`, `SOUNDS: ${res.out.every(o => o.ok) && !res.errors.length ? 'PASS' : 'FAIL'} (${res.out.filter(o => o.ok).length}/${res.out.length})`);
  mkdirSync(path.join(ROOT, 'evidence/p8'), { recursive: true }); if (!process.env.SOUND_PARTS) writeFileSync(path.join(ROOT, 'evidence/p8/sounds.txt'), lines.join('\n') + '\n');   // (a run of some parts only, for working on them, writes no evidence)
  console.log(lines.join('\n'));
}
