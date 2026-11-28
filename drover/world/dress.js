// The basin's dressing (P5): every built place made once into one merged mesh whose kinds draw their own grain (TSL:
// siding, board-and-batten, canvas, stone, iron), with fixed colliders where a body would walk into it; the trees and
// boulders streamed round the player as engine shapes (their trunks solid near her); grass and sage tufts round the
// camera that sway in the wind (TSL); and the moving parts (the windmill's wheel) drawn each frame. The method is the
// shooter kit's (kits/3d-shooter.js: STRUCTURES, SCATTER, grass), laid out for this valley (notes/design.md §2).
import { E, M } from '../core.js';
import { height, color, PLACES, NOTCH, HM, SIZE, sstep, creekDist, padW, roadDirt, railW, railLine, roads, creekLine } from './basin.js';
import { BUILDINGS, STREET, LAMPS } from './town.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const N2 = E.noise2, fbm = (x, y, o) => { let v = 0, a = 1, t = 0; for (let k = 0; k < o; k++) { v += a * N2(x, y); t += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 3.7; } return v / t; };
const srgb = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
const K_PLAIN = 0, K_SIDING = 1, K_BATTEN = 2, K_CANVAS = 3, K_STONE = 4, K_IRON = 5;
// the palette (notes/design.md art bible): weathered wood, canvas, adobe stone, bone, rope, iron
const WOOD = '#8a6a48', WOOD_D = '#5e4630', WOOD_L = '#a8865e', GREY = '#8a7e70', CANVAS = '#d8ccb0', CANVAS_D = '#b8a888', STONE = '#9a8a76', BONE = '#ece6d4', ROPE = '#b09a72', IRON = '#3a3634', RUST = '#7a4a32', BARK = '#6a5a4a';

/* ---- the merged mesh: quads, boxes and cylinders in engine units into three's metres (y up) ---- */
function geoKit() {
  const G = { P: [], N: [], C: [], K: [], I: [] }, solids = [], linC = new Map();
  const linOf = h => { let v = linC.get(h); if (!v) { v = E.hex(h).map(c => srgb(c / 255)); linC.set(h, v); } return v; };
  let zLo = 0, zHi = 1;
  const tri = (base, n) => {
    const p = G.P, i = base * 3, e1 = [p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]], e2 = [p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2]];
    const dn = (e1[1] * e2[2] - e1[2] * e2[1]) * n[0] + (e1[2] * e2[0] - e1[0] * e2[2]) * n[2] + (e1[0] * e2[1] - e1[1] * e2[0]) * n[1];
    if (dn > 0) G.I.push(base, base + 1, base + 2, base, base + 2, base + 3); else G.I.push(base, base + 2, base + 1, base, base + 3, base + 2);
  };
  /** a quad: centre c, half-sides u and v, outward normal n (engine units); faces darker toward the foot of their box */
  const quad = (c, u, v, n, color, kind) => {
    const base = G.P.length / 3, col = linOf(color), top = n[2] > .5, bot = n[2] < -.5;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = c[0] + u[0] * a + v[0] * b, y = c[1] + u[1] * a + v[1] * b, z = c[2] + u[2] * a + v[2] * b, k = top ? 1.06 : bot ? .7 : lerp(.74, 1, clamp((z - zLo) / Math.max(1, Math.min(48, zHi - zLo)), 0, 1));
      G.P.push(x / M, z / M, y / M); G.N.push(n[0], n[2], n[1]); G.C.push(col[0] * k, col[1] * k, col[2] * k); G.K.push(kind);
    }
    tri(base, n);
  };
  const quadPts = (p0, p1, p2, p3, n, color, kind) => {
    const base = G.P.length / 3, col = linOf(color);
    for (const q of [p0, p1, p2, p3]) { G.P.push(q[0] / M, q[2] / M, q[1] / M); G.N.push(n[0], n[2], n[1]); G.C.push(col[0], col[1], col[2]); G.K.push(kind); }
    tri(base, n);
  };
  /** a box: its centre and three half-axes (engine units): any way it turns or tilts */
  const boxAx = (c, a, b, h, color, kind) => {
    const ez = Math.abs(a[2]) + Math.abs(b[2]) + Math.abs(h[2]); zLo = c[2] - ez; zHi = c[2] + ez;
    for (const [X, Y, Z] of [[a, b, h], [b, h, a], [h, a, b]]) { const l = Math.hypot(X[0], X[1], X[2]) || 1; for (const s of [1, -1]) quad([c[0] + X[0] * s, c[1] + X[1] * s, c[2] + X[2] * s], Y, Z, [X[0] / l * s, X[1] / l * s, X[2] / l * s], color, kind); }
  };
  /** a cylinder from c0 to c1, radius r, seg sides, capped */
  const cylAx = (c0, c1, r, seg, color, kind) => {
    const d = [c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]], L = Math.hypot(...d) || 1, f = d.map(v => v / L);
    const p = Math.abs(f[2]) < .9 ? [-f[1], f[0], 0] : [1, 0, 0], pl = Math.hypot(...p), u = p.map(v => v / pl), w = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]];
    zLo = Math.min(c0[2], c1[2]) - r; zHi = Math.max(c0[2], c1[2]) + r;
    const at = (k, e) => { const a = k / seg * TAU, cs = Math.cos(a) * r, sn = Math.sin(a) * r, o = e ? c1 : c0; return [o[0] + u[0] * cs + w[0] * sn, o[1] + u[1] * cs + w[1] * sn, o[2] + u[2] * cs + w[2] * sn]; };
    for (let k = 0; k < seg; k++) {
      const a = (k + .5) / seg * TAU, n = [u[0] * Math.cos(a) + w[0] * Math.sin(a), u[1] * Math.cos(a) + w[1] * Math.sin(a), u[2] * Math.cos(a) + w[2] * Math.sin(a)];
      const p0 = at(k, 0), p1 = at(k + 1, 0), p2 = at(k + 1, 1), c = [(p0[0] + p2[0]) / 2, (p0[1] + p2[1]) / 2, (p0[2] + p2[2]) / 2];
      quad(c, [(p1[0] - p0[0]) / 2, (p1[1] - p0[1]) / 2, (p1[2] - p0[2]) / 2], [d[0] / 2, d[1] / 2, d[2] / 2], n, color, kind);
    }
    for (const e of [0, 1]) for (let k = 0; k < seg; k += 2) { const o = e ? c1 : c0; quadPts(o, at(k, e), at(k + 1, e), at(k + 2, e), e ? f : f.map(v => -v), color, kind); }
  };
  /* ---- a place's frame: local metres (east, south, up) turned by yaw, the ground under each piece ---- */
  const frame = (m, n, yaw = 0, z = null) => ({ x: m * M, y: n * M, z: z ?? height(m * M, n * M), yaw, c: Math.cos(yaw), s: Math.sin(yaw) });
  const atP = (P, lx, ly) => [P.x + (lx * P.c - ly * P.s) * M, P.y + (lx * P.s + ly * P.c) * M];
  /** a box: centre (lx, ly) metres, foot lz above the frame (ground: on the ground under it), w x d x h metres, turned
   *  lyaw; solid: a fixed block too (true, or a height in metres) */
  const B = (P, lx, ly, lz, w, d, h, lyaw, color, kind = K_PLAIN, solid = false, ground = false) => {
    const [x, y] = atP(P, lx, ly), a = P.yaw + lyaw, c = Math.cos(a), s = Math.sin(a), z0 = (ground ? height(x, y) : P.z) + lz * M;
    boxAx([x, y, z0 + h * M / 2], [c * w * M / 2, s * w * M / 2, 0], [-s * d * M / 2, c * d * M / 2, 0], [0, 0, h * M / 2], color, kind);
    if (solid) solids.push({ x, y, z: z0, w: w * M, d: d * M, h: (solid === true ? h : solid) * M, yaw: a });
  };
  /** a beam between two local points (metres, z up from the frame) */
  const beam = (P, a, b, w, t, color, kind = K_PLAIN, up = [0, 0, 1]) => {
    const pa = [...atP(P, a[0], a[1]), P.z + a[2] * M], pb = [...atP(P, b[0], b[1]), P.z + b[2] * M], c = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, (pa[2] + pb[2]) / 2];
    const d = [(pb[0] - pa[0]) / 2, (pb[1] - pa[1]) / 2, (pb[2] - pa[2]) / 2], L = Math.hypot(...d) || 1, f = d.map(v => v / L);
    const u0 = [up[0] * P.c - up[1] * P.s, up[0] * P.s + up[1] * P.c, up[2]], dt = u0[0] * f[0] + u0[1] * f[1] + u0[2] * f[2];
    let u = [u0[0] - f[0] * dt, u0[1] - f[1] * dt, u0[2] - f[2] * dt]; const ul = Math.hypot(...u); if (ul < 1e-3) u = [1, 0, 0]; else u = u.map(v => v / ul);
    const s = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]];
    boxAx(c, d, s.map(v => v * w * M / 2), u.map(v => v * t * M / 2), color, kind);
  };
  /** a standing cylinder at (lx, ly), foot lz (ground: its own ground), r and h metres */
  const CYL = (P, lx, ly, lz, r, h, color, kind = K_PLAIN, seg = 10, solid = false, ground = false) => {
    const [x, y] = atP(P, lx, ly), z0 = (ground ? height(x, y) : P.z) + lz * M; cylAx([x, y, z0], [x, y, z0 + h * M], r * M, seg, color, kind);
    if (solid) solids.push({ x, y, z: z0, r: r * M, h: h * M });
  };
  /** a log or pole between two local points (metres) */
  const pole = (P, a, b, r, color, kind = K_PLAIN, seg = 6) => cylAx([...atP(P, a[0], a[1]), P.z + a[2] * M], [...atP(P, b[0], b[1]), P.z + b[2] * M], r * M, seg, color, kind);
  return { G, solids, quad, quadPts, boxAx, cylAx, frame, atP, B, beam, CYL, pole };
}

