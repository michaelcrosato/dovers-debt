// catalogue: the hub's own catalogue-check on package/ (online: compared with the wall; offline only if unreachable)
import { readFileSync } from 'node:fs';
import path from 'node:path';
export default async ({ ROOT, run }) => {
  const n = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')).length, all = new RegExp(`All ${n} games? pass`);
  let r = run('node', ['hubkit/ai-hub/lib/hub/catalogue-check.mjs', 'package']), how = 'online';
  if (/could not reach|offline|fetch failed|ENOTFOUND/i.test(r.out) && !/compared with the \d+ games/.test(r.out)) { r = run('node', ['hubkit/ai-hub/lib/hub/catalogue-check.mjs', 'package', '--offline']); how = '--offline'; }
  const last = r.out.trim().split('\n').filter(Boolean).pop() || '';
  const marks = r.out.split('\n').filter(l => /^\s*[✗!]/.test(l)).map(l => l.trim());
  // a new build of a game already on the wall (an update in place, at the owner's word): its one failure is that the wall
  // already has its own name, which is this very game; every other check must pass
  const own = new Set(JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')).map(e => e.folder.toLowerCase()));
  const fails = marks.filter(l => l.startsWith('✗') && !l.includes('→')), clash = l => { const m = /the wall already has (\S+)/.exec(l); return !!m && own.has(m[1]); };
  const update = r.code !== 0 && fails.length > 0 && fails.every(clash) && (/\d+ checks, (\d+) failed/.exec(r.out) || [])[1] === String(fails.length);
  if (update) how += ', an update in place: the name the wall already has is this game\'s own';
  const ok = (r.code === 0 && all.test(last)) || update;
  return { status: ok ? 'PASS' : 'FAIL', detail: `catalogue-check package: ${last} (${how})`, echo: [last, ...marks.slice(0, 10)] };
};
