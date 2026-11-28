// ip: the banned-terms scan, nothing from outside each edition's folder, and the licences present
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
export default async ({ ROOT, run }) => {
  const r = run('node', ['build/ip-check.mjs']), echo = [r.out.trim().split('\n')[0]]; let ok = r.code === 0;
  if (!ok) echo.push(...r.out.trim().split('\n').slice(1, 8));
  const eds = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8'));
  const list = (d, base = d, out = []) => { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) list(p, base, out); else out.push(path.relative(base, p)); } return out; };
  const allowed = f => ['index.html', 'my-3d2dge.js', 'my-3d2dge-3d.js', 'LICENSE-my-3d2dge.txt'].includes(f) || /^vendor\/(three-0\.182\.0|rapier3d-simd-compat-0\.19\.3)\//.test(f) || (/^drover\/.+\.js$/.test(f) && existsSync(path.join(ROOT, f)) && readFileSync(path.join(ROOT, f), 'utf8') === readFileSync(path.join(ROOT, 'package/games', eds[0].folder, f), 'utf8'));
  for (const e of eds) {
    const dir = path.join(ROOT, 'package/games', e.folder), files = list(dir);
    const strange = files.filter(f => !allowed(f)); if (strange.length) { ok = false; echo.push(`${e.edition}: files not from the source: ${strange.slice(0, 4).join(', ')}`); }
    for (const lic of ['vendor/three-0.182.0/LICENSE', 'vendor/rapier3d-simd-compat-0.19.3/LICENSE', 'LICENSE-my-3d2dge.txt']) if (!files.includes(lic)) { ok = false; echo.push(`${e.edition}: missing ${lic}`); }
    const html = readFileSync(path.join(dir, 'index.html'), 'utf8');
    const ext = [...html.matchAll(/(?:src|href)="(https?:|\/\/)[^"]*"/g)].map(m => m[0]); if (ext.length) { ok = false; echo.push(`${e.edition}: loads from another site: ${ext[0]}`); }
  }
  return { status: ok ? 'PASS' : 'FAIL', detail: `banned-terms scan ${r.code === 0 ? 'clean' : 'HIT'}; no file from outside; licences present (three.js, Rapier, my-3D2dge)`, echo };
};
