// Drover's Debt: the boot. One page offers every online mode; in a session the hub picks one each round and its
// welcome says which (info.mode, and info.play for the shared world). In a session: straight into the round (no title),
// the stage built light once the welcome names it, ready() once it is drawn. Outside one: the basin built, the title, the story and every mode against bots.
import { E, W3, T, SESSION } from './core.js';
import { roundOf } from './sim/modes.js';
import { PadExtras } from './ui/pad.js';
import { hub } from './net/hub.js';
import { KEYS, controlNames } from './input.js';
import { buildWorld, REGIONS } from './world/build.js';
import { makeStage } from './modes/stage.js';
import { makeStory } from './story/scene.js';
import { Title } from './ui/title.js';
import { Attract, ATTRACT } from './ui/attract.js';
import { TOUCH, touchLayout } from './ui/touch.js';
import { applySky } from './world/sky.js';
import { drawTown, blockTown } from './world/town.js';
import { dressFrame, lightPool } from './world/dress.js';
import { Score } from './audio/score.js';
import { Beds } from './audio/beds.js';
import { makeLab } from './lab.js';
import bounty from './modes/bounty.js';
import mail from './modes/mail.js';
import posse from './modes/posse.js';
import showdown from './modes/showdown.js';
import moment from './modes/moment.js';
import { MOMENTS } from './sim/moments.js';

const joined = hub.connect();   // (the page's inline script may have called it already: one hello either way)
let round = null;   // (this session's round, once the welcome is in: { mode, session, and a moment's id and region })
const MODES = { bounty, mail, posse, showdown, moment };
// the game's own settings (S15 assists): aim assist, run on foot (hold or toggle), auto-ride, text size, colour-safe markers
const OWN = [
  { key: 'aimAssist', label: T('set.aim_assist'), group: 'Game', value: 'standard', options: [['off', T('set.aim_assist.off')], ['light', T('set.aim_assist.light')], ['standard', T('set.aim_assist.standard')]], help: T('set.aim_assist.help') },
  { key: 'sprintMode', label: T('set.sprint'), group: 'Game', value: 'hold', options: [['hold', T('set.sprint.hold')], ['toggle', T('set.sprint.toggle')]], help: T('set.sprint.help') },
  { key: 'autoRide', label: T('set.auto_ride'), group: 'Game', value: true, help: T('set.auto_ride.help') },
  { key: 'textSize', label: T('set.text_size'), group: 'Game', value: 'normal', options: [['normal', T('set.text_size.normal')], ['large', T('set.text_size.large')], ['largest', T('set.text_size.largest')]], help: T('set.text_size.help'),
    apply: (g, v) => { const ui = document.getElementById('ui'); if (ui) ui.style.setProperty('--ts', { normal: 1, large: 1.25, largest: 1.5 }[v] || 1); } },
  { key: 'safeMarks', label: T('set.safe_marks'), group: 'Game', value: false, help: T('set.safe_marks.help'), apply: (g, v) => document.body.classList.toggle('dd-safe', !!v) }
];
const game = new E.Game({ canvas: 'screen', res: 'ps1', expand: true, bg: null, input: KEYS, autoPause: !SESSION, live: SESSION,
  menu: { settings: [...W3.SETTINGS.filter(sp => sp.key !== 'look3d'), ...OWN],   // (not the engine's Characters, cards or puppets: these riders and horses are the game's own 3D rigs, the same either way)
    controls: controlNames(), quit: SESSION ? false : 'title',
    saves: SESSION ? false : { slots: 3, version: 1 },   // (the Story's: three slots and the autosave; none in a session round)
    items: () => game.sceneName !== 'story' ? [] : [
      ...(story.S.riders.length > 1 ? [[T('menu.p2_leave'), () => story.S.leave()]] : []),
      // (a touch screen: the map, the satchel and the journal, which have keys and buttons of their own elsewhere)
      ...(game.input.lastDevice === 'touch' && story.S.players[0] && story.S.players[0].rider.alive ? ['map', 'satchel', 'journal'].map(k => [T('ctl.' + k), () => { game.shell.hide(); story.S.want = k; }]) : [])] } });

