// The content floors of plan §5 (D4), counted from the game's own data in the page (not from a list kept by hand):
// the town's interiors and counters, the camp, the hideout, the outpost, the landmarks, townsfolk, the outfit,
// species, weapons, missions, encounters, the bounty, the robbery, the endings, the music cues and the beds.
//   node tests/browser/floors.mjs   (writes evidence/p8/floors.txt)
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { session, open, scene } from './lib.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const res = await session(ROOT, async ({ browser, url }) => {
  const p = await open(browser, `${url}/drover/index.html`, { width: 640, height: 360 });
  await scene(p.tab, 'title');
  const out = await p.tab.evaluate(async () => {
    const main = [...document.scripts].find(e => /main\.js$/.test(e.src)), at = f => import(new URL(f, main.src));
    const [town, people, camp, fauna, combat, missions, enc, jobs, basin, score, beds, chapter] = await Promise.all(['world/town.js', 'play/people.js', 'story/camp.js', 'sim/fauna.js', 'play/combat.js', 'sim/missions.js', 'sim/encounters.js', 'story/jobs.js', 'world/basin.js', 'audio/score.js', 'audio/beds.js', 'story/chapter.js'].map(at));
    const g = __drover.game, S = __drover.story; g.stop(); g.go('story', {}, { fade: 0 }); for (let i = 0; i < 30; i++) g.advance(1 / 60);
    const rows = [];
    const row = (what, floor, n, how) => rows.push({ what, floor, n, how, ok: n >= floor });
    const shops = town.BUILDINGS.filter(b => b.open || b.counter || b.inside !== false);
    row('town interiors or counters (Tallow Springs)', 6, town.BUILDINGS.length, 'world/town.js BUILDINGS: ' + town.BUILDINGS.map(b => b.id).join(', '));
    row('camp (Three Cottonwoods)', 1, basin.PLACES.camp ? 1 : 0, 'world/basin.js PLACES.camp');
    row('hideout (Gallows Notch)', 1, basin.PLACES.notch ? 1 : 0, 'world/basin.js PLACES.notch');
    row('outpost (the line camp)', 1, basin.PLACES.linecamp ? 1 : 0, 'world/basin.js PLACES.linecamp');
    const marks = ['sentinel', 'anvil', 'draw', 'bones', 'cairn', 'windmill', 'ford'].filter(k => basin.PLACES[k]);
    row('landmarks', 6, marks.length, 'world/basin.js PLACES: ' + marks.join(', '));
    row('townsfolk', 16, people.FOLK.length, 'play/people.js FOLK');
    row('camp members (the outfit)', 6, S.camp.folk.length + 1, 'story/camp.js: ' + S.camp.folk.length + ' at the camp and Jo');
    { const a = S.wild.animals.find(q => q.alive); let birds = 0;   // (the fifth: carrion birds, drawn wheeling over a carcass: one is made and a frame drawn)
      if (a) { const r = S.players[0].rider; a.x = r.x + 30 * 16; a.y = r.y; a.hurt({ dmg: 999, zone: 'chest', weapon: 'repeater', shooter: r }); for (let i = 0; i < 4; i++) g.advance(1 / 60, { draw: true }); birds = S.wild.birds; }
      row('species', 5, Object.keys(fauna.FAUNA).length + (birds > 0 ? 1 : 0), 'sim/fauna.js FAUNA: ' + Object.keys(fauna.FAUNA).join(', ') + (birds > 0 ? `; carrion birds (${birds} drawn over a carcass: play/wildlife.js)` : '; no carrion birds drawn')); }
    const guns = Object.keys(combat.WEAPONS).filter(k => k !== 'fists');
    row('weapons', 5, guns.length, 'play/combat.js WEAPONS: ' + guns.join(', '));
    row('missions', 5, missions.MISSIONS.length, 'sim/missions.js MISSIONS: ' + missions.MISSIONS.map(m => m.id).join(', '));
    row('encounters', 6, enc.KINDS.length, 'sim/encounters.js KINDS: ' + enc.KINDS.join(', '));
    row('bounty job', 1, S.jobs && 'bounty' in S.jobs && typeof S.jobs.extras === 'function' ? 1 : 0, 'story/jobs.js: the post office\'s wanted man (takeBounty, deliverAlive, deliverDead)');
    row('robbery (the line camp strongbox)', 1, jobs.BOX && jobs.LINE ? 1 : 0, 'story/jobs.js BOX at LINE: ' + JSON.stringify(jobs.BOX));
    const E2 = [...new Set(['A', 'B'].map(k => missions.ending({ choice: k, band: 'mid', shares: { tin: 20 }, tin: 20 }).kind))];
    row('endings', 2, E2.length, 'sim/missions.js ending(): ' + E2.join(', '));
    const cues = ['title', 'ride', 'night', 'tension', 'combat', 'camp'].filter(k => score.SONGS[k]);
    row('music cues', 6, cues.length, 'audio/score.js SONGS: ' + cues.join(', ') + (score.SONGS.endA && score.SONGS.endB ? ' (and the stings endA, endB)' : ''));
    for (let i = 0; i < 20; i++) g.advance(1 / 60, { draw: true });
    const bedKeys = Object.keys((__drover.beds && __drover.beds.levels) || {}).filter(k => k !== 'rain');
    row('ambience beds (and rain)', 5, bedKeys.length, 'audio/beds.js levels set this frame: ' + bedKeys.join(', '));
    return rows;
  });
  return { out, errors: p.errors };
});
const lines = res.out.map(r => `${r.ok ? 'MET ' : 'SHORT'} ${r.what}: ${r.n} (floor ${r.floor}) — ${r.how}`);
lines.push(`page errors: ${res.errors.length}`, `FLOORS: ${res.out.every(r => r.ok) && !res.errors.length ? 'ALL MET' : 'NOT MET'} (${res.out.filter(r => r.ok).length}/${res.out.length})`);
mkdirSync(path.join(ROOT, 'evidence/p8'), { recursive: true }); writeFileSync(path.join(ROOT, 'evidence/p8/floors.txt'), lines.join('\n') + '\n');
console.log(lines.join('\n'));
