#!/usr/bin/env node
// filmstrips.mjs: every animation set the lab plays, filmed (build/filmstrip3d.mjs) into evidence/anim/, with the
// rigs' proofs (each gait's footfall order, how far a planted foot moved) in evidence/anim/README.md.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run1 = async (cmd, args) => (await promisify(execFile)(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 24 })).stdout;
import { writeFileSync, readFileSync } from 'node:fs';
const SETS = {
  horse: ['idle', 'walk', 'trot', 'canter', 'gallop', 'walkfast', 'trotslow', 'trotfast', 'canterfast', 'gallopslow', 'speedup', 'slowdown', 'turn', 'back', 'graze', 'alert', 'rear', 'skid', 'spook', 'buck', 'jump', 'fall', 'rise'],
  rider: ['walk', 'trot', 'canter', 'gallop', 'ridefire'],
  person: ['stand', 'walk', 'jog', 'sprint', 'crouch', 'pivot', 'vault', 'aim', 'fire', 'rifle', 'shotgun', 'bow', 'reload', 'holster', 'punch', 'knife', 'hit', 'hands', 'die', 'diehead', 'thrown',
    'mount', 'dismount', 'pat', 'brush', 'feed', 'loot', 'stow', 'lead', 'skin', 'pick', 'sit', 'eat', 'chop', 'greet', 'antagonize', 'carry'],
  pronghorn: ['walk', 'trot', 'gallop', 'graze', 'alert', 'flee', 'lope', 'death', 'birds'], wolf: ['walk', 'trot', 'gallop', 'graze', 'alert', 'flee', 'lope', 'lunge', 'death'],
  coyote: ['trot', 'gallop', 'graze', 'alert', 'flee', 'lope', 'death'], rabbit: ['graze', 'alert', 'flee', 'lope', 'death'], dog: ['walk', 'trot']
};
const ORDER = { 1: 'LH LF RH RF (4-beat lateral)', 2: 'LF+RH, RF+LH (2-beat diagonal)', 3: 'LH, LF+RH, RF (3-beat, right lead)', 4: 'LH RH LF RF (4-beat transverse)', biped: 'left, right in turn (0 L, 1 R)' };
const rows = ['| Set | Strip | Frames | Footfalls (leg: 0 LF, 1 RF, 2 LH, 3 RH, at s) | Largest planted-foot drift (units; 16 = 1 m) |', '|---|---|---|---|---|'];
// node build/filmstrips.mjs [subject/set ...]: only those (their rows replaced in the README); none: every set
const only = process.argv.slice(2);
// (three at a time: each its own browser; the rows kept in the sets' order)
const jobs = Object.entries(SETS).flatMap(([sub, sets]) => sets.map(set => [sub, set])).filter(([sub, set]) => !only.length || only.includes(`${sub}/${set}`));
const done = new Array(jobs.length);
const run = async n => {
  const [sub, set] = jobs[n];
  const slow = ['rear', 'skid', 'spook', 'buck', 'jump', 'fall', 'die', 'reload', 'hands', 'diehead', 'thrown', 'mount', 'dismount', 'pat', 'brush', 'feed', 'loot', 'stow', 'holster', 'hit', 'vault', 'pivot', 'skin', 'pick', 'eat', 'chop', 'greet', 'antagonize', 'lunge', 'death', 'birds'].includes(set), rise = set === 'rise';
  // (a gait's strip covers a whole stride: 12 frames spaced by the gait's own rhythm)
  const STRIDE = { walk: .08, walkfast: .06, trot: .06, trotslow: .07, trotfast: .05, canter: .045, canterfast: .04, gallop: .045, gallopslow: .05, ridefire: .045 };
  const ramp = set === 'speedup' || set === 'slowdown', gaitSet = STRIDE[set] && (sub === 'horse' || sub === 'rider' || sub === 'pronghorn');
  const whole = ['mount', 'dismount'].includes(set);   // (12 frames, 0.1 s apart: the whole of it, standing to seated)
  const frames = rise || ramp || gaitSet || whole ? 12 : 8, every = rise ? .3 : set === 'speedup' ? .25 : set === 'slowdown' ? .15 : gaitSet ? STRIDE[set] : whole ? .1 : slow ? .15 : .05, warm = slow || ramp ? .2 : 1.2;
  const size = sub === 'rider' || ['mount', 'dismount', 'thrown', 'pat', 'brush', 'feed', 'stow', 'loot', 'lead', 'birds'].includes(set) ? '480x300' : '360x220';
  const out = (await run1('node', ['build/filmstrip3d.mjs', `drover/index.html#lab/${sub}/${set}`, '--frames', String(frames), '--every', String(every), '--warm', String(warm), '--size', size])).trim().split('\n');
  const proof = out[1] ? JSON.parse(out[1]) : null, file = out[0].replace('evidence/anim/', '');
  const label = set === 'back' ? 'LF+RH, RF+LH (2-beat diagonal: a rein-back)' : ramp ? 'the gait changes with the speed' : ORDER[proof && proof.gait] || '';
  const moved = proof && (proof.gait || (ramp && proof.touches.length));   // (a slow-down ends standing: its footfalls still count)
  const touches = moved ? proof.touches.filter(t => t[1] > .3).slice(0, ramp ? 16 : 8).map(t => `${t[0]}@${t[1]}`).join(' ') + ` (${label})` : '—';
  const drift = set === 'skid' ? 'n/a: the hind feet slide on purpose' : moved ? Math.max(...proof.slide).toFixed(3) : proof ? 'n/a: no foot moves' : '—';
  done[n] = (`| ${sub}/${set} | [${file}](${file}) | ${frames} × ${every} s from ${warm} s | ${touches} | ${drift} |`);
  process.stdout.write(`${sub}/${set} `);
};
let next = 0; await Promise.all([0, 1, 2].map(async () => { while (next < jobs.length) await run(next++); }));
rows.push(...done.filter(Boolean));
if (only.length) {   // (the other rows kept as they were)
  const old = readFileSync('evidence/anim/README.md', 'utf8').split('\n');
  for (const row of rows.slice(2)) { const key = row.split('|')[1]; const i = old.findIndex(l => l.split('|')[1] === key); if (i >= 0) old[i] = row; }
  writeFileSync('evidence/anim/README.md', old.join('\n')); console.log('\nupdated evidence/anim/README.md'); process.exit(0);
}
writeFileSync('evidence/anim/README.md', '# Animation filmstrips (build/filmstrips.mjs)\n\nEach strip: frames from the lab (`drover/index.html#lab/<subject>/<set>`), stepped in exact fixed steps (`game.advance`),\nleft to right, at the spacing in the Frames column after the warm-up shown; the footfall times are seconds of the set.\nThe planted-foot drift is how far any foot moved while it was on the ground (0: no foot slide).\n\n' + rows.join('\n') + '\n');
console.log('\nwrote evidence/anim/README.md');
