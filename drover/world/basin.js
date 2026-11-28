// The Coldwater Basin: the ground's height and colour, the creek, the rim, the places and the roads.
// Metres inside (m east, n south), engine units out (16 a metre). planBasin() fills the rasters once (boot); height()
// and color() are the terrain's functions (they run per sample: keep them fast). Adapted from the 3D shooter kit's
// badlands (its rasters, A* roads and pads), reshaped into a grass basin with a creek and a red-rock rim.
const E = globalThis.My3D2dge;
export const M = 16, HM = 2048, SIZE = HM * M;
const N2 = (x, y) => E.noise2(x, y);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fbm = (x, y, o) => { let v = 0, a = 1, t = 0; for (let k = 0; k < o; k++) { v += a * N2(x, y); t += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 3.7; } return v / t; };

/** the places (metres); r: the flat pad's radius */
export const PLACES = {
  camp: { at: [680, 1250], r: 46 }, town: { at: [1240, 1040], r: 120 }, ford: { at: [930, 820], r: 0 },
  notch: { at: [1640, 430], r: 0 }, linecamp: { at: [1180, 1620], r: 36 }, windmill: { at: [1540, 1420], r: 30 },
  sentinel: { at: [760, 560], r: 0 }, anvil: { at: [420, 760], r: 0 }, draw: { at: [900, 1110], r: 0 },
  bones: { at: [520, 1720], r: 70 }, cairn: { at: [1000, 300], r: 0 }
};
/** Coldwater Creek, from the rim by the Notch to the basin's south-west edge (metres) */
export const CREEK = [[1600, 470], [1470, 555], [1310, 640], [1130, 720], [930, 820], [800, 945], [700, 1065], [640, 1185], [612, 1300], [525, 1440], [385, 1560], [245, 1700], [120, 1840], [30, 1975]];
/** the roads: waypoints (place ids or [m, n]); routed by A* between them */
export const ROADS = [
  { id: 'main', pts: ['camp', [780, 1180], 'draw', [1060, 1080], 'town'] },
  { id: 'ford', pts: ['camp', [760, 1040], [880, 900], 'ford'] },
  { id: 'fordtown', pts: ['ford', [1090, 900], 'town'] },
  { id: 'line', pts: ['town', [1215, 1300], 'linecamp'] },
  { id: 'mill', pts: ['town', [1400, 1220], 'windmill'] },
  { id: 'notch', pts: ['ford', 'sentinel', [1150, 470], [1560, 500], 'notch'] },
  { id: 'track', pts: ['ford', [700, 760], [500, 776]] },   /* (to the butte's foot: a road to its middle cut a pass through it) */
  { id: 'flats', pts: ['camp', [610, 1500], 'bones'] }
];
/** the rail spur: from the depot west over the trestle by the ford and out the west rim (metres) */
export const RAIL = [[1330, 1000], [1180, 960], [1040, 890], [960, 850], [900, 820], [760, 760], [520, 700], [260, 660], [0, 640]];
export const NOTCH = { mouth: [1600, 470], end: [1735, 365], w: 46 };   // the box canyon cut into the rim mesa

// rasters every 4 m, filled by planBasin(): the creek (distance, water level), the roads (flatten weight, height,
// dirt), the pads, the rail bed
const RS = 4, RN = HM / RS + 1, NR = RN * RN;
const CRD = new Float32Array(NR), CRH = new Float32Array(NR), RW = new Float32Array(NR), RH = new Float32Array(NR), RC = new Float32Array(NR),
  PW = new Float32Array(NR), PH = new Float32Array(NR), RLW = new Float32Array(NR), RLH = new Float32Array(NR);
const rs = (A, m, n) => {
  const gx = clamp(m / RS, 0, RN - 1.001), gy = clamp(n / RS, 0, RN - 1.001), i = gx | 0, j = gy | 0, u = gx - i, v = gy - j, k = j * RN + i;
  return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + RN] * (1 - u) + A[k + RN + 1] * u) * v;
};
const at = p => typeof p === 'string' ? PLACES[p].at : p;
const segD = (px, py, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1); return [Math.hypot(px - x0 - dx * t, py - y0 - dy * t), t]; };