/* ---- the pieces ---- */
/** a plank building of one room: w x d metres, h to the eaves, a gable roof along x, the door on the front (-y side) */
function cabin(k, P, lx, ly, w, d, h, o = {}) {
  const { B, beam } = k, t = .15, wall = o.wall || WOOD, roof = o.roof || WOOD_D, kind = o.batten ? K_BATTEN : K_SIDING, ridge = o.ridge ?? .9;
  B(P, lx, ly, -.4, w + .4, d + .4, .55, 0, STONE, K_STONE);   // the footing
  const x0 = lx - w / 2, x1 = lx + w / 2, y0 = ly - d / 2, y1 = ly + d / 2, door = o.door ?? lx;
  // the front with its door, the back, the ends (with the gable)
  B(P, (x0 + door - .55) / 2, y0, 0, door - .55 - x0, t, h, 0, wall, kind, true); B(P, (door + .55 + x1) / 2, y0, 0, x1 - door - .55, t, h, 0, wall, kind, true);
  B(P, door, y0, 2.1, 1.1, t, h - 2.1, 0, wall, kind); B(P, door, y0 - .02, 0, 1.0, .06, 2.05, 0, o.ruin ? wall : WOOD_D, K_BATTEN);
  B(P, lx, y1, 0, w, t, h * (o.ruin ? .55 : 1), 0, wall, kind, true);
  for (const xx of [x0, x1]) { B(P, xx, ly, 0, t, d, h * (o.ruin ? .7 : 1), 0, wall, kind, true); if (!o.ruin) for (let i = 0; i < 4; i++) B(P, xx, ly, h + ridge * i / 4, t, d * (1 - (i + .5) / 4), ridge / 4, 0, wall, kind); }   // (the gable, stepped)
  if (!o.ruin) {
    for (const sd of [-1, 1]) beam(P, [lx, ly + sd * (d / 2 + .35), h - .12], [lx, ly, h + ridge + .05], w + .6, .09, roof, K_SIDING);   // (the two pitches)
    if (o.chimney) B(P, x1 - .6, ly + d / 4, 0, .8, .8, h + ridge + .8, 0, STONE, K_STONE, true);
  }
  if (o.porch) { B(P, lx, y0 - .9, 0, w, 1.8, .22, 0, WOOD_L, K_SIDING); for (const xx of [x0 + .15, x1 - .15]) B(P, xx, y0 - 1.7, 0, .14, .14, h - .2, 0, WOOD_D); B(P, lx, y0 - .95, h - .25, w + .2, 2.1, .1, 0, roof, K_SIDING); }
  if (o.window) for (const xx of [x0 + w * .22, x1 - w * .22]) if (Math.abs(xx - door) > 1) B(P, xx, y0 - .04, 1.1, .8, .05, .7, 0, '#2a2420');
}
/** a rail fence along local points (metres), posts every ~3 m, two rails (or one rope); gap: leave segment i open */
function fenceLine(k, P, pts, o = {}) {
  // posts every ~3 m on the ground; the rails (or the rope) run post to post, so they follow the ground and sit on the
  // posts; the gap (o.gap: a segment's index) is a gate's opening in that segment's middle, not the whole side
  const hs = o.rope ? [.95] : [.55, 1.05], col = o.color || WOOD;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3)), at = [];
    for (let j = 0; j <= n; j++) { const t = j / n, [wx, wy] = k.atP(P, lerp(a[0], b[0], t), lerp(a[1], b[1], t)), z = height(wx, wy); at.push([wx, wy, z]); if (j || !i) k.boxAx([wx, wy, z + .55 * M], [.09 * M, 0, 0], [0, .09 * M, 0], [0, 0, .7 * M], col, K_PLAIN); }
    for (let j = 0; j < n; j++) {
      if (o.gap === i && Math.abs(j + .5 - n / 2) < Math.max(.5, 2 / (L / n))) continue;   // (the gate: about four metres open in the middle)
      const [ax, ay, az] = at[j], [bx, by, bz] = at[j + 1], l = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / l, uy = (by - ay) / l;
      for (const h of hs) { const za = az + h * M, zb = bz + h * M, w = (o.rope ? .025 : .06) * M;
        k.boxAx([(ax + bx) / 2, (ay + by) / 2, (za + zb) / 2], [(bx - ax) / 2, (by - ay) / 2, (zb - za) / 2], [-uy * w, ux * w, 0], [0, 0, (o.rope ? .025 : .1) * M], o.rope ? ROPE : col, K_PLAIN); }
    }
  }
}

/* ---- the places (notes/design.md §2): each builds into the kit ---- */
function buildCamp(k) {
  const [cm, cn] = PLACES.camp.at, P = k.frame(cm, cn, 0), { B, CYL, beam, pole } = k;
  // the chuck wagon (east of the fire, its tail to it): the box on four wheels, the canvas over its bows, the chuck box
  const W = k.frame(cm + 7, cn - 5, Math.PI, P.z);
  B(W, 0, 0, .85, 3.4, 1.45, .6, 0, WOOD, K_SIDING, 1.7); B(W, 0, 0, .7, 3.6, 1.3, .15, 0, WOOD_D);
  for (let i = 0; i < 7; i++) { const a0 = -1.45 + i * 2.9 / 7, a1 = a0 + 2.9 / 7, am = (a0 + a1) / 2, p0 = [0, Math.sin(a0) * .8, 1.45 + Math.cos(a0) * .95], p1 = [0, Math.sin(a1) * .8, 1.45 + Math.cos(a1) * .95];
    beam(W, p0, p1, 3.1, .04, CANVAS, K_CANVAS, [0, Math.sin(am), Math.cos(am)]); }   // (the cover over its bows)
  for (const x of [-1.55, 1.55]) for (let i = 0; i < 7; i++) { const a0 = -1.45 + i * 2.9 / 7, a1 = a0 + 2.9 / 7; beam(W, [x, Math.sin(a0) * .8, 1.45 + Math.cos(a0) * .95], [x, Math.sin(a1) * .8, 1.45 + Math.cos(a1) * .95], .07, .07, CANVAS_D); }
  for (const [x, r] of [[1.15, .5], [-1.2, .65]]) for (const sd of [-1, 1]) { const [wx, wy] = k.atP(W, x, sd * .82); k.cylAx([wx - W.s * sd * .06 * M, wy + W.c * sd * .06 * M, W.z + r * M], [wx + W.s * sd * .06 * M, wy - W.c * sd * .06 * M, W.z + r * M], r * M, 12, WOOD_D, K_PLAIN); }
  B(W, -1.95, 0, .75, .5, 1.3, 1.05, 0, WOOD_L, K_SIDING); beam(W, [1.7, 0, .7], [3.6, 0, .45], .1, .1, WOOD_D);
  // three tents, the bedroll, the fire ring with its tripod and pot, the chopping block and the woodpile
  for (const [dx, dy] of [[-16, -14], [-20, 4], [14, -16]]) { const a = Math.atan2(-dy, -dx), T = k.frame(cm + dx, cn + dy, a, height((cm + dx) * M, (cn + dy) * M));   // (each tent's open end toward the fire)
    for (const sd of [-1, 1]) beam(T, [-1.3, sd * .6, .9], [1.3, sd * .6, .9], 2.15, .05, sd < 0 ? CANVAS : CANVAS_D, K_CANVAS, [0, sd * .83, .55]);   // (the two sides in two tones: the ridge reads)
    pole(T, [-1.35, 0, 0], [-1.35, 0, 1.8], .06, WOOD_D); pole(T, [1.35, 0, 0], [1.35, 0, 1.8], .06, WOOD_D); pole(T, [-1.5, 0, 1.8], [1.5, 0, 1.8], .07, WOOD_D);
    for (let i = 0; i < 3; i++) { const z = .2 + i * .5, w = 1.15 * (1 - z / 1.85); beam(T, [1.33, -w, z], [1.33, w, z], .5, .03, i ? '#3a3026' : '#2a221c', K_CANVAS, [1, 0, 0]); }   // (the open end: the dark inside, stepping in to the ridge)
    for (const [ex, sx] of [[-1.35, -1], [1.35, 1]]) { pole(T, [ex, 0, 1.8], [ex + sx * 1.6, 0, 0], .025, ROPE); B(T, ex + sx * 1.6, 0, -.05, .12, .12, .3, 0, WOOD_D); }   // (guy ropes to their pegs)
    k.solids.push({ x: T.x, y: T.y, z: T.z, w: 2.8 * M, d: 2.2 * M, h: 1.6 * M, yaw: a }); }
  for (const [dx, dy] of [[-3.2, 2.6], [2.9, 3.1]]) { const a = Math.atan2(-dy, -dx) + Math.PI / 2, L = k.frame(cm + dx, cn + dy, a, height((cm + dx) * M, (cn + dy) * M)); k.beam(L, [-.85, 0, .22], [.85, 0, .22], .42, .42, BARK); }   // (two logs to sit on by the fire)
  const Bd = k.frame(cm - 7, cn + 5, .3, height((cm - 7) * M, (cn + 5) * M)); B(Bd, 0, 0, 0, 2, .8, .14, 0, '#7a3a2a', K_CANVAS); B(Bd, -.8, 0, .14, .45, .7, .14, 0, CANVAS, K_CANVAS);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; CYL(P, Math.cos(a) * .55, Math.sin(a) * .55, -.05, .14, .2, '#7a7068', K_STONE, 6); }
  for (const a of [0, 2.1, 4.2]) pole(P, [Math.cos(a) * .7, Math.sin(a) * .7, 0], [0, 0, 1.45], .03, IRON, K_IRON);
  CYL(P, 0, 0, .5, .24, .3, IRON, K_IRON, 10); pole(P, [0, 0, 1.45], [0, 0, .8], .01, IRON, K_IRON);
  const Bl = k.frame(cm + 9, cn + 7, 0, height((cm + 9) * M, (cn + 7) * M)); CYL(Bl, 0, 0, 0, .36, .5, '#7a5a3a', K_PLAIN, 10, true);
  for (let i = 0; i < 7; i++) pole(Bl, [.9 + (i % 4) * .02, -.55 + (i % 4) * .36, .12 + Math.floor(i / 4) * .26], [1.9, -.55 + (i % 4) * .36, .12 + Math.floor(i / 4) * .26], .12, '#8a6a46', K_PLAIN, 7);
  // the hitching line and the rope corral (the remuda's, empty: the horses are stolen)
  const [lm, ln] = [cm - 10, cn - 6]; fenceLine(k, k.frame(lm, ln, 0), [[-3.7, 0], [3.7, 0]], { rope: true });
  fenceLine(k, k.frame(cm - 12, cn + 15, 0), Array.from({ length: 11 }, (_, i) => [Math.cos(i / 10 * TAU) * 9, Math.sin(i / 10 * TAU) * 7]), { rope: true, gap: 2 });
}
// the fronts' paint (notes/design.md §10: faded red, blue-grey, cream, ochre) and their tops: square or stepped
const PAINT = { store: ['#c8b48a', 'step'], gunsmith: ['#5a7a8a', 'square'], saloon: ['#a0523c', 'step'], barber: ['#d8d0c0', 'square'], marshal: ['#8a7a62', 'square'], butcher: ['#a0523c', 'square'],
  doc: ['#5a7a8a', 'step'], livery: ['#7a5236', 'barn'], laundry: ['#c8b48a', 'square'], school: ['#a0523c', 'step'], depot: ['#c8a060', 'square'] };
