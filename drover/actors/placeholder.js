// The walking skeleton's horse and rider: a few pen parts, legs swinging with the gait. P3 replaces them with the
// quadruped rig (actors/quad.js) and the rider's skeleton (actors/human.js); the call stays the same.
const LOOKS = {
  jo: { coat: '#6a3a2a', shirt: '#8e3b2e', hat: '#b89464', skin: '#c8956c', horse: '#b88a4e', mane: '#2c2018' },
  wes: { coat: '#3e4a5a', shirt: '#5a6e86', hat: '#4a3a2c', skin: '#b07a58', horse: '#9a8a62', mane: '#3a3024' },
  raider: { coat: '#3a302a', shirt: '#5a2a24', hat: '#2a2420', skin: '#a87a5a', horse: '#4a3a30', mane: '#1a1410' },
  hand: { coat: '#5a5040', shirt: '#7a6a4a', hat: '#6a5a44', skin: '#c08a64', horse: '#8a6a44', mane: '#2a2018' }
};
export function drawRider(pen, r, o = {}) {
  const L = LOOKS[r.look] || LOOKS.jo, acc = o.accent || r.color, ph = r.phase * Math.PI * 2, run = Math.min(1, r.speed / 120);
  const bob = r.gait ? Math.abs(Math.sin(ph)) * (1 + run * 1.5) : 0, pitch = r.gait >= 3 ? Math.sin(ph) * .05 : 0;
  pen.at(r.x, r.y, r.z, r.yaw, 1, pitch, 0);
  if (o.ghost) pen.flash = true;
  // the horse: barrel, chest, rump, neck, head, tail, four legs (diagonal pairs at a trot, a gather at a gallop)
  const hz = 17 + bob;
  pen.ball(0, 0, hz, 15, 6, 7, L.horse).ball(10, 0, hz + 1, 7, 6.2, 7.4, L.horse).ball(-11, 0, hz + .5, 7.5, 6.6, 7.6, L.horse);
  const nk = 15 + run * 3;
  pen.tube(13, 0, hz + 3, nk + 4, 0, hz + 13 - run * 4, 4, L.horse).box(nk + 7, 0, hz + 12 - run * 5, 9, 4.2, 4.6, L.horse, 0);
  pen.tube(nk + 3, 0, hz + 15 - run * 4, 12, 0, hz + 8, 1.6, L.mane).tube(-17, 0, hz + 3, -21, 0, hz - 8 + run * 6, 2, L.mane);
  const legs = [[10, -3.5, 0], [10, 3.5, PI2h], [-10, -3.5, PI2h], [-10, 3.5, 0]];
  for (const [lx, ly, off] of legs) {
    const s = r.gait ? Math.sin(ph + off + (r.gait >= 3 ? (lx > 0 ? .6 : 0) : 0)) : 0, sw = s * (5 + run * 6), lift = r.gait ? Math.max(0, Math.cos(ph + off)) * (2 + run * 4) : 0;
    pen.tube(lx, ly, hz - 3, lx + sw * .5, ly, 8 + lift, 2.1, L.horse).tube(lx + sw * .5, ly, 8 + lift, lx + sw, ly, lift * .5, 1.5, L.mane);
  }
  // the saddle and the rider
  pen.box(1, 0, hz + 6.5, 8, 9, 2, '#4a3020', 0);
  const rz = hz + 8;
  pen.tube(-1, -4, rz, 3, -6, rz - 9, 2, '#3a4458').tube(-1, 4, rz, 3, 6, rz - 9, 2, '#3a4458');
  pen.box(0, 0, rz + 7, 4.4, 7, 12, L.coat, 0).box(.4, 0, rz + 9, 4.6, 5, 7, L.shirt, 0);
  pen.box(2.4, 0, rz + 11.5, 1.2, 4.4, 1.6, acc, 0);   // the bandana: the player's colour
  pen.ball(.6, 0, rz + 16, 3, 3, 3.4, L.skin).cone(.6, 0, rz + 17.6, .6, 0, rz + 21.5, 3.2, L.hat).box(.6, 0, rz + 18.4, 11, 11, .8, L.hat, 0);
  pen.tube(1, -4, rz + 11, 7, -3, rz + 5, 1.4, L.coat).tube(1, 4, rz + 11, 7, 3, rz + 5, 1.4, L.coat);
  pen.flash = false; pen.at();
}
const PI2h = Math.PI;
