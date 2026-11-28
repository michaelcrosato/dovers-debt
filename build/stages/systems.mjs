// systems: the in-page proofs of the Tier 1 systems S1–S15 (tests/browser/systems.mjs), on the packaged Story edition.
// PASS only when all fifteen exist and pass; a failing proof is a FAIL; systems with no proof yet are named (SKIP).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { PROOFS, runProofs } from '../../tests/browser/systems.mjs';
const ALL = Array.from({ length: 15 }, (_, i) => 'S' + (i + 1));
export default async ({ ROOT }) => {
  const story = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')).find(e => e.edition === 'story');
  const have = Object.keys(PROOFS).filter(id => /^S\d+b?$/.test(id)), missing = ALL.filter(id => !PROOFS[id]);   // (a system's further proofs, S13b, run with it)
  const res = await runProofs(have, `games/${story.folder}/index.html`, path.join(ROOT, 'package'));
  const echo = [];
  for (const r of res) { echo.push(`${r.pass ? 'PASS' : 'FAIL'} ${r.id}: ${r.checks.length} checks`); for (const c of r.checks) echo.push(`   ${c.pass ? '✓' : '✗'} ${c.detail}`); }   // (every check's own words: what was measured, not only a count)
  const failed = res.filter(r => !r.pass).map(r => r.id);
  if (failed.length) return { status: 'FAIL', detail: `${failed.join(', ')} failed; ${res.length - failed.length} of 15 pass`, echo };
  if (missing.length) return { status: 'SKIP', detail: `${have.join(', ')} pass; no proof yet for ${missing.join(', ')}`, echo };
  return { status: 'PASS', detail: 'S1–S15 in-page proofs', echo };
};