function buildTown(k) {
  const { B, CYL, beam } = k, y0 = STREET.y;
  // the buildings: body, roof, the false front with its top, cornice and painted sign board, the porch on its posts over
  // the boardwalk, the door and the window panes (lit at night by town.js), in the merged mesh (lit, never ink-black)
  for (const b of BUILDINGS) {
    const s = b.side === 'n' ? 1 : -1, P = k.frame(b.x, b.y, 0), W = b.w, D = b.d, H = b.h, fy = s * D / 2, paint = (PAINT[b.id] || [b.c[0], 'square']), front = paint[0], wall = E.shade(front, -.12), trim = b.c[1];
    B(P, 0, 0, -.3, W + .2, D + .2, .35, 0, STONE, K_STONE);
    B(P, 0, 0, 0, W, D, H * .74, 0, b.home ? b.c[0] : wall, b.home ? K_SIDING : K_BATTEN);   /* (its colliders: town.js blockTown) */
    if (b.home || paint[1] === 'barn') { const rh = b.home ? 1.6 : 2.4; for (const sd of [-1, 1]) beam(P, [0, sd * (D / 2 + .3), H * .74 - .1], [0, 0, H * .74 + rh], W + .5, .14, '#5a4636', K_SIDING); for (const xx of [-W / 2, W / 2]) for (let i = 0; i < 4; i++) B(P, xx, 0, H * .74 + rh * i / 4, .12, D * (1 - (i + .5) / 4), rh / 4, 0, b.home ? b.c[0] : wall, K_SIDING); }
    else B(P, 0, 0, H * .74, W + .3, D + .3, .22, 0, '#5a4636', K_SIDING);
    if (b.home) { B(P, 0, fy + s * .04, 0, 1.0, .1, 2.05, 0, '#3e3024', K_BATTEN); for (const wx of [-W * .28, W * .28]) B(P, wx, fy + s * .04, 1.1, .9, .08, .8, 0, '#2a2e32'); continue; }
    // the false front and its top
    B(P, 0, fy + s * .15, 0, W, .3, H, 0, front, K_SIDING);
    if (paint[1] === 'step') { B(P, 0, fy + s * .15, H, W * .6, .3, .9, 0, front, K_SIDING); B(P, 0, fy + s * .15, H + .9, W * .3, .3, .6, 0, front, K_SIDING); B(P, 0, fy + s * .32, H + 1.5, W * .34, .14, .14, 0, trim); }
    B(P, 0, fy + s * .32, H - .45, W + .2, .24, .32, 0, trim); B(P, 0, fy + s * .32, H * .55, W * .8, .14, 1.15, 0, trim, K_SIDING); B(P, 0, fy + s * .36, H * .55 + .2, W * .72, .1, .75, 0, E.shade(front, -.35), K_PLAIN);   // (cornice; the sign board and its painted field)
    // porch, posts, boardwalk, door, panes
    B(P, 0, fy + s * 1.45, 3.3, W, 2.7, .18, 0, '#6a5440', K_SIDING); for (const px of [-W / 2 + .3, W / 2 - .3]) B(P, px, fy + s * 2.5, 0, .2, .2, 3.3, 0, '#5a4636');
    B(P, 0, fy + s * 1.45, 0, W, 2.7, .32, 0, '#8a7050', K_SIDING);
    B(P, b.door[0] - b.x, fy + s * .32, .3, 1.3, .12, 2.3, 0, '#3e3024', K_BATTEN);
    for (const wx of [-W * .3, W * .3]) B(P, wx, fy + s * .32, 1.2, 1.3, .1, 1.2, 0, '#2a2e32');
  }
  // the street lamps' posts (their globes are lit at night by town.js)
  for (const [x, y] of LAMPS) { const P = k.frame(x, y, 0); CYL(P, 0, 0, 0, .09, 3.2, '#3a3028', K_IRON, 6, true); B(P, 0, 0, 3.15, .5, .5, .1, 0, '#3a3028', K_IRON); }
  // hitching rails and troughs before the saloon, the store and the livery; barrels and crates on the boardwalks
  for (const id of ['saloon', 'store', 'livery', 'marshal']) { const b = BUILDINGS.find(q => q.id === id), s = b.side === 'n' ? -1 : 1, yy = b.door[1] - s * 3.2;   // (in the street before the door)
    const P = k.frame(b.door[0] + 3.5, yy, 0); B(P, -1.6, 0, 0, .16, .16, 1.1, 0, WOOD_D); B(P, 1.6, 0, 0, .16, .16, 1.1, 0, WOOD_D); B(P, 0, 0, .98, 3.6, .12, .12, 0, WOOD);
    k.solids.push({ x: P.x, y: P.y, z: P.z, w: 3.4 * M, d: .3 * M, h: 1.1 * M, yaw: 0 });
    if (id !== 'marshal') { const T = k.frame(b.door[0] - 3.5, yy, 0); B(T, 0, 0, 0, 2.2, .7, .6, 0, WOOD_D, K_SIDING, true); B(T, 0, 0, .52, 2.0, .5, .04, 0, '#4a6a7a'); } }
  // the depot's platform along the spur
  const dp = BUILDINGS.find(q => q.id === 'depot'); if (dp) { const P = k.frame(dp.x, dp.y + dp.d / 2 + 3.2, 0); B(P, 0, 0, 0, dp.w + 6, 3.4, .5, 0, WOOD_L, K_SIDING, .5); }
  // the water tower (on four legs, its tank banded) by the depot
  const Wt = k.frame(1326, 1027, 0);   /* (at the street's east end beside the depot: seen down the street) */ for (const [x, y] of [[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4]]) beam(Wt, [x * 1.15, y * 1.15, 0], [x, y, 6], .22, .22, WOOD_D);
  for (const h of [2, 4]) for (const [a, b] of [[[-1.4, -1.4], [1.4, 1.4]], [[1.4, -1.4], [-1.4, 1.4]]]) beam(Wt, [a[0] * 1.08, a[1] * 1.08, h - 1.6], [b[0] * 1.02, b[1] * 1.02, h], .1, .1, WOOD);
  CYL(Wt, 0, 0, 6, 2.2, 3, WOOD, K_BATTEN, 14); CYL(Wt, 0, 0, 6.6, 2.24, .12, IRON, K_IRON, 14); CYL(Wt, 0, 0, 8.3, 2.24, .12, IRON, K_IRON, 14); k.cylAx([Wt.x, Wt.y, Wt.z + 9 * M], [Wt.x, Wt.y, Wt.z + 10.4 * M], 2.3 * M * .3, 8, WOOD_D, K_SIDING);
  k.solids.push({ x: Wt.x, y: Wt.y, z: Wt.z, w: 3.6 * M, d: 3.6 * M, h: 6 * M, yaw: 0 });
}
function buildRail(k) {
  // the spur: ties every metre, two rails; over the creek a timber trestle (bents down to the bed every 4 m)
  const L = railLine; if (!L.length) return;
  for (let i = 0; i < L.length - 1; i++) {
    const [m0, n0, h0] = L[i], [m1, n1, h1] = L[i + 1], dm = m1 - m0, dn = n1 - n0, len = Math.hypot(dm, dn), f = [dm / len, dn / len], r = [-f[1], f[0]];
    if (m0 < 520 || m1 < 520) continue;   /* (past the hills west of the ford the rails are gone from sight: the bed runs on alone) */
    const ties = Math.round(len / 1.1);
    for (let j = 0; j < ties; j++) { const t = (j + .5) / ties, m = m0 + dm * t, n = n0 + dn * t, z = lerp(h0, h1, t) * M + .1 * M;
      k.boxAx([m * M, n * M, z], [r[0] * 1.2 * M, r[1] * 1.2 * M, 0], [f[0] * .12 * M, f[1] * .12 * M, 0], [0, 0, .07 * M], '#5a4636', K_PLAIN); }
    for (const sd of [-.72, .72]) { const a = [(m0 + r[0] * sd) * M, (n0 + r[1] * sd) * M, h0 * M + .27 * M], b = [(m1 + r[0] * sd) * M, (n1 + r[1] * sd) * M, h1 * M + .27 * M];
      k.boxAx([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2, (b[2] - a[2]) / 2], [r[0] * .045 * M, r[1] * .045 * M, 0], [0, 0, .08 * M], '#4a4644', K_IRON); }
    // a trestle where the land falls away under the bed (the creek)
    const mm = (m0 + m1) / 2, nn = (n0 + n1) / 2, bed = (h0 + h1) / 2 * M, gnd = height(mm * M, nn * M);
    const nb = Math.max(3, Math.ceil(len / 5)); let anyBent = false; void bed; void gnd;
    for (let bi = 0; bi < nb; bi++) { const tt = (bi + .5) / nb;   /* (a bent every five metres or so, down to the ground, wherever the bed stands clear of it there: over the creek and its banks) */
      const bm = m0 + dm * tt, bn = n0 + dn * tt, gz = height(bm * M, bn * M), P = { x: bm * M, y: bn * M, z: gz, yaw: Math.atan2(f[1], f[0]), c: f[0], s: f[1] }, hh = (lerp(h0, h1, tt) * M - gz) / M; if (hh < .35) continue; anyBent = true;
      for (const sd of [-1.3, -.45, .45, 1.3]) k.beam(P, [0, sd * 1.15, -.5], [0, sd, hh], .22, .22, '#5a4636');
      k.beam(P, [0, -1.3, hh * .5], [0, 1.3, hh * .5], .12, .16, '#6a5240'); k.beam(P, [0, -1.25, hh * .15], [0, 1.25, hh * .85], .1, .14, '#6a5240'); k.beam(P, [0, 1.25, hh * .15], [0, -1.25, hh * .85], .1, .14, '#6a5240');
      k.beam(P, [-len / nb / 2, -.9, hh - .05], [len / nb / 2, -.9, hh - .05], .3, .3, '#5a4636'); k.beam(P, [-len / nb / 2, .9, hh - .05], [len / nb / 2, .9, hh - .05], .3, .3, '#5a4636');   // (the stringers under the ties, bent to bent)
    }
  }
}
function buildNotch(k) {
  // Gallows Notch: the rustlers' corral at the canyon's head with the remuda in it (P6), two plank shacks on the
  // north wall, a lookout on the rim above the mouth, a fire ring
  const [am, an] = NOTCH.mouth, [bm, bn] = NOTCH.end, yaw = Math.atan2(bn - an, bm - am), along = (u, v) => [am + Math.cos(yaw) * u - Math.sin(yaw) * v, an + Math.sin(yaw) * u + Math.cos(yaw) * v];
  const S = (u, v, a = 0) => { const [m, n] = along(u, v); return k.frame(m, n, yaw + a); };
  cabin(k, S(70, -12), 0, 0, 5, 4, 2.4, { batten: true, door: 0, window: true });
  cabin(k, S(92, -11), 0, 0, 4, 3.5, 2.2, { batten: true, door: 0, wall: '#7a5e40' });
  const C = S(132, 4); fenceLine(k, C, Array.from({ length: 13 }, (_, i) => [Math.cos(i / 12 * TAU) * 13, Math.sin(i / 12 * TAU) * 10]), { gap: 6 });
  const F = S(80, 6); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.CYL(F, Math.cos(a) * .6, Math.sin(a) * .6, -.05, .15, .22, '#6a6058', K_STONE, 6); }
  for (const [u, v] of [[60, 8], [64, 9], [100, 13]]) { const P = S(u, v); k.B(P, 0, 0, 0, .9, .9, .9, .3, WOOD, K_SIDING, true); }
  // the lookout: a plank platform on poles at the rim's edge over the mouth, a ladder
  const [lm, ln] = along(18, -30), L = k.frame(lm, ln, yaw); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.pole(L, [x * 1.1, y * 1.1, -.3], [x, y, 3.2], .09, WOOD_D);
  k.B(L, 0, 0, 3.1, 2.6, 2.6, .14, 0, WOOD_L, K_SIDING); for (const [x, y, w, d] of [[0, -1.25, 2.6, .08], [0, 1.25, 2.6, .08], [-1.25, 0, .08, 2.6], [1.25, 0, .08, 2.6]]) k.B(L, x, y, 3.25, w, d, .9, 0, WOOD, K_SIDING);
  k.pole(L, [1.6, -.4, 0], [1.05, -.4, 3.1], .04, WOOD_D); k.pole(L, [1.6, .4, 0], [1.05, .4, 3.1], .04, WOOD_D); for (let i = 1; i < 8; i++) { const t = i / 8; k.pole(L, [1.6 - .55 * t, -.4, 3.1 * t], [1.6 - .55 * t, .4, 3.1 * t], .025, WOOD_D); }
}
function buildLineCamp(k) {
  // Strand's line camp: the company shack with its porch (the strongbox inside the door), a rail fence round the yard
  // with its gate on the road, a water barrel, a lookout post
  const [cm, cn] = PLACES.linecamp.at, P = k.frame(cm, cn, 0);
  cabin(k, P, 0, -4, 7, 5, 2.6, { porch: true, door: 0, window: true, chimney: true });
  k.B(P, 1.1, -7, 0, 1.25, .8, .72, .15, '#7a5a3a', K_PLAIN); for (const bx of [-.42, 0, .42]) k.B(P, 1.1 + bx, -7, 0, .1, .84, .76, .15, '#24201e', K_IRON); k.B(P, 1.1, -7, .72, 1.3, .84, .1, .15, '#5a4630', K_SIDING); k.B(P, 1.1, -7.43, .42, .22, .04, .24, .15, '#b8a060', K_IRON);   /* (the company strongbox on the porch by the door: a wooden chest, three iron bands, a brass lock plate) */
  fenceLine(k, P, [[-16, -16], [16, -16], [16, 14], [-16, 14], [-16, -16]], { gap: 2 });
  k.CYL(P, 4.6, -7.4, 0, .4, 1, WOOD, K_BATTEN, 10, true); k.CYL(P, 4.6, -7.4, .2, .42, .06, IRON, K_IRON, 10); k.CYL(P, 4.6, -7.4, .8, .42, .06, IRON, K_IRON, 10);
  const T = k.frame(cm + 11, cn + 9, .5); for (const [x, y] of [[-.9, -.9], [.9, -.9], [.9, .9], [-.9, .9]]) k.pole(T, [x * 1.05, y * 1.05, 0], [x, y, 4], .1, WOOD_D); k.B(T, 0, 0, 3.9, 2.2, 2.2, .12, 0, WOOD_L, K_SIDING);
  for (const [x, y, w, d] of [[0, -1.05, 2.2, .08], [0, 1.05, 2.2, .08], [-1.05, 0, .08, 2.2], [1.05, 0, .08, 2.2]]) k.B(T, x, y, 4, w, d, .9, 0, WOOD, K_SIDING);
}
function buildWindmill(k) {
  // Pike's Windmill: the derrick on four legs, its platform and tail (the wheel turns: drawn each frame), the tank, the
  // homestead's roofless walls and its stone chimney
  const [cm, cn] = PLACES.windmill.at, P = k.frame(cm, cn, 0), H = 9;
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.beam(P, [x * 1.6, y * 1.6, 0], [x * .35, y * .35, H], .24, .24, WOOD_D);
  for (const h of [2.2, 4.6, 7]) { const w = lerp(1.6, .35, h / H); for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) k.beam(P, [a[0] * w, a[1] * w, h], [b[0] * w, b[1] * w, h], .08, .08, WOOD); }
  k.B(P, 0, 0, H, 1.2, 1.2, .12, 0, WOOD_L); k.pole(P, [0, 0, H + .2], [-2.6, 0, H + .5], .06, IRON, K_IRON); k.B(P, -3.1, 0, H - .1, 1.7, .06, 1.2, 0, '#b0705a', K_IRON);   /* (the tail vane, painted once) */
  k.solids.push({ x: P.x, y: P.y, z: P.z, w: 3.2 * M, d: 3.2 * M, h: 3 * M, yaw: 0 });
  k.CYL(P, 4.5, 3, 0, 1.6, 1.2, WOOD, K_BATTEN, 14, true); k.CYL(P, 4.5, 3, .3, 1.63, .08, IRON, K_IRON, 14); k.CYL(P, 4.5, 3, 1, 1.63, .08, IRON, K_IRON, 14);
  cabin(k, k.frame(cm - 14, cn + 7, .25), 0, 0, 6, 5, 2.8, { ruin: true, chimney: false, door: -1, wall: '#8a7458' });
  k.B(k.frame(cm - 14, cn + 7, .25), 3.2, 1, 0, .9, .9, 3.8, 0, STONE, K_STONE, true);
  { const Rf = k.frame(cm - 14, cn + 7, .25); for (const x of [-2.4, -1.1, .3]) k.beam(Rf, [x, -2.5, 1.7], [x + .2, .1, 3.3], .14, .14, WOOD_D);   // (the broken roof: rafters still leaning on the north wall, a sagging run of boards)
    k.beam(Rf, [-2.9, -1.3, 2.35], [.9, -1.2, 2.55], 2.5, .08, '#8a7458', K_SIDING, [0, .55, .83]); k.beam(Rf, [-2.9, .2, 3.25], [.9, .2, 3.3], .16, .16, WOOD_D); }
}
function buildLandmarks(k) {
  // Anvil Butte's caprock: a darker lip of hard rock round the flat top, standing out past the sheer walls
  { const [am, an] = PLACES.anvil.at, NS = 56;
    const edge = a => { let r = 61; for (let i = 0; i < 6; i++) { const m = am + Math.cos(a) * r, n = an + Math.sin(a) * r; r = 61 - (N2(m / 21 + 3, n / 21) - .5) * 14; } return r; };
    const R = Array.from({ length: NS }, (_, i) => edge(i / NS * TAU));
    for (let i = 0; i < NS; i++) { const a0 = i / NS * TAU, a1 = (i + 1) / NS * TAU, r0 = R[i], r1 = R[(i + 1) % NS], am0 = (a0 + a1) / 2, rr = (r0 + r1) / 2;
      const m = am + Math.cos(am0) * (rr - .4), n = an + Math.sin(am0) * (rr - .4), top = height((am + Math.cos(am0) * (rr - 4)) * M, (an + Math.sin(am0) * (rr - 4)) * M);
      const ex = am + Math.cos(a1) * r1 - (am + Math.cos(a0) * r0), ey = an + Math.sin(a1) * r1 - (an + Math.sin(a0) * r0), L = Math.hypot(ex, ey) + .6, u = [ex / (L - .6 || 1), ey / (L - .6 || 1)], o = [Math.cos(am0), Math.sin(am0)];
      k.boxAx([m * M, n * M, top - .9 * M], [u[0] * L / 2 * M, u[1] * L / 2 * M, 0], [o[0] * 2.6 * M, o[1] * 2.6 * M, 0], [0, 0, 1.1 * M], i % 3 ? '#6e4c38' : '#7a563e', K_STONE); }
  }
  // the Sentinel: a dead cottonwood on its rise, bare limbs raised
  { const [m, n] = PLACES.sentinel.at, P = k.frame(m, n, .7), S = 1.7, sc = v => v.map(q => q * S); k.pole(P, [0, 0, -.5], [.35, .2, 11], .72, BARK, K_PLAIN, 9);
    for (const [a0, b0, r0] of [[[.1, .05, 3.2], [2.6, .8, 6.2], .2], [[.15, .08, 4.4], [-1.9, 1.2, 7.6], .18], [[.2, .1, 6.2], [1.1, -1.6, 9.2], .14], [[2.6, .8, 6.2], [3.6, .2, 7.6], .09], [[-1.9, 1.2, 7.6], [-2.4, .4, 8.8], .08], [[.2, .1, 6.4], [-.6, -.3, 8.6], .12]]) k.pole(P, sc(a0), sc(b0), r0 * S, BARK, K_PLAIN, 6);   /* (a big gnarled dead cottonwood, eleven metres) */
    k.solids.push({ x: P.x, y: P.y, z: P.z, r: .75 * M, h: 8 * M }); }
  // Cairn Hill: the cairn (stones stacked smaller up to a post) on the top
  { const [m, n] = PLACES.cairn.at, P = k.frame(m, n, 0); for (let i = 0; i < 7; i++) { const r = .9 - i * .11, z = i * .32; for (let j = 0; j < 5 - Math.floor(i / 2); j++) { const a = j / (5 - Math.floor(i / 2)) * TAU + i; k.CYL(P, Math.cos(a) * r * .8, Math.sin(a) * r * .8, z * 1.3, r * .65, .44, j % 2 ? '#d0c4ae' : '#bcb09a', K_STONE, 7); } }   /* (pale stone against the sky) */
    k.pole(P, [0, 0, 2], [0, 0, 3.4], .06, BARK); k.solids.push({ x: P.x, y: P.y, z: P.z, r: 1.1 * M, h: 2.2 * M }); }
  // Bone Flats: two cattle skeletons and a broken wagon
  { const [m, n] = PLACES.bones.at;
    for (const [dm, dn, a] of [[-6, 4, .4], [9, -7, 2.2], [-4, 14, 1.3], [3, 2.5, 3.6]]) { const P = k.frame(m + dm, n + dn, a), Z = 1.5, q = v => [v[0] * Z, v[1] * Z, v[2] * Z]; k.pole(P, q([-1, 0, .25]), q([1.1, 0, .32]), .1, BONE);   /* (cattle bones, bleached, half again life-size so they read) */
      for (let i = 0; i < 7; i++) { const x = -.8 + i * .25; for (const sd of [-1, 1]) { k.pole(P, q([x, 0, .3]), q([x, sd * .32, .45]), .05, BONE); k.pole(P, q([x, sd * .32, .45]), q([x - .05, sd * .42, .06]), .05, BONE); } }
      k.B(P, 1.45 * Z, 0, .05, .5 * Z, .3 * Z, .26 * Z, .1, BONE); k.B(P, 1.62 * Z, 0, .18, .08, .34, .1, .1, '#3a3430'); for (const sd of [-1, 1]) k.pole(P, q([1.3, sd * .12, .26]), q([1.15, sd * .7, .62]), .04, BONE); }
    const W = k.frame(m + 2, n - 12, -.6); k.B(W, 0, 0, .1, 2.8, 1.3, .45, .12, '#7a6650', K_SIDING); k.B(W, .4, .5, .4, 2.2, .06, .5, -.2, '#6a5642', K_SIDING);
    k.cylAx([...k.atP(W, -1.1, .9), W.z + .2 * M], [...k.atP(W, -1.1, 1), W.z + .2 * M], .62 * M, 10, '#5a4a3a', K_PLAIN); }
  // Bitter Ford: stepping stones and a signpost at the road's edge
  { const [m, n] = PLACES.ford.at, P = k.frame(m, n, 0); for (let i = 0; i < 6; i++) k.CYL(P, -6 + i * 2.3, 6 + (i % 2) * .8, -.6, .45, .7, '#7a7062', K_STONE, 7, false, true);
    const S = k.frame(m - 14, n - 12, .4); k.pole(S, [0, 0, 0], [0, 0, 2.2], .07, WOOD_D); k.B(S, .55, 0, 1.6, 1.1, .06, .32, 0, WOOD_L, K_SIDING); }
}

