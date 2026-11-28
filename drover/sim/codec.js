// The wire format of shared worlds (plan §6.4): ids and quantized integers, never text. Pure: no engine, no DOM.
// A rider: [id, x, y, z, yaw, gait, speed, hp, flags]   (positions in decimetres-ish: engine units / 4, yaw in centiradians)
// An entity: [id, kind, x, y, z, yaw, state]
// A snapshot: { t: 's', q: seq, ms: round time, r: [riders], e: [entities], s: [[id, score], ...], a: [acked shot ids], x: extra }
export const Q = 4;   // engine units per wire unit (a quarter metre)
export const KIND = { raider: 1, horse: 2, post: 3, bounty: 4, crate: 5, animal: 6 };
const qi = v => Math.round(v / Q);
export function packRider(r) { return [r.id, qi(r.x), qi(r.y), qi(r.z), Math.round(r.yaw * 100), r.gait | 0, Math.round(r.speed / 2), Math.round(r.hp ?? 100), (r.alive === false ? 1 : 0) | (r.fire ? 2 : 0) | (r.down ? 4 : 0)]; }
export function unpackRider(a) { return { id: a[0], x: a[1] * Q, y: a[2] * Q, z: a[3] * Q, yaw: a[4] / 100, gait: a[5], speed: a[6] * 2, hp: a[7], alive: !(a[8] & 1), fire: !!(a[8] & 2), down: !!(a[8] & 4) }; }
export function packEnt(e) { return [e.id, e.kind, qi(e.x), qi(e.y), qi(e.z), Math.round((e.yaw || 0) * 100), e.state | 0]; }
export function unpackEnt(a) { return { id: a[0], kind: a[1], x: a[2] * Q, y: a[3] * Q, z: a[4] * Q, yaw: a[5] / 100, state: a[6] }; }
/**
 * A snapshot under a byte budget: every rider, then entities nearest the riders first; the ones that don't fit come in
 * rotation (offset turns each snapshot, so every entity is heard within a few). Returns { msg, bytes, sent }.
 */
export function packSnapshot({ seq = 0, ms = 0, riders = [], ents = [], scores = [], acks = [], extra = null, focus = [], offset = 0 }, budget = 1050) {
  const msg = { t: 's', q: seq, ms: Math.round(ms), r: riders.map(packRider), e: [], s: scores.map(([id, n]) => [id, Math.round(n)]) };
  if (acks.length) msg.a = acks.slice(-16);
  if (extra) msg.x = extra;
  const near = e => focus.length ? Math.min(...focus.map(f => Math.hypot(e.x - f.x, e.y - f.y))) : 0;
  const order = ents.map(e => ({ e, d: near(e) })).sort((a, b) => a.d - b.d).map(o => o.e);
  const close = order.slice(0, 8), rest = order.slice(8);
  if (rest.length) { const k = offset % rest.length; rest.push(...rest.splice(0, k)); }
  let bytes = JSON.stringify(msg).length, sent = 0;
  for (const e of [...close, ...rest]) {
    const p = packEnt(e), add = JSON.stringify(p).length + (msg.e.length ? 1 : 0);
    if (bytes + add > budget) break;
    msg.e.push(p); bytes += add; sent++;
  }
  return { msg, bytes, sent };
}
export function unpackSnapshot(m) {
  return { seq: m.q, ms: m.ms, riders: (m.r || []).map(unpackRider), ents: (m.e || []).map(unpackEnt), scores: m.s || [], acks: m.a || [], extra: m.x || null };
}
/** a client's rider message: its rider, and its hit claims not yet acknowledged ([shot id, target id, zone, damage]) */
export function packMe(r, claims = [], extra = null) { const m = { t: 'm', r: packRider(r) }; if (claims.length) m.h = claims.slice(-8); if (extra) m.x = extra; return m; }
export function unpackMe(m) { return { rider: unpackRider(m.r), claims: m.h || [], extra: m.x || null }; }
/** a ghost (Mail Run): area, position, heading, gait, animation phase */
export function packGhost(r, area) { return { t: 'g', a: area, p: [qi(r.x), qi(r.y), qi(r.z)], yaw: Math.round(r.yaw * 100), gait: r.gait | 0, anim: Math.round((r.phase % 1) * 100) }; }
export function unpackGhost(m) { return { area: m.a, x: m.p[0] * Q, y: m.p[1] * Q, z: m.p[2] * Q, yaw: m.yaw / 100, gait: m.gait, speed: [0, 29, 64, 112, 200][m.gait] || 0, anim: m.anim / 100 }; }
