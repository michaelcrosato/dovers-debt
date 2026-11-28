#!/usr/bin/env node
// single.mjs: the whole game as one self-contained page (drovers-debt.html), opened from a disk with no server: an
// edition's page (page.mjs) with its import map dropped and its three scripts inlined: the 2D engine as it is, then one
// ES module bundled by esbuild from the 3D engine, drover/main.js and the libraries the import map names (vendor/).
//   node build/single.mjs [--edition story] [--out drovers-debt.html]
// esbuild is pinned (package.json) because its printer changes between versions: 0.25.0 is the version the first
// drovers-debt.html was made with, and it reproduces that file byte for byte apart from esbuild's own "// path" comments.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { EDITIONS } from './editions.mjs';
import { pageHTML } from './page.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; };
const ESBUILD = '0.25.0';

/** the page's import map, as esbuild resolves it (the same files a served page loads) */
const IMPORTS = {
  three: 'vendor/three-0.182.0/three.webgpu.min.js', 'three/webgpu': 'vendor/three-0.182.0/three.webgpu.min.js',
  'three/tsl': 'vendor/three-0.182.0/three.tsl.min.js', '@dimforge/rapier3d-simd-compat': 'vendor/rapier3d-simd-compat-0.19.3/rapier.js'
};
const importMap = { name: 'importmap', setup(b) {
  b.onResolve({ filter: /^(three(\/webgpu|\/tsl)?|@dimforge\/rapier3d-simd-compat)$/ }, a => ({ path: path.join(ROOT, IMPORTS[a.path]) }));
} };

/** a script's text made safe inside a page's own script tag (the page would end at its first closing tag) */
const inline = s => s.replace(/<\/script/gi, '<\\/script');
/** replaces the one occurrence of a tag, or throws (a function replacement: the engine's text holds `$&` and the like) */
function swap(html, tag, to) {
  const n = html.split(tag).length - 1;
  if (n !== 1) throw new Error(`single.mjs: expected one ${tag} in the page, found ${n} (page.mjs changed?)`);
  return html.replace(tag, () => to);
}

export async function single({ edition = 'story', out = path.join(ROOT, 'drovers-debt.html') } = {}) {
  const ed = EDITIONS.find(e => e.id === edition);
  if (!ed) throw new Error(`single.mjs: no edition ${edition} (${EDITIONS.map(e => e.id).join(', ')})`);
  if (esbuild.version !== ESBUILD) console.warn(`single.mjs: esbuild ${esbuild.version}, not the pinned ${ESBUILD}: the page works, its text may differ`);
  const r = await esbuild.build({
    stdin: { contents: 'import "./my-3d2dge-3d.js";\nimport "./drover/main.js";\n', resolveDir: ROOT, sourcefile: 'entry.js' },
    bundle: true, format: 'esm', legalComments: 'inline', plugins: [importMap], absWorkingDir: ROOT, write: false, logLevel: 'warning'
  });
  const bundle = r.outputFiles[0].text, engine = readFileSync(path.join(ROOT, 'my-3d2dge.js'), 'utf8');
  let html = pageHTML(ed, { prefix: './', main: './drover/main.js' });
  html = html.replace(/<script type="importmap">.*?<\/script>/, () => '');
  if (html.includes('importmap')) throw new Error('single.mjs: the import map is still in the page');   // (before inlining: the 3D manual shows one)
  html = swap(html, '<script src="./my-3d2dge.js"></script>', '<script>\n' + inline(engine) + '\n</script>');
  html = swap(html, '<script type="module" src="./my-3d2dge-3d.js"></script>', '');
  html = swap(html, '<script type="module" src="./drover/main.js"></script>', '<script type="module">\n' + inline(bundle) + '\n</script>');
  writeFileSync(out, html);
  return { out, bytes: Buffer.byteLength(html) };
}
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const { out, bytes } = await single({ edition: opt('edition', 'story'), out: opt('out') ? path.resolve(opt('out')) : undefined });
  const rel = path.relative(process.cwd(), out);
  console.log('wrote', rel && !rel.startsWith('..') ? rel : out, (bytes / 1048576).toFixed(2), 'MB');
}
