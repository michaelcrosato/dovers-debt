// sessions: the hub's own hub-check on every edition (the four copied into hubkit/ai-hub/games/, never committed there).
// Full: every run hub-check makes for the edition's mode. Quick: one two-player standard run per edition.
// Then the player's settings and the controller (52in1's Catalogue v1, Settings and the DualSense): hub-check --settings
// plays each edition on the wall as players have it, with AIHubSettings and a stand-in controller and DualSense, and
// finds it in the wall's list, which scripts/scan.mjs makes from the copies (every edition; quick: the Story's).
import { cpSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import path from 'node:path';
export default async ({ ROOT, run, quick }) => {
  const eds = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')), dest = path.join(ROOT, 'hubkit/ai-hub/games');
  rmSync(dest, { recursive: true, force: true }); mkdirSync(dest, { recursive: true });
  const echo = []; let all = true, runs = 0; const failed = [];
  for (const e of eds) {
    cpSync(path.join(ROOT, 'package/games', e.folder), path.join(dest, e.folder), { recursive: true });
    const args = ['scripts/hub-check.mjs', `games/${e.folder}/index.html`, ...(quick ? ['--players', '2', '--no-solo'] : [])];
    const r = run('node', args, { cwd: path.join(ROOT, 'hubkit/ai-hub'), timeout: 3600_000 });
    echo.push(`[${e.edition}] command (in hubkit/ai-hub): node ${args.join(' ').replace(/games\/[^ ]+\/index\.html/, `games/<${e.edition} folder>/index.html`)}${quick ? '' : ' (no extra flags: every run hub-check makes by default)'}`);
    const lines = r.out.split('\n').filter(l => /^(PASS|FAIL) /.test(l) || /^\s+✗/.test(l));
    echo.push(...lines.map(l => l.replace(/\/games\/[^ ]+\/index\.html/, `[${e.edition}]`)));
    runs += lines.filter(l => /^(PASS|FAIL) /.test(l)).length;
    if (r.code !== 0 || lines.some(l => /^FAIL/.test(l)) || !lines.length) { all = false; failed.push(...lines.filter(l => /^FAIL/.test(l)).map(l => `${e.edition}${l.replace(/^FAIL\s+\S+/, '').replace(/\s+/g, ' ')}`)); if (!lines.length || (r.code !== 0 && !lines.some(l => /^FAIL/.test(l)))) failed.push(`${e.edition}: hub-check exit ${r.code}`); }
  }
  const hub = path.join(ROOT, 'hubkit/ai-hub'), scan = run('node', ['scripts/scan.mjs'], { cwd: hub, timeout: 600_000 }), sEds = quick ? eds.slice(0, 1) : eds;
  let settings = 0;
  if (scan.code !== 0) { all = false; failed.push('scan.mjs exit ' + scan.code); echo.push('scripts/scan.mjs failed: ' + scan.out.trim().split('\n').slice(-2).join(' | ')); }
  else for (const e of sEds) {
    const args = ['scripts/hub-check.mjs', `games/${e.folder}/index.html`, '--settings'];
    const r = run('node', args, { cwd: hub, timeout: 1800_000 });
    echo.push(`[${e.edition}] command (in hubkit/ai-hub): node ${args.join(' ').replace(/games\/[^ ]+\/index\.html/, `games/<${e.edition} folder>/index.html`)}`);
    const lines = r.out.split('\n').filter(l => /^(PASS|FAIL) /.test(l) || /^\s+✗/.test(l));
    echo.push(...lines.map(l => l.replace(/\/games\/[^ ]+\/index\.html/, `[${e.edition}]`)));
    if (r.code === 0 && lines.some(l => /^PASS/.test(l)) && !lines.some(l => /^FAIL/.test(l))) settings++;
    else { all = false; failed.push(`${e.edition} settings${lines.length ? '' : ': hub-check exit ' + r.code}`); }
  }
  return { status: all ? 'PASS' : 'FAIL', detail: `hub-check: A, B, C, D ${all ? 'every run PASS' : `FAILED: ${failed.length} of the runs (${failed.join('; ')})`} (${runs} runs${quick ? ', quick: 2 players standard' : ': standard at each count, host-leave, server for C and D, on its own'}); settings: ${settings} of ${sEds.length} editions PASS (hub-check --settings: AIHubSettings, the controller, the DualSense)`, echo };
};
