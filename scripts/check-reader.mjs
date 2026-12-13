import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

// Test against an already-running local preview. Do not start a second server.
const baseURL = process.env.PREVIEW_URL || 'http://localhost:4321/';
const project = JSON.parse(readFileSync('src/content/projects/price-watcher.json', 'utf8'));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ baseURL, viewport: { width, height: 900 } });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const prefix of ['/', '/en/']) {
      await page.goto(prefix);
      await page.locator('.expand').click();
      const close = page.locator('dialog form button');
      const button = await close.boundingBox();
      const icon = await close.locator('svg').boundingBox();
      assert.ok(Math.abs(button.x + button.width / 2 - icon.x - icon.width / 2) < 0.5);
      assert.ok(Math.abs(button.y + button.height / 2 - icon.y - icon.height / 2) < 0.5);
      await close.click();
      await page.waitForSelector('dialog', { state: 'hidden' });
      await page.locator('.expand').click();
      const prices = page.locator('dialog [data-app="price-watcher"]');
      await prices.click();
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
      else await row.locator('.pv-btn').click();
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
    await page.close();
    console.log(`Reader checks passed in PL and EN at ${width}px`);
  }
} finally {
  await browser.close();
}
