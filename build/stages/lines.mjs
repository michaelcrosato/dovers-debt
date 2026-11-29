// lines: Languages v1 on the game's page: the engine's lines --check, lines-scan in en-XA (0 words outside lines),
// zh-XC and ar-XB screenshots saved (title and play) with an overflow check on the interface (no text cut off).
import { readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { session, open, scene } from '../../tests/browser/lib.mjs';
export default async ({ ROOT, run, quick }) => {
  const eds = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')), echo = []; let ok = true;
  for (const e of eds) {
    const page = `package/games/${e.folder}/index.html`;
    const c = run('node', ['tools/lines.mjs', page, '--check']); const good = c.code === 0 && /the blocks are good/.test(c.out);
    if (!good) { ok = false; echo.push(`${e.edition}: lines --check: ${c.out.trim().split('\n').pop()}`); }
    if (quick && e.edition !== 'story') continue;
    const s = run('node', ['tools/lines-scan.mjs', page], { timeout: 600_000 }); const last = s.out.trim().split('\n').pop();
    if (s.code !== 0) { ok = false; echo.push(`${e.edition}: lines-scan en-XA: ${s.out.trim().split('\n').slice(-6).join(' | ')}`); } else echo.push(`${e.edition}: ${last.replace(/^.*index\.html: /, '')}`);
  }
  // the two other test languages: screenshots and an overflow check of the HTML interface
  const out = path.join(ROOT, 'evidence/lines'); mkdirSync(out, { recursive: true });
  const story = eds.find(e => e.edition === 'story');
  await session(path.join(ROOT, 'package'), async ({ browser, url }) => {
    for (const lang of ['zh-XC', 'ar-XB', 'en-XA']) {
      const p = await open(browser, `${url}/games/${story.folder}/index.html?lang=${lang}`, { width: 1280, height: 720 });
      await scene(p.tab, 'title'); await p.tab.waitForTimeout(1500);
      await p.tab.screenshot({ path: path.join(out, `${lang}-title.png`) });
      { const off = await p.tab.evaluate(() => [...document.querySelectorAll('#ui *')].filter(el => el.offsetParent && el.children.length === 0 && el.textContent.trim()).filter(el => { const b = el.getBoundingClientRect(); return b.width && (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.left < -1 || b.top < -1); }).map(el => (el.className || el.tagName) + ': ' + el.textContent.trim().slice(0, 24))); if (off.length) { ok = false; echo.push(`${lang}: the title runs off the window: ${off.slice(0, 3).join('; ')}`); } }   // (every word on the screen, not only unclipped)
      const dir = await p.tab.evaluate(() => [My3D2dge.lang.code, My3D2dge.lang.dir, document.querySelector('.dd-screen').dir]);
      if (lang === 'ar-XB' && dir[2] !== 'rtl') { ok = false; echo.push(`ar-XB: the title is not right to left (${dir})`); }
      await p.tab.evaluate(() => __drover.game.go('story', {})); await scene(p.tab, 'story'); await p.tab.waitForTimeout(2500);
      await p.tab.screenshot({ path: path.join(out, `${lang}-story.png`) });
      { const off = await p.tab.evaluate(() => [...document.querySelectorAll('#ui *')].filter(el => el.offsetParent && el.children.length === 0 && el.textContent.trim()).filter(el => { const b = el.getBoundingClientRect(); return b.width && (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.left < -1 || b.top < -1); }).map(el => (el.className || el.tagName) + ': ' + el.textContent.trim().slice(0, 24))); if (off.length) { ok = false; echo.push(`${lang}: play runs off the window: ${off.slice(0, 3).join('; ')}`); } }
      const over = await p.tab.evaluate(() => [...document.querySelectorAll('#ui *')].filter(el => el.offsetParent && el.children.length === 0 && el.textContent && (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible')).map(el => el.className + ': ' + el.textContent.slice(0, 30)));
      if (over.length) { ok = false; echo.push(`${lang}: text cut off: ${over.slice(0, 3).join('; ')}`); }
      // a panel too: the journal, opened with its own key (three columns of the language's words)
      await p.tab.keyboard.press('KeyJ'); await p.tab.waitForTimeout(1200); await p.tab.screenshot({ path: path.join(out, `${lang}-journal.png`) });
      const overJ = await p.tab.evaluate(() => ([...document.querySelectorAll('.dd-panel')].flatMap(pn => { const P = pn.getBoundingClientRect(); return [...pn.querySelectorAll('*')].filter(el => el.children.length === 0 && el.textContent.trim()).filter(el => { const b = el.getBoundingClientRect(); return b.width && (b.right > P.right + 1 || b.left < P.left - 1); }).map(el => 'outside its panel: ' + el.textContent.trim().slice(0, 24)); })).concat([...document.querySelectorAll('#ui *')].filter(el => el.offsetParent && el.children.length === 0 && el.textContent && (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible')).map(el => el.className + ': ' + el.textContent.slice(0, 30)))), opened = await p.tab.evaluate(() => !!document.querySelector('.dd-panel'));
      if (!opened || overJ.length) { ok = false; echo.push(`${lang}: the journal ${opened ? 'cuts off: ' + overJ.slice(0, 3).join('; ') : 'did not open'}`); }
      await p.tab.keyboard.press('KeyJ'); await p.tab.waitForTimeout(400);
      if (p.errors.length) { ok = false; echo.push(`${lang}: ${p.errors.slice(0, 2).join(' | ')}`); }
      await p.close();
    }
  });
  return { status: ok ? 'PASS' : 'FAIL', detail: `lines --check on ${eds.length === 1 ? 'the page' : eds.length + ' pages'}; lines-scan en-XA: 0 words outside lines${quick ? ' (story)' : ''}; zh-XC, ar-XB and en-XA shots of the title, play and the journal saved, none cut off (evidence/lines)`, echo };
};
