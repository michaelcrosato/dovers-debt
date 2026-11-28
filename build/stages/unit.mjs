// unit: the sim rules in Node (node --test tests/unit/*.test.mjs)
import { readdirSync } from 'node:fs';
import path from 'node:path';
export default async ({ ROOT, run }) => {
  const files = readdirSync(path.join(ROOT, 'tests/unit')).filter(f => f.endsWith('.test.mjs')).map(f => 'tests/unit/' + f);
  const r = run('node', ['--test', ...files]);
  const n = +(/# tests (\d+)/.exec(r.out) || [])[1] || 0, pass = +(/# pass (\d+)/.exec(r.out) || [])[1] || 0, fail = +(/# fail (\d+)/.exec(r.out) || [])[1] || 0;
  return { status: r.code === 0 && n > 0 && fail === 0 ? 'PASS' : 'FAIL', detail: `${pass} of ${n} tests (sim rules)${fail ? `, ${fail} failed` : ''}`, echo: fail ? r.out.split('\n').filter(l => /^not ok/.test(l)).slice(0, 5) : [] };
};
