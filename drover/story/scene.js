// The Story scene: the open basin, Jo on foot at Three Cottonwoods with Juniper beside her (couch co-op: a second
// gamepad joins as Wes with Dun, in a split screen). Each player is a Player (their rider, camera, controls, HUD,
// weapons, Hush, wheel); horses are bodies of their own; gunmen are riders driven by their own brain. Later phases
// add the missions, the people and the systems.
import { E, W3, M, T, dollars, withKeys } from '../core.js';
import { Rider } from '../play/rider.js';
import { Horse } from '../play/horse.js';
import { Player } from '../play/player.js';
import { Gunman } from '../play/ai.js';
import { Combat, WEAPONS, defineSounds } from '../play/combat.js';
import { drawRider, drawHorse, leadRope } from '../actors/draw.js';
import { onFlash } from '../actors/human.js';
import { placeAt } from '../world/basin.js';
import { Hud } from '../ui/hud.js';
import { Clock, HOUR } from '../sim/clock.js';
import { Standing } from '../sim/standing.js';
import { Ledger } from '../sim/ledger.js';
import { Town } from '../play/people.js';
import { StoryLaw } from './law.js';
import { talk, bumps } from './talk.js';
import { regionOf } from '../sim/law.js';
import { Wildlife, FAUNA } from '../play/wildlife.js';
import { Trade, Satchel } from './trade.js';
import { Camp } from './camp.js';
import { Encounters } from './encounters.js';
import { Jobs } from './jobs.js';
import { drawPlants } from '../world/plants.js';
import { openMap, explore } from '../ui/map.js';
import { streamSolids } from '../world/dress.js';
import { applySky, rainOver } from '../world/sky.js';
import { motes } from '../world/motes.js';
import { Foley } from '../audio/foley.js';
import { snapshot, restore, placeOf, label } from './save.js';
import { StoryChapter } from './chapter.js';
import { openJournal } from '../ui/journal.js';
import { surface, storyTouch } from '../ui/touch.js';
/** how long each everyday action plays on the body (seconds) */
const ACT_LEN = { use: .8, eat: 1.6, pick: 1.2, pat: 1.5, brush: 2.1, feed: 1.9, loot: 1.2, stow: 1.3, greet: .9, antagonize: 1, skin: 1.6, chop: 2.4 };

