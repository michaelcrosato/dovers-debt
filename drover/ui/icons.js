// The touch buttons' pictograms (TOUCH-PLAN.md P6): inked as the HUD's vitals are (an ink line under a pale one), in a
// 24 x 24 box, read at a thumb's size. A word goes under each (the action's line), so no picture has to say it alone.
const INK = '#1b130c', PALE = '#f4ead6';
const line = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${PALE}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = d => `<path d="${d}" fill="${PALE}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/>`;
const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${PALE}" stroke="${INK}" stroke-width="2" paint-order="stroke"/>`;
const ICONS = {
  // a revolver, side on: barrel, cylinder, grip
  fire: fill('M3 8.5h13l1.5-1.5h3.5v3.5h-3l-1 1.5h-2.5l-1.5 1.5H11l-1.6 5.5H5.6l1.8-6.5H3z') + dot(14.5, 10.6, 1.1),
  // the sights: a ring and its cross
  aim: line('M12 3.5v4.5M12 16v4.5M3.5 12H8M16 12h4.5') + line('M12 6.6a5.4 5.4 0 1 0 .01 0z'),
  // up and over: an arrow above a line of ground
  jump: line('M12 15.5V5M7.5 9.5 12 5l4.5 4.5M5 19.5h14'),
  // running: two chevrons ahead
  sprint: line('M5 6.5l6 5.5-6 5.5M12.5 6.5l6 5.5-6 5.5'),
  // a spur's rowel: a star of points round a hub, on its shank
  spur: line('M3.5 13.5h7') + line('M15.5 7v2.4M15.5 17v2.4M10 13.2h2.4M18.6 13.2H21M11.6 9.3l1.7 1.7M17.7 15.4l1.7 1.7M11.6 17.1l1.7-1.7M17.7 11l1.7-1.7') + dot(15.5, 13.2, 2.3),
  // the cylinder: six chambers round the pin
  wheel: line('M12 3.8a8.2 8.2 0 1 0 .01 0z') + dot(12, 7.6, 1.6) + dot(15.8, 9.8, 1.6) + dot(15.8, 14.2, 1.6) + dot(12, 16.4, 1.6) + dot(8.2, 14.2, 1.6) + dot(8.2, 9.8, 1.6),
  // two rounds, standing
  reload: fill('M7 9.5c0-3 1.5-5 2.5-5s2.5 2 2.5 5v9.5H7z') + fill('M13.5 9.5c0-3 1.5-5 2.5-5s2.5 2 2.5 5v9.5h-5z') + line('M6.5 19.5h12.5'),
  // a fist, knuckles forward
  melee: fill('M5.5 10.5c0-1.7 1.2-2.7 2.6-2.7h8c1.5 0 2.6 1.1 2.6 2.6v4.2c0 2.9-2.3 5.2-5.2 5.2H10.3c-2.6 0-4.8-2.1-4.8-4.8z') + line('M9.4 8v3.4M12.6 8v3.4M15.8 8v3.4M6 13.5h4.2'),
  // the calm: an eye, its pupil dark
  hush: fill('M2.5 12c3.4-5.4 15.6-5.4 19 0-3.4 5.4-15.6 5.4-19 0z') + `<circle cx="12" cy="12" r="2.6" fill="${INK}"/>`,
  // the cinematic camera: a box and its lens, two reels
  camera: fill('M4 10h11v8H4z') + fill('M15 12.5l5-2.5v8l-5-2.5z') + dot(7, 7, 2.2) + dot(12, 7, 2.2),
  // sign: tracks, a split hoof's print and a second, smaller, behind
  sign: fill('M8.2 5.5c1.6 0 2.3 2.3 2.3 4.6S9.5 13.5 8 13.5 5.6 12 5.8 9.8 6.6 5.5 8.2 5.5z') + fill('M13 5.5c1.6 0 2.4 2 2.2 4.3S14 13.5 12.6 13.5s-2-1.3-1.8-3.6S11.5 5.5 13 5.5z') + fill('M10.8 14.8c1.2 0 1.8 1.6 1.7 3.2s-.9 2.6-2 2.6-1.6-1-1.5-2.5.6-3.3 1.8-3.3z') + fill('M14.3 14.8c1.2 0 1.7 1.5 1.6 3.1s-.9 2.7-2 2.7-1.5-1.1-1.4-2.6.6-3.2 1.8-3.2z'),
  // a whistle and its sound
  whistle: fill('M4 10.5h9.5a4.5 4.5 0 1 1-4.3 5.8H6.5L4 14z') + line('M15.5 5.5l1.2 2M19 6.5l-1.6 1.8M20.5 10l-2.2.3'),
  // care: a heart
  care: fill('M12 20.5C6.2 16.3 2.8 12.9 2.8 8.8 2.8 5.9 5 3.8 7.5 3.8c1.9 0 3.5 1.1 4.5 2.8 1-1.7 2.6-2.8 4.5-2.8 2.5 0 4.7 2.1 4.7 5 0 4.1-3.4 7.5-9.2 11.7z'),
  // use: an open hand
  use: fill('M7 12.5V7.2c0-.9.6-1.5 1.4-1.5S9.8 6.3 9.8 7.2V11V5.5c0-.9.6-1.5 1.4-1.5s1.4.6 1.4 1.5V11V6.2c0-.9.6-1.5 1.4-1.5s1.4.6 1.4 1.5V11.5V8.5c0-.9.6-1.5 1.4-1.5s1.4.6 1.4 1.5v6.3c0 3.4-2.6 5.7-6 5.7h-.8c-2.2 0-3.6-1-4.8-2.6L4.6 13.9c-.5-.7-.3-1.6.4-2s1.5-.2 2 .4z')
};
/** the pictogram for an action (the spur's for a ride's run), as an inline SVG */
export const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ICONS.use}</svg>`;
