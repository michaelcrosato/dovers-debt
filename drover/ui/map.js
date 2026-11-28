// The map (S14): the basin drawn from the land itself (its colour, shaded by its slopes), the creek and the roads, the
// places Jo has found and the land she has seen (the rest under fog), where she is and the waypoint. One screen beside
// the list of places: pick one (keys, pad or a click) and it becomes the waypoint that the radar shows and auto-ride
// follows. Every word is a line.
import { E, M, T } from '../core.js';
import { Panel } from './panel.js';
import { color, height, HM, PLACES, roads, creekLine } from '../world/basin.js';

export const CELL = 64, FOG_N = HM / CELL;   // (the fog's grid: 64 m cells, 32 a side)
const NAMED = ['camp', 'town', 'ford', 'notch', 'linecamp', 'windmill', 'sentinel', 'anvil', 'draw', 'bones', 'cairn'];
let BASE = null;
/** the land's picture, made once: 256 px across, coloured and shaded */
function base() {
  if (BASE) return BASE;
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N), out = [0, 0, 0], s = HM / N;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const m = (i + .5) * s, n = (j + .5) * s, x = m * M, y = n * M, h = height(x, y), hx = height(x + 3 * M, y) - height(x - 3 * M, y), hy = height(x, y + 3 * M) - height(x, y - 3 * M);
    const nz = 1 / Math.hypot(hx / (6 * M), hy / (6 * M), 1); color(x, y, h, nz, out); const shade = 1 + (-hx - hy) / (12 * M) * .9, k = (i + j * N) * 4;
    img.data[k] = Math.min(255, out[0] * shade); img.data[k + 1] = Math.min(255, out[1] * shade); img.data[k + 2] = Math.min(255, out[2] * shade); img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // the creek and the roads over it
  const P = (m, n) => [m / s, n / s];
  g.strokeStyle = '#4a7a8a'; g.lineWidth = 2.2; g.beginPath(); creekLine.forEach(([m, n], k) => { const [a, b] = P(m, n); k ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke();
  g.strokeStyle = 'rgba(120,84,52,.85)'; g.lineWidth = 1.2; for (const R of roads) { g.beginPath(); R.pts.forEach(([m, n], k) => { const [a, b] = P(m, n); k ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke(); }
  return (BASE = c);
}
/** what Jo has seen and found: mark the land round (m, n) seen, and the places she reached found */
export function explore(S, m, n) {
  const F = S.seen || (S.seen = new Uint8Array(FOG_N * FOG_N)), ci = Math.floor(m / CELL), cj = Math.floor(n / CELL);
  for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const i = ci + di, j = cj + dj; if (i >= 0 && j >= 0 && i < FOG_N && j < FOG_N && di * di + dj * dj <= 5) F[j * FOG_N + i] = 1; }
  const found = S.found || (S.found = new Set());
  for (const id of NAMED) { const P = PLACES[id]; if (!found.has(id) && Math.hypot(m - P.at[0], n - P.at[1]) < Math.max(110, (P.r || 0) + 60)) found.add(id); }
}
/** open the map for player p (the Story's S): returns the Panel */
export function openMap(game, S, p, onClose) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; cv.className = 'dd-map';
  const draw = () => {
    const g = cv.getContext('2d'), s = HM / 256, F = S.seen || new Uint8Array(FOG_N * FOG_N), r = p.rider;
    g.drawImage(base(), 0, 0);
    { const fc = document.createElement('canvas'); fc.width = fc.height = FOG_N; const fg = fc.getContext('2d'), im = fg.createImageData(FOG_N, FOG_N);   // (the fog: a cell a pixel, blown up smooth)
      for (let k = 0; k < FOG_N * FOG_N; k++) { im.data[k * 4] = 40; im.data[k * 4 + 1] = 30; im.data[k * 4 + 2] = 22; im.data[k * 4 + 3] = F[k] ? 0 : 222; }
      fg.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(fc, 0, 0, 256, 256); }
    g.font = '9px Georgia, serif'; g.textAlign = 'center';
    for (const id of NAMED) { if (!S.found || !S.found.has(id)) continue; const [m, n] = PLACES[id].at, x = m / s, y = n / s; g.fillStyle = '#2a1e14'; g.fillRect(x - 2.5, y - 2.5, 5, 5); g.fillStyle = '#f4e6c4'; g.fillText(T('where.' + id), x, y - 5); }
    if (p.waypoint) { const x = p.waypoint[0] / M / s, y = p.waypoint[1] / M / s; g.strokeStyle = '#ffd24a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 6, y); g.lineTo(x, y + 6); g.lineTo(x - 6, y); g.closePath(); g.stroke(); }
    const x = r.x / M / s, y = r.y / M / s, a = r.yaw; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.lineTo(x + Math.cos(a + 2.5) * 5, y + Math.sin(a + 2.5) * 5); g.lineTo(x + Math.cos(a - 2.5) * 5, y + Math.sin(a - 2.5) * 5); g.closePath(); g.fill();
  };
  const rows = () => [...(S.found || [])].filter(id => NAMED.includes(id)).sort((a, b) => NAMED.indexOf(a) - NAMED.indexOf(b)).map(id => ({ label: T('where.' + id), note: p.waypoint && p.waypointId === id ? '◆' : '',
    act: () => { const [m, n] = PLACES[id].at; p.waypoint = [m * M, n * M]; p.waypointId = id; p.note = 'map.set'; p.noteVals = { place: T('where.' + id) }; p.noteT = 3; panel.close(); } }))   // (the waypoint set, the map put away: the riding camera takes her there)
    .concat(p.waypoint ? [{ label: T('map.clear'), note: '', act: () => { p.waypoint = null; p.waypointId = null; panel.say('map.cleared'); panel.fill(fill()); } }] : []);
  const fill = () => { draw(); return { title: T('map.title'), art: cv, cols: [{ head: T('map.places'), rows: rows() }], foot: [['confirm', 'map.go'], ['cancel', 'shop.close']], onClose }; };
  const panel = new Panel(game, p.input, fill());
  return panel;
}
