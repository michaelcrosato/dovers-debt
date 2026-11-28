// Tallow Springs (notes/design.md §2): one street of false fronts running east–west through (1240, 1040) on the
// town's flat pad, the depot by the rail spur's end to the north. The lots are data: each building's footprint, its
// door on the street, the hours it is open and who keeps it; homes behind. The townsfolk's day plans (play/people.js)
// walk between these doors; the shops (S11) open at them. Drawn with the pen here (P4); P5 dresses the street.
import { lightPool } from './dress.js';
import { M } from '../core.js';
import { height } from './basin.js';
export const STREET = { y: 1040, x0: 1150, x1: 1330, half: 9 };   // metres: the street's middle line, its ends, half its width
// id, name line, x, side ('n' north of the street, 's' south; 'back': a home behind), w (along the street), d, h (the false front), open [from, to], colours [wall, trim]
const LOTS = [
  ['store', 'place.store', 1178, 'n', 14, 12, 7.2, [7, 19], ['#9a6e48', '#e8d6b0']],
  ['gunsmith', 'place.gunsmith', 1196, 'n', 10, 10, 6.2, [7, 19], ['#6e5a4a', '#d8c8a8']],
  ['saloon', 'place.saloon', 1218, 'n', 16, 14, 9.5, [10, 25], ['#8a4a36', '#f0d8a0']],
  ['barber', 'place.barber', 1238, 'n', 8, 9, 5.6, [8, 17], ['#7a8a8a', '#f0e8d8']],
  ['marshal', 'place.marshal', 1180, 's', 12, 10, 6.4, [0, 24], ['#7a6a52', '#e8dcc0']],
  ['butcher', 'place.butcher', 1198, 's', 10, 10, 5.6, [6, 18], ['#a06a5a', '#f0e0d0']],
  ['doc', 'place.doc', 1216, 's', 10, 10, 6.2, [8, 18], ['#6a7a8a', '#e8e8e0']],
  ['livery', 'place.livery', 1242, 's', 18, 16, 7.4, [6, 20], ['#7a5a3a', '#d8c098']],
  ['laundry', 'place.laundry', 1266, 's', 9, 9, 5.2, [7, 16], ['#b0a088', '#f0e8d8']],
  ['school', 'place.school', 1290, 's', 12, 10, 6.2, [8, 15], ['#b06a4a', '#f0e0c8']],
  ['depot', 'place.depot', 1300, 'n', 18, 10, 6.4, [6, 20], ['#8a6a3a', '#e8d098']]
];
// the homes behind the street: id, x, y, keeper's household
const HOMES = [['home1', 1176, 1010], ['home2', 1200, 1008], ['home3', 1228, 1006], ['home4', 1188, 1074], ['home5', 1214, 1074], ['home6', 1262, 1078], ['home7', 1282, 1076], ['home8', 1160, 1068]];
/** the buildings: { id, line, x, y (centre, metres), w, d, h, side, door: [x, y] (on the street), open: [from, to], c } */
export const BUILDINGS = LOTS.map(([id, line, x, side, w, d, h, open, c]) => {
  const front = side === 'n' ? STREET.y - STREET.half : STREET.y + STREET.half, y = side === 'n' ? front - d / 2 - 2.6 : front + d / 2 + 2.6;   // (2.6 m of boardwalk in front)
  return { id, line, x, y, w, d, h, side, open, c, door: [x, side === 'n' ? front - 1.2 : front + 1.2] };
}).concat(HOMES.map(([id, x, y]) => ({ id, line: 'place.home', x, y, w: 8, d: 7, h: 4.6, side: y < STREET.y ? 'n' : 's', open: [0, 24], c: ['#8a7a62', '#d8c8a8'], home: true, door: [x, y < STREET.y ? y + 4.2 : y - 4.2] })));
export const byId = Object.fromEntries(BUILDINGS.map(b => [b.id, b]));
/** whether a building is open at hour h (hours past 24: after midnight) */
export function isOpen(b, h) { const [a, z] = b.open; return z > 24 ? h >= a || h < z - 24 : h >= a && h < z; }
/** the street lamps (metres): both sides, every 22 m */
export const LAMPS = []; for (let x = STREET.x0 + 12; x < STREET.x1; x += 22) for (const s of [-1, 1]) LAMPS.push([x, STREET.y + s * (STREET.half - .6)]);
/** lit from dusk to dawn */
export const lampsLit = h => h >= 19.3 || h < 5.6;
const blocked = new WeakSet();
/** the buildings' colliders, once per world (riders and townsfolk walk round them) */
export function blockTown(world) {
  if (blocked.has(world)) return; blocked.add(world);
  for (const b of BUILDINGS) world.block({ x: b.x * M, y: b.y * M, z: height(b.x * M, b.y * M) - 2, w: b.w * M, d: b.d * M, h: (b.h + 1) * M });
}
/** draw the street (pen, engine units): each building a body, a false front with its trim, a door and windows (lit at
 *  night), a porch roof over the boardwalk; hitching rails; the lamps (glowing from dusk); the depot's water tower */
/** the town by night, each frame: the lit window panes and their glow where someone's in, the lamps' globes and the
 *  light they throw round the two nearest the camera (the buildings themselves are world/dress.js's merged mesh) */
export function drawTown(pen, world, hour, cam) {
  const night = lampsLit(hour);
  if (!night) return;
  for (const b of BUILDINGS) {
    const X = b.x * M, Y = b.y * M; if (cam && Math.hypot(X - cam.x, Y - cam.y) > 420 * M) continue;
    if (!(isOpen(b, hour) || b.home)) continue;
    const z = height(X, Y), s = b.side === 'n' ? 1 : -1, W = b.w * M, D = b.d * M, fy = s * (D / 2 + (b.home ? .1 : .4) * M);
    pen.at(X, Y, z);
    for (const wx of [-W * (b.home ? .28 : .3), W * (b.home ? .28 : .3)]) { pen.box(wx, fy, (b.home ? 1.5 : 1.8) * M, (b.home ? .9 : 1.3) * M, .08 * M, (b.home ? .8 : 1.2) * M, '#ffcf7a'); pen.glow(wx, fy + s * .3 * M, 1.8 * M, b.home ? 3 : 4, '#ffc76a'); }
    pen.at();
  }
  for (const [x, y] of LAMPS) { const X = x * M, Y = y * M, z = height(X, Y); pen.at(X, Y, z).box(0, 0, 3.45 * M, .3 * M, .3 * M, .42 * M, '#ffd27a').box(0, 0, 3.72 * M, .38 * M, .38 * M, .08 * M, '#3a3028'); pen.glow(0, 0, 3.45 * M, 3.5, '#ffc060'); pen.at(); }
  // (the two lamps nearest the camera light the boardwalk and street round them: the world's own placeable lights)
  if (cam) { const near = LAMPS.map(([x, y]) => [Math.hypot(x * M - cam.x, y * M - cam.y), x, y]).sort((a, b) => a[0] - b[0]).slice(0, 3); for (const [d, x, y] of near) if (d < 160 * M) lightPool.ask({ x: x * M, y: y * M, z: height(x * M, y * M) + 3.4 * M, color: '#ffbe6a', reach: 11 * M, power: 9 }); }
}
