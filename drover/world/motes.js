// Dust motes in the low sun (G5 note L04): at golden hour, morning and evening, in clear weather, specks of dust
// drift in the air a few metres in front of each camera and catch the light (the engine's additive glints: each fades
// in and out over its few seconds). Only the picture: they touch nothing and roll no game dice.
import { M } from '../core.js';

/** 0..1: how golden the hour is (the low sun, morning and evening), less in rain */
export function goldenness(hour, rain = 0) {
  const ramp = (h, a, b, c, d) => h <= a || h >= d ? 0 : h < b ? (h - a) / (b - a) : h <= c ? 1 : (d - h) / (d - c);
  return Math.max(ramp(hour, 6.1, 6.6, 7.4, 8.0), ramp(hour, 16.6, 17.4, 19.0, 19.5)) * Math.max(0, 1 - rain * 4);
}

/** add the frame's motes round each camera: world, the clock, dt of drawing, the state to keep the remainder in */
export function motes(w, clock, dt, st) {
  const k = goldenness(clock.hour, clock.rain);
  if (k <= 0 || !(dt > 0)) return;
  const P = w.game.particles, cams = w.cameras && w.cameras.length ? w.cameras : [w.camera];
  st.acc = (st.acc || 0) + dt * 16 * k * cams.length;   // (about 16 a second per view: some 60 alive in each)
  while (st.acc >= 1) {
    st.acc -= 1;
    const c = cams[Math.floor(Math.random() * cams.length)], pose = c && c.pose; if (!pose) continue;
    const a = pose.yaw + (Math.random() - .5) * 1.7, d = (4 + Math.random() * 9) * M,   /* (never at the lens: a speck there filled a frame) */ x = pose.x + Math.cos(a) * d, y = pose.y + Math.sin(a) * d;
    const z = w.ground(x, y) + (.3 + Math.random() * 2.6) * M;
    P.add({ kind: 'glint', x, y, z, vx: (Math.random() - .3) * 6, vy: (Math.random() - .5) * 6, vz: (Math.random() - .45) * 2.5, max: 3 + Math.random() * 3, size: .16 + Math.random() * .18, color: '#e8b064' });
  }
}