/* ---- the structures' picture: one merged mesh in one material whose kinds draw their grain (TSL) ---- */
let NOISE = null;
function noiseTex() {
  if (NOISE) return NOISE;
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), img = g.createImageData(S, S);
  const wn = (x, y, per) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), md = a => ((a % per) + per) % per, h = (a, b) => { let t = (md(a) * 374761393 + md(b) * 668265263) | 0; t = (t ^ (t >>> 13)) * 1274126177 | 0; return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
    return lerp(lerp(h(xi, yi), h(xi + 1, yi), su), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), su), sv); };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let v = 0, a = .5, t = 0; for (let o = 0, f = 4; o < 5; o++, f *= 2) { v += a * wn(x / S * f, y / S * f, f); t += a; a *= .5; }
    const i = (y * S + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = clamp((v / t - .5) * 1.7 + .5, 0, 1) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); NOISE = new E.THREE.CanvasTexture(cv); NOISE.wrapS = NOISE.wrapT = E.THREE.RepeatWrapping; NOISE.colorSpace = E.THREE.NoColorSpace;
  return NOISE;
}
function structureMesh(world, G) {
  const T3 = E.THREE, { attribute, positionWorld, normalWorld, texture, vec2, float, fract, sin, step, abs, mix, max, length } = E.TSL, NZ = noiseTex();
  const geo = new T3.BufferGeometry();
  geo.setAttribute('position', new T3.Float32BufferAttribute(G.P, 3)); geo.setAttribute('normal', new T3.Float32BufferAttribute(G.N, 3));
  geo.setAttribute('color', new T3.Float32BufferAttribute(G.C, 3)); geo.setAttribute('kind', new T3.Float32BufferAttribute(G.K, 1)); geo.setIndex(G.I); geo.computeBoundingSphere();
  const kind = attribute('kind', 'float'), wp = positionWorld, side = float(1).sub(abs(normalWorld.y)), tn = vec2(normalWorld.z, normalWorld.x.negate());
  const wu = mix(wp.x, wp.xz.dot(tn.div(max(length(tn), .001))), step(.5, side));
  const n = mix(texture(NZ, wp.xz.mul(.21)).r, texture(NZ, vec2(wu, wp.y).mul(.21)).r, side), fine = texture(NZ, vec2(wu, wp.y).mul(1.9)).r;
  const plain = fine.sub(.5).mul(.16).add(1).mul(n.sub(.5).mul(.2).add(1));
  const siding = step(.08, fract(wp.y.div(.2))).mul(.22).add(.78).mul(fine.sub(.5).mul(.32).add(1)).mul(n.sub(.5).mul(.3).add(1));   // (weathered boards, laid flat)
  const batten = step(.1, fract(wu.div(.28))).mul(.24).add(.76).mul(fine.sub(.5).mul(.3).add(1)).mul(n.sub(.5).mul(.3).add(1));      // (boards on end with battens over the joints)
  const canvas = sin(wu.mul(90)).mul(sin(wp.y.mul(90))).mul(.03).add(.97).mul(n.sub(.5).mul(.24).add(1));
  const stone = n.sub(.5).mul(.5).add(1).mul(fine.sub(.5).mul(.3).add(1));
  const iron = fine.sub(.5).mul(.25).add(1);
  const is = i => max(float(0), float(1).sub(abs(kind.sub(i))));
  const k = is(0).mul(plain).add(is(1).mul(siding)).add(is(2).mul(batten)).add(is(3).mul(canvas)).add(is(4).mul(stone)).add(is(5).mul(iron));
  const mat = new T3.MeshLambertNodeMaterial({ color: '#ffffff' }); mat.colorNode = attribute('color', 'vec3').mul(k);
  const mesh = new T3.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; world.scene.add(mesh);
  return mesh;
}

