import { test } from 'node:test';
import assert from 'node:assert/strict';
await import('../../my-3d2dge.js');   // (combat.js reads the engine's globals when it loads)
const { raySeg } = await import('../../drover/play/combat.js');

/** the true closest distance between the ray's run (o + d·t, t in [0, max]) and the segment a→b, by brute force */
function brute(o, d, max, a, b, step) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L2 = u[0] * u[0] + u[1] * u[1] + u[2] * u[2] || 1;
  let best = 1e18;
  for (let t = 0; t <= max; t += step) {
    const P = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
    const k = Math.max(0, Math.min(1, ((P[0] - a[0]) * u[0] + (P[1] - a[1]) * u[1] + (P[2] - a[2]) * u[2]) / L2));
    best = Math.min(best, Math.hypot(P[0] - a[0] - u[0] * k, P[1] - a[1] - u[1] * k, P[2] - a[2] - u[2] * k));
  }
  return best;
}
const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };

test('raySeg: a shot nearly along a body (quartering) is measured truly (the story bot\'s hunt, 2026-11-13)', () => {
  // (a pronghorn's heart, r 3.48 units, shot from 39 m behind and to one side: it passes 0.43 units from the axis)
  const o = [27327.91643639095, 12856.445302042657, 300.9570817295462], d = [-0.7150606328294752, -0.6989871585617035, 0.010258827581481809];
  const a = [26876.73271216311, 12414.485101571989, 307.3682377847406];
  const q = raySeg(o, d, 1920, a, [a[0] + 2.7, a[1] + 3.0, a[2]]);
  const truth = brute(o, d, 1920, a, [a[0] + 2.7, a[1] + 3.0, a[2]], .02);
  assert.ok(Math.abs(q.dist - truth) < .05, `raySeg ${q.dist} against ${truth}`);
});

test('raySeg: perpendicular, behind the origin, beyond its reach, along the axis', () => {
  assert.ok(Math.abs(raySeg([0, 0, 0], [1, 0, 0], 100, [50, -5, 2], [50, 5, 2]).dist - 2) < 1e-9);   // (crosses 2 above it)
  assert.ok(Math.abs(raySeg([0, 0, 0], [1, 0, 0], 100, [-50, -5, 0], [-50, 5, 0]).dist - 50) < 1e-9);   // (behind: from the origin)
  assert.ok(Math.abs(raySeg([0, 0, 0], [1, 0, 0], 30, [50, -5, 0], [50, 5, 0]).dist - 20) < 1e-9);   // (out of reach: from its end)
  const q = raySeg([0, 0, 1], [1, 0, 0], 100, [40, 0, 0], [60, 0, 0]); assert.ok(Math.abs(q.dist - 1) < 1e-9 && q.t <= 40 + 1e-9);   // (along the axis: met at the near end)
});

test('raySeg agrees with brute force on 300 seeded rays and segments', () => {
  let s = 12345; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 300; i++) {
    const o = [rnd() * 40 - 20, rnd() * 40 - 20, rnd() * 10], d = norm([rnd() - .5, rnd() - .5, (rnd() - .5) * .4]);
    const a = [rnd() * 60 - 30, rnd() * 60 - 30, rnd() * 10], along = i % 3 === 0 ? d.map(x => x * (2 + rnd() * 6)) : [rnd() * 8 - 4, rnd() * 8 - 4, rnd() * 2 - 1];
    const b = [a[0] + along[0], a[1] + along[1], a[2] + along[2]], max = 10 + rnd() * 50;
    const q = raySeg(o, d, max, a, b), truth = brute(o, d, max, a, b, .005);
    // (its two points are real ones, at the distance it says, and nearer than or as near as every sampled point)
    const P = [o[0] + d[0] * q.t, o[1] + d[1] * q.t, o[2] + d[2] * q.t], Q = [a[0] + (b[0] - a[0]) * q.s, a[1] + (b[1] - a[1]) * q.s, a[2] + (b[2] - a[2]) * q.s];
    assert.ok(q.t >= 0 && q.t <= max + 1e-9 && q.s >= 0 && q.s <= 1 && Math.abs(Math.hypot(P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]) - q.dist) < 1e-9, `case ${i}: its points`);
    assert.ok(q.dist <= truth + 1e-9, `case ${i}: raySeg ${q.dist} against brute force ${truth}`);
  }
});

test('trace: of one body\'s overlapping shapes the ray takes the one whose axis it passes nearest; a nearer body still blocks', async () => {
  const { Combat } = await import('../../drover/play/combat.js');
  // (a pronghorn's heart and haunch as the game makes them: r 3.48, the haunch's rounded end reaching over the heart's centre)
  const who = { alive: true }, k = .58, at = u => [u * k, 0, 11.6];
  const shapes = [{ who, part: 'animal', zone: 'chest', a: at(2), b: at(9), r: 6 * k }, { who, part: 'animal', zone: 'limb', a: at(-10), b: at(2), r: 6 * k }];
  const body = { hitShapes: () => shapes }, world = { ray: () => null };
  const C = new Combat(world, { bodies: () => [body] }), mid = at(5.5);
  for (const deg of [90, 60, 45, 30]) {   // (broadside to quartering away: from behind and to one side)
    const a = Math.PI - deg * Math.PI / 180, o = [mid[0] + Math.cos(a) * 600, mid[1] + Math.sin(a) * 600, mid[2]], d = [mid[0] - o[0], mid[1] - o[1], 0], l = Math.hypot(...d);
    const h = C.trace(o, d.map(x => x / l), 1000, null);
    assert.equal(h && h.zone, 'chest', `through the heart's axis ${deg}° off its line: ${h && h.zone}`);
  }
  // (another body standing in front takes the shot)
  const who2 = { alive: true }, front = { hitShapes: () => [{ who: who2, part: 'person', zone: 'chest', a: [-100, 0, 0], b: [-100, 0, 30], r: 4 }] };
  const C2 = new Combat(world, { bodies: () => [body, front] }), h2 = C2.trace([-600, 0, 11.6], [1, 0, 0], 1000, null);
  assert.equal(h2 && h2.who, who2, 'the nearer body blocks');
});
