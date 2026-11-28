// Who can play. The game plays with a gamepad, or a keyboard and mouse; a device with touch alone (a phone, a tablet) is
// shown the game, not handed it: the title, the attract mode's demos, Settings and Credits, with the words "Requires a
// gamepad, or a keyboard and mouse", until a gamepad is connected, a key pressed or a mouse used. A desktop's fine
// pointer is taken as a keyboard there. The engine's touch controls are off (main.js: touch: 'never').
export class Devices {
  constructor(game) {
    this.game = game; this.seen = false;
    const mm = q => typeof matchMedia === 'function' && matchMedia(q).matches;
    this.touchOnly = mm('(pointer: coarse)') && !mm('(any-pointer: fine)');
    if (typeof addEventListener === 'function') {
      const saw = () => { this.seen = true; }, o = { capture: true, passive: true };
      addEventListener('keydown', saw, o);
      addEventListener('gamepadconnected', saw, o);
      for (const ev of ['pointerdown', 'pointermove']) addEventListener(ev, e => { if (e.pointerType === 'mouse' && (ev === 'pointerdown' || e.movementX || e.movementY)) saw(); }, o);
    }
  }
  /** can this device play: it has more than touch, or a key, a mouse or a gamepad has been used on it */
  get canPlay() { return !this.touchOnly || this.seen || this.game.input.padIndex !== null; }
}
