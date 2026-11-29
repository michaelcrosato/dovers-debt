// page.mjs: writes a game page (index.html) for an edition: the session client first, the catalogue head, the
// game-lines block (the game's lines files + the engine's own lines), the import map, the styles, then the body.
//   pageHTML(edition, { prefix, main }) -> html      prefix: path to the engine files ('./' in a package, '../' in dev)
//   node build/page.mjs [edition]                    writes the dev page drover/index.html (default: story)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMMON, EDITIONS } from './editions.mjs';
import { engineLines, blockHTML } from '../tools/lines.mjs';
import { MOMENTS, lineOf } from '../drover/sim/moments.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SESSION_SHA = '6ab6be43898e2db069bc21a94757d77d9c3f2a0cb76f01186490d3bd88d8717a';   // lib/hub/session.js 1.4.0 at 723aeb3
export function sessionJS() {
  const s = readFileSync(path.join(ROOT, 'hubkit/session.js'), 'utf8');
  const h = createHash('sha256').update(s).digest('hex');
  if (h !== SESSION_SHA) throw new Error('hubkit/session.js is not the pinned 1.4.0 client (' + h + ')');
  return s.replace(/\n+$/, '');
}
/** the engine modules whose lines the game shows (E.RPG's shop and bag words, E.Story's) */
export const MODULES = [];
/** the game's own lines: every drover/lines/*.lines.json merged ({ lines, notes, max, names, brief }) */
export function gameLines() {
  const dir = path.join(ROOT, 'drover/lines'), out = { version: 1, language: 'en', lines: {}, notes: {}, max: {}, names: [], brief: '' }, briefs = [];
  for (const f of readdirSync(dir).filter(f => f.endsWith('.lines.json')).sort()) {
    const L = JSON.parse(readFileSync(path.join(dir, f), 'utf8'));
    for (const k of ['lines', 'notes', 'max']) for (const [id, v] of Object.entries(L[k] || {})) {
      if (k === 'lines' && id in out.lines) throw new Error(`${f}: line ${id} is already in another file`);
      out[k][id] = v;
    }
    for (const n of L.names || []) if (!out.names.includes(n)) out.names.push(n);
    if (L.brief) briefs.push(L.brief);
  }
  Object.assign(out.lines, engineLines({ modules: MODULES, threeD: true }));
  out.brief = briefs.join('\n\n') + '\n\nLines with ids starting engine. are the engine\'s own words (its pause menu, settings, controls screen, save slots, notices, key names); keep them short.';
  for (const k of ['notes', 'max']) if (!Object.keys(out[k]).length) delete out[k];
  return out;
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** the emblem: a horseshoe over a low sun, ochre on deep brown (an SVG data URI, well under 32 KB) */
export const ICON = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#2a1d14"/><circle cx="32" cy="40" r="17" fill="#b5762a"/><rect y="40" width="64" height="24" fill="#2a1d14"/><path d="M18 46 C18 22 46 22 46 46" fill="none" stroke="#f1e6cf" stroke-width="6" stroke-linecap="round"/><g fill="#2a1d14"><circle cx="21" cy="40" r="1.6"/><circle cx="24" cy="31" r="1.6"/><circle cx="32" cy="27" r="1.6"/><circle cx="40" cy="31" r="1.6"/><circle cx="43" cy="40" r="1.6"/></g></svg>');
export function pageHTML(ed, { prefix = './', main = './drover/main.js', lines = gameLines() } = {}) {
  const c = COMMON, sep = ed.name.includes(': ');
  const meta = (n, v) => `<meta name="${n}" content="${esc(v)}">`;
  const head = [
    '<!doctype html>', '<html lang="en">', '<head>', '<meta charset="utf-8">',
    '<script>' + sessionJS() + '</script>',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    `<title>${esc(ed.name)} — ${esc(ed.tagline)}</title>`,
    meta('description', ed.description), meta('theme-color', c.themeColor), `<link rel="icon" href="${esc(ICON)}">`,
    meta('hub:catalogue', '1'), meta('hub:type', 'Game'), meta('hub:genre', c.genre), meta('hub:tags', ed.tags.join(', ')),
    meta('hub:controls', c.controls), meta('hub:model', c.model), meta('hub:effort', c.effort), meta('hub:harness', c.harness),
    meta('hub:session', c.session), meta('hub:source', c.source), meta('hub:series', c.series), meta('hub:players', ed.players),
    meta('hub:multiplayer', ed.multiplayer), meta('hub:dualsense', c.dualsense),
    ...(sep ? [meta('hub:name', ed.name), meta('hub:tagline', ed.tagline)] : []),
    meta('hub:session-players', ed.seats.join('-')), meta('hub:session-mode', ed.mode), meta('hub:session-goal', ed.goal),
    meta('hub:session-howto', ed.howto), meta('hub:session-minutes', String(ed.minutes)),
    // one mode's own card and length (Session Protocol v1, *Tags*: hub:session-goal-WORD, -howto-WORD, -minutes-WORD)
    ...Object.entries(ed.per || {}).flatMap(([w, o]) => [o.goal && meta('hub:session-goal-' + w, o.goal), o.howto && meta('hub:session-howto-' + w, o.howto),
      o.minutes && meta('hub:session-minutes-' + w, String(o.minutes))].filter(Boolean)),
    // the moments, one tag each: ID VERB SECONDS GOAL, the goal the English of the line the HUD shows (Session Protocol v1, *Moments*)
    ...((ed.modes || []).includes('moments') ? Object.entries(MOMENTS).map(([id, m]) => meta('hub:moment', `${id} ${m.verb} ${m.seconds} ${lines.lines[lineOf(id)]}`)) : []),
    blockHTML(lines),
    '<script type="importmap">' + JSON.stringify({ imports: {
      three: prefix + 'vendor/three-0.182.0/three.webgpu.min.js', 'three/webgpu': prefix + 'vendor/three-0.182.0/three.webgpu.min.js',
      'three/tsl': prefix + 'vendor/three-0.182.0/three.tsl.min.js', '@dimforge/rapier3d-simd-compat': prefix + 'vendor/rapier3d-simd-compat-0.19.3/rapier.js' } }) + '</script>',
    '<style>' + readFileSync(path.join(ROOT, 'drover/ui/page.css'), 'utf8').trim() + '</style>',
    '</head>'
  ];
  const body = [
    '<body>',
    // the splash until the engine's boot screen takes it over: no words (nothing is translated before the engine runs)
    '<div id="e3-boot" role="status" style="position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;padding:28px;background:#160f0a"><span style="display:block;height:4px;max-width:440px;overflow:hidden;background:#ffffff14"><span style="display:block;width:30%;height:100%;background:#b5762a"></span></span></div>',
    '<div id="stage"><canvas id="view" aria-hidden="true"></canvas><canvas id="screen"></canvas><div id="ui"></div></div>',
    // connect early (plan §6.2): when the game's module starts, or 6 s after load, whichever comes first; naming every online
    // mode it offers (Session Protocol v1, *Joining*)
    `<script>(function(){var m=${JSON.stringify(ed.modes || ed.mode)},s=${JSON.stringify(ed.seats)},p=null;window.__hubConnect=function(){if(!p)p=window.AIHub&&AIHub.active?AIHub.connect({mode:m,seats:s}):Promise.resolve(null);return p;};if(window.AIHub&&AIHub.active)setTimeout(window.__hubConnect,6000);})();</script>`,
    `<script src="${prefix}my-3d2dge.js"></script>`,
    `<script type="module" src="${prefix}my-3d2dge-3d.js"></script>`,
    `<script type="module" src="${main}"></script>`,
    '</body>', '</html>', ''
  ];
  return head.join('\n') + '\n' + body.join('\n');
}
/** the dev page: drover/index.html (an edition's head; paths into the project root) */
export function writeDevPage(id = 'story') {
  const ed = EDITIONS.find(e => e.id === id) || EDITIONS[0];
  writeFileSync(path.join(ROOT, 'drover/index.html'), pageHTML(ed, { prefix: '../', main: './main.js' }));
  return path.join(ROOT, 'drover/index.html');
}
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) console.log('wrote', writeDevPage(process.argv[2]));
