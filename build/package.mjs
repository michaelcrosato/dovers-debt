#!/usr/bin/env node
// package.mjs: the AI Hub package (Catalogue v1): package/games/<FOLDER>/ for each of the four editions (the same
// payload: the engines, the vendored libraries with their licences, the game's modules; each index.html its own head)
// and package/covers/<slug>/ (build/covers.mjs fills them). The stamp is one UTC YYYYMMDD-HHMMSS for all four.
//   node build/package.mjs [--stamp 20261111-120000] [--keep-covers]
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EDITIONS, folderOf } from './editions.mjs';
import { pageHTML, gameLines, writeDevPage } from './page.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PKG = path.join(ROOT, 'package');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; };
const now = new Date(), p2 = n => String(n).padStart(2, '0');
export const STAMP_FILE = path.join(ROOT, 'build', 'stamp.txt');
const stamp = opt('stamp', null) || `${now.getUTCFullYear()}${p2(now.getUTCMonth() + 1)}${p2(now.getUTCDate())}-${p2(now.getUTCHours())}${p2(now.getUTCMinutes())}${p2(now.getUTCSeconds())}`;
/** the slug the wall makes from a folder name: lower case, runs of other characters one hyphen (catalogue.md) */
export const slugOf = name => name.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** the game's own files: every .js module under drover/ (not the dev page, the lines files or the stylesheet: the page carries those) */
function gameFiles(dir = path.join(ROOT, 'drover'), out = []) {
  for (const f of readdirSync(dir)) { const p = path.join(dir, f); if (statSync(p).isDirectory()) gameFiles(p, out); else if (f.endsWith('.js')) out.push(p); }
  return out;
}
export function build() {
  const keepCovers = args.includes('--keep-covers');
  const oldCovers = keepCovers && existsSync(path.join(PKG, 'covers')) ? path.join(ROOT, 'tmp', 'covers-keep') : null;
  if (oldCovers) { rmSync(oldCovers, { recursive: true, force: true }); cpSync(path.join(PKG, 'covers'), oldCovers, { recursive: true }); }
  rmSync(PKG, { recursive: true, force: true }); mkdirSync(path.join(PKG, 'games'), { recursive: true }); mkdirSync(path.join(PKG, 'covers'), { recursive: true });
  const lines = gameLines(), files = gameFiles(), out = [];
  for (const ed of EDITIONS) {
    const folder = folderOf(ed, stamp), dir = path.join(PKG, 'games', folder);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'index.html'), pageHTML(ed, { prefix: './', main: './drover/main.js', lines }));
    for (const f of ['my-3d2dge.js', 'my-3d2dge-3d.js']) cpSync(path.join(ROOT, f), path.join(dir, f));
    cpSync(path.join(ROOT, 'LICENSE'), path.join(dir, 'LICENSE-my-3d2dge.txt'));
    cpSync(path.join(ROOT, 'vendor'), path.join(dir, 'vendor'), { recursive: true });
    for (const f of files) { const rel = path.relative(ROOT, f), to = path.join(dir, rel); mkdirSync(path.dirname(to), { recursive: true }); cpSync(f, to); }
    const slug = slugOf(folder); mkdirSync(path.join(PKG, 'covers', slug), { recursive: true });
    if (oldCovers) { const from = readdirSync(oldCovers).find(s => s.replace(/-\d{8}-\d{6}$/, '') === slug.replace(/-\d{8}-\d{6}$/, '')); if (from) cpSync(path.join(oldCovers, from), path.join(PKG, 'covers', slug), { recursive: true }); }
    out.push({ edition: ed.id, folder, slug });
  }
  writeFileSync(STAMP_FILE, stamp + '\n');
  writeFileSync(path.join(ROOT, 'build', 'editions.json'), JSON.stringify(out, null, 2) + '\n');
  writeDevPage('story');
  return out;
}
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) { for (const e of build()) console.log(e.edition.padEnd(9), e.folder); }