/* ---- the creek's water: a ribbon at its level along the channel (wider at the ford), its edges under the banks, a
 *      slow shimmer (TSL) ---- */
function waterMesh(world) {
  const T3 = E.THREE, { attribute, positionWorld, sin, uniform, vec3, float } = E.TSL, L = creekLine; if (!L.length) return null;
  const P = [], N = [], I = [], C = [];
  const i0 = L.findIndex(([m, n]) => Math.hypot(m - NOTCH.mouth[0], n - NOTCH.mouth[1]) > 80);   // (the creek rises from a spring below the Notch's mouth: no sheet of water over the canyon floor)
  for (let i = i0; i < L.length; i++) {
    const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dm = b[0] - a[0], dn = b[1] - a[1], l = Math.hypot(dm, dn) || 1, r = [-dn / l, dm / l];
    const [m, n, h] = L[i], ford = Math.hypot(m - 930, n - 820) < 26, half = (ford ? 9 : 5.5) + 1.6;
    for (const sd of [-1, 1]) { P.push((m + r[0] * half * sd), h, (n + r[1] * half * sd)); N.push(0, 1, 0); C.push(sd < 0 ? 0 : 1); }
    if (i > i0) { const k = (i - i0 - 1) * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }   /* (wound to face up: lit from above, by the sun and the sky) */
  }
  const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); geo.setAttribute('across', new T3.Float32BufferAttribute(C, 1)); geo.setIndex(I); geo.computeBoundingSphere();
  const uT = uniform(0), wp = positionWorld, sh = sin(wp.x.mul(.9).add(wp.z.mul(.6)).add(uT.mul(1.3))).mul(sin(wp.x.mul(.37).sub(wp.z.mul(1.1)).sub(uT.mul(.8)))).mul(.06);
  const mat = new T3.MeshLambertNodeMaterial({ color: '#ffffff', transparent: true, depthWrite: false });
  mat.colorNode = vec3(float(.16).add(sh.mul(1.6)), float(.3).add(sh.mul(1.6)), float(.36).add(sh.mul(1.4))); mat.opacityNode = float(.84);   /* (the art bible's creek blue, glinting) */
  const mesh = new T3.Mesh(geo, mat); mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.renderOrder = 1; world.scene.add(mesh);
  return { mesh, uT };
}

