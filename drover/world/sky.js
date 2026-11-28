// The sky by the clock (S12): colours keyed through the day (night, first light, sunrise, morning, noon, afternoon,
// golden hour, sunset, dusk), the sun on its arc from east through south to west (a pale moon lights the night), and
// rain: a grey sky, a nearer fog, a weaker sun, and streaks falling round the camera. world.setSky (engine change 3)
// carries it to the dome, the fog, the sun light and the ambient.
import { M } from '../core.js';
import { SUNRISE, SUNSET, hash01 } from '../sim/clock.js';
// [hour, sky top, horizon, ground, fog, sun light colour, sun power, ambient sky, ambient ground, ambient power]
const KEYS = [   // (hour, sky top, horizon, ground, fog, sun or moon colour and power, the sky's fill: from above, from below, power. The fills are linear light: a dark hex is next to nothing)
  [0, '#0b1630', '#2a3c62', '#141a26', '#1e2c48', '#88a4f4', 1.0, '#5a76c4', '#24304c', 2.0],
  [4.6, '#101c3a', '#3a4064', '#1a1e28', '#2a3250', '#88a4f4', .95, '#5a72b8', '#262c40', 1.9],
  [5.6, '#2a3c66', '#b0806e', '#4a3a2c', '#9a7a6e', '#ffa070', .9, '#7c84a8', '#4a3a2c', 1.6],
  [6.4, '#4a6aa0', '#f0a874', '#8a6a50', '#d8aa88', '#ffb47a', 1.8, '#a4accc', '#6e5442', 1.6],
  [8, '#4a84d4', '#c8d6e6', '#b49070', '#d8d6c8', '#ffeccc', 3.0, '#c4d4ee', '#8a6a48', 1.5],
  [12, '#4682d4', '#cad8e8', '#b89a78', '#dadcd0', '#fff4e2', 3.3, '#cad8ee', '#8e7050', 1.5],
  [16.5, '#4f82c8', '#e2d6b4', '#b49070', '#e4cca4', '#ffe2b8', 3.1, '#b8c6e2', '#8a6a48', 1.6],
  [18.3, '#4e6cac', '#f4b070', '#a87a58', '#e4b088', '#ffac5c', 3.4, '#8c9ccc', '#7a5a3e', 2.0],
  [19.4, '#3a4a80', '#e07848', '#6a4a38', '#c07858', '#ff7a40', 1.6, '#7a80aa', '#4e3a2e', 1.8],
  [20.4, '#1c2650', '#5a4a6c', '#262632', '#36405e', '#a8b8e8', .9, '#4e66a8', '#2a2c40', 1.9],
  [22, '#0b1630', '#2a3c62', '#141a26', '#1e2c48', '#88a4f4', 1.0, '#5a76c4', '#24304c', 2.0],
  [24, '#0b1630', '#2a3c62', '#141a26', '#1e2c48', '#88a4f4', 1.0, '#5a76c4', '#24304c', 2.0]
];
const RAIN = { top: '#5e6672', horizon: '#9aa0a2', ground: '#6e6a62', fog: '#8a9094' };
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixc = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
/** the sky for an hour and a rain amount: the colours, the light and where it comes from */
export function skyAt(hour, rain = 0, o = {}) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= hour) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = (hour - a[0]) / Math.max(1e-6, b[0] - a[0]), m = (k) => mixc(a[k], b[k], t), n = k => a[k] + (b[k] - a[k]) * t;
  const night = hour < SUNRISE - .3 || hour > SUNSET + .3;
  // the sun's arc (azimuth from east through south to west), or the moon's across the night sky
  const u = (hour - SUNRISE) / (SUNSET - SUNRISE), el = night ? .5 : Math.max(.12, Math.sin(Math.PI * Math.min(1, Math.max(0, u)))), az = night ? Math.PI * (((hour + 24 - SUNSET) % 24) / (24 - (SUNSET - SUNRISE))) + Math.PI : Math.PI * Math.min(1, Math.max(0, u));
  const pos = [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
  const S = { top: m(1), horizon: m(2), ground: m(3), fog: m(4), sunColor: m(5), sunPower: n(6), ambient: [m(7), m(8), n(9)], sunDir: pos.map(v => -v), haze: night ? .3 : .2 };   // (a clearer sky by day; the moon low enough to model the land by night)
  if (rain > 0) {
    for (const k of ['top', 'horizon', 'ground', 'fog']) S[k] = mixc(S[k], night ? mixc(RAIN[k], '#1a1e26', .75) : RAIN[k], rain * .85);
    S.sunPower *= 1 - .65 * rain; S.ambient[2] *= 1 - .15 * rain; S.haze = .3 + .4 * rain;
  }
  if (o.fogNear) { S.fogNear = o.fogNear * (1 - .55 * rain); S.fogFar = o.fogFar * (1 - .6 * rain); }
  S.sun = night ? '#cfd8f0' : S.sunColor;
  return S;
}
/** set the world's sky for the clock (o: the tier's fog distances) */
export function applySky(world, clock, o = {}) { const S = skyAt(clock.hour, clock.rain, o); world.setSky(S); return S; }
/** rain over the picture: the HUD's streak layers (ui/hud.js rain), as strong as it rains (3D drops are under a pixel
 *  at this resolution) */
export function rainOver(hud, amount) { if (hud && hud.rain) hud.rain(amount); }