export function makeStory(game, ctx) {
  const S = { players: [], horses: [], gunmen: [], world: null, couch: false, t: 0, combat: null, rnd: E.rng(7), ledger: new Ledger(), get purse() { return S.ledger.purse; }, get riders() { return S.players.map(p => p.rider); } };
  /** no gunman after her within 120 m (an autosave is not written in a fight) */
  S.safe = r => !S.gunmen.some(g => g.r.alive && (g.state === 'combat' || g.state === 'alert') && Math.hypot(g.r.x - r.x, g.r.y - r.y) < 120 * M);
  /** the checkpoint and the autosave slot: written on arriving at a place, on sleeping, at a mission's checkpoints */
  S.autosave = why => { const p = S.players[0]; if (!p || !p.rider.alive) return false; S.checkpoint = snapshot(S); S.checkpointWhy = why; if (!S.couch) game.saves.autosave(); p.hud.saved(); return true; };
  /** back to the checkpoint in place (no world is rebuilt): S.retryMs is how long it took */
  S.retry = () => { const t0 = performance.now(), p = S.players[0]; restore(S, S.checkpoint, S.world); if (S.onRetry) S.onRetry(); p.note = 'note.retry'; p.noteT = 2.5; S.retryMs = performance.now() - t0; S.retries = (S.retries || 0) + 1; };
  /** what a save holds, and its label (game.saves.write) */
  S.save = () => ({ data: snapshot(S), ...label(S) });
  const hour = () => S.clock.t / HOUR;   // (game hours since the start: cooldowns count them)
  const mp = () => S.players.length > 1;
  /** every body a shot can meet: the players' riders, the horses, the gunmen */
  const bodies = () => [...S.players.map(p => p.rider), ...S.horses.filter(h => !h.rider), ...S.gunmen.map(g => g.r), ...S.gunmen.map(g => g.r.horse).filter(h => h && !h.rider), ...(S.town ? S.town.out.map(t => t.r) : []), ...(S.wild ? S.wild.animals.filter(a => a.alive) : [])];
  function addPlayer(i, input) {
    const [x, y] = placeAt('camp', 12 + i * 5, -4), w = S.world;
    const horse = new Horse({ id: 900 + i, name: i ? T('npc.dun.name') : T('npc.juniper.name'), coat: i ? 'dun' : 'juniper', x: x + 3 * M, y: y - 2 * M, yaw: -1.2, bond: i ? 0 : 60 });
    const rider = new Rider({ id: i, slot: i, kind: 'local', x, y, yaw: -Math.PI / 2, look: i ? 'wes' : 'jo', name: i ? T('npc.wes.name') : T('npc.jo.name'), horse, mounted: false });
    rider.team = 'player'; rider.spawn(w); S.horses.push(horse);
    const old = S.players[i], p = new Player(game, input, rider, { hud: old && old.hud, mp: mp() || i > 0, arms: { has: ['revolver', 'repeater', 'knife', 'fists'], cur: 'revolver' } });
    p.padAt = input.padIndex; S.players[i] = p;
    S.players.forEach(q => { q.mp = S.players.length > 1; });
    if (i === 1 && w.cameras.length < 2) w.addCamera({ mode: 'fixed', far: w.camera.far });
    layout();
  }
  function layout() {
    const two = S.players.length > 1;
    game.splitScreen(two ? 2 : 0, { layout: 'auto' });
    S.players.forEach((p, i) => p.hud.place(two && game.viewports && game.viewports[i] ? vpCss(game.viewports[i]) : null));
  }
  function leave() {
    const p = S.players[1]; if (!p) return;
    p.rider.remove(S.world); S.horses = S.horses.filter(h => h !== p.rider.horse); p.hud.show(false); S.players.splice(1); S.players[0].mp = false;
    if (game.players.includes(p.input)) game.removePlayer(p.input);
    layout(); S.lostAt = null; if (game.paused && game.pauseReason === 'controller') game.resume();
  }
  S.leave = leave;
  /** a gang of gunmen at a place (an ambush, a hideout): n riders, on foot or mounted, their weapons */
  S.spawnGang = (n, at, o = {}) => {
    const out = [];
    for (let k = 0; k < n; k++) {
      const a = S.rnd() * 6.28, d = (o.spread || 10) * M * (.4 + S.rnd() * .6), x = at[0] + Math.cos(a) * d, y = at[1] + Math.sin(a) * d;
      const r = new Rider({ id: 200 + S.gunmen.length, kind: 'npc', x, y, yaw: S.rnd() * 6.28, look: o.look || 'rustler', mounted: !!o.mounted, coat: ['black', 'bay', 'gray', 'chestnut'][k % 4] });
      if (!o.mounted) r.horse = null;
      const g = new Gunman(r, { weapon: o.weapons ? o.weapons[k % o.weapons.length] : k % 3 === 2 ? 'repeater' : 'revolver', state: o.state || 'idle', seed: k + 1, skill: o.skill ?? .5, rnd: S.rnd, giveUp: o.giveUp ?? .5 });
      r.reserves.ring.health = o.hp || 100; r.spawn(S.world); S.gunmen.push(g); out.push(g);
    }
    return out;
  };
  /** a shot's hits: hurt what they hit (a man's partners shaken when he falls); a shot wakes the gunmen within earshot */
  function onHit(h) {
    if (h.shooter && h.who.inCover && h.who.inCover(S.world, h.shooter) && S.rnd() < .5) { if (h.p) game.particles.dust(h.p[0], h.p[1], h.p[2], 4); return; }   // (soft cover takes it)
    if (h.who.team === 'player' && h.shooter && h.shooter.kind === 'npc') h.dmg *= .55;   // (gunmen hit a player for a little over half)
    if (h.who.protect && h.who.alive && h.dmg >= (h.who.hp ?? 100) - 6) h.dmg = Math.max(0, (h.who.hp ?? 100) - 6);   // (Tom Ferris: down and wounded, never killed: notes/design.md §4)
    const killed = h.who.hurt ? h.who.hurt(h) : false;
    if (h.who.protect && h.who.hp < 45) { const gt = S.gunmen.find(g => g.r === h.who); if (gt && gt.state !== 'tied' && !h.who.tied) { gt.state = 'surrender'; h.who.surrendered = true; } }
    const gm = S.gunmen.find(g => g.r === h.who); if (gm) { gm.wake('hit', h.shooter); for (const g of S.gunmen) if (g !== gm && g.peaceful && g.r.team === gm.r.team && Math.hypot(g.r.x - gm.r.x, g.r.y - gm.r.y) < 60 * M) g.wake('provoke', h.shooter); }   /* (one of a peaceful band shot: the rest of it fights) */
    // Jo's shot on the town's people or the law: a crime (S8) and Standing (S6)
    const jo = S.players[0] && S.players[0].rider;
    if (h.shooter === jo && (h.who.townie || h.who.lawman) && (!h.melee || killed)) {   // (a blow's assault is counted where it lands: melee)
      const day = S.clock.day, T0 = h.who.townie;
      if (killed) { S.standing.deed(h.who.lawman ? 'killLawman' : T0 && !T0.armed ? 'killUnarmed' : 'assault', day); S.law.crime(h.who.lawman ? 'lawman' : 'murder', jo, h.who, !h.melee); }
      else { S.standing.deed('assault', day); S.law.crime('assault', jo, h.who, !h.melee); if (h.who.lawman) S.law.L.harden(regionOf(jo.x / M, jo.y / M) || 'town'); if (T0) { T0.flee = 8; T0.fleeFrom = jo; } }
    }
    if (killed && gm) for (const g of S.gunmen) if (g !== gm && Math.hypot(g.r.x - gm.r.x, g.r.y - gm.r.y) < 40 * M) g.shaken(.3);
    game.audio.sfx('hit_body', { vol: .6 });
    // where it struck, readable: a dark red burst at the head, a smaller one at the chest, a puff of cloth and dust at a limb
    if (h.p) {   // (thrown out along the shot, falling: a burst, not a cloud)
      const Z = { head: [8, '#8a1e16', 1.6], chest: [6, '#6e2418', 1.4], limb: [5, '#8a7258', 1.2] }[h.zone] || [4, '#8a7258', 1.2], sh = h.shooter, a0 = sh ? Math.atan2(h.p[1] - sh.y, h.p[0] - sh.x) : 0;
      for (let i = 0; i < Z[0]; i++) { const a = a0 + (S.rnd() - .5) * 1.4, v = 30 + S.rnd() * 50; game.particles.add({ kind: 'dust', x: h.p[0], y: h.p[1], z: h.p[2], vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 10 + S.rnd() * 35, g: 420, drag: 1.5, max: .35 + S.rnd() * .2, size: Z[2] * (.7 + S.rnd() * .6), color: Z[1] }); }
    }
  }
  /** skinning (S9): the pelt and its grade; to the horse's saddlebags if she is near (2, 4 with the tack upgrade), else
   *  carried; the meat into the satchel */
  function skin(p, a) {
    const r = p.rider, h = r.horse, cap = S.peltCap || 2; a.skinned = true; a.carcass = true; if (S.chapter) S.chapter.skinned(a);
    const pelt = { pelt: true, kind: a.kind, grade: a.grade || 1, name: a.name };
    S.satchel.add('rawmeat', FAUNA[a.kind].meat);
    if (h && !h.deadHorse && Math.hypot(h.x - r.x, h.y - r.y) < 25 * M && (h.pelts || []).length < cap) { (h.pelts || (h.pelts = [])).push(pelt); return { line: 'note.pelt_horse', vals: { stars: stars(pelt.grade) } }; }
    if (!r.carry) { r.carry = pelt; return { line: 'note.pelt_carry', vals: { stars: stars(pelt.grade) } }; }
    return { line: 'note.pelt_left', vals: {} };
  }
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  /** a puff of dust where a hoof comes down at a canter or faster */
  function hoofDust(p, speed) { game.particles.dust(p[0], p[1], p[2] + .5, speed > 150 ? 2 : 1, { speed: 10, size: 3.4, color: '#bfa982' }); }
  function onShot(r) { if (S.wild) S.wild.heard(r.x, r.y, S.t);
    { const p = S.players.find(q => q.rider === r);   // (a shot fired by a player: the people near flinch, turn and speak; townsfolk run for cover)
      if (p) { const near = (q, m) => Math.hypot(q.x - r.x, q.y - r.y) < m * M;
        const folk = S.camp ? S.camp.folk.filter(f => near(f, 25)) : [];
        for (const f of folk) { const d = Math.hypot(f.x - r.x, f.y - r.y) || 1; f.startle = 3; f.hitKick = [(f.x - r.x) / d * 22, (f.y - r.y) / d * 22, 0]; }   /* (a flinch away from the shot) */
        const towns = S.town ? S.town.out.filter(t => !t.inside && near(t.r, 40)) : [];
        for (const t of towns) if (!(t.flee > 0) && !(t.fight > 0)) { t.flee = 4; t.fleeFrom = r; }
        const who = folk[0] || (towns[0] && towns[0].r);
        if (who && !p.say && (S.shotSaidT || 0) < S.t) { S.shotSaidT = S.t + 6; p.say = { name: who.name, line: (folk[0] ? 'react.shot.camp.' : 'react.shot.town.') + (Math.floor(S.t * 7) % (folk[0] ? 4 : 3)), t: 3 }; } } }
    for (const g of S.gunmen) if (g.r !== r && Math.hypot(g.r.x - r.x, g.r.y - r.y) < 120 * M) g.wake('heard', r); for (const h of S.horses) if (!h.rider && Math.hypot(h.x - r.x, h.y - r.y) < 6 * M) h.frighten(r, S.rnd()); }
  /** a blow (the fists or the knife): whoever is in reach in front */
  function melee(r, T0) {
    const W = WEAPONS[r.arms ? r.arms.cur : 'fists'], reach = W.reach || 1.5 * M, dmg = W.melee || 12;
    const t = T0 || bodies().filter(b => b !== r && b.alive !== false && b.hurt).map(b => ({ b, d: Math.hypot(b.x - r.x, b.y - r.y), a: Math.abs(E.angDiff(r.yaw, Math.atan2(b.y - r.y, b.x - r.x))) })).filter(o => o.d < reach + 6 && o.a < .9).sort((a, b) => a.d - b.d).map(o => o.b)[0];
    if (!t) { game.audio.sfx('whoosh'); return; }
    // the knife from behind on a man who hasn't seen you: a takedown, silent (notes/design.md S1)
    const gm = S.gunmen.find(g => g.r === t), behind = Math.abs(E.angDiff(t.yaw, Math.atan2(t.y - r.y, t.x - r.x))) < 1.1;
    if (r.arms && r.arms.cur === 'knife' && gm && behind && gm.target !== r && (gm.state === 'idle' || gm.state === 'patrol' || gm.state === 'alert')) {
      t.hurt({ who: t, zone: 'chest', dmg: 999, shooter: r, silent: true }); game.audio.sfx('punch_hit', { vol: .3 }); return;
    }
    const jo = S.players[0] && S.players[0].rider, tw = t.townie;
    if (r === jo && tw && !(tw.fight > 0)) { S.standing.deed('assault', S.clock.day); S.law.crime('assault', jo, t); if (tw.temper === 'ornery') tw.fight = 12; else { tw.flee = 6; tw.fleeFrom = jo; } }   // (a blow struck first is an assault; an ornery man hits back)
    onHit({ who: t, zone: 'chest', dmg, shooter: r, p: [t.x, t.y, t.z + 20], melee: true }); game.audio.sfx('punch_hit');
  }
  const vpCss = v => { const sc = game.screen, d = sc.dpr || 1, k = sc.S / d; return { x: sc.OX / d + v.x * k, y: sc.OY / d + v.y * k, w: v.w * k, h: v.h * k }; };
  const scene = {
    pausable: true,
    enter(data = {}) {
      S.world = ctx.basin().world; S.couch = !!data.couch; S.t = 0; S.clock = new Clock({ hour: data.hour ?? 8, day: 1, seed: data.seed ?? 1 });
      for (const p of S.players) p.rider.remove(S.world); for (const g of S.gunmen) g.r.remove(S.world); if (S.town) S.town.remove(S.world);
      S.players = []; S.horses = []; S.gunmen = [];
      S.ledger = new Ledger(data.ledger); S.town = new Town(S.world); S.standing = new Standing(data.standing || 0); S.law = new StoryLaw(S); S.wild = new Wildlife(data.seed ?? 3); if (S.enc) S.enc.remove(S.world); S.enc = new Encounters(S, game); if (S.jobs) S.jobs.remove(S.world); S.jobs = new Jobs(S, game); S.satchel = new Satchel({ n: { health_tonic: 1, jerky: 2, beans: 1, bandana: 1 } });   // (Jo's starting kit, notes/design.md §4)
      S.trade = new Trade(S, game); S.seen = null; S.found = null; if (S.mapPanel) { S.mapPanel.close(); S.mapPanel = null; } if (S.camp) S.camp.remove(S.world); S.camp = new Camp(S, game); S.camp.spawn(S.world); S.trade.nearFire = r => S.camp.nearFire(r);   // (the townsfolk on their day plans; Jo's Standing; the law; the animals; shops; the camp)
      S.foley = S.foley || new Foley(game);
      S.combat = new Combat(S.world, { bodies, onHit, particles: game.particles, audio: game.audio, vol: q => S.foley.vol(q, 320), onImpact: (q, ground) => S.foley.impact(q, ground) });   // (the guns heard by distance; impacts by the surface)
      defineSounds(game.audio); onFlash(null);
      S.world.camera.set('fixed');
      addPlayer(0, game.input);
      // saves (S15): a loaded save is put back; the checkpoint is where she starts, then every arrival and every sleep
      const jo0 = S.players[0].rider; S.lastPlace = S.inPlace = placeOf(jo0.x, jo0.y);
      if (S.chapter) S.chapter.remove(S.world); S.chapter = data.chapter === false ? null : new StoryChapter(S, game); S.met = new Set(['calder', 'sid', 'hattie', 'ruth', 'pete', 'mose']);   /* (Jo knows her own outfit: the journal names them from the start) */ S.dawn3 = false; S.chapterEnd = null;
      if (data.restore) restore(S, data.restore, S.world);
      else if (S.chapter) S.chapter.start();
      S.checkpoint = snapshot(S); game.saves.canSave = !S.couch; S.want = null;
      if (S.couch) game.allowJoin({ max: 2, onJoin: (input) => { if (S.players.length < 2) addPlayer(1, input); } });
    },
    exit() { game.saves.canSave = false; if (S.chapter) S.chapter.remove(S.world); if (S.journal) { S.journal.close(); S.journal = null; } if (S.enc) S.enc.remove(S.world); if (S.jobs) S.jobs.remove(S.world); if (S.camp) S.camp.remove(S.world); if (S.trade && S.trade.panel) S.trade.panel.close(); if (S.camp && S.camp.panel) S.camp.panel.close(); for (const p of S.players) { p.rider.remove(S.world); p.hud.show(false); } for (const g of S.gunmen) g.r.remove(S.world); if (S.town) S.town.remove(S.world); S.players = []; S.horses = []; S.gunmen = []; game.timeScale = 1; game.splitScreen(0); game.allowJoin(false); },
    update(dt) {
      const w = S.world; S.t += dt; S.clock.step(dt);
      if (S.couch && S.players.length > 1 && !game.players.includes(S.players[1].input)) leave();
      const cctx = { world: w, combat: S.combat, onShot, melee, rnd: S.rnd };
      S.players.forEach((p, i) => {
        const jr = p.rider, reg = regionOf(jr.x / M, jr.y / M), pay = i === 0 ? S.law.payHere(jr) : null, extra = (pay ? [pay] : []).concat(i === 0 ? S.trade.extras(p).concat(S.camp.extras(p), S.enc.extras(p), S.jobs.extras(p), S.chapter ? S.chapter.extras(p) : []) : []), ui = i === 0 && !!(S.trade.panel || S.camp.panel || S.mapPanel || S.journal || (S.chapter && S.chapter.panel));
        const r = p.rider, c = p.step(dt, { ...cctx, live: !ui, mouse: i === 0 && !ui, people: S.town.out.map(t => t.r).concat(S.camp.folk, S.enc.people, S.chapter ? S.chapter.people() : []), interact: { bodies: S.gunmen.map(g => g.r).concat(S.wild.animals.filter(a => a.carcass)), skin: a => skin(p, a), wanted: S.law.L.isWanted(reg) || !!S.law.zone(), lawNear: S.law.lawNear, extra, surrender: q => { const paid = S.law.surrender(q); p.note = 'note.surrendered'; p.noteVals = { dollars: paid }; p.noteT = 4; }, purse: (n, tag) => S.ledger.earn(n, tag) } });
        if (i === 0 || S.couch) S.foley.verbs(p, c);   // (each verb's sound)
        if (c.interact && ['shop', 'work', 'crate', 'deliver', 'cook', 'pick'].includes(c.interact.verb)) S.trade.act(p, c.interact);
        if (c.interact && ['ledger', 'stew', 'sleep', 'chop'].includes(c.interact.verb)) { S.camp.act(p, c.interact); if (S.chapter) S.chapter.verb(c.interact.verb); }
        if (c.interact && ['openGate', 'handTom', 'freeTom', 'giveMeat'].includes(c.interact.verb) && S.chapter) S.chapter.act(p, c.interact);
        if (c.interact && ['payAmbush', 'dogReturn', 'dogRansom'].includes(c.interact.verb)) S.enc.act(p, c.interact);
        if (c.interact && ['takeBounty', 'deliverAlive', 'deliverDead', 'strongbox'].includes(c.interact.verb)) S.jobs.act(p, c.interact);
        const want = i === 0 ? S.want : null; if (i === 0) S.want = null;   // (one the pause menu opens, on a touch screen: main.js)
        if (i === 0 && !ui && (p.input.pressed('satchel') || want === 'satchel') && r.alive) S.trade.openSatchel(p);
        if (i === 0 && !ui && (p.input.pressed('map') || want === 'map') && r.alive) S.mapPanel = openMap(game, S, p, () => { S.mapPanel = null; });
        if (i === 0 && !ui && (p.input.pressed('journal') || want === 'journal') && r.alive) S.journal = openJournal(game, S, p, () => { S.journal = null; });
        if (i === 0 && ((S.exploreT = (S.exploreT || 0) - dt) <= 0)) { S.exploreT = .5; explore(S, r.x / M, r.y / M); }   // (the land she sees and the places she finds: the map's fog)
        if (c.interact && c.interact.verb === 'payBounty') { const paid = S.law.L.pay(c.interact.region, S.purse); if (paid) { S.ledger.spend(paid, 'bounty'); S.standing.deed('payBounty', S.clock.day); p.note = 'note.bounty_paid'; p.noteVals = { dollars: paid }; } else { p.note = 'note.bounty_short'; p.noteVals = { dollars: S.law.L.bounty.town }; } p.noteT = 3; }
        if (c.talk && i === 0 && c.talk.who.enc) S.enc.talk(p, c.talk.verb, c.talk.who);
        else if (c.talk && i === 0) { talk(S, p, c.talk, { day: S.clock.day }); { const wh = c.talk.who, id = wh.outfit || (wh.townie && wh.townie.id) || (wh.name === 'npc.strand' ? 'strand' : wh.name === 'npc.ida' ? 'ida' : wh.name === 'npc.tom' ? 'tom' : null); if (id) S.met.add(id); } if (S.chapter) S.chapter.talked(p, c.talk); const Rp = S.law.reports.find(R => R.t0.r === c.talk.who); if (Rp && (c.talk.verb === 'greet' || c.talk.verb === 'defuse') && Math.hypot(c.talk.who.x - r.x, c.talk.who.y - r.y) < 3 * M && S.standing.v > -3) Rp.calmed = true; }
        if (i === 0) bumps(S, p, dt);
        p.signOn = p.input.down('sign') && r.alive;   // (Sign, held: the prints brighten, the trail is pointed, the nearest animal named)
        if (p.say) { p.say.t -= dt; if (p.say.t <= 0) p.say = null; }
        if (c.dismount) r.data.getDown = true;   // (at speed the horse is pulled up first)
        if (r.data.getDown) { if (!r.riding) r.data.getDown = false; else if (r.speed < 30) { r.dismount(w); r.data.getDown = false; } else c.stop = true; }
        if (c.mount) r.mount(w);
        if (c.whistle && r.horse) { const ok = r.horse.whistle(r); p.note = ok ? 'note.whistle' : 'note.whistle_far'; p.noteT = 2; game.audio.sfx({ wave: 'sine', freq: 'E6', to: 'B6', dur: .35, vol: .2 }); }
        if (c.follow && r.horse) { r.horse.ai = c.follow === 'follow' ? 'follow' : 'idle'; r.horse.target = c.follow === 'follow' ? r : null; }
        if (c.care === 'calm' && r.horse) { const h = r.horse, got = h.calmable ? h.bond.care('calm', hour()) : 0; h.calmable = false; h.fright = 0; if (h.ai === 'flee') h.ai = 'idle'; p.note = got && got.up ? 'note.bond_up' : 'note.care_calm'; p.noteT = 2; r.act2 = 'pat'; r.act2T = 0; }
        else if (c.care && r.horse) { if (S.chapter) S.chapter.cared(c.care); const got = r.horse.bond.care(c.care, hour()); p.note = got ? (got.up ? 'note.bond_up' : 'note.care_' + c.care) : 'note.care_wait'; p.noteT = 3.5; r.act2 = c.care; r.act2T = 0; if (!r.riding) r.yaw = Math.atan2(r.horse.y - r.y, r.horse.x - r.x); }
        if (r.leading && (r.riding || !r.alive || r.leading.deadHorse)) { if (r.leading.ai === 'lead') r.leading.ai = 'idle'; r.leading = null; }
        if (r.leading && !ACT_LEN[r.act2]) { r.act2 = 'lead'; r.act2T = 0; } else if (!r.leading && r.act2 === 'lead') r.act2 = null;
        r.step(dt, c);
        if (r.riding && r.horse.balked) { r.horse.balked = false; p.note = 'note.balk'; p.noteT = 2.5; }
        // the everyday actions play out on the body (actors/human.js HANDS): a search while the button is held, then the rest
        if (c.holding && !r.riding && (c.holding.verb === 'loot' || c.holding.verb === 'tie' || c.holding.verb === 'skin')) { r.act2 = c.holding.verb === 'skin' ? 'skin' : 'loot'; r.act2T = .3 + c.holding.t % .55; const T0 = c.holding.target; if (T0) r.yaw = Math.atan2(T0.y - r.y, T0.x - r.x); }
        else if (ACT_LEN[r.act2]) { r.act2T += dt; if (r.act2T > ACT_LEN[r.act2]) r.act2 = null; }
        if (!p.hud.noteWaits) p.noteT = Math.max(0, (p.noteT || 0) - dt);   // (by touch on the smallest phones a note can wait for room: its seconds wait with it)
        r.reserves.tick(dt, dt / 50);
        if (!r.alive && !p.deadT) p.deadT = 3.2; if (p.deadT && (p.deadT -= dt) <= 0) { p.deadT = 0; if (i === 0) S.retry(); else r.revive(); }   // (Jo: back to the checkpoint; Wes gets up)
        if (i === 0) storyTouch(p, S, ui || !!(S.trade.panel || S.camp.panel || S.mapPanel || S.journal || (S.chapter && S.chapter.panel)));   // (the buttons that do something now; none over a panel)
        if (i === 0 && r.alive) { const pl = placeOf(r.x, r.y); if (pl !== S.inPlace) { S.inPlace = pl; if (pl) { S.lastPlace = pl; if (S.safe(r)) S.autosave('arrive'); } } }   // (arriving at a named place: an autosave, when no one is shooting)
      });
      for (const g of S.gunmen) g.step(dt, { world: w, combat: S.combat, foes: () => S.players.map(p => p.rider), onShot, melee });
      if (S.clockWas !== undefined && Math.abs(S.clock.t - S.clockWas) > 25) S.town.settle(w, S.clock.hour); S.clockWas = S.clock.t;   // (a jump of the clock: the town where its day plans have it)
      S.town.step(dt, { world: w, hour: S.clock.hour, day: S.clock.day, jo: S.players[0].rider, melee, rnd: S.rnd });
      S.law.step(dt, { jo: S.players[0].rider }); S.enc.step(dt, { jo: S.players[0].rider }); S.jobs.step(dt, { jo: S.players[0].rider }); S.trade.step(dt); S.camp.step(dt, S.players[0]); if (S.mapPanel && !S.mapPanel.step(dt)) S.mapPanel = null; if (S.journal && !S.journal.step(dt)) S.journal = null; if (S.chapter) { S.chapter.step(dt); if (S.chapter.panel && !S.chapter.panel.step(dt)) S.chapter.panel = null; }
      S.wild.step(dt, { riders: S.players.map(p => p.rider), hour: S.clock.hour, now: S.t, attack: (a, who) => { if (who.hurt) who.hurt({ dmg: 12, zone: 'limb', shooter: a, weapon: 'bite', p: [who.x, who.y, (who.z || 0) + 14] }); if (who.fright !== undefined) { who.fright = 1.5; who.horseAct = 'spook'; } },
        onWaste: () => S.standing.deed('wastefulKill', S.clock.day) });
      S.combat.step(dt);
      // single player: the slowest of Hush and the wheel sets the game's time
      if (S.players.length === 1) game.timeScale = S.players[0].timeScale; else game.timeScale = 1;
      streamSolids(w, S.players.map(p => p.rider).concat(S.chapter && S.chapter.hattie ? [S.chapter.hattie] : []));   // (the trunks round the riders, before the physics: never from the drawing)
      w.step(dt);
      S.players.forEach((p, i) => { const r = p.rider; r.sync(); if (r.riding) r.horse.bond.ride(Math.abs(r.horse.speed) * dt / M, r.horse.wind > 0); (w.cameras[i] || w.camera).fixed = p.cineOn ? p.cine.follow(r, w, dt) : p.cam.follow(r, w, dt / Math.max(.05, game.timeScale || 1), { aim: !!p.ctl.focus || (r.ads && r.alive), aspect: (() => { const v = S.players.length > 1 && game.viewports && game.viewports[i]; return v ? v.w / v.h : (game.W || 16) / (game.H || 9); })() }); });   /* (the view's shape: a narrow one brings the shoulder in) */
      S.players.forEach((p, i) => { (w.cameras[i] || w.camera).target = p.rider; });   // (the engine centres the sun's shadows and the fog on the camera's target: Jo, not whoever was spawned first)
      if (S.shotCam) { w.camera.fixed = S.shotCam; const C = S.shotCam; w.camera.target = C.target || { x: C.x + Math.cos(C.yaw) * 30 * M, y: C.y + Math.sin(C.yaw) * 30 * M, z: C.z }; }   // (a view set by the screenshot tool, build/landmarks.mjs, as the lab frames its subject)
      for (const tw of S.town.out) tw.r.sync();
      if (S.chapter) S.chapter.sync();
      for (const g of S.gunmen) { g.r.sync(); const c = g.r.carried; if (c) { const onHorse = !c.mount && c.reserves && !c.arms; g.r.x = c.x; g.r.y = c.y; g.r.z = c.z + (c.riding || onHorse || c.load === g.r ? 26 : 18); g.r.yaw = c.yaw + Math.PI / 2; if (g.r.actor) g.r.actor.place(c.x, c.y, c.z + 30); } }
      for (const b of bodies()) { if (b.flash > 0) b.flash = Math.max(0, b.flash - dt); if (b.muzzle > 0) b.muzzle = Math.max(0, b.muzzle - dt * 20); }   // (a hit's flash; the gun's own flash, gone in 0.05 s)
    },
    draw(r) {
      const p1 = S.players[1];
      if (p1) { const I = p1.input, pads = navigator.getGamepads ? navigator.getGamepads() : [], at = I.padIndex != null ? I.padIndex : p1.padAt, here = at == null || !!pads[at]; if (here) S.lostAt = null; else if (!S.lostAt) S.lostAt = performance.now(); else if (performance.now() - S.lostAt > 10000) leave(); }
      S.world.draw(r);
      S.players.forEach(p => setHud(p));
    },
    onDraw(w) {
      const t = w.time, tier = ctx.basin().tier;
      applySky(w, S.clock, { fogNear: tier.fogNear, fogFar: tier.fogFar });   // (the sky and light by the clock: S12)
      const o = { dust: hoofDust };
      for (const p of S.players) drawRider(w.pen, w, p.rider, t, o);
      for (const g of S.gunmen) { drawRider(w.pen, w, g.r, t, o); if (g.r.horse && !g.r.riding) drawHorse(w.pen, w, g.r.horse, t, o); }
      for (const h of S.horses) if (!h.rider) drawHorse(w.pen, w, h, t, o);
      { const C = w.camera.fixed; for (const tw of S.town.out) if (!C || Math.hypot(tw.r.x - C.x, tw.r.y - C.y) < 140 * M) drawRider(w.pen, w, tw.r, t, o); }   // (townsfolk near enough to see)
      for (const p of S.players) { const r = p.rider, h = r.leading; if (h && r._b && r._b.J && h._q && h._q.bit) leadRope(w.pen, r._b.J.hands[0], h._q.bit); }
      if (S.chapter) S.chapter.draw(w.pen, w, t, o);
      S.combat.draw(w.pen, w); S.law.draw(w.pen); S.enc.draw(w.pen, w, t); drawPlants(w.pen, w, w.camera.fixed, pl => (S.trade.picked[pl.id] || 0) === S.clock.day);
      { const C0 = w.camera.fixed; if (!C0 || Math.hypot(C0.x - 680 * M, C0.y - 1250 * M) < 500 * M) { S.camp.draw(w.pen, S.clock.hour); for (const f of S.camp.folk) drawRider(w.pen, w, f, t, o); } }
      { const p0 = S.players[0], sign = !!(p0 && p0.signOn), cam = w.camera.fixed, dtd = Math.min(.05, Math.max(0, t - (S.lastDraw ?? t))); S.lastDraw = t; S.wild.draw(w.pen, w, cam, S.t, sign, dtd);
        if (sign && p0) { const r = p0.rider; let best = null; for (const pr of S.wild.prints) { const d = Math.hypot(pr.x - r.x, pr.y - r.y); if (d < 80 * M && (!best || pr.t > best.t)) best = pr; }   // (Sign points along the freshest trail)
          if (best) { const a = Math.atan2(best.y - r.y, best.x - r.x); for (let k = 1; k <= 4; k++) { const x = r.x + Math.cos(a) * (1.5 + k * .8) * M, y = r.y + Math.sin(a) * (1.5 + k * .8) * M; w.pen.at(x, y, w.ground(x, y) + .3).glow(0, 0, 0, 1 - k * .15, '#ffd27a'); w.pen.at(); } } } }
      for (const p of S.players) rainOver(p.hud, S.clock.rain);
      { const fdt = Math.min(.05, Math.max(0, t - (S.moteT ?? t))); S.moteT = t; motes(w, S.clock, fdt, S.moteSt || (S.moteSt = {})); S.foley.frame(S, w, fdt); }   // (dust in the low sun; the frame's sounds: feet, hooves, what changed)
      for (const p of S.players) for (const pt of p.hush.paints) w.glow(pt.who.x, pt.who.y, pt.who.z + (pt.zone === 'head' ? (pt.who.riding ? 44 : 25) : 17), .9, '#ff5a3a');
    }
  };
  function setHud(p) { withKeys(p.input, () => hudOf(p)); }   // (each view's {key:action} names its own player's keys or buttons)
  function hudOf(p) {
    const h = p.hud, r = p.rider, A = p.arms, W = WEAPONS[A.cur];
    { const f = p.ctl.focusP || p.ctl.focus || p.ctl.touchWho, w = S.world, g = game, k = h.el.clientWidth / (g.W || 1);   // (who is in focus: their name over their head)
      const at = f && S.players.length === 1 && w.project ? w.project(f.x, f.y, (f.z || 0) + (f === p.ctl.focus ? 36 : f.riding ? 48 : f.crouch || f.sitting ? 22 : 32)) : null;
      h.focusTag(f ? (f === p.ctl.focus ? f.name : T(f.name || 'npc.stranger')) : '', at && k > 0 ? [at[0] * k, at[1] * k] : null); }
    { const ch = S.chapter, st = ch && ch.C.step && ch.C.step.id, own = ch && st && st !== 'kill' ? ch.waypoint() : null, ob = (ch && ch.objective()) || T('story.free'), wp = own ? [own[0] * M, own[1] * M] : p.waypoint, d = wp ? Math.hypot(wp[0] - r.x, wp[1] - r.y) / M : 0; h.text(h.obj, wp && d > 12 ? T('hud.objective_far', { text: ob, m: Math.round(d / 5) * 5 }) : ob); }   // (the objective always; how far its place is: the radar alone misled)
    const noteText = p.noteT > 0 && p.note ? T(p.note, { name: r.horse ? r.horse.name : '', ...(p.noteVals || {}) }) : '';
    h.ring(0, r.hp, r.reserves.core.health); h.ring(1, r.riding ? r.horse.wind : r.reserves.ring.wind, r.riding ? r.horse.reserves.core.wind : r.reserves.core.wind); h.ring(2, r.reserves.ring.nerve, r.reserves.core.nerve);
    h.horse(r.horse ? { hp: r.horse.hp, wind: r.horse.wind, bond: r.horse.bond.level } : null);
    const foes = S.gunmen.filter(g => g.r.alive && g.state === 'combat').map(g => ({ x: g.r.x, y: g.r.y, kind: 'foe' }));
    const tg = S.chapter && S.chapter.targets ? S.chapter.targets() : [];   // (the objective's people: named over their heads when near, and marked on the radar)
    { const w = S.world, k = h.el.clientWidth / (game.W || 1), foc = p.ctl.focusP || p.ctl.focus || p.ctl.touchWho; h.markTags(S.players.length === 1 && w.project ? tg.filter(q => q !== foc && Math.hypot(q.x - r.x, q.y - r.y) < 30 * M).map(q => { const a = w.project(q.x, q.y, (q.z || 0) + (q.sitting ? 22 : 32)); return a ? { text: T(q.name), at: [a[0] * k, a[1] * k] } : null; }).filter(Boolean) : []); }
    h.radarDots(r, p.cam.yaw, S.players.filter(o => o !== p).map(o => ({ x: o.rider.x, y: o.rider.y, kind: 'ally' })).concat(r.horse && !r.riding ? [{ x: r.horse.x, y: r.horse.y, kind: 'horse' }] : [], p.waypoint ? [{ x: p.waypoint[0], y: p.waypoint[1], kind: 'goal' }] : [], tg.map(q => ({ x: q.x, y: q.y, kind: 'goal' })), foes));
    h.setPrompts(r.ads && !p.ctl.focus ? [] : p.ctl.prompts);   // (down the sights the prompts give way to the target)
    h.weapon(T('weapon.' + A.cur), W.ammo ? T('hud.ammo', { mag: A.mag[A.cur] ?? 0, more: A.ammo[W.ammo] ?? 0 }) : '', r.drawn || r.ads);
    h.aim(r.ads && r.alive, !!(p.aimHit && p.aimHit.who && p.aimHit.who.alive !== false && p.aimHit.who.team !== 'player'), A.spreadK());
    h.hush(p.hush.on || !!p.hush.queue);
    h.subtitle(p.say ? T(p.say.name || 'npc.stranger') : '', p.say ? T(p.say.line, p.say.vals || {}) : '');
    { const a = p.signOn ? S.wild.nearest(r.x, r.y, 120 * M) : null, trail = p.signOn && S.chapter && S.chapter.trailHere && S.chapter.trailHere(r); h.noteText(p.signOn ? (trail ? T('hud.sign_trail') : a ? T('hud.sign', { name: T(a.name), stars: stars(a.quality) }) : T('hud.sign_none')) : noteText); }   // (Sign's reading, else a note, under the objective)
    h.text(h.big, T('hud.money_time', { dollars: dollars(S.ledger.purse), time: S.clock.hhmm })); h.text(h.small, T('hud.debt', { tin: dollars(S.ledger.inTin), owed: dollars(S.ledger.owed), short: dollars(S.ledger.short) }));   // (the debt's progress, always on screen)
    const Z = S.law.zone(), b0 = S.law.L.bounty.town || 0; h.wanted(Z || b0 ? (Z ? T('hud.wanted') : '') + (b0 ? (Z ? ' · ' : '') + T('hud.bounty', { dollars: b0 }) : '') : '');
    if (h.count.textContent) h.count.textContent = '';
    if (p === S.players[0]) { h.touchWire({ input: p.input, say: () => { p.say = null; }, note: () => { p.noteT = 0; p.signOn = false; }, map: () => { S.want = 'map'; }, journal: () => { S.want = 'journal'; } }); h.touchLayout(S.players.length === 1 ? surface(game).L : null); }   // (a touch screen: the HUD round the touch surface, its words set first; flicks and taps on it)
  }
  return { S, scene };
}