/* ---- the scatter: cottonwoods along the creek, junipers on the slopes and hills, boulders on the steep ground, as
 *      engine shapes chunk by chunk round the player; their trunks solid near her ---- */
const CH = 64 * M, TREE_R = 300 * M, ROCK_R = 180 * M, TRUNK_R = 50 * M;
const SCAT = {
  cottonwood: s => ['tree', { params: { h: 52, seed: s }, mats: { l: (s % 3 ? '#c4962e' : '#a8a03a') + ' foliage size=3', b: '#8a7e70 bark' } }],   /* (autumn: yellow, one in three still turning) */
  willow: s => ['tree', { params: { h: 30, seed: s }, mats: { l: '#9a9a48 foliage size=2', b: '#6a5a48 bark' } }],
  juniper: s => ['tree', { params: { h: 24, seed: s }, mats: { l: '#6e7e4a foliage size=3', b: '#6a5644 bark' } }],   /* (a dusty juniper green: the dark one went to ink at range) */
  rock: s => ['rock', { params: { r: 7.5, seed: s }, mats: { s: '#b07450 noise' } }]
};
/** no trees or boulders in a place, its view or the Notch's floor (the dressing stands there) */
function nearPlace(m, n) {
  for (const P of Object.values(PLACES)) if (Math.hypot(m - P.at[0], n - P.at[1]) < Math.max(45, (P.r || 0) + 25)) return true;
  const [am, an] = NOTCH.mouth, [bm, bn] = NOTCH.end, dx = bm - am, dy = bn - an, t = clamp(((m - am) * dx + (n - an) * dy) / (dx * dx + dy * dy), -.3, 1);
  return Math.hypot(m - am - dx * t, n - an - dy * t) < NOTCH.w * .5 + 14;
}
function chunkItems(world, cx, cy, dens) {
  const out = [], r = E.rng(((cx * 73856093) ^ (cy * 19349663) ^ 0x2c1b3c6d) | 0), T = world.terrain, nm = [0, 0, 1];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const x = (cx * 4 + i + .15 + r() * .7) * 16 * M, y = (cy * 4 + j + .15 + r() * .7) * 16 * M, m = x / M, n = y / M, v = r(), s = r(), f = r() * TAU;
    if (m < 60 || n < 60 || m > HM - 60 || n > HM - 60 || padW(m, n) > .05 || roadDirt(m, n) > .05 || railW(m, n) > .1) continue;
    if (Math.abs(n - STREET.y) < 70 && m > STREET.x0 - 60 && m < STREET.x1 + 60) continue;
    const nz = T.normal(x, y, nm)[2], z = T.ground(x, y), cd = creekDist(m, n);
    if (cd < 6 || nearPlace(m, n) || railW(m, n) > .02) continue;   // (nothing grows through the spur's bed or its trestle)
    const wet = sstep(40, 10, cd), hill = sstep(.5, .75, fbm(m / 210 + 31, n / 210 + 7, 2));
    if (nz > .82 && v < (wet * .75 + hill * .22) * dens) {
      const kind = wet > .3 ? (s < .78 ? 'cottonwood' : 'willow') : 'juniper', k = kind === 'cottonwood' ? 2.6 + s * 1.8 : kind === 'willow' ? 1.8 + s : 1.2 + s * .9;
      out.push([kind, 1 + (i + j) % 4, x, y, z - 2, f, k, kind === 'cottonwood' ? 3.2 * k : 2.2 * k]);
    } else if ((nz < .82 && nz > .5 && v > .72) || (v > .985)) out.push(['rock', 2 + (i * 3 + j) % 4, x, y, z - 1.5, f, .9 + s * 2.2, 5 * (.9 + s * 2.2)]);
  }
  return out;
}
/* ---- grass and sage tufts round the camera: 32 m tiles, each one merged mesh from a pool; blades lean with the wind and
 *      bend from her feet (TSL in the vertex stage) ---- */
const GT = 32 * M, GRASS_R = 80 * M, GPOOL = 30, GMAX = 760 * 6 * 3;

