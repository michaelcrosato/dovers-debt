// Saves (S15): what a Story save holds — the clock and weather's seed, the money (pocket and tin, every lot's tag),
// Standing, the satchel, the law (bounties, searches), the camp (its upgrades and the day's chores), Jo (where, her
// Reserves, her guns, the bandana) and Juniper (where, bond, Reserves, pelts) — and putting it back. game.saves holds
// three slots and the autosave (the engine's screens); the Story autosaves when Jo sleeps and when she arrives at a
// place. A load re-enters the Story with the save (no world is rebuilt): back in play in well under two seconds.
import { M, T } from '../core.js';
import { PLACES } from '../world/basin.js';
const NAMED = ['town', 'camp', 'ford', 'notch', 'linecamp', 'windmill', 'sentinel', 'anvil', 'draw', 'bones', 'cairn'];
/** the named place Jo is in (within its radius, or 60 m), or null */
export function placeOf(x, y) { for (const id of NAMED) { const P = PLACES[id]; if (!P) continue; if (Math.hypot(x / M - P.at[0], y / M - P.at[1]) < Math.max(60, P.r || 0)) return id; } return null; }
/** a snapshot of the Story (S: the scene's state) */
export function snapshot(S) {
  const p = S.players[0], r = p.rider, h = r.horse;
  return JSON.parse(JSON.stringify({   // (a deep copy: nothing in a save is shared with the live game)
    clock: S.clock.state(), ledger: S.ledger.state(), standing: S.standing.state(), satchel: S.satchel.state(), law: S.law.L.state(),
    camp: { ups: [...S.camp.ups], stewDay: S.camp.stewDay, choreDay: S.camp.choreDay, jerkyDay: S.camp.jerkyDay, tonicDay: S.camp.tonicDay },
    jo: { x: r.x, y: r.y, yaw: r.yaw, riding: r.riding, res: r.reserves.state(), arms: p.arms.state(), masked: !!r.masked },
    horse: h ? { x: h.x, y: h.y, yaw: h.yaw, bond: h.bond.state(), res: h.reserves.state(), pelts: (h.pelts || []).map(q => ({ ...q })) } : null,
    place: S.lastPlace || null, enc: S.enc ? S.enc.state() : null, jobs: S.jobs ? S.jobs.state() : null, picked: S.trade ? { ...S.trade.picked } : {},
    seen: S.seen ? Array.from(S.seen.entries()).filter(e => e[1]).map(e => e[0]) : [], found: S.found ? [...S.found] : [], waypoint: S.players[0].waypointId || null,
    chapter: S.chapter ? S.chapter.state() : null, met: S.met ? [...S.met] : [], dawn3: !!S.dawn3
  }));
}
/** put a snapshot back: into a freshly entered Story, or in place (a retry from the checkpoint after Jo falls) */
export function restore(S, d, world) {
  const p = S.players[0], r = p.rider, h = r.horse;
  S.clock.load(d.clock); S.ledger.pocket.lots = d.ledger.pocket.map(l => ({ ...l })); S.ledger.tin.lots = d.ledger.tin.map(l => ({ ...l })); S.ledger.entries = (d.ledger.entries || []).slice();
  S.standing.load(d.standing); S.satchel.n = { ...d.satchel.n }; S.satchel.pouch = !!d.satchel.pouch; S.law.L.load(JSON.parse(JSON.stringify(d.law))); S.law.reports = [];
  S.camp.ups = new Set(d.camp.ups); Object.assign(S.camp, { stewDay: d.camp.stewDay, choreDay: d.camp.choreDay, jerkyDay: d.camp.jerkyDay, tonicDay: d.camp.tonicDay });
  if (r.riding) r.dismount(world);
  if (!r.alive) r.revive();
  r.carry = null; r.leading = null; p.deadT = 0;
  if (h && d.horse) {
    Object.assign(h, { deadHorse: false, downT: 0, horseFall: null, fright: 0, ai: 'idle', target: null });
    h.place(d.horse.x, d.horse.y, d.horse.yaw); h.bond.load(d.horse.bond); h.reserves.load(d.horse.res); h.pelts = d.horse.pelts.map(q => ({ ...q }));
  }
  if (d.jo.riding && h) { r.place(h.x, h.y, d.jo.yaw); r.mount(world); r.mountT = 0; } else r.place(d.jo.x, d.jo.y, d.jo.yaw);
  { let yaw = d.jo.yaw; const hit = world.ray && world.ray(r.x, r.y, r.z + 20, Math.cos(yaw), Math.sin(yaw), 0, 4 * 16, { skip: r.actor, level: true }); if (hit) yaw += Math.PI; p.cam.yaw = p.cam.base = yaw; p.cam.orbit = 0; p.cam.pose = null; }   // (the view as she stands, not wherever it was; turned round if she faces a wall)
  r.reserves.load(d.jo.res); p.arms.load(d.jo.arms); r.masked = d.jo.masked; S.lastPlace = d.place; S.inPlace = d.place;
  if (S.enc) { S.enc.remove(world); S.enc.load(d.enc); }
  // (the wolves are not in the checkpoint: a pack that hunted her down kept hunting, ran back to where she stood again
  //  and killed her again, every few seconds, 41 times in one try of the drive at night. They go; the night brings its
  //  own as ever, grazing off at a distance)
  if (S.wild) S.wild.animals = S.wild.animals.filter(a => a.kind !== 'wolf' || !a.alive);
  if (S.jobs) { S.jobs.remove(world); S.jobs.load(d.jobs); }
  if (S.trade) S.trade.picked = { ...(d.picked || {}) };
  S.seen = new Uint8Array(32 * 32); for (const i of d.seen || []) S.seen[i] = 1; S.found = new Set(d.found || []);
  S.met = new Set(d.met || []); S.dawn3 = !!d.dawn3;
  if (S.chapter && d.chapter) S.chapter.load(d.chapter);   // (the chapter's state, and its people put back as its flags say)
  if (d.waypoint && PLACES[d.waypoint]) { const [m, n] = PLACES[d.waypoint].at; p.waypoint = [m * M, n * M]; p.waypointId = d.waypoint; } else { p.waypoint = null; p.waypointId = null; }   // (an encounter under way is gone; the day's kinds and what she's owed come back)
}
/** the label a save shows: the place, and the day as its level */
export function label(S) { return { place: T(S.lastPlace ? 'where.' + S.lastPlace : 'where.open'), level: S.clock.day }; }
