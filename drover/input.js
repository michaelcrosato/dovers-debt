// The controls (notes/design.md §7): keys by event.code, pad buttons by position (PlayStation symbols by default).
// Moving uses its own key actions (mv*) and the analog stick, so the d-pad is free for the whistle, Sign, satchel and
// journal; up/down/left/right keep the d-pad and the stick for menus.
import { E, T } from './core.js';
const { start, pause, confirm, cancel } = E.Input.DEFAULT;
export const KEYS = {
  up: ['KeyW', 'ArrowUp', 'Pad12', 'PadAxisUp'], down: ['KeyS', 'ArrowDown', 'Pad13', 'PadAxisDown'],
  left: ['KeyA', 'ArrowLeft', 'Pad14', 'PadAxisLeft'], right: ['KeyD', 'ArrowRight', 'Pad15', 'PadAxisRight'],
  mvUp: ['KeyW', 'ArrowUp'], mvDown: ['KeyS', 'ArrowDown'], mvLeft: ['KeyA', 'ArrowLeft'], mvRight: ['KeyD', 'ArrowRight'],
  fire: ['Mouse0', 'Pad7'], aim: ['Mouse2', 'Pad6'], use: ['KeyE', 'Pad3'], sprint: ['ShiftLeft', 'ShiftRight', 'Pad0'],
  jump: ['Space', 'Pad2'], crouch: ['KeyC', 'Pad10'], walk: ['KeyB'], hush: ['KeyQ', 'Pad11'], reload: ['KeyR', 'Pad1'],
  melee: ['KeyF', 'Pad1'], wheel: ['Tab', 'Pad4'], sign: ['KeyV', 'Pad5'], whistle: ['KeyH', 'Pad12'], verb: ['KeyG', 'Pad13'],
  satchel: ['KeyI', 'Pad14'], journal: ['KeyJ', 'Pad15'], map: ['KeyM', 'Pad8', 'Pad17'], camera: ['KeyT', 'Pad13'],
  start, pause, confirm, cancel
};
/** the controls screen's names for the actions (lines; false: not listed) */
export const controlNames = () => ({
  up: false, down: false, left: false, right: false,
  mvUp: T('ctl.forward'), mvDown: T('ctl.back'), mvLeft: T('ctl.left'), mvRight: T('ctl.right'),
  fire: T('ctl.fire'), aim: T('ctl.aim'), use: T('ctl.use'), sprint: T('ctl.sprint'), jump: T('ctl.jump'), crouch: T('ctl.crouch'),
  walk: T('ctl.walk'), hush: T('ctl.hush'), reload: T('ctl.reload'), melee: T('ctl.melee'), wheel: T('ctl.wheel'), sign: T('ctl.sign'),
  whistle: T('ctl.whistle'), verb: T('ctl.verb'), satchel: T('ctl.satchel'), journal: T('ctl.journal'), map: T('ctl.map'), camera: T('ctl.camera')
});
/** the player's wish to move from an input: [x, y] (screen-ish: x right, y down), length up to 1 */
export function moveOf(input) {
  let x = (input.down('mvRight') ? 1 : 0) - (input.down('mvLeft') ? 1 : 0), y = (input.down('mvDown') ? 1 : 0) - (input.down('mvUp') ? 1 : 0);
  if (input.stickOn) { x = input.stick[0]; y = input.stick[1]; }
  if (input.padMove && Math.hypot(input.padMove[0], input.padMove[1]) > 0) { x = input.padMove[0]; y = input.padMove[1]; }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  return [x, y];
}
