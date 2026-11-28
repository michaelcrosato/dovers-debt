// The herbs that grow wild (S11, decision 049): mint in the damp along the creek, sage on the dry flats. Jo picks them
// (the pick act) for the satchel; a picked plant grows back the next day. Their places are fixed (the creek's line and
// a hash), the same every time.
import { M } from '../core.js';
import { creekLine, creekDist, padW, roadDirt, PLACES } from './basin.js';
import { hash01 } from '../sim/clock.js';

let PLANTS = null;
/** the plants: [{ id, kind: 'mint' | 'sage', m, n }] (metres) */
export function plants() {
  if (PLANTS) return PLANTS;
  const out = [], clear = (m, n) => padW(m, n) < .05 && roadDirt(m, n) < .05 && !Object.values(PLACES).some(P => Math.hypot(m - P.at[0], n - P.at[1]) < 30);
  // mint: a clump every ~70 m along the creek, 7 to 11 m from the water's middle, one bank or the other
  for (let i = 2; i < creekLine.length - 1; i += 2) {
    const [m0, n0] = creekLine[i], [m1, n1] = creekLine[i + 1], l = Math.hypot(m1 - m0, n1 - n0) || 1, side = hash01(i, 3) < .5 ? -1 : 1, d = 7 + hash01(i, 5) * 4;
    const m = m0 + (-(n1 - n0) / l) * d * side, n = n0 + ((m1 - m0) / l) * d * side;
    if (clear(m, n) && creekDist(m, n) > 5.5) out.push({ id: 'mint' + i, kind: 'mint', m, n });
  }
  // sage: on the open flats, a few dozen spots from a hash, away from the water
  for (let k = 0; k < 160 && out.filter(p => p.kind === 'sage').length < 36; k++) {
    const m = 200 + hash01(k, 11) * 1650, n = 250 + hash01(k, 13) * 1650;
    if (clear(m, n) && creekDist(m, n) > 60) out.push({ id: 'sage' + k, kind: 'sage', m, n });
  }
  return (PLANTS = out);
}
/** draw the plants near the camera (unpicked ones): mint bright with white flowers, sage silver with purple */
export function drawPlants(pen, world, cam, picked) {
  if (!cam) return;
  for (const p of plants()) {
    const x = p.m * M, y = p.n * M; if (Math.hypot(x - cam.x, y - cam.y) > 70 * M || picked(p)) continue;
    const z = world.ground(x, y), mint = p.kind === 'mint', leaf = mint ? '#5aa04a' : '#9aa88e', fl = mint ? '#f0f0e0' : '#9a6ab8';
    pen.at(x, y, z);
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + p.m, r = 1.6 + (i % 2) * .8; pen.ball(Math.cos(a) * r, Math.sin(a) * r, 2.2 + (i % 3) * .6, 2.4, 2.4, 2.8, leaf); pen.ball(Math.cos(a) * r, Math.sin(a) * r, 4.6 + (i % 2), .7, .7, .7, fl); }
    pen.at();
  }
}
