// Shared basics: the engines, units, small math and the session flag. Every module imports from here.
export const E = globalThis.My3D2dge, W3 = E.World3D;
export const { clamp, lerp, approach } = E;
export const TAU = Math.PI * 2, PI = Math.PI, M = 16;   // 16 engine units a metre
/** a line in the language played (by touch a line's own .touch sibling where it has one: the tutorial's words for a
 *  phone, which taps and walks up where the keys and the pad aim, TOUCH-PLAN.md §4.2) */
export const T = (id, v) => { const g = E.current; return E.t(g && g.input && g.input.lastDevice === 'touch' && E.lang.has(id + '.touch') ? id + '.touch' : id, v); };
/** the game's own version, the one package.json holds (tests/unit/version.test.mjs keeps them the same); the engine's is
 *  E.version */
export const VERSION = '0.95.0';
/** whose keys a line's {key:action} names: the player whose view is being drawn (couch co-op: player 2's own controller),
 *  else the game's input, through the engine's hook for it (E.lang.control: "set it to a function of your own"). The moves
 *  the stick makes on a controller (mvUp, mvDown, mvLeft, mvRight have no button) are the stick there (52in1's settings
 *  standard: where the game shows its keys, a controller's player reads the controller's) */
const MOVES = new Set(['mvUp', 'mvDown', 'mvLeft', 'mvRight']), engineControl = E.lang.control.bind(E.lang);
let keysOf = null;
E.lang.control = a => {
  const I = keysOf || (E.current && E.current.input);
  if (I && MOVES.has(a) && I.lastDevice === 'gamepad' && I.moveLabel) return I.moveLabel();
  if (!keysOf) return engineControl(a);
  if (a === 'move' && I.map && !I.map.move && I.moveLabel) return I.moveLabel();
  return (I.map && I.map[a] && I.label(a)) || engineControl(a);
};
/** fn() with every {key:action} it fills naming input's keys or buttons (a player's HUD in a split screen) */
export const withKeys = (input, fn) => { const was = keysOf; keysOf = input || null; try { return fn(); } finally { keysOf = was; } };
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
export const approachAng = (a, b, k) => { const d = angDiff(a, b); return Math.abs(d) <= k ? b : a + Math.sign(d) * k; };
export const dist2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const wallNow = () => performance.now();
/** true when the hub opened the page for a session (the client decides this from its first line) */
export const SESSION = !!(globalThis.AIHub && globalThis.AIHub.active);
/** a dollar amount as the player's language writes numbers (whole dollars) */
export const dollars = n => E.lang.num(Math.round(n), { useGrouping: true });
/** a seeded generator: E.rng outside a session; AIHub.rng(label) when the copies must agree */
export const rngOf = (label, seed = 1) => SESSION && globalThis.AIHub.rng && globalThis.AIHub.seed !== undefined ? globalThis.AIHub.rng(label) : E.rng(seed + [...label].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7));
