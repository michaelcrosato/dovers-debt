// Building a world: the basin's terrain, sky, light and fog, at a quality tier, for the whole basin (the story, the
// title) or a bounded region of it (a mode's stage). Everything drawn later (structures, lights, the pen's batches) is
// made here, with the world: nothing compiles a shader mid-game.
import { E, W3, M } from '../core.js';
import { SIZE, height, color, planBasin } from './basin.js';
import { dressBasin } from './dress.js';

/** quality tiers (plan §7.3): the picture's resolution, draw distance, shadows, grass and scatter density, NPC detail */
export const TIERS = {
  high: { name: 'high', res: 'balanced', far: 17000, fogNear: 4800, fogFar: 19500, shadows: true, shadowMap: 2048, grass: 1, scatter: 1, detail: 1.2, npcFar: 110 },
  medium: { name: 'medium', res: 'balanced', far: 11000, fogNear: 3600, fogFar: 13200, shadows: true, shadowMap: 1024, grass: .6, scatter: .7, detail: 1.5, npcFar: 80 },
  low: { name: 'low', res: 'pixels', far: 5200, fogNear: 1500, fogFar: 5700, shadows: false, shadowMap: 512, grass: 0, scatter: .35, detail: 2, npcFar: 55 }
};
/** the regions of the basin the modes play in (metres: x0, y0, x1, y1; notes/design.md §2) */
export const REGIONS = {
  basin: null,
  bounty: [840, 640, 1640, 1440], mail: [820, 760, 1420, 1300], posse: [480, 740, 1080, 1320], showdown: [1040, 860, 1440, 1220]
};
/** build a world: o = { region (REGIONS key), tier (TIERS key), onDraw } -> { world, tier, region, bounds } */
export function buildWorld(game, o = {}) {
  planBasin();
  const tier = TIERS[o.tier || 'medium'], region = REGIONS[o.region || 'basin'];
  const bounds = region ? region.map(v => v * M) : [0, 0, SIZE, SIZE];
  const world = new W3(game, {
    terrain: { size: SIZE, cell: 32, chunk: 32, height, color, far: tier.far, physics: 1400, detail: tier.detail,
      rock: { colors: ['#a8644a', '#c47e5a', '#8e523c', '#d0946a', '#b06e50', '#7a4632', '#c8885e'], band: 46, slope: [.36, .55] }, speckle: .2, mottle: .3 },
    sky: { top: '#5b86c6', horizon: '#f0d8b0', ground: '#b49070', sun: '#fff0c8', haze: .3 },
    fog: { color: '#e6cfa8', near: tier.fogNear, far: tier.fogFar },
    ambient: ['#c4d4ee', '#8a6a48', 1.5], sun: { color: '#ffeccc', intensity: 3.0, dir: [-.6, .35, -.55], area: 1350, map: tier.shadowMap, normalBias: .08 },   // (a low sun's grazing light streaked the flats with acne at 0.02)   // (the sun's shadows ±84 m round the camera's subject: long evening shadows reach it; 2200 cost 130k triangles of terrain in the shadow pass, 1500 left 2k under the 500k budget)
    torchLights: 0, glowLights: 4, lights: 6, camera: { mode: 'fixed', capture: true, near: 1.2 }, res: tier.res, gravity: 480,
    onDraw: o.onDraw
  });
  world.shadows = tier.shadows;
  dressBasin(world, tier, region ? bounds : null);   // (the places built, the scatter and grass ready: world/dress.js)
  return { world, tier, region: o.region || 'basin', bounds };
}
/** clamp a point into a stage's bounds (a soft edge: riders are turned back 20 m inside it) */
export function inBounds(b, x, y, pad = 20 * M) { return [Math.min(b[2] - pad, Math.max(b[0] + pad, x)), Math.min(b[3] - pad, Math.max(b[1] + pad, y))]; }
