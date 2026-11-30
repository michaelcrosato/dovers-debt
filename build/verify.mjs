#!/usr/bin/env node
// verify.mjs: every check of plan.md §11, run for real, then the fixed summary.
//   node build/verify.mjs            all stages
//   node build/verify.mjs --quick    the cheap stages, and one two-player harness run per edition
//   node build/verify.mjs --only a,b only those stages (for working on one)
// A stage that cannot run prints [SKIP] with its reason; only "VERIFY: ALL PASS (12/12)" counts.
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const quick = argv.includes('--quick');
const onlyAt = argv.indexOf('--only'), only = onlyAt >= 0 ? argv[onlyAt + 1].split(',') : null;
const STAGES = ['unit', 'systems', 'story', 'modes', 'perf', 'lines', 'shapes', 'touch', 'ip', 'catalogue', 'sessions', 'covers'];

/** run a node script, streaming nothing; returns { code, out } */
export function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: opts.cwd || ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: opts.timeout || 3600_000, env: { ...process.env, ...(opts.env || {}) } });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || ''), error: r.error };
}

const stages = {};
const loaded = async name => {
  const file = path.join(ROOT, 'build', 'stages', name + '.mjs');
  if (!existsSync(file)) return null;
  return (await import(file)).default;
};

// first, the package from the source as it is (the same stamp, so the slugs stay; covers kept, the full verify remakes them)
if (!argv.includes('--no-build')) {
  const stamp = existsSync(path.join(ROOT, 'build/stamp.txt')) ? (await import('node:fs')).readFileSync(path.join(ROOT, 'build/stamp.txt'), 'utf8').trim() : null;
  const r = run('node', ['build/package.mjs', '--keep-covers', ...(stamp ? ['--stamp', stamp] : [])]);
  if (r.code !== 0) { console.log(r.out); process.exit(1); }
}
const results = [];
for (const name of STAGES) {
  if (only && !only.includes(name)) continue;
  const fn = await loaded(name);
  let r;
  if (!fn) r = { status: 'SKIP', detail: 'stage not built yet' };
  else {
    const t0 = Date.now();
    try { r = await fn({ ROOT, quick, run }); } catch (e) { r = { status: 'FAIL', detail: 'stage threw: ' + (e && e.stack || e).toString().split('\n').slice(0, 3).join(' | ') }; }
    r.seconds = Math.round((Date.now() - t0) / 1000);
  }
  results.push({ name, ...r });
  process.stderr.write(`  ${name}: ${r.status} ${r.seconds != null ? `(${r.seconds} s)` : ''}\n`);
  try { mkdirSync(path.join(ROOT, 'tmp'), { recursive: true }); appendFileSync(path.join(ROOT, 'tmp', 'verify-stages.txt'), [`${new Date().toISOString()} [${r.status}] ${name} ${r.detail || ''}`, ...(r.echo || []).map(e => '    ' + e)].join('\n') + '\n'); } catch {}   // (each stage's details as it ends, for a run that does not reach its summary)
}

let hash = '?';
try {   // (the commit verified, and whether anything beyond this run's own outputs differs from it: the stages write their evidence, the build its stamp, editions and cover sizes)
  hash = execSync('git rev-parse --short HEAD', { cwd: ROOT, encoding: 'utf8' }).trim();
  const ours = f => /^(evidence\/|build\/(covers|editions)\.json$|build\/stamp\.txt$)/.test(f);
  const files = execSync('git status --porcelain', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean).map(l => l.slice(3).replace(/^"|"$/g, ''));
  if (files.some(f => !ours(f))) hash += '+dirty'; else if (files.length) hash += ' (plus the evidence this run wrote)';
} catch {}
const lines = [`VERIFY SUMMARY  ${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}  ${hash}${quick ? '  (quick)' : ''}`];
for (const r of results) {
  lines.push(`[${r.status}] ${r.name.padEnd(10)} ${r.detail || ''}`);
  for (const e of r.echo || []) lines.push(`             ${e}`);
}
const n = results.length, passed = results.filter(r => r.status === 'PASS').length;
const anyFail = results.some(r => r.status === 'FAIL');
const total = only ? n : STAGES.length;
let last;
if (anyFail) last = 'VERIFY: FAIL';
else if (passed === total && !only && !quick) last = `VERIFY: ALL PASS (${passed}/${total})`;
else if (passed === total) last = `VERIFY: PASS (${passed}/${total}${quick ? ', quick' : ', partial'})`;
else last = `VERIFY: INCOMPLETE (${passed}/${total})`;
lines.push(last);
const text = lines.join('\n');
console.log(text);
mkdirSync(path.join(ROOT, 'evidence', 'verify'), { recursive: true });
writeFileSync(path.join(ROOT, 'evidence', 'verify', quick ? 'last-quick.txt' : only ? 'last-only.txt' : 'last.txt'), text + '\n');
process.exit(anyFail ? 1 : passed === total ? 0 : 3);
