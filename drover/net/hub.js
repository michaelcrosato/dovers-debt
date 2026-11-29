// The AI Hub session adapter (Session Protocol v1, plan §3.1 and §6.2). Everything here runs on the wall clock and on
// the hub's events, never on game time: on a slow machine the game clock falls behind, the round does not.
// Outside a session (AIHub.active false, or connect() resolving null) every call is a quiet no-op.
import { SESSION } from '../core.js';
const H = globalThis.AIHub;
const timers = new Set();
const handlers = {};
let sendTokens = 20, sendAt = 0;
export const hub = {
  active: SESSION, info: null, me: null, players: [], isHost: false, server: false, mode: null, play: null,
  started: false, ended: false, timeUp: false, reported: false, endReason: null,
  /** join (the page's inline script may already have): resolves info, or null (then play as outside a session) */
  async connect() {
    if (!SESSION || !globalThis.__hubConnect) return null;
    const info = await globalThis.__hubConnect();
    if (!info) { hub.active = false; return null; }
    Object.assign(hub, { info, me: info.me, players: info.players.slice(), isHost: !!info.isHost, server: !!info.server, mode: info.mode, play: info.play || null });   // (play: a shared world's co-op or versus)
    H.on('start', () => { hub.started = true; emit('start'); });
    H.on('message', (data, from) => emit('message', data, from));
    H.on('leave', e => { hub.players = hub.players.filter(p => p.id !== e.id); emit('leave', e); });
    H.on('time-up', e => { hub.timeUp = true; emit('time-up', e); });
    H.on('end', e => { hub.ended = true; hub.endReason = e && e.reason; for (const t of timers) { clearInterval(t); clearTimeout(t); } timers.clear(); emit('end', e); });
    return info;
  },
  on(type, fn) { (handlers[type] = handlers[type] || []).push(fn); },
  /** the round's clock: ms since play began (negative in the countdown, -Infinity before start) */
  time() { return hub.active ? H.time() : -Infinity; },
  ready() { if (hub.active) H.ready(); },
  rng(label) { return H.rng(label); },
  /** a wall-clock interval, cleared at the end */
  every(ms, fn) { const t = setInterval(() => { if (!hub.ended) safe(fn); }, ms); timers.add(t); return t; },
  after(ms, fn) { const t = setTimeout(() => { timers.delete(t); if (!hub.ended) safe(fn); }, ms); timers.add(t); return t; },
  /** send with our own budget, under the client's (20 a second, bursts of 40): at most 14 a second, bursts of 20 */
  send(data, { reliable = true, to } = {}) {
    if (!hub.active || hub.ended || !hub.info) return false;
    const now = performance.now(); sendTokens = Math.min(20, sendTokens + (now - sendAt) / 1000 * 14); sendAt = now;
    if (sendTokens < 1) return false;
    sendTokens -= 1;
    return H.send(data, to !== undefined ? { reliable, to } : { reliable });
  },
  progress(score, label) { if (hub.active && !hub.ended && !hub.reported && Number.isFinite(score)) H.progress({ score, label: String(label || '').slice(0, 24) }); },
  result(outcome) { if (!hub.active || hub.ended || hub.reported) return; hub.reported = true; H.result(outcome); },
  finish(outcome) { if (!hub.active || hub.ended || hub.reported || !hub.isHost) return; hub.reported = true; H.finish(outcome); },
  fail(msg) { if (hub.active) H.fail(msg); }
};
function emit(type, ...args) { for (const fn of handlers[type] || []) safe(() => fn(...args)); }
function safe(fn) { try { fn(); } catch (e) { console.error(e); } }
