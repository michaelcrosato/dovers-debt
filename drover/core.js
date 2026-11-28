// Shared basics: the engines, units, small math, the edition and the session flag. Every module imports from here.
export const E = globalThis.My3D2dge, W3 = E.World3D;
export const { clamp, lerp, approach } = E;
export const TAU = Math.PI * 2, PI = Math.PI, M = 16;   // 16 engine units a metre
export const T = (id, v) => E.t(id, v);
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
export const approachAng = (a, b, k) => { const d = angDiff(a, b); return Math.abs(d) <= k ? b : a + Math.sign(d) * k; };
export const dist2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const wallNow = () => performance.now();
/** the edition this page is (data-edition on <body>): story, mail, posse or showdown */
export const EDITION = (typeof document !== 'undefined' && document.body && document.body.dataset.edition) || 'story';
/** true when the hub opened the page for a session (the client decides this from its first line) */
export const SESSION = !!(globalThis.AIHub && globalThis.AIHub.active);
/** a dollar amount as the player's language writes numbers (whole dollars) */
export const dollars = n => E.lang.num(Math.round(n), { useGrouping: true });
/** a seeded generator: E.rng outside a session; AIHub.rng(label) when the copies must agree */
export const rngOf = (label, seed = 1) => SESSION && globalThis.AIHub.rng && globalThis.AIHub.seed !== undefined ? globalThis.AIHub.rng(label) : E.rng(seed + [...label].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7));
