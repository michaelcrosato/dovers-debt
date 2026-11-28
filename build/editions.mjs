// The four editions (plan §6.1, fixed): one codebase, four folder games, each declaring one session mode.
// multiplayer: hub:multiplayer, every way the edition plays together (52in1's Catalogue v1, *Playing together*): its
// one online mode and couch co-op, two on one screen.
// Every head value here is checked by catalogue-check in `npm run verify` (stage catalogue).
export const COMMON = {
  genre: 'Adventure', model: 'Claude Opus 5.5', effort: 'xhigh', harness: 'Claude Code', session: '1',
  source: 'Red Dead Redemption 2', series: 'Red Dead Redemption', themeColor: '#b5762a',
  controls: 'WASD to move; mouse to aim; click to fire; right click to focus; E to use or mount; Shift to sprint; Q for Hush; Tab for the wheel; gamepad to play or join',
  // what a DualSense does here beyond any controller (Catalogue v1, *The DualSense*): the rumble on a shot (dual-rumble), the touchpad's press opening the map
  dualsense: 'haptics, touchpad'
};
// the session card's controls, a row each: keys first, separated by semicolons (Session Protocol v1, *Tags*)
const HOWTO = 'WASD or left stick to move; click or R2 to fire; E or Triangle to use';
export const EDITIONS = [
  { id: 'story', suffix: '', name: "Drover's Debt", tagline: "A frontier tale of horses, honor and what's owed", mode: 'parallel', seats: [1, 4], players: '1-2',
    tags: ['open world', 'third-person', 'story', 'gamepad', 'co-op'], multiplayer: 'parallel 1-4, split-screen co-op 2', minutes: 6,
    goal: 'Earn the most dollars for the outfit in six minutes', howto: HOWTO,
    description: "An open-world western. As a cattle outfit's wrangler, ride, hunt, trade and fight across the Coldwater Basin to win back your stolen horses and settle the camp's debt, alone or with a friend." },
  { id: 'mail', suffix: '-MailRun', name: "Drover's Debt: Mail Run", tagline: 'Race the ghost riders across the basin', mode: 'ghost', seats: [1, 4], players: '1-4',
    tags: ['3d', 'open world', 'third-person', 'gamepad', 'race'], multiplayer: 'ghost 1-4, split-screen co-op 2', minutes: 4,
    goal: 'Fastest rider through every mail post wins', howto: 'WASD or left stick to steer; Shift or Cross to spur; Space or Square to jump',
    description: 'A horseback mail race through eight posts of the Coldwater Basin, against the ghosts of the other riders. The whole western slice, its story and its other modes, is included.' },
  { id: 'posse', suffix: '-Posse', name: "Drover's Debt: Posse", tagline: 'Hold the ford together', mode: 'shared-world', seats: [1, 4], players: '1-4',
    tags: ['open world', 'third-person', 'combat', 'gamepad', 'co-op'], multiplayer: 'shared-world co-op 1-4, split-screen co-op 2', minutes: 7,
    goal: 'Save the horses together; most dollars earned ranks first', howto: HOWTO,
    description: "Co-op: hold Bitter Ford against raiders and drive the outfit's horses home together. The whole open-world western slice, its story and its other modes, is included." },
  { id: 'showdown', suffix: '-Showdown', name: "Drover's Debt: Showdown", tagline: 'Gunfights in the streets of Tallow Springs', mode: 'shared-world', seats: [2, 4], players: '1-4',
    tags: ['open world', 'third-person', 'combat', 'gamepad', 'versus'], multiplayer: 'shared-world versus 2-4, split-screen co-op 2', minutes: 5,
    goal: 'Highest bounty when the clock runs out wins', howto: HOWTO,
    description: 'Versus: gunfights through the streets of Tallow Springs, where the highest bounty wins. The whole open-world western slice, its story and its other modes, is included.' }
];
export const folderOf = (e, stamp) => `DroversDebt${e.suffix}-RedDeadRedemption2-claude-opus-5-5-xhigh-${stamp}`;
