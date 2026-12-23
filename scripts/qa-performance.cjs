const { launchBrowser, serveDocs } = require('./lib/browser.cjs');
const { PAGES } = require('./lib/site.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const html = fs.readFileSync('docs/normal.html', 'utf8');
  assert(!/SplitText\.min|ScrambleTextPlugin\.min|portrait-glitch\.gif/.test(html));
  const tags = [...html.matchAll(/<script[^>]+src=[^>]+>/g)].map(m => m[0]);
  assert.equal(tags.length, 2);
  assert(tags.every(tag => tag.includes('defer')));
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
      assert.equal(requests.some(url => url.includes('lenis')), false, 'scrolling is native: no wheel smoother is loaded');
      assert.equal(requests.some(url => /glitch.*webp/.test(url)), mode !== 'reduced');
      assert.deepEqual(errors, []);
      console.log('PASS deferred startup, responsive assets and native scrolling: ' + mode);
      await context.close();
    }
  } finally { await browser.close(); if (server) server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
