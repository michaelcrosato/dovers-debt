// covers: three frames for each game in the package (one game: three), 1920 × 1440 baseline JPEG q90 (52in1's Catalogue v1, The screenshots: taken
// big), none blank, no two alike. The full verify makes
// them again from the finished build (build/covers.mjs) before checking; quick checks the ones there.
import { readFileSync, readdirSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
/** a JPEG's frame: width, height and whether it is baseline (SOF0) rather than progressive (SOF2) */
export function jpegInfo(buf) {
  for (let i = 2; i < buf.length - 9;) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (m === 0xc0 || m === 0xc1 || m === 0xc2) return { baseline: m === 0xc0, h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}
export default async ({ ROOT, run, quick }) => {
  const echo = []; let ok = true;
  if (!quick) { const r = run('node', ['build/covers.mjs'], { timeout: 1800_000 }); if (r.code !== 0) return { status: 'FAIL', detail: 'build/covers.mjs failed', echo: r.out.trim().split('\n').slice(-4) }; }
  const eds = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')), frames = [];
  for (const e of eds) for (const n of [0, 1, 2]) {
    const f = path.join(ROOT, 'package/covers', e.slug, n + '.jpg');
    if (!existsSync(f)) { ok = false; echo.push(`missing ${path.relative(ROOT, f)}`); continue; }
    const b = readFileSync(f), info = jpegInfo(b);
    if (!info || info.w !== 1920 || info.h !== 1440 || !info.baseline) { ok = false; echo.push(`${path.relative(ROOT, f)}: ${JSON.stringify(info)}`); }
    frames.push({ name: `${e.edition}/${n}`, data: 'data:image/jpeg;base64,' + b.toString('base64'), file: f });
  }
  const covers = readdirSync(path.join(ROOT, 'package/covers'));
  if (covers.length !== eds.length) { ok = false; echo.push(`covers/ holds ${covers.length} folders`); }
  // decode in a browser: each frame's spread of brightness (blank: almost none) and every pair's difference
  const browser = await chromium.launch();
  try {
    const tab = await browser.newPage();
    const stats = await tab.evaluate(async frames => {
      const px = []; for (const f of frames) { const img = new Image(); img.src = f.data; await img.decode(); const c = document.createElement('canvas'); c.width = 64; c.height = 48; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 64, 48); const d = g.getImageData(0, 0, 64, 48).data, L = []; for (let i = 0; i < d.length; i += 4) L.push(.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]); px.push(L); }
      const sd = px.map(L => { const m = L.reduce((a, b) => a + b) / L.length; return Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / L.length); });
      let minDiff = 1e9, pair = null; for (let i = 0; i < px.length; i++) for (let j = i + 1; j < px.length; j++) { let s = 0; for (let k = 0; k < px[i].length; k++) s += Math.abs(px[i][k] - px[j][k]); s /= px[i].length; if (s < minDiff) { minDiff = s; pair = [i, j]; } }
      return { sd, minDiff, pair };
    }, frames);
    stats.sd.forEach((s, i) => { if (s < 8) { ok = false; echo.push(`${frames[i].name} looks blank (brightness spread ${s.toFixed(1)})`); } });
    if (stats.minDiff < 6) { ok = false; echo.push(`${frames[stats.pair[0]].name} and ${frames[stats.pair[1]].name} look alike (mean difference ${stats.minDiff.toFixed(1)})`); }
    echo.push(`least spread ${Math.min(...stats.sd).toFixed(1)}, least pair difference ${stats.minDiff.toFixed(1)} (${frames[stats.pair[0]].name} vs ${frames[stats.pair[1]].name})`);
  } finally { await browser.close(); }
  // a copy kept with the evidence (package/ is a build output)
  const keep = path.join(ROOT, 'evidence/covers'); mkdirSync(keep, { recursive: true });
  for (const f of frames) copyFileSync(f.file, path.join(keep, f.name.replace('/', '-') + '.jpg'));
  return { status: ok && frames.length === 3 * eds.length ? 'PASS' : 'FAIL', detail: `${frames.length} frames, 1920x1440 q90 baseline, none blank, no two alike`, echo };
};
