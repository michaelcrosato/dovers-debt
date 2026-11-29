// The four session modes' rules that decide places (notes/design.md §6). Pure: no engine, no DOM.

/** Bounty Board: a bounty pays its dead price, ×1.5 alive; pelts by grade; fines subtract */
export function bountyPay(price, alive) { return alive ? Math.round(price * 1.5) : price; }
export function bountyScore({ bounties = [], pelts = [], fines = 0 }) {
  return bounties.reduce((s, b) => s + bountyPay(b.price, b.alive), 0) + pelts.reduce((s, p) => s + p, 0) - fines;
}
/** Mail Run: posts done × 1000 + ⌊999 × the share of the current leg covered⌋ (never negative) */
export function mailScore(posts, legShare) { return posts * 1000 + Math.floor(999 * Math.min(1, Math.max(0, legShare || 0))); }
/** Showdown: a kill adds $10 to the killer's bounty and claims half the victim's; the leader is worth double: $20 and
 *  the half (doubling the half too made bounties compound: decision 077) */
export function showdownKill(bounty, killer, victim) {
  const b = Object.assign({}, bounty), lead = leaderOf(b), half = Math.floor((b[victim] || 0) / 2), worth = 10 + half;
  b[killer] = (b[killer] || 0) + (victim === lead && lead !== null ? worth + 10 : worth); void worth;
  b[victim] = (b[victim] || 0) - half;
  return b;
}
/** the id with the highest bounty (null when nobody has any; the lowest id wins a tie) */
export function leaderOf(bounty) {
  let best = null, v = 0;
  for (const [id, n] of Object.entries(bounty)) if (n > v || (n === v && n > 0 && best !== null && +id < best)) { best = +id; v = n; }
  return v > 0 ? best : null;
}
/** standings from scores: arrays of ids, best first, ties together; ids not in scores are left out */
export function standingsOf(scores, ids) {
  const list = ids.filter(id => scores[id] !== undefined).map(id => [id, scores[id]]).sort((a, b) => b[1] - a[1]);
  const out = []; for (const [id, s] of list) { const last = out[out.length - 1]; if (last && scores[last[0]] === s) last.push(id); else out.push([id]); }
  return out;
}
/** Posse: dollars per raider, revive and escorted horse; won when at least 8 of 12 horses are home */
export const POSSE = { horses: 12, need: 8, lose: 5, raider: 5, revive: 10, horse: 5, raiders: seats => 6 + 3 * seats };
export function posseWon(home, lost) { return home >= POSSE.need ? true : lost >= POSSE.lose ? false : null; }
/** what a session round plays, from the hub's welcome (Session Protocol v1, *Several modes*): parallel the Bounty Board,
 *  ghost the Mail Run, moments a moment (info.moment: modes/moment.js), the shared world the Posse played co-op or the Showdown played versus (info.play) */
export function roundOf(info) { return { parallel: 'bounty', ghost: 'mail', moments: 'moment' }[info.mode] || (info.play === 'versus' ? 'showdown' : 'posse'); }