/** dress a built world once: the structures (and their colliders), and what each frame keeps round the camera */
export function dressBasin(world, tier, bounds) {
  if (world._dressed) return world._dressed;
  const k = geoKit();
  buildCamp(k); buildTown(k); buildRail(k); buildNotch(k); buildLineCamp(k); buildWindmill(k); buildLandmarks(k);
  structureMesh(world, k.G); const water = waterMesh(world);
  const inB = s => !bounds || (s.x > bounds[0] - 40 * M && s.y > bounds[1] - 40 * M && s.x < bounds[2] + 40 * M && s.y < bounds[3] + 40 * M);
  for (const s of k.solids) if (inB(s)) world.block(s);
  const D = world._dressed = { water, tris: k.G.I.length / 3, placed: new Map(), grass: { pool: [], tiles: new Map(), uT: null, uP: null, frame: 0 }, tier };
  // three cottonwoods at the camp the place is named for (shapes, always there)
  for (const [dm, dn, s] of [[-6, -12, 3.6], [5, 12, 4.2], [-15, -3, 3.9]]) { const x = (PLACES.camp.at[0] + dm) * M, y = (PLACES.camp.at[1] + dn) * M; const [id, o] = SCAT.cottonwood(3); world.shape(id, x, y, height(x, y) - 2, Object.assign({ facing: dm, scale: s, solid: false }, o)); world.block({ x, y, r: 3.4 * s, h: 48 }); }
  // goods about the places (engine shapes, solid): barrels, crates and sacks on the boardwalks and by the wagon, a cart,
  // the rustlers' supplies in the Notch
  const put = (id, m, n, f, sc, mats) => { const x = m * M, y = n * M; world.shape(id, x, y, height(x, y), { facing: f, scale: sc, solid: true, ...(mats ? { mats } : {}) }); };
  const BW = (b, along, out, id, f, sc) => { const s = b.side === 'n' ? 1 : -1; put(id, b.x + along, b.door[1] - s * out, f, sc); };   // (on the boardwalk before a building)
  for (const b of BUILDINGS) {
    if (b.id === 'store') { BW(b, -4.5, -.8, 'barrel', 0, 1); BW(b, -3.6, -1.2, 'barrel', 1, 1); BW(b, 4.2, -1, 'crate', .3, 1); BW(b, 5.1, -.9, 'sack', 0, 1); BW(b, 4.6, -.4, 'sack', 2, .9); }
    if (b.id === 'saloon') { BW(b, -6, -.9, 'barrel', 0, 1); BW(b, 6.2, -.8, 'bench', 0, 1); }
    if (b.id === 'livery') { BW(b, -7, -1.5, 'crate', .5, 1.1); BW(b, 7.5, -1.2, 'barrel', 0, 1); put('cart', b.x + 12.5, b.door[1] + (b.side === 'n' ? 1 : -1) * 3, 1.57, 1.4); }   /* (the cart against the barn's side, off the street: out in the street it read, from afar, as a body lying there) */
    if (b.id === 'gunsmith') BW(b, 3.4, -.9, 'crate', 0, .9);
    if (b.id === 'butcher') { BW(b, 3.8, -1, 'barrel', 0, 1); BW(b, 4.6, -1.1, 'barrel', 2, .9); }
    if (b.id === 'depot') { BW(b, -6, -3.4, 'crate', 0, 1.2); BW(b, -4.6, -3.2, 'crate', .4, 1.2); BW(b, -5.3, -3.3, 'crate', 1, 1.1); BW(b, 5, -3, 'barrel', 0, 1.1); }
  }
  const [cm, cn] = PLACES.camp.at; for (const [dm, dn, id, f] of [[9.5, -3.4, 'barrel', 0], [10.2, -2.6, 'barrel', 1], [9.6, -1.9, 'sack', 0], [4.6, -6.4, 'crate', .4], [-9.6, 3.2, 'sack', 1.3]]) put(id, cm + dm, cn + dn, f, 1);
  { const [am, an] = NOTCH.mouth, [bm, bn] = NOTCH.end, ya = Math.atan2(bn - an, bm - am), at = (u, v) => [am + Math.cos(ya) * u - Math.sin(ya) * v, an + Math.sin(ya) * u + Math.cos(ya) * v];
    for (const [u, v, id] of [[74, -7, 'barrel'], [75, -6.2, 'barrel'], [96, -6.5, 'crate'], [86, 8, 'sack'], [110, 10, 'cart']]) { const [m, n] = at(u, v); put(id, m, n, ya + u, id === 'cart' ? 1.4 : 1); } }
  if (tier.grass > 0) grassMeshes(world, D.grass);
  return D;
}
/** keep the scatter round (x, y) (at most `budget` new chunks a call), trunks solid near it */
function streamScatter(world, D, x, y, budget = 2) {
  const cx0 = Math.floor(x / CH), cy0 = Math.floor(y / CH), R = Math.ceil(TREE_R / CH) + 1, near = [], dens = .4 + .6 * (D.tier.scatter ?? 1);
  for (let cy = cy0 - R; cy <= cy0 + R; cy++) for (let cx = cx0 - R; cx <= cx0 + R; cx++) {
    if (cx < 0 || cy < 0 || cx >= SIZE / CH || cy >= SIZE / CH) continue;
    const d = Math.hypot((cx + .5) * CH - x, (cy + .5) * CH - y); if (d < TREE_R && !D.placed.has(cy * 4096 + cx)) near.push([d, cx, cy]);
  }
  near.sort((a, b) => a[0] - b[0]);
  for (const [, cx, cy] of near.slice(0, budget)) D.placed.set(cy * 4096 + cx, { cx, cy, items: chunkItems(world, cx, cy, dens), shapes: [], blocks: null });
  for (const [key, c] of D.placed) {
    const d = Math.hypot((c.cx + .5) * CH - x, (c.cy + .5) * CH - y);
    if (d > TREE_R + CH) { for (const s of c.shapes) world.remove(s); D.placed.delete(key); continue; }
    const wantRocks = d < ROCK_R;
    if (!c.shapes.length || c.rocks !== wantRocks) {
      for (const s of c.shapes) world.remove(s); c.shapes = [];
      for (const [kind, seed, ix, iy, iz, f, sc] of c.items) if (kind !== 'rock' || wantRocks) { const [id, o] = SCAT[kind](seed); const sh = world.shape(id, ix, iy, iz, Object.assign({ facing: f, scale: sc, solid: false }, o)); if (sh) c.shapes.push(sh); }
      c.rocks = wantRocks;
    }
  }
}
/** the trunks' and boulders' colliders round the riders (each step, from the game's own positions: what blocks a horse
 *  never depends on what was drawn, or when) */
export function streamSolids(world, pts) {
  const D = world._dressed; if (!D) return;
  const S = D.solids || (D.solids = new Map()), dens = .4 + .6 * (D.tier.scatter ?? 1), want = new Set();
  for (const p of pts) { if (!p) continue; const cx0 = Math.floor(p.x / CH), cy0 = Math.floor(p.y / CH), R = Math.ceil(TRUNK_R / CH) + 1;
    for (let cy = cy0 - R; cy <= cy0 + R; cy++) for (let cx = cx0 - R; cx <= cx0 + R; cx++) if (cx >= 0 && cy >= 0 && cx < SIZE / CH && cy < SIZE / CH && Math.hypot((cx + .5) * CH - p.x, (cy + .5) * CH - p.y) < TRUNK_R + CH) want.add(cy * 4096 + cx); }
  for (const key of want) if (!S.has(key)) { const cx = key % 4096, cy = Math.floor(key / 4096), items = (D.placed.get(key) || {}).items || chunkItems(world, cx, cy, dens);
    S.set(key, items.map(([kind, , ix, iy, iz, , sc, tr]) => world.block({ x: ix, y: iy, z: iz, r: tr, h: kind === 'rock' ? 7 * sc : 48 }))); }
  for (const [key, blocks] of S) if (!want.has(key)) { for (const b of blocks) world.remove(b); S.delete(key); }
}
function grassMeshes(world, grass) {
  const T3 = E.THREE, { attribute, positionLocal, vec3, float, sin, uniform, clamp: cl, length, max } = E.TSL;
  grass.uT = uniform(0); grass.uP = uniform(new T3.Vector3(0, -999, 0));
  const tip = attribute('tip', 'float'), p = positionLocal;
  const w = sin(grass.uT.mul(1.7).add(p.x.mul(.29)).add(p.z.mul(.17))).mul(.55).add(sin(grass.uT.mul(3.4).add(p.x.mul(.83)).sub(p.z.mul(.61))).mul(.22)).add(.42);
  const d = p.xz.sub(grass.uP.xz), l = max(length(d), .001), near = cl(float(1).sub(l.div(1.15)), 0, 1).mul(cl(float(1.6).sub(p.y.sub(grass.uP.y).abs()), 0, 1));
  const mat = new T3.MeshLambertNodeMaterial({ color: '#ffffff', side: T3.DoubleSide });
  mat.positionNode = p.add(vec3(w.mul(.12).add(d.x.div(l).mul(near).mul(.42)), near.mul(-.16), w.mul(.06).add(d.y.div(l).mul(near).mul(.42))).mul(tip));
  mat.colorNode = attribute('color', 'vec3');
  const up = new Float32Array(GMAX * 3); for (let i = 0; i < GMAX; i++) up[i * 3 + 1] = 1;
  const normal = new T3.BufferAttribute(up, 3);
  for (let i = 0; i < GPOOL; i++) {
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.BufferAttribute(new Float32Array(GMAX * 3), 3)); geo.setAttribute('normal', normal);
    geo.setAttribute('color', new T3.BufferAttribute(new Float32Array(GMAX * 3), 3)); geo.setAttribute('tip', new T3.BufferAttribute(new Float32Array(GMAX), 1));
    geo.boundingSphere = new T3.Sphere(new T3.Vector3(), 1); geo.setDrawRange(0, 3);
    const m = new T3.Mesh(geo, mat); m.receiveShadow = true; m.visible = i === 0; m.matrixAutoUpdate = false; world.scene.add(m);   // (one shows at the warm-up: its shader is built)
    grass.pool.push({ mesh: m, key: null, used: -1 });
  }
}
/** fill a pooled mesh with tile (tx, ty)'s tufts: golden blades and sage clumps, thinning on roads, pads, the creek's
 *  sand and the steep ground, coloured from the ground under them */
