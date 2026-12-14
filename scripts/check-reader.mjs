import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

// Test against an already-running local preview. Do not start a second server.
const baseURL = process.env.PREVIEW_URL || 'http://localhost:4321/';
const project = JSON.parse(readFileSync('src/content/projects/price-watcher.json', 'utf8'));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  const desktopContent = new Map();
  async function checkParity(page, prefix, section, selector) {
    const links=await page.locator(selector).evaluateAll(items=>items.map(a=>[a.pathname,a.textContent.trim()]));
    assert.ok(links.length,`Missing ${section} links`);
    const key=prefix+section;
    if(desktopContent.has(key)) assert.deepEqual(links,desktopContent.get(key),`Mobile ${key} differs from desktop`);
    else desktopContent.set(key,links);
  }
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ baseURL, viewport: { width, height: 900 }, hasTouch:width<1024, isMobile:width<1024 });
    page.setDefaultTimeout(6000);
    const errors = [];
    const models = [];
    page.on('request', request => {if (request.url().endsWith('/computer.glb')) models.push(request.url())});
    page.on('pageerror', error => errors.push(error.message));
    for (const prefix of ['/', '/en/']) {
      await page.goto(prefix);
      if (width >= 1024) {
        await page.waitForSelector('.live canvas.workstation');
        assert.equal(await page.locator('dialog').evaluate(el=>el.style.getPropertyValue('--beam-width')),'0','The CRT should start off');
        await page.locator('.shelf header a').click();
        await page.waitForSelector('.desk.viewing');
        assert.equal(await page.evaluate(()=>scrollY),0,'The page must reach the top before zooming');
        await page.waitForSelector('#q');
        await checkParity(page,prefix,'projects','.explorer li[data-category] > a:visible');
        const menu=await page.locator('.site-header').boundingBox();
        assert.equal(new URL(page.url()).pathname,`${prefix}projects/`);
        await page.fill('#q','Kanban Board');
        await page.waitForSelector('.preview img');
        assert.ok(await page.evaluate(()=>{
          const box=selector=>document.querySelector(selector).getBoundingClientRect();
          return box('.listcol').top===box('.preview').top &&
            box('.listcol').bottom===box('.preview').bottom &&
            box('.colhead').bottom===box('.preview-head').bottom;
        }),'Filtered project and preview panes must line up');
        await page.fill('#q','');
        const previewPositions = await page.evaluate(()=>{
          const preview=document.querySelector('.preview');
          const title=document.querySelector('.window-title');
          return [600,850].map(y=>{
            scrollTo(0,y);
            if(document.querySelector('.colhead').getBoundingClientRect().top!==preview.getBoundingClientRect().top) return -1;
            return preview.getBoundingClientRect().top-title.getBoundingClientRect().bottom;
          });
        });
        assert.ok(previewPositions[0]>0 && previewPositions[0]===previewPositions[1],
          `Preview should stay below the sticky title bar: ${previewPositions}`);
        await page.locator('.os-link').first().click();
        await page.waitForSelector('dialog[open] [data-os="blog"]');
        assert.deepEqual(await page.locator('.bezel-top').boundingBox(),menu,'The desktop menu should match the program menu');
        await checkParity(page,prefix,'desktop','dialog[open] :is([data-os],[data-app]):visible');
        assert.equal(new URL(page.url()).hash,'#desktop');
        await page.locator('[data-os="blog"]').click();
        await page.waitForSelector('.os-page main');
        assert.deepEqual(await page.locator('.site-header').boundingBox(),menu,'The menu should not shift between programs');
        assert.equal(new URL(page.url()).pathname,`${prefix}blog/`);
        await checkParity(page,prefix,'blog','main ol li > a:visible');
        const maximize = page.locator('.window-title button');
        await maximize.click();
        assert.equal(await maximize.getAttribute('aria-pressed'),'true');
        await maximize.click();
        await page.locator('.window-title a').click();
        await page.waitForSelector('.live.viewing dialog[open]');
        assert.equal(await page.locator('dialog').evaluate(el=>el.style.getPropertyValue('--raster-height')),'1','Closing an app should leave the CRT on');
        await page.goBack();
        await page.locator('.os-link').last().click();
        await page.waitForSelector('.live.viewing dialog[inert]',{state:'attached'});
        await page.waitForSelector('.live:not(.viewing) .expand:focus');
        assert.equal(new URL(page.url()).hash,'');
      } else {
        await page.locator('.nav-toggle').tap();
        await page.locator('.mobile-desktop a').tap();
        await page.waitForSelector('dialog[open] [data-os="projects"]');
        assert.equal(await page.locator('.nav-toggle').getAttribute('aria-expanded'),'false');
        await checkParity(page,prefix,'desktop','dialog[open] :is([data-os],[data-app]):visible');
        await page.locator('[data-os="projects"]').tap();
        await page.waitForSelector('#q');
        await checkParity(page,prefix,'projects','.explorer li[data-category] > a:visible');
        await page.locator('.window-title a').tap();
        await page.locator('dialog[open] [data-os="blog"]').tap();
        await page.waitForSelector('.os-page main');
        await checkParity(page,prefix,'blog','main ol li > a:visible');
        await page.locator('.window-title a').tap();
        await page.locator('dialog[open] form button').tap();
        await page.waitForSelector('dialog[open]',{state:'hidden'});
      }
      await page.locator('.expand').click();
      await page.waitForSelector('dialog[open]');
      await page.locator('dialog[open] .bezel').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
      const close = page.locator('dialog[open] form button');
      const button = await close.boundingBox();
      const icon = await close.locator('svg').boundingBox();
      assert.ok(Math.abs(button.x + button.width / 2 - icon.x - icon.width / 2) < 0.5);
      assert.ok(Math.abs(button.y + button.height / 2 - icon.y - icon.height / 2) < 0.5);
      const activate = selector => width >= 1024 ? page.locator(selector).press('Enter') : page.locator(selector).tap();
      await activate('#secret');
      for (const id of ['snake','packet','stack']) {
        const disk=`[data-game="${id}"]`;
        await activate(disk);
        await page.waitForSelector('.play[data-state="ready"]');
        if(width>=1024) await page.keyboard.press('ArrowDown');
        else await activate('[data-key="down"]');
        await page.waitForSelector('.play[data-state="playing"]');
        await activate('.play .toggle');
        await page.waitForSelector('.play[data-state="paused"]');
        await activate('.play .restart');
        await page.waitForSelector('.play[data-state="playing"]');
        if(width>=1024) await page.keyboard.press('Escape');
        else await activate('.play .back');
        await page.waitForSelector(`${disk}:focus`);
      }
      if(width>=1024) await page.keyboard.press('Escape');
      else await activate('.library .back');
      await page.waitForSelector('dialog[open] #secret:focus');
      await activate('#secret');
      // Place the first byte straight ahead for a deterministic scoring round.
      await page.evaluate(()=>{window.originalRandom=Math.random;Math.random=()=>.5});
      await activate('[data-game="snake"]');
      await page.waitForSelector('.play[data-state="ready"]');
      await page.evaluate(()=>{Math.random=window.originalRandom;delete window.originalRandom});
      await activate('.play .toggle');
      await page.waitForFunction(()=>Number(document.querySelector('.scores b').textContent)>0);
      await page.waitForSelector('.play[data-state="lost"]');
      const best=await page.locator('.scores b').last().textContent();
      await activate('.play .toggle');
      assert.equal(await page.locator('.scores b').last().textContent(),best);
      await close.click();
      await page.waitForSelector('dialog[open]', { state: 'hidden' });
      // The native close event that docks the desktop follows removal of [open].
      if(width>=1024) await page.waitForSelector('.live:not(.viewing) dialog[inert]',{state:'attached'});
      await page.locator('.expand').click();
      const prices = page.locator('dialog[open] [data-app="price-watcher"]');
      await prices.click();
      assert.equal(await prices.isVisible(),false);
      const slider = page.locator('#price-watcher input');
      await slider.press('Home');
      await close.press('Escape');
      await prices.waitFor({ state: 'visible' });
      assert.ok(await prices.evaluate(el => document.activeElement === el));
      await page.keyboard.press('Escape');
      await page.waitForSelector('.expand:focus');
      await page.locator('.expand').click();
      await prices.click();
      assert.equal(await slider.inputValue(), '20');
      await close.click();

      const query = '?category=python-cli';
      await page.goto(`${prefix}projects/${query}`);
      await page.waitForSelector('#q:visible');
      const row = page.locator('li[data-category="python-cli"]').filter({ hasText: project.title });
      if (width >= 1024) await row.locator('a').first().press('Shift+Enter');
      else {
        await row.locator('.pv-btn').tap();
        assert.match(await row.locator('.preview-meta').innerText(),/price-watcher\.py/);
      }
      const code = page.locator('main pre:visible');
      assert.equal(await code.textContent(), project.codeSnippets[0].code);
      assert.ok(await code.evaluate(element => {
        const { overflowX, overflowY } = getComputedStyle(element);
        element.scrollTo(element.scrollWidth, element.scrollHeight);
        return overflowX === 'auto' && overflowY === 'auto' && element.scrollTop > 0 && element.scrollLeft > 0;
      }), 'The long sample should scroll on both axes');

      await page.locator('.open-paper:visible').click();
      await page.waitForSelector('#print-paper:visible');
      assert.equal(new URL(page.url()).pathname, `${prefix}projects/price-watcher/paper/`);
      assert.equal(new URL(page.url()).search, query);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.emulateMedia({media:'print'});
      assert.equal(await page.locator('.site-header:visible,.site-footer:visible,#print-paper:visible').count(),0);
      assert.ok(await page.locator('article footer p a').evaluate(el =>
        getComputedStyle(el, '::after').content.includes(el.href)));
      await page.emulateMedia({media:'screen'});
      await page.locator('#project-return').click();
      await page.waitForLoadState('load');
      await page.locator('#back').click();
      await page.waitForSelector('#q:visible');
      assert.equal(await page.inputValue('#category-filter'), 'python-cli');
    }
    assert.deepEqual(errors, []);
    if (width < 1024) assert.deepEqual(models, []);
    await page.close();
    console.log(`Reader checks passed in PL and EN at ${width}px`);
  }
} finally {
  await browser.close();
}
