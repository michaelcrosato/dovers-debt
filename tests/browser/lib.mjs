// Browser helpers for the tests and verify stages: one Chromium (SwiftShader, as a machine without a GPU has), a
// server for a folder, pages that collect every error, and waiting on the game's own state (never on the clock).
import { chromium } from 'playwright';
import { serve } from '../../build/serve.mjs';
export const GL = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'];
export async function session(root, fn, { args = [] } = {}) {
  const srv = await serve(root), browser = await chromium.launch({ args: [...GL, ...args] });
  try { return await fn({ browser, url: srv.url }); } finally { await browser.close(); await srv.close(); }
}
/** a page that records page errors, console errors and warnings */
export async function open(browser, url, { width = 1280, height = 720, scale = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
  const tab = await ctx.newPage(), errors = [], warnings = [];
  tab.on('pageerror', e => errors.push('pageerror: ' + e.message));
  tab.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); else if (m.type() === 'warning') warnings.push(m.text()); });
  await tab.goto(url);
  return { tab, ctx, errors, warnings, close: () => ctx.close() };
}
export const scene = (tab, name, ms = 120000) => tab.waitForFunction(s => globalThis.__drover && __drover.game.sceneName === s, name, { timeout: ms });
/** wait until what the game last drew is on the screen. Draws made in one burst (game.advance with draw, the loop
 *  stopped) are not composited as they go: the page shows the picture from before the burst until two more frames
 *  have been drawn and presented (measured: one is not enough). So: twice, draw the same moment again (no step runs)
 *  and let the page present it. Screenshots of stepped frames need it */
export async function presented(tab) {
  for (let i = 0; i < 2; i++) await tab.evaluate(() => { My3D2dge.current.advance(1e-6, { draw: true }); return new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); });
}
