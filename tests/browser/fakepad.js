// A fake gamepad for tests (added with page.addInitScript): navigator.getGamepads() reports the pads in window.__pads,
// standard mapping (17 buttons, 4 axes). window.__pad(i, { buttons: { 9: 1 }, axes: [x, y, rx, ry] }) sets one; a
// pad can be plugged in (connected) and out. The game reads it as it reads a real one.
(() => {
  const mk = i => ({ id: 'Fake DualSense (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', index: i, connected: true, mapping: 'standard', timestamp: 0,
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), axes: [0, 0, 0, 0], vibrationActuator: null });
  window.__pads = [null, null, null, null];
  window.__pad = (i, o = {}) => {
    if (o.unplug) { window.__pads[i] = null; return; }
    const p = window.__pads[i] || (window.__pads[i] = mk(i));
    for (let b = 0; b < 17; b++) { const v = (o.buttons && o.buttons[b]) || 0; p.buttons[b] = { pressed: v > .5, touched: v > 0, value: v }; }
    if (o.axes) p.axes = o.axes.slice(); p.timestamp = performance.now();
  };
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => window.__pads.slice() });
})();
