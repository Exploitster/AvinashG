const { launchBrowser, serveDocs, DOCS } = require('./lib/browser.cjs');
const { PAGES } = require('./lib/site.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  // nothing holds up the first paint: every script file is deferred or a module
  for (const file of ['index.html', 'normal.html', 'desk.html']) {
    const html = fs.readFileSync(path.join(DOCS, file), 'utf8');
    const tags = [...html.matchAll(/<script[^>]+src=[^>]+>/g)].map(m => m[0]);
    assert(tags.length && tags.every(tag => /defer|type="module"/.test(tag)), file + ': ' + tags);
    assert(!/<link rel="stylesheet"/.test(html), file + ': the styles are in the page');
  }
  const { server, base: root } = await serveDocs();
  const base = root + PAGES.DESK; // the normal version, opening included
  const browser = await launchBrowser();
  try {
    for (const mode of ['desktop', 'touch', 'reduced']) {
      const context = await browser.newContext({ viewport: { width: mode === 'touch' ? 393 : 1440, height: 900 }, hasTouch: mode === 'touch', isMobile: mode === 'touch', reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
      const page = await context.newPage();
      const requests = [], errors = [];
      page.on('request', r => requests.push(r.url()));
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(base, { waitUntil: 'domcontentloaded' });
      await page.locator('#vload').waitFor({ state: 'hidden' });
      assert.equal(await page.locator('#view h1').count(), 1, 'boot runs once after deferred dependencies');
      assert.equal(requests.some(url => /\/vendor\/(glide|kb-scene)/.test(url)), false, 'scrolling is native: no wheel smoother is loaded');
      assert.equal(requests.some(url => /glitch.*webp/.test(url)), mode !== 'reduced');
      assert.deepEqual(errors, []);
      console.log('PASS deferred startup, responsive assets and native scrolling: ' + mode);
      await context.close();
    }
  } finally { await browser.close(); if (server) server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