/** the land before the creek, roads and pads (metres): rolling grass, the rim, the buttes and hills */
export function baseH(m, n) {
  let h = (fbm(m / 380, n / 380, 4) - .5) * 30 + (N2(m / 95, n / 95) - .5) * 5 + (N2(m / 24, n / 24) - .5) * .9;
  // the basin tilts gently toward the south-west, where the creek leaves
  h += (m + (2048 - n)) * .008;
  // the rim: cliffs round the map's edge, ragged
  const e = Math.min(m, n, HM - m, HM - n) + (N2(m / 40, n / 40) - .5) * 40;
  h += sstep(170, 40, e) * 70 + sstep(52, 26, e) * 60;   /* (the rim's upper wall nearly sheer) */
  // the north-east mesa (the broken rim the Notch is cut into)
  const mq = Math.hypot((m - 1760) * .8, (n - 330) * 1.1) + (N2(m / 37, n / 37) - .5) * 60;
  h += sstep(300, 255, mq) * 48;
  // Anvil Butte: a flat top on sheer sides
  const ab = Math.hypot(m - 420, n - 760) + (N2(m / 21 + 3, n / 21) - .5) * 14;
  h += sstep(66, 61, ab) * 40;   /* (sheer walls under a flat top) */
  // Cairn Hill and the Sentinel's rise: broad and gentle
  h += Math.pow(1 - sstep(0, 175, Math.hypot(m - 1000, n - 300)), 1.3) * 44;   /* (Cairn Hill: the basin's highest grass hill, a view over it all) */
  h += (1 - sstep(0, 80, Math.hypot(m - 760, n - 560))) * 13;   /* (the Sentinel's rise) */
  return h;
}
/** the Notch (box canyon) and Painted Draw (a gully the main road runs through): how deep each cuts, metres */
function cuts(m, n) {
  let c = 0;
  const [dn, tn] = segD(m, n, NOTCH.mouth[0], NOTCH.mouth[1], NOTCH.end[0], NOTCH.end[1]);
  const wn = NOTCH.w * (tn > .85 ? 1 - (tn - .85) * 2.2 : 1) * .5 + (N2(m / 15, n / 15) - .5) * 8;
  c = Math.max(c, sstep(wn + 5, wn, dn) * (tn < .02 ? 0 : 1));   /* (a box canyon: steep walls) */
  const [dd, td] = segD(m, n, 800, 1150, 1010, 1075);
  const wd = 20 + (N2(m / 12, n / 12) - .5) * 10;
  c = Math.max(c, sstep(wd + 7, wd, dd) * Math.min(1, Math.sin(Math.PI * clamp(td, 0, 1)) * 1.7));   /* (a gully: steep walls that show their painted strata) */
  return c;
}
let NOTCH_FLOOR = 0, DRAW_FLOOR = 0;
/** the terrain's height (engine units) */
export function height(x, y) {
  const m = x / M, n = y / M; let h = baseH(m, n);
  // the Notch's floor and the draw's bottom: cut down toward a level
  const c = cuts(m, n); if (c > 0) { const floor = Math.hypot(m - 900, n - 1110) < 260 ? DRAW_FLOOR : NOTCH_FLOOR; h += (Math.min(h, floor) - h) * c; }
  // the creek's valley (within 70 m the land eases toward the water level) and its channel
  const cd = rs(CRD, m, n);
  if (cd < 80) {
    const wl = rs(CRH, m, n), bank = wl + 1.6 + cd * .22, vk = sstep(80, 8, cd) * .9; if (h > bank) h += (bank - h) * vk;
    const ford = Math.hypot(m - 930, n - 820), half = ford < 26 ? 9 : 5.5, dep = ford < 26 ? .8 : 1.6, ck = sstep(half + 3, half - 1.5, cd);
    if (ck > 0) h += (wl - dep - h) * ck;
  }
  const rlw = rs(RLW, m, n) * (cd < 14 ? sstep(7, 14, cd) : 1); if (rlw > 0) h += (rs(RLH, m, n) - h) * rlw;   // (the creek runs on under the bed: a trestle carries the rails there, world/dress.js)
  const rw = rs(RW, m, n) * (cd < 14 && Math.hypot(m - 930, n - 820) < 40 ? sstep(6, 14, cd) : 1); if (rw > 0) h += (rs(RH, m, n) - h) * rw;   // (the roads dip into Bitter Ford's wide shallows; elsewhere a road crosses the creek on its own grade, just above the water (planBasin))
  const pw = rs(PW, m, n); if (pw > 0) h += (rs(PH, m, n) - h) * pw;
  return h * M;
}
/** the water level of the creek at (m, n) (metres), or null away from it */
export function creekAt(m, n) { const d = rs(CRD, m, n); return d < 12 ? { level: rs(CRH, m, n), d } : null; }
/** the terrain's colour: golden grass patched sage and dry brown, green by the water, pale sand in the channel, dirt
 *  roads, the pale alkali flats (a salt-tan crust: near white, they read as snow in the morning), red strata in the draw (the steep rock is the terrain's own) */
