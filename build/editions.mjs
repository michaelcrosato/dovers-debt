// The game's page (plan §6.1, revised 2026-11-29): one codebase, one folder game that offers every online mode. The
// four editions it shipped as at first (one session mode each, as the session protocol then required) became one when
// the protocol let a game name several modes (52in1's Session Protocol v1, *Several modes*): the hub picks one each
// round and the welcome says which (info.mode, and info.play for the shared world), so one tile on the wall deals all.
// EDITIONS keeps its name and shape (a list) for the build and the verify stages; it holds the one game.
//   mode: hub:session-mode, the round when nothing says which; modes: every online mode, for AIHub.connect();
//   multiplayer: hub:multiplayer, every way it plays together (Catalogue v1, *Playing together*); per: one mode's own
//   card and length (hub:session-goal-WORD, -howto-WORD, -minutes-WORD; WORD: ghost, moments, or the shared world's co-op,
//   versus). The moments' own hub:moment tags come from drover/sim/moments.js (build/page.mjs).
// Every head value here is checked by catalogue-check in `npm run verify` (stage catalogue).
export const COMMON = {
  genre: 'Adventure', model: 'Claude Opus 5.5', effort: 'xhigh', harness: 'Claude Code', session: '1',
  source: 'Red Dead Redemption 2', series: 'Red Dead Redemption', themeColor: '#b5762a',
  controls: 'WASD to move; mouse to aim; click to fire; right click to focus; E to use or mount; Shift to sprint; Q for Hush; Tab for the wheel; gamepad to play or join',
  // what a DualSense does here beyond any controller (Catalogue v1, *The DualSense*): the light bar saying how Jo is, R2
  // pushing back as the gun in her hand (drover/sim/pad.js), the rumble on a shot (dual-rumble), the touchpad's press for the map
  dualsense: 'light bar, adaptive triggers, haptics, touchpad'
};
// the session card's controls, a row each: keys first, separated by semicolons (Session Protocol v1, *Tags*)
const HOWTO = 'WASD or left stick to move; click or R2 to fire; E or Triangle to use';
export const EDITIONS = [
  { id: 'story', suffix: '', name: "Drover's Debt", tagline: "A frontier tale of horses, honor and what's owed",
    mode: 'parallel', modes: ['parallel', 'ghost', 'shared-world', 'moments'], seats: [1, 4], players: '1-4',
    multiplayer: 'parallel 1-4, ghost 1-4, moments 1-4, shared-world co-op 1-4, shared-world versus 2-4, split-screen co-op 2',
    tags: ['open world', 'third-person', 'story', 'gamepad', 'co-op'], minutes: 6,
    goal: 'Earn the most dollars for the outfit in six minutes', howto: HOWTO,
    per: {
      ghost: { goal: 'Fastest rider through every mail post wins', howto: 'WASD or left stick to steer; Shift or Cross to spur; Space or Square to jump', minutes: 4 },
      'co-op': { goal: 'Save the horses together; most dollars earned ranks first', minutes: 7 },
      versus: { goal: 'Highest bounty when the clock runs out wins', minutes: 5 },
      moments: { goal: 'Clear each moment you are dealt, faster than the rest', minutes: 2 }
    },
    description: "An open-world western. As a cattle outfit's wrangler, ride, hunt, trade and fight across the Coldwater Basin to win back your stolen horses and settle the camp's debt, alone or with friends." }
];
export const folderOf = (e, stamp) => `DroversDebt${e.suffix}-RedDeadRedemption2-claude-opus-5-5-xhigh-${stamp}`;