let basin = null, stageWorld = null, active = null;
const worlds = {};
// (every world that holds the town draws it: the basin, and the Bounty Board's and Showdown's stages; the hour is the
//  Story's clock while it plays, else mid-morning)
/** a built world that holds Tallow Springs: its buildings' colliders, and drawn every frame */
function withTown(b) { blockTown(b.world); b.world.town = true; return b; }
const townHour = () => active === story.scene && story.S.clock ? story.S.clock.hour : 8;
/** who the dressing keeps the scatter round: the Story's Jo, a round's first rider, else the camera */
const focusOf = () => active === story.scene ? (story.S.players[0] && story.S.players[0].rider) : active === stage ? (stage.st.riders && stage.st.riders[0]) : null;
// the music and the ambience, each frame: the cue from what is happening, the beds from where the listener is
const score = new Score(game), beds = new Beds(game); let lastT = null;
function sound(w) {
  const t = w.time, dt = lastT === null ? 0 : Math.min(.1, Math.max(0, t - lastT)); lastT = t;
  if (active === lab.scene || SESSION && hub.active && !(active === stage)) return;
  const S = story.S, inStory = active === story.scene && S.players[0], jo = inStory ? S.players[0].rider : null, M = 16;
  const near = (a, d) => jo && Math.hypot(jo.x / M - a[0], jo.y / M - a[1]) < d;
  const c = { scene: active === null ? 'title' : 'play', hour: inStory ? S.clock.hour : 12,
    combat: inStory && S.gunmen.some(g => g.r.alive && g.state === 'combat' && Math.hypot(g.r.x - jo.x, g.r.y - jo.y) < 110 * M),
    firing: inStory && S.combat.tracers.length > 0,
    tension: inStory && (!!S.law.zone() || S.law.lawNear || !!(S.enc.cur && S.enc.cur.demand && !S.enc.cur.done)),
    camp: inStory && near([680, 1250], 45) };
  score.step(dt, c);
  // a DualSense's light bar and R2: the local player (the Story's first, a round's own rider); none on the title or in a demo
  { const st = stage.st, me = inStory ? S.players[0] : null, rr = me ? jo : active === stage && !st.demo ? st.me : null;
    pad.step(dt, rr ? { hp: Math.max(0, Math.min(1, (rr.hp || 0) / 100)), wanted: !!(me && S.law.zone()), hush: !!(me && me.hush && me.hush.on), aiming: !!rr.ads, weapon: rr.arms && rr.arms.cur } : null); }
  const L = jo || focusOf() || w.camera.fixed; if (L) beds.step(dt, L, c.hour, inStory ? S.clock.rain : 0, active !== null);
}
const onDraw = (w, r) => { if (w.town) drawTown(w.pen, w, townHour(), w.camera.fixed); dressFrame(w, w.camera.fixed, focusOf(), w.time, townHour()); if (active && active.onDraw) active.onDraw(w, r); lightPool.flush(w, w.camera.fixed); sound(w); };   // (the frame's lamps and fires get the world's lights, nearest first)
const ctx = {
  modes: MODES,
  basin: () => basin || (basin = withTown(buildWorld(game, { region: 'basin', tier: 'medium', onDraw }))),
  /** the world a mode plays in: in a session its own light stage; outside one, the basin, bounded to the mode's region */
  stage: mode => { if (SESSION && hub.active) return stageWorld; const b = ctx.basin(); return { world: b.world, bounds: buildBounds(mode) }; },
  toTitle: () => game.go('title')
};
const buildBounds = mode => REGIONS[mode].map(v => v * 16);
const stage = makeStage(game, ctx), story = makeStory(game, ctx), lab = makeLab(game, ctx), pad = new PadExtras(game);
// the attract mode (outside a session): 15 s untouched at the title, a demo round of a mode the bots play; the Bounty Board first
const attract = new Attract(game, 'bounty');
// saves: what the Story holds, and a load goes back into it with that (game.saves.show('load') from the title)
if (!SESSION) { game.saves.write = () => story.S.save(); game.saves.read = s => { game.go('story', { restore: s.data }); }; game.saves.canSave = false; }
let title = null, readySent = false;
const scenes = {
  start: { enter() {
    const [, sub, set] = (location.hash.match(/^#lab\/(\w+)\/(\w+)/) || []);
    if (sub && !SESSION) game.go('lab', { subject: sub, set }, { fade: 0 });   // the animation lab (#lab/horse/gallop)
    else game.go(SESSION && hub.active ? 'stage' : 'title', SESSION && hub.active ? round : undefined, { fade: 0 });
  } },
  lab: { ...lab.scene, enter(d) { active = lab.scene; lab.scene.enter(d); } },
  title: {
    enter() { active = null; const b = ctx.basin(); b.world.camera.set('fixed'); applySky(b.world, { hour: 8, rain: 0 }, { fogNear: b.tier.fogNear, fogFar: b.tier.fogFar }); title = title || new Title(game, pick); title.show(true); this.t = 0; attract.reset(); },
    exit() { title.show(false); },
    update(dt) { this.t += dt;
      title.update(); const w = ctx.basin().world, a = this.t * .03; w.camera.fixed = titleCam(w, a); w.step(dt, { physics: false });
      const demo = attract.title(dt); if (demo) { if (title.panel) title.panel.close(); game.go('stage', { mode: demo, session: false, demo: true }); } },   // (untouched long enough: the attract mode's demo)   // (no physics under the title: however long it shows, a New Game starts from the same physics state, D3)
    draw(r) { ctx.basin().world.draw(r); }
  },
  // (a touch screen's buttons, from ui/touch.js: laid out as the screen is held when the scene begins, again as it turns)
  story: { ...story.scene, get touch() { return touchLayout(game, TOUCH.story); }, get pausable() { return !(story.S.trade && story.S.trade.panel) && !(story.S.camp && story.S.camp.panel) && !story.S.mapPanel && !story.S.journal && !(story.S.chapter && story.S.chapter.panel); }, enter(d) { active = story.scene; story.scene.enter(d); } },   // (no pause under an open shop or satchel: its cancel closes it)
  stage: { ...stage.scene, get touch() { return touchLayout(game, TOUCH.stage); }, get pausable() { return !SESSION && !stage.st.demo; },   // (in a demo any key goes back to the title, Escape too)
    update(dt) { stage.scene.update(dt); const S = stage.st; if (S.demo && !S.leaving && (attract.input() || S.demoT >= ATTRACT.demo)) { S.leaving = true; game.go('title'); } },   // (the demo ends at any input, or after its time: once)
    enter(d) { active = stage; readySent = false; if (!SESSION) { const b = ctx.basin(); applySky(b.world, { hour: 8, rain: 0 }, { fogNear: b.tier.fogNear, fogFar: b.tier.fogFar }); } stage.scene.enter(d); if (stage.st.demo) attract.arm(); },
    // ready() once the round can start: the stage is built and its first frame drawn (no key press)
    draw(r) { stage.scene.draw(r); if (SESSION && hub.active && !readySent) { readySent = true; setTimeout(() => hub.ready(), 0); } } }
};
function pick(id) {
  if (id === 'demo') { game.go('stage', { mode: attract.next(), session: false, demo: true }); return; }   // (a demo now, as the attract mode plays one)
  if (id === 'story') game.go('story', {});
  else if (id === 'couch') game.go('story', { couch: true });
  else if (MODES[id] || id === 'mail' || id === 'posse' || id === 'showdown') game.go('stage', { mode: id, session: false });
  else if (id === 'load') game.saves.show('load');
  else if (id === 'settings') game.menu('settings');
}
/** the title's camera: the outfit's camp at golden hour, drifting slowly */
const TITLE_VIEW = [680, 1250, -2.3, 60];
function titleCam(w, a) {
  const [m, n, yaw, r] = TITLE_VIEW;
  const x = (m + Math.cos(a) * r * .5) * 16, y = (n + Math.sin(a) * r * .4) * 16, z = w.ground(x, y) + 9 * 16;
  return { x, y, z, yaw: yaw + Math.sin(a * .7) * .25, pitch: -.07, roll: 0, fov: 58, near: 2 };
}
// the boot: in a session only the stage, light; outside, the basin
const steps = [[T('boot.engine'), async () => { await W3.init(game); if (W3.backend === 'none') { hub.fail('WebGL is not available'); throw new Error(T('boot.no_webgl')); } }]];
if (SESSION) {
  // the welcome first: it names the round, and the stage is built for that round alone (the hello went out as the page
  // loaded, so the welcome is usually in by the time the engine is)
  steps.push([T('boot.join'), () => joined.then(info => { if (!info) { ctx.basin(); return; } const mode = roundOf(info), id = info.moment in MOMENTS ? info.moment : 'first-post'; round = { mode, session: true, ...(mode === 'moment' ? { moment: id, region: MOMENTS[id].region } : {}) }; })]);
  steps.push([T('boot.stage'), () => { if (!round) return; const region = round.region || round.mode; stageWorld = buildWorld(game, { region, tier: 'low', onDraw }); if (region === 'bounty' || region === 'showdown') withTown(stageWorld); }]);
} else steps.push([T('boot.basin'), () => ctx.basin()]);
steps.push([T('boot.shaders'), () => { for (const w of W3.worlds) w.prepare(); }]);
game.start({ scenes, scene: 'start', boot: { title: T('title.name'), steps, checks: false } });   // (checks: false: the engine's system readout under the boot screen is in English and not in lines; the steps and the quips are)
globalThis.__drover = { game, hub, stage: stage.st, story: story.S, lab: lab.L, ctx, score, beds };   // for tests and tools
game.debug = { snapshot: () => ({ scene: game.sceneName, riders: (active === stage ? stage.st.riders : story.S.riders).map(r => [r.id, Math.round(r.x), Math.round(r.y), r.gait]) }) };