export function color(x, y, z, nz, out) {
  const m = x / M, n = y / M, p = N2(m / 23, n / 23), q = N2(m / 71 + 9, n / 71 + 4), f = N2(m / 4.3, n / 4.3);
  let r = 198, g = 166, b = 98;
  if (q < .46) { const k = (.46 - q) / .46; r -= 56 * k; g -= 12 * k; b -= 6 * k; }    // sage patches
  if (p > .6) { const k = (p - .6) / .4; r -= 22 * k; g -= 36 * k; b -= 20 * k; }     // dry brown
  const mixTo = (k, R, G, B) => { r += (R - r) * k; g += (G - g) * k; b += (B - b) * k; };
  const cd = rs(CRD, m, n);
  mixTo(sstep(60, 14, cd) * .45, 150, 140, 84);                                   // the creek bottom: olive, autumn
  mixTo(sstep(9, 5, cd) * .9, 196 + f * 18, 184 + f * 14, 150 + f * 10);           // sand at the water
  mixTo(sstep(.9, .6, nz) * .7, 168, 108, 74);                                     // banks and slopes: red earth
  const bf = Math.hypot(m - 520, n - 1720), crack = Math.abs(N2(m / 8, n / 8) - .5) < .07, pan = sstep(150, 120, bf + (p - .5) * 50); mixTo(pan * .94, crack ? 150 : 222, crack ? 128 : 208, crack ? 98 : 180);   // Bone Flats: a white crust cracked in polygons, a hard edge
  const dr = Math.hypot(m - 900, n - 1110); if (dr < 200) { const band = Math.sin(z / M * 1.7 + f) * .5 + .5; mixTo(sstep(.97, .8, nz) * sstep(200, 120, dr) * .8, band > .5 ? 186 : 222, band > .5 ? 92 : 190, band > .5 ? 64 : 150); }
  mixTo(sstep(.35, 1, rs(PW, m, n)) * .75 * (1 - pan), 170 + f * 26, 146 + f * 20, 108 + f * 14);   // pads: trodden earth (none on the white pan)
  mixTo(rs(RC, m, n) * .9 * (1 - pan * .85), 158 + f * 18, 124 + f * 12, 88 + f * 10);                 // roads (a faint track over the pan)
  mixTo(sstep(.2, .9, rs(RLW, m, n)) * .6, 120 + f * 20, 108 + f * 16, 96 + f * 12);  // the rail bed's ballast
  const k = .9 + f * .2; out[0] = r * k; out[1] = g * k; out[2] = b * k; return out;
}
/** the cheapest way between two points over a 16 m grid (A*: distance, much more for steep ground and water) */
function route(a, b, NH, WET) {
  const G = 128, S = HM / G, atG = p => [clamp(Math.round(p[0] / S), 2, G - 3), clamp(Math.round(p[1] / S), 2, G - 3)];
  const [ai, aj] = atG(a), [bi, bj] = atG(b), goal = bj * G + bi, cost = new Float32Array(G * G).fill(Infinity), from = new Int32Array(G * G).fill(-1), shut = new Uint8Array(G * G);
  const hf = [], hk = [];
  const push = (f, k) => { let i = hf.length; hf.push(f); hk.push(k); while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; hf[i] = hf[p]; hk[i] = hk[p]; i = p; } hf[i] = f; hk[i] = k; };
  const pop = () => { const top = hk[0], f = hf.pop(), k = hk.pop(); if (hf.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= hf.length) break; if (c + 1 < hf.length && hf[c + 1] < hf[c]) c++; if (hf[c] >= f) break; hf[i] = hf[c]; hk[i] = hk[c]; i = c; } hf[i] = f; hk[i] = k; } return top; };
  cost[aj * G + ai] = 0; push(0, aj * G + ai);
  while (hf.length) {
    const k = pop(); if (shut[k]) continue; shut[k] = 1; if (k === goal) break;
    const i = k % G, j = (k / G) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const i2 = i + di, j2 = j + dj, k2 = j2 * G + i2; if ((!di && !dj) || i2 < 2 || j2 < 2 || i2 > G - 3 || j2 > G - 3 || shut[k2]) continue;
      const d = Math.hypot(di, dj) * S, sl = Math.abs(NH[k2] - NH[k]) / d, c = cost[k] + d * (1 + 45 * sl * sl + (sl > .25 ? 80 : 0) + WET[k2] * 6);
      if (c < cost[k2]) { cost[k2] = c; from[k2] = k; push(c + Math.hypot(i2 - bi, j2 - bj) * S, k2); }
    }
  }
  const path = []; for (let k = goal; k >= 0; k = from[k]) path.push([(k % G) * S, ((k / G) | 0) * S]);
  path.reverse(); path[0] = [a[0], a[1]]; path[path.length - 1] = [b[0], b[1]]; return path;
}
const chaikin = (p, it = 3) => { for (let r = 0; r < it; r++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const u = p[i], v = p[i + 1]; q.push([u[0] * .75 + v[0] * .25, u[1] * .75 + v[1] * .25], [u[0] * .25 + v[0] * .75, u[1] * .25 + v[1] * .75]); } q.push(p[p.length - 1]); p = q; } return p; };
const resample = (p, step) => { const out = [p[0]]; let acc = 0; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); acc += d; if (acc >= step || i === p.length - 1) { out.push(p[i]); acc = 0; } } return out; };
/** lay a polyline [m, n, h] into rasters: flatten weight W toward H within `flat` m, dirt C within `dirt` m */
function lay(line, W, H, C, flat, dirt, best) {
  for (let i = 0; i < line.length - 1; i++) {
    const [x0, y0, h0] = line[i], [x1, y1, h1] = line[i + 1];
    for (let cj = Math.max(0, Math.floor((Math.min(y0, y1) - flat - 4) / RS)); cj <= Math.min(RN - 1, Math.ceil((Math.max(y0, y1) + flat + 4) / RS)); cj++)
      for (let ci = Math.max(0, Math.floor((Math.min(x0, x1) - flat - 4) / RS)); ci <= Math.min(RN - 1, Math.ceil((Math.max(x0, x1) + flat + 4) / RS)); ci++) {
        const [d, t] = segD(ci * RS, cj * RS, x0, y0, x1, y1), k = cj * RN + ci;
        if (d < flat + 4 && d < best[k]) { best[k] = d; H[k] = h0 + (h1 - h0) * t; W[k] = sstep(flat, flat * .45, d); }
        if (C) C[k] = Math.max(C[k], sstep(dirt, dirt * .45, d));
      }
  }
}
export const roads = [];   // each { id, pts: [[m, n, h], ...] every 6 m }
export let creekLine = [], railLine = [];
let planned = false;
/** the boot's planning: the creek's level (always downhill), the pads, the roads routed and laid, the rail bed */
export function planBasin() {
  if (planned) return; planned = true;
  // the creek: its level the land's smoothed (over 17 of its points, some 40 m apart), never above the land its line
  // crosses, and forced downhill; then its distance raster. (Smoothed alone, the plateau it leaves below the Notch held
  // its level up 300 m out over the lowland: a channel on a dyke 16 m high with water along its top, walling off the
  // cove there)
  const cl = resample(chaikin(CREEK, 2), 5).map(p => [p[0], p[1], baseH(p[0], p[1])]);
  for (let i = 0; i < cl.length; i++) { let s = 0, w = 0; for (let k = -8; k <= 8; k++) { const q = cl[clamp(i + k, 0, cl.length - 1)]; s += q[2]; w++; } cl[i][3] = Math.min(s / w - 2.5, cl[i][2]); }
  for (let i = 1; i < cl.length; i++) cl[i][3] = Math.min(cl[i][3], cl[i - 1][3] - .02);
  creekLine = cl.map(p => [p[0], p[1], p[3]]);
  CRD.fill(1e4);
  for (let i = 0; i < creekLine.length - 1; i++) {
    const [x0, y0, h0] = creekLine[i], [x1, y1, h1] = creekLine[i + 1], R = 84;
    for (let cj = Math.max(0, Math.floor((Math.min(y0, y1) - R) / RS)); cj <= Math.min(RN - 1, Math.ceil((Math.max(y0, y1) + R) / RS)); cj++)
      for (let ci = Math.max(0, Math.floor((Math.min(x0, x1) - R) / RS)); ci <= Math.min(RN - 1, Math.ceil((Math.max(x0, x1) + R) / RS)); ci++) {
        const [d, t] = segD(ci * RS, cj * RS, x0, y0, x1, y1), k = cj * RN + ci; if (d < CRD[k]) { CRD[k] = d; CRH[k] = h0 + (h1 - h0) * t; }
      }
  }
  // the Notch's floor: the land at its mouth
  NOTCH_FLOOR = baseH(NOTCH.mouth[0], NOTCH.mouth[1]) + .5;
  { let lo = 1e9; for (let t = 0; t <= 1; t += .05) lo = Math.min(lo, baseH(800 + 210 * t, 1150 - 75 * t)); DRAW_FLOOR = lo - 9; }
  // the pads: each place flat at its own height within r, easing out over 30 m
  for (const [id, p] of Object.entries(PLACES)) {
    if (!p.r) continue; const [pm, pn] = p.at; p.h = baseH(pm, pn);
    if (id === 'camp') p.h = Math.max(p.h, rs(CRH, pm, pn) + 2.2);
    for (let cj = Math.max(0, Math.floor((pn - p.r - 36) / RS)); cj <= Math.min(RN - 1, Math.ceil((pn + p.r + 36) / RS)); cj++)
      for (let ci = Math.max(0, Math.floor((pm - p.r - 36) / RS)); ci <= Math.min(RN - 1, Math.ceil((pm + p.r + 36) / RS)); ci++) {
        const d = Math.hypot(ci * RS - pm, cj * RS - pn), k = cj * RN + ci, w = sstep(p.r + 30, p.r, d);
        if (w > PW[k]) { PW[k] = w; PH[k] = p.h; }
      }
  }
  // the roads, routed over the land with the creek and pads in it
  const G = 128, S = HM / G, NH = new Float32Array(G * G), WET = new Float32Array(G * G);
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const m = i * S, n = j * S; NH[j * G + i] = height(m * M, n * M) / M; WET[j * G + i] = rs(CRD, m, n) < 10 && Math.hypot(m - 930, n - 820) > 30 ? 1 : 0; }   // (water costs: the roads cross only at the ford)
  const best = new Float32Array(NR).fill(1e9);
  for (const R of ROADS) {
    let p = [];
    for (let w = 0; w < R.pts.length - 1; w++) { const seg = route(at(R.pts[w]), at(R.pts[w + 1]), NH, WET); p = p.concat(w ? seg.slice(1) : seg); }
    p = resample(chaikin(p, 3), 6);
    const raw = p.map(q => height(q[0] * M, q[1] * M) / M), line = p.map((q, i) => { let s = 0, w = 0; for (let k = -5; k <= 5; k++) { s += raw[clamp(i + k, 0, raw.length - 1)]; w++; } return [q[0], q[1], s / w]; });
    // (where it crosses the creek the road comes up to the water, never under it, and climbs no steeper than 1 in 4
    //  either side: the road's smoothing follows the land, which by the water can lie under its level)
    for (const q of line) { if (rs(CRD, q[0], q[1]) < 8) q[2] = Math.max(q[2], rs(CRH, q[0], q[1]) + .3); }
    for (let i = 1; i < line.length; i++) line[i][2] = Math.max(line[i][2], line[i - 1][2] - Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]) * .25);
    for (let i = line.length - 2; i >= 0; i--) line[i][2] = Math.max(line[i][2], line[i + 1][2] - Math.hypot(line[i][0] - line[i + 1][0], line[i][1] - line[i + 1][1]) * .25);
    roads.push({ id: R.id, pts: line });
    lay(line, RW, RH, RC, 9, 5, best);
  }
  // the rail bed: a gentle grade on a low bank
  const rl = resample(chaikin(RAIL, 2), 6), rr = rl.map(q => baseH(q[0], q[1]));
  railLine = rl.map((q, i) => { let s = 0, w = 0; for (let k = -14; k <= 14; k++) { s += rr[clamp(i + k, 0, rr.length - 1)]; w++; } return [q[0], q[1], Math.max(s / w, rs(CRH, q[0], q[1]) + 3.2)]; });
  lay(railLine, RLW, RLH, null, 7, 0, new Float32Array(NR).fill(1e9));
}
/** where a place is, in engine units, on the ground: [x, y, z] */
export function placeAt(id, dm = 0, dn = 0) { const p = PLACES[id].at; const x = (p[0] + dm) * M, y = (p[1] + dn) * M; return [x, y, height(x, y)]; }
/** the nearest point on any road to (m, n): { d (metres), road, i } */
export function nearestRoad(m, n) {
  let best = { d: 1e9 };
  for (const r of roads) for (let i = 0; i < r.pts.length - 1; i++) { const a = r.pts[i], b = r.pts[i + 1], [d] = segD(m, n, a[0], a[1], b[0], b[1]); if (d < best.d) best = { d, road: r, i }; }
  return best;
}
/** the rasters read by the dressing (metres): how far the creek is, how much a place's pad, a road's dirt or the rail
 *  bed covers a point (0..1), and the creek's water level there */
export const creekDist = (m, n) => rs(CRD, m, n), creekLevel = (m, n) => rs(CRH, m, n), padW = (m, n) => rs(PW, m, n), roadDirt = (m, n) => rs(RC, m, n), railW = (m, n) => rs(RLW, m, n);