function buildGrass(world, D, slot, tx, ty) {
  const geo = slot.mesh.geometry, P = geo.attributes.position.array, C = geo.attributes.color.array, Tp = geo.attributes.tip.array, T = world.terrain;
  const r = E.rng(((tx * 92837111) ^ (ty * 689287499)) | 0), col = [0, 0, 0], nm = [0, 0, 1], step = 1.2 / Math.sqrt(Math.max(.2, D.tier.grass)); let v = 0;
  const put = (x, y, z, c, kk, t) => { P[v * 3] = x / M; P[v * 3 + 1] = z / M; P[v * 3 + 2] = y / M; C[v * 3] = srgb(clamp(c[0] * kk, 0, 255) / 255); C[v * 3 + 1] = srgb(clamp(c[1] * kk, 0, 255) / 255); C[v * 3 + 2] = srgb(clamp(c[2] * kk, 0, 255) / 255); Tp[v] = t; v++; };
  for (let gy = 0; gy < GT / M / step; gy++) for (let gx = 0; gx < GT / M / step; gx++) {
    const x = tx * GT + (gx + r()) * step * M, y = ty * GT + (gy + r()) * step * M, m = x / M, n = y / M, a = r(), b = r();
    const town = Math.abs(n - STREET.y) < 14 && m > STREET.x0 - 4 && m < STREET.x1 + 4;
    const keep = town ? 0 : (1 - sstep(.05, .5, roadDirt(m, n))) * (1 - .62 * sstep(.3, .8, padW(m, n))) * sstep(4, 9, creekDist(m, n)) * (1 - sstep(.1, .6, railW(m, n))) * sstep(.78, .9, T.normal(x, y, nm)[2]) * (.55 + N2(m / 9, n / 9) * .6);
    if (v > GMAX - 30) continue;
    if (a > keep) {   // (where no grass grows - a yard, a road, the pan - a pebble or a dry stub now and then: the ground is never bare smear)
      if ((town ? b > .1 : b > .3) || T.normal(x, y, nm)[2] < .8) continue;   // (in the street: clods and droppings, fewer)
      const z = T.ground(x, y), sz = (.06 + r() * .12) * M; color(x, y, z, 1, col); const c0 = b < .12 ? [col[0] * .66, col[1] * .62, col[2] * .6] : [col[0] * .8 + 26, col[1] * .76 + 22, col[2] * .72 + 18], q = r() * TAU;
      const base = [0, 1, 2].map(i => [x + Math.cos(q + i * 2.1) * sz, y + Math.sin(q + i * 2.1) * sz]);
      for (let i = 0; i < 3; i++) { const A = base[i], B2 = base[(i + 1) % 3], lit = .8 + .35 * (i / 2); put(B2[0], B2[1], z - .02 * M, c0, lit, 0); put(A[0], A[1], z - .02 * M, c0, lit, 0); put(x, y, z + sz * .8, c0, lit + .1, 0); }   /* (wound to face out and up: lit by the sun, not from inside) */
      continue;
    }
    const z = T.ground(x, y); color(x, y, z, 1, col);
    const sage = N2(m / 14 + 40, n / 14 + 7) > .66 && b < .55, blades = sage ? 10 : 6, hgt = (sage ? .42 : .3 + b * .28) * M, wid = (sage ? .14 : .05) * M;
    const tint = sage ? [138, 154, 110] : [col[0] * 1.08 + 12, col[1] * 1.06 + 10, col[2] * .92 + 4];   // (straw lighter than the ground it grows from)
    for (let kk = 0; kk < blades; kk++) {
      const ang = (kk / blades + b) * TAU, lean = (sage ? .38 : .22 + ((kk * 13) % 7) / 30) * hgt, ca = Math.cos(ang), sa = Math.sin(ang), ox = ca * .06 * M, oy = sa * .06 * M;
      put(x + ox - sa * wid, y + oy + ca * wid, z, tint, .82, 0); put(x + ox + sa * wid, y + oy - ca * wid, z, tint, .82, 0);
      put(x + ox + ca * lean, y + oy + sa * lean, z + hgt * (.85 + ((kk * 37) % 10) / 40), tint, 1.18, 1);
    }
  }
  // the street's wheel ruts: two wagon tracks down Tallow Springs, darker trodden lines a hand wide
  { const x0 = tx * GT / M, x1 = (tx + 1) * GT / M, y0 = ty * GT / M, y1 = (ty + 1) * GT / M, w = .08 * M;
    for (const off of [-3.9, -2.4, 1.4, 2.9]) { const yy = STREET.y + off; if (yy < y0 || yy >= y1) continue;
      for (let m = Math.max(x0, STREET.x0 - 6); m < Math.min(x1, STREET.x1 + 6) && v < GMAX - 12; m += 2) {
        const xa = m * M, xb = (m + 2) * M, ya = (yy + (N2(m / 7, off) - .5) * .5) * M, yb = (yy + (N2((m + 2) / 7, off) - .5) * .5) * M, za = T.ground(xa, ya) + .03 * M, zb = T.ground(xb, yb) + .03 * M;
        color(xa, ya, za, 1, col); const c0 = [col[0] * .84, col[1] * .8, col[2] * .76];   // (wound to face the sky, as the water: lit from above)
        put(xa, ya - w, za, c0, 1, 0); put(xb, yb + w, zb, c0, 1, 0); put(xb, yb - w, zb, c0, 1, 0); put(xa, ya - w, za, c0, 1, 0); put(xa, ya + w, za, c0, 1, 0); put(xb, yb + w, zb, c0, 1, 0);
      } } }
  for (const at of ['position', 'color', 'tip']) { geo.attributes[at].needsUpdate = true; geo.attributes[at].clearUpdateRanges(); geo.attributes[at].addUpdateRange(0, v * (at === 'tip' ? 1 : 3)); }
  geo.setDrawRange(0, v); geo.boundingSphere.center.set((tx + .5) * GT / M, T.ground((tx + .5) * GT, (ty + .5) * GT) / M, (ty + .5) * GT / M); geo.boundingSphere.radius = GT / M * .75 + 8;
  slot.key = tx + ':' + ty;
}
function drawGrass(world, D, x, y, budget = 2) {
  const g = D.grass, f = ++g.frame, R = Math.ceil(GRASS_R / GT), tx0 = Math.floor(x / GT), ty0 = Math.floor(y / GT), want = [];
  for (let ty = ty0 - R; ty <= ty0 + R; ty++) for (let tx = tx0 - R; tx <= tx0 + R; tx++) { const d = Math.hypot((tx + .5) * GT - x, (ty + .5) * GT - y); if (d < GRASS_R) want.push([d, tx, ty]); }
  want.sort((a, b) => a[0] - b[0]);
  for (const [, tx, ty] of want) {
    const key = tx + ':' + ty; let s = g.tiles.get(key);
    if (!s && budget > 0) { s = g.pool.filter(p => p.used < f - 1).sort((a, b) => a.used - b.used)[0]; if (s) { if (s.key) g.tiles.delete(s.key); buildGrass(world, D, s, tx, ty); g.tiles.set(key, s); budget--; } }
    if (s) s.used = f;
  }
  for (const p of g.pool) p.mesh.visible = p.used === f;
}
/** each frame: the scatter and the grass round the camera (cam: the camera's fixed pose; focus: where the player is),
 *  the windmill's wheel turning in the wind */
/** the lamps, fires and lanterns' light: the world's few point lights (world.light hands each out once, for good) are
 *  taken once and lent out each frame to the asks nearest the camera; asks made in a frame are gathered by glow()
 *  and handed out by flush(), called once a frame after everything has asked */
export const lightPool = {
  asks: [], hs: null,
  ask(o) { this.asks.push(o); },
  flush(world, cam) {
    if (!world.light) return; if (!this.hs || this.world !== world) { this.world = world; this.hs = []; for (let i = 0; i < 6; i++) { const h = world.light({ on: false }); if (h && h._L) this.hs.push(h); } }
    const A = cam ? this.asks.sort((a, b) => Math.hypot(a.x - cam.x, a.y - cam.y) - Math.hypot(b.x - cam.x, b.y - cam.y)) : this.asks;
    this.hs.forEach((h, i) => { const o = A[i]; if (o) Object.assign(h, o, { on: true }); else h.on = false; });
    this.asks = [];
  }
};
export function dressFrame(world, cam, focus, t, hour = 12) {
  const D = world._dressed; if (!D || !cam) return;
  const fx = focus ? focus.x : cam.x, fy = focus ? focus.y : cam.y;
  streamScatter(world, D, fx, fy); if (D.water) D.water.uT.value = t;
  if (D.grass.pool.length) { D.grass.uT.value = t; if (focus) D.grass.uP.value.set(focus.x / M, (focus.z ?? height(focus.x, focus.y)) / M, focus.y / M); drawGrass(world, D, cam.x, cam.y); }
  // the lights that burn after dark: the rustlers' fire in the Notch, the lantern on the line camp's porch
  if (hour >= 18.5 || hour < 6) {
    const [am, an] = NOTCH.mouth, [bm, bn] = NOTCH.end, ya = Math.atan2(bn - an, bm - am), fm = am + Math.cos(ya) * 80 - Math.sin(ya) * 6, fn = an + Math.sin(ya) * 80 + Math.cos(ya) * 6;
    for (const [m, n, zz, col, reach, power, fire] of [[fm, fn, 1, '#ff9a4a', 12, 7, true], [PLACES.linecamp.at[0] - 1.4, PLACES.linecamp.at[1] - 8.1, 2.1, '#ffc56a', 12, 8, false]]) {
      const X = m * M, Y = n * M; if (Math.hypot(X - cam.x, Y - cam.y) > 360 * M) continue; const Z = height(X, Y) + zz * M, fl = fire ? Math.sin(t * 13) * .5 + Math.sin(t * 7.7) * .5 : 0;
      world.pen.at(X, Y, Z); if (!fire) world.pen.box(0, 0, -.15 * M, .22 * M, .22 * M, .32 * M, '#ffe0a0'); world.pen.glow(0, 0, 0, fire ? 5 : 4, col); if (fire) world.pen.glow(0, 0, 4, 3, '#ffd27a'); world.pen.at();
      if (Math.hypot(X - cam.x, Y - cam.y) < 160 * M) lightPool.ask({ x: X, y: Y, z: Z + 16, color: col, reach: reach * M, power: power + fl });
    }
  }
  // the windmill's wheel: eighteen vanes on their ring, facing the wind, turning
  const [wm, wn] = PLACES.windmill.at, X = wm * M, Y = wn * M; if (Math.hypot(X - cam.x, Y - cam.y) < 420 * M) {
    const pen = world.pen, z = height(X, Y) + 9.6 * M, spin = t * 1.6;
    pen.at(X + 1.0 * M, Y, z); pen.ball(0, 0, 0, 3.2, 3.2, 3.2, IRON);
    for (let i = 0; i < 12; i++) { const a = spin + i / 12 * TAU, c = Math.cos(a), s = Math.sin(a); pen.bar(0, c * 7, s * 7, 0, c * 31, s * 31, 7, .8, i % 2 ? '#d8ccb4' : '#c4b69c'); }   /* (twelve weathered vanes with the sky between them) */
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b = (i + 1) / 24 * TAU; pen.tube(0, Math.cos(a) * 31, Math.sin(a) * 31, 0, Math.cos(b) * 31, Math.sin(b) * 31, .7, IRON); }
    pen.at();
  }
}
