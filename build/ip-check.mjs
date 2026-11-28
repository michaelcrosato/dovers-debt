#!/usr/bin/env node
// ip-check.mjs: the game's code and words carry nothing of the source's (plan §4.6): its people, places, gangs, branded
// mechanics and studio. "Red Dead" may appear only in the hub:source and hub:series tags and the one credits line
// (dev.credits.source). Scans drover/ (code, lines, stylesheet) and each edition's index.html. Exit 1 on a hit.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BANNED = ['Arthur', 'Marston', 'van der Linde', 'Dutch', 'Sadie', 'Micah', 'Hosea', 'Abigail', 'Javier', 'Lenny', 'Kieran', 'Tilly', 'Mary-Beth', 'Pearson',
  'Swanson', 'Strauss', 'Cleet', 'Bill Williamson', 'Charles Smith', 'Leopold', 'Cornwall', 'Agent Milton', 'Strawberry', 'Valentine', 'Saint Denis', 'Rhodes', 'Blackwater',
  'Annesburg', 'Van Horn', 'Armadillo', 'Tumbleweed', 'Lemoyne', 'New Hanover', 'Ambarino', 'West Elizabeth', 'New Austin', 'Heartlands', 'Colter', 'Horseshoe Overlook',
  'Clemens Point', 'Shady Belle', 'Beaver Hollow', 'Guarma', 'Flatneck', 'Emerald Ranch', 'Wapiti', 'Roanoke', "O'Driscoll", 'ODriscoll', 'Pinkerton', 'Murfree', 'Skinner',
  'Del Lobo', 'Laramie', 'Dead Eye', 'Deadeye', 'Eagle Eye', 'Rockstar', 'Take-Two', 'Red Dead'];
const files = [];
const walk = d => { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(js|json|css|html)$/.test(f) && f !== 'index.html') files.push(p); } };
walk(path.join(ROOT, 'drover'));
const pkg = path.join(ROOT, 'package', 'games');
if (existsSync(pkg)) for (const g of readdirSync(pkg)) files.push(path.join(pkg, g, 'index.html'));
const hits = [];
for (const f of files) {
  let text = readFileSync(f, 'utf8');
  // the allowed places for the source's title: the two head tags, and the credits line
  text = text.replace(/<meta name="hub:(source|series)" content="[^"]*">/g, '').replace(/"dev\.credits\.source":\s*"(?:[^"\\]|\\.)*"/g, '');
  if (f.endsWith('index.html')) text = text.replace(/<script>\/\*! aihub-session[\s\S]*?<\/script>/, '');
  for (const w of BANNED) { const re = new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'); const m = text.match(re); if (m) hits.push(`${path.relative(ROOT, f)}: "${w}" ×${m.length}`); }
}
export const result = { files: files.length, terms: BANNED.length, hits };
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  console.log(`ip-check: ${files.length} files, ${BANNED.length} banned terms: ${hits.length ? hits.length + ' hits' : 'clean'}`);
  for (const h of hits) console.log('  ' + h);
  process.exit(hits.length ? 1 : 0);
}
