// The journal (S14): three columns in Jo's hand: the work (the objective now, and each mission done), the people met
// (their names and what they are to her), and notes (the ledger by share, the deadline, Standing). One screen, keys,
// pad or a click; every word is a line.
import { T, dollars } from '../core.js';
import { Panel } from './panel.js';
import { MISSIONS } from '../sim/missions.js';

/** who Jo has met: [id, name line, note line] in the order met (the Story's S.met) */
const PEOPLE = { hattie: 'npc.hattie', sid: 'npc.sid', calder: 'npc.calder', pete: 'npc.pete', mose: 'npc.mose', ruth: 'npc.ruth', ida: 'npc.ida', strand: 'npc.strand', tom: 'npc.tom', rook: 'npc.rook', cyrus: 'npc.cyrus' };
export function openJournal(game, S, p, onClose) {
  const ch = S.chapter, C = ch && ch.C;
  const work = () => {
    const rows = [];
    if (C && C.objective()) rows.push({ label: T('journal.now', { text: ch.objective() }), note: '' });
    if (C) for (const id of C.done) rows.push({ label: T('journal.done', { name: T(id + '.title') }), note: '✓' });
    if (C && C.over && S.chapterEnd) rows.push({ label: T(S.chapterEnd.title), note: '' });
    if (S.jobs && S.jobs.bounty && !S.jobs.delivered) rows.push({ label: T('journal.bounty'), note: '' });   // (a job taken stays written down)
    return rows;
  };
  const people = () => [...(S.met || [])].filter(id => PEOPLE[id]).map(id => ({ label: T(PEOPLE[id]), note: T('journal.who.' + id) }));
  const notes = () => { const L = S.ledger, sh = L.tin.shares(); return [
    { label: T('journal.ledger', { tin: dollars(L.inTin), owed: dollars(L.owed), short: dollars(L.short) }), note: '' },
    { label: T('journal.shares', { honest: dollars(sh.honest), hard: dollars(sh.hard), stolen: dollars(sh.stolen), bought: dollars(sh.bought) }), note: '' },
    { label: T('journal.deadline', { day: S.clock.day, time: S.clock.hhmm }), note: '' },
    { label: T('journal.standing', { band: T('stand.band.' + S.standing.band) }), note: '' }
  ]; };
  const fill = () => ({ title: T('journal.title'), cols: [{ head: T('journal.missions'), rows: work() }, { head: T('journal.people'), rows: people() }, { head: T('journal.notes'), rows: notes() }], foot: [['cancel', 'shop.close']], onClose, toggle: 'journal' });
  return new Panel(game, p.input, fill());
}
