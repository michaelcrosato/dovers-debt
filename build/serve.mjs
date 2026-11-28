// A small static file server for the project root (tests, probes, covers). No dependencies.
// serve(root, { routes }) -> { url, close() }; routes: { '/path': () => [contentType, body] } served first.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.wasm': 'application/wasm',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8'
};

export async function serve(root, { routes = {}, port = 0 } = {}) {
  const server = createServer(async (req, res) => {
    try {
      const u = new URL(req.url, 'http://x');
      const route = routes[u.pathname];
      if (route) { const [type, body] = await route(u); res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body); return; }
      let file = path.join(root, decodeURIComponent(u.pathname));
      if (!file.startsWith(path.resolve(root))) { res.writeHead(403); res.end(); return; }
      let s = await stat(file).catch(() => null);
      if (s && s.isDirectory()) { file = path.join(file, 'index.html'); s = await stat(file).catch(() => null); }
      if (!s) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(await readFile(file));
    } catch (e) { res.writeHead(500); res.end(String(e)); }
  });
  await new Promise(r => server.listen(port, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise(r => server.close(r)), server };
}
