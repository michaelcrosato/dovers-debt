// The four editions (plan §6.1, fixed): one codebase, four folder games, each declaring one session mode.
// Every head value here is checked by catalogue-check in `npm run verify` (stage catalogue).
export const COMMON = {
  genre: 'Adventure', model: 'Claude Opus 5.5', effort: 'xhigh', harness: 'Claude Code', session: '1',
  source: 'Red Dead Redemption 2', series: 'Red Dead Redemption', themeColor: '#b5762a',
  controls: 'WASD to move; mouse to aim; click to fire; right click to focus; E to use or mount; Shift to sprint; Q to use Hush; Tab to open the wheel; gamepad to play'
};
const HOWTO = 'WASD/stick move · mouse/stick aim · click/R2 fire · E/△ use · Q/R3 Hush';
export const EDITIONS = [
  { id: 'story', suffix: '', name: "Drover's Debt", tagline: "A frontier tale of horses, honor and what's owed", mode: 'parallel', seats: [1, 4], players: '1-2',
    tags: ['open world', 'third-person', 'story', 'gamepad', 'co-op'], minutes: 6,
    goal: 'Earn the most dollars for the outfit in six minutes', howto: HOWTO,
    description: "An open-world western. As a cattle outfit's wrangler, ride, hunt, trade and fight across the Coldwater Basin to win back your stolen horses and settle the camp's debt, alone or with a friend." },
  { id: 'mail', suffix: '-MailRun', name: "Drover's Debt: Mail Run", tagline: 'Race the ghost riders across the basin', mode: 'ghost', seats: [1, 4], players: '1-4',
    tags: ['3d', 'open world', 'third-person', 'gamepad', 'race'], minutes: 4,
    goal: 'Fastest rider through every mail post wins', howto: 'WASD/stick steer · Shift/✕ spur · Space/□ jump · E/△ mount · H/↑ whistle',
    description: 'A horseback mail race through eight posts of the Coldwater Basin, against the ghosts of the other riders. The whole western slice, its story and its other modes, is included.' },
  { id: 'posse', suffix: '-Posse', name: "Drover's Debt: Posse", tagline: 'Hold the ford together', mode: 'shared-world', seats: [1, 4], players: '1-4',
    tags: ['open world', 'third-person', 'combat', 'gamepad', 'co-op'], minutes: 7,
    goal: 'Save the horses together; most dollars earned ranks first', howto: HOWTO,
    description: "Co-op: hold Bitter Ford against raiders and drive the outfit's horses home together. The whole open-world western slice, its story and its other modes, is included." },
  { id: 'showdown', suffix: '-Showdown', name: "Drover's Debt: Showdown", tagline: 'Gunfights in the streets of Tallow Springs', mode: 'shared-world', seats: [2, 4], players: '1-4',
    tags: ['open world', 'third-person', 'combat', 'gamepad', 'versus'], minutes: 5,
    goal: 'Highest bounty when the clock runs out wins', howto: HOWTO,
    description: 'Versus: gunfights through the streets of Tallow Springs, where the highest bounty wins. The whole open-world western slice, its story and its other modes, is included.' }
];
export const folderOf = (e, stamp) => `DroversDebt${e.suffix}-RedDeadRedemption2-claude-opus-5-5-xhigh-${stamp}`;
