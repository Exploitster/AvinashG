/* Browser regression checks for a visitor's journeys: navigation, résumé
 * access, the voice-wave loader, the assistant's recovery, the trip, the ride
 * and the ways the site must still work without motion, storage or scripts.
 *
 *   node scripts/qa-journeys.cjs     QA_PART=pages, loader, chat or parts for one
 */
const { launchBrowser, serveDocs } = require('./lib/browser.cjs');
const assert = require('node:assert/strict');
const { RESUME_URL, PAGES, isLibrary } = require('./lib/site.cjs');
async function assertDriveClick(page, selector) {
  let seen;
  const requested = new Promise(resolve => { seen = resolve; });
  await page.context().route('https://drive.google.com/**', async route => {
    seen(route.request().url());
    await route.fulfill({ contentType: 'text/html', body: '<h1>Drive destination intercepted for QA</h1>' });
  });
  const originalUrl = page.url();
  const popupPromise = page.context().waitForEvent('page', { timeout: 5000 });
  const [popup] = await Promise.all([popupPromise, page.locator(selector).click({ timeout: 5000 })]);
  let timer;
  try {
    const url = await Promise.race([requested, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Résumé click did not reach Google Drive')), 5000); })]);
    assert.equal(url, RESUME_URL);
    await popup.waitForLoadState('domcontentloaded');
    assert.equal(popup.url(), RESUME_URL);
    assert.equal(page.url(), originalUrl, 'resume leaves original page intact');
    await popup.close();
  } finally { clearTimeout(timer); }
}
/* the keyboard's own program, which the loader has to do without for a while */
const PROGRAM = '**/vendor/keyboard-*.js';
const fact = page => page.locator('#vloadFact:not(:empty)').innerText();

const PARTS = {
  async pages(browser, base) {
    const home = base + PAGES.READ;
    await Promise.all([[320, 768, 1440], [393, 1100, 1920]].map(async widths => { for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(home + '#/work');
      assert.deepEqual(await page.locator('#topbar .top-links a').allTextContents(), ['Work', 'Experience', 'About', 'Contact']);
      assert.equal((await page.locator('#navBody .drawer-link .dl-name').nth(1).textContent()).trim(), 'Work');
      for (const route of ['#/', '#/work', '#/experience', '#/about', '#/resume', '#/contact', '#/story', '#/thinking', '#/lab', '#/beyond', '#/trip', '#/work/chat360', '#/work/cordelia-cruises', '#/work/nosh-house', '#/work/yapita-health', '#/work/events-fusion', '#/not-a-page']) {
        await page.evaluate(hash => { location.hash = hash; }, route);
        await page.waitForFunction(hash => location.hash === hash && document.querySelector('#view h1'), route);
        assert.equal(await page.locator('#view h1').count(), 1, route + ': exactly one main heading');
        assert.notEqual(await page.title(), 'Avinash Garudapalli');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, route + ': no overflow');
        if (width <= 768) {
          const missingGutters = await page.locator('#view > section, #view > .cs-head, #view > .breadcrumbs').evaluateAll(nodes => nodes.filter(node => {
            const style = getComputedStyle(node);
            return parseFloat(style.paddingLeft) < 20 || parseFloat(style.paddingRight) < 20;
          }).map(node => node.className || node.tagName));
          assert.deepEqual(missingGutters, [], route + ': every mobile section has side padding');
        }
        assert(!/Add file|Your words go here|awaiting a real image|Open notes/.test(await page.locator('#view').innerText()));
        const resumeLinks = await page.locator('a').evaluateAll(nodes => nodes.filter(n => /résumé|resume/i.test(n.textContent)).map(n => ({ href: n.href, label: n.textContent.trim(), download: n.hasAttribute('download') })));
        assert(resumeLinks.length > 0, route + ': résumé access is available');
        for (const link of resumeLinks) {
          assert.equal(link.href, RESUME_URL, route + ': résumé opens the supplied Drive link');
          assert.match(link.label, /(View|Download) résumé/i);
          assert.equal(link.download, false, 'no local download attachment');
        }
        assert.equal(await page.locator('#printCv, [data-rec-open]').count(), 0, 'no print or notes launcher');
        // the site's own pages stay in this tab; everything else opens a safe new one
        const bad = await page.locator('a[href]:not([data-same-tab])').evaluateAll(nodes => nodes.filter(a => {
          const own = a.getAttribute('href').startsWith('#');
          return /^https?:/.test(a.href) && (own ? a.target === '_blank' : a.target !== '_blank' || !/noopener|noreferrer/.test(a.rel));
        }).map(a => a.href));
        assert.deepEqual(bad, [], route + ': link targets');
      }
      // a page opened from a list, and Back, land on the same place in the list
      await page.goto(home + '#/work');
      await page.waitForTimeout(400);
      await page.evaluate(() => window.scrollTo({ top: 450, behavior: 'instant' }));
      await page.waitForTimeout(150);
      const browsingY = await page.evaluate(() => scrollY);
      await page.locator('#view a[href="#/work/chat360"]').first().evaluate(n => n.click());
      await page.waitForFunction(() => location.hash === '#/work/chat360' && scrollY === 0);
      assert.equal(context.pages().length, 1, 'a case study opens in this tab');
      await page.goBack();
      await page.waitForFunction(y => location.hash === '#/work' && Math.abs(scrollY - y) < 10, browsingY);
      await page.evaluate(() => { location.hash = '#/resume'; });
      await page.locator('[data-resume-download]').first().waitFor();
      assert.equal(await page.locator('[data-resume-download]').first().getAttribute('href'), RESUME_URL);
      await page.emulateMedia({ media: 'print' });
      assert.equal(await page.locator('.cv-job').count(), 5);
      for (const item of await page.locator('.cv-job, .cv-block').all()) {
        assert.equal(await item.evaluate(n => getComputedStyle(n).opacity), '1', 'print includes every résumé section');
      }
      await page.emulateMedia({ media: 'screen' });
      if (await page.locator('#navToggle').isVisible()) {
        await page.locator('#navToggle').click();
        const menuResume = page.locator('#menuResume');
        assert(await menuResume.isVisible());
        assert.equal(await menuResume.getAttribute('target'), '_blank');
        await page.locator('#navClose').focus();
        await page.keyboard.press('Shift+Tab');
        assert(await page.evaluate(() => !!document.activeElement.closest('#navDrawer')), 'menu traps keyboard focus');
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#navToggle').getAttribute('aria-expanded'), 'false');
      } else assert(await page.locator('.top-links').isVisible(), 'without the menu button the header holds the links');
      await page.evaluate(() => { location.hash = '#/'; });
      await page.locator('.work-item').first().waitFor();
      assert.equal(await page.locator('.work-item:visible').count(), 3);
      assert.equal(await page.locator('[data-ask]').count(), 3);
      // the capability map: on a phone Next goes to the project after the one picked
      await page.evaluate(() => { location.hash = '#/work'; });
      await page.locator('.sysnode').first().waitFor();
      assert.equal(await page.locator('.rcard').count(), 5, 'every case study is listed');
      assert.match(await page.locator('.sysnode-name').first().innerText(), /Chat360 - Voice AI/);
      if (width <= 600) {
        await page.evaluate(() => {
          const first = document.querySelector('.sysnode[data-p="chat360"]');
          if (first.getAttribute('aria-pressed') === 'true') first.click();
          first.click();
          document.querySelector('#mapNext').click();
        });
        await page.waitForTimeout(300);
        assert.equal(await page.locator('.sysnode[aria-pressed="true"]').getAttribute('data-p'), 'cordelia-cruises', 'rapid selection then Next remains on the next project');
      } else assert.equal(await page.locator('#mapNext').isVisible(), false);
      // the solo trip as a journey: stop cards with photos, the legs between
      // them (never a bike or a flight), and what each lesson changed at work
      await page.evaluate(() => { location.hash = '#/trip'; });
      await page.locator('#tripStory').waitFor();
      const trip = await page.locator('#tripStory').evaluate(t => ({
        stops: [...t.querySelectorAll('.jr-stop')].map(n => n.dataset.place),
        photos: t.querySelectorAll('.jr-stop .jr-photo img').length,
        legs: [...t.querySelectorAll('.jr-how, .jr-feature h4')].map(n => n.textContent),
        lessons: t.querySelectorAll('.jr-end li').length,
        atWork: t.querySelectorAll('.jr-lesson').length,
      }));
      assert.deepEqual(trip.stops, ['Mumbai', 'Udaipur', 'Jaipur', 'Delhi', 'Kasol', 'Mumbai'], 'the journey visits every stop in order');
      assert.equal(trip.photos, trip.stops.length, 'every stop leads with its photo');
      assert.ok(trip.legs.some(l => /truck/i.test(l)) && trip.legs.some(l => /bus/i.test(l)), 'route shows the truck and the bus');
      assert.ok(!trip.legs.some(l => /bike|flight|fly/i.test(l)), 'route never mentions a bike or a flight');
      assert.equal(trip.lessons, 4, 'the journey ends with what it changed at work');
      assert.equal(trip.atWork, 4, 'each lesson sits on the stop or leg it came from');
      await page.evaluate(() => { location.hash = '#/about'; });
      await page.locator('.foundation-heading').first().waitFor();
      assert.equal(await page.locator('.foundation-heading').count(), 2);
      await page.locator('.portrait-still').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => { const face = document.querySelector('.portrait-still'); return face.complete && face.naturalWidth > 0 && face.offsetWidth > 100; });
      assert.deepEqual(errors, []);
      await context.close();
      console.log('PASS pages, headings, links, Back, print, menu, map and trip at ' + width + 'px');
    } }));
  },

  async loader(browser, base) {
    const home = base + PAGES.KEYBOARD;
    const loaderContext = await browser.newContext({ viewport: { width: 393, height: 851 }, reducedMotion: 'no-preference' });
    const loaderPage = await loaderContext.newPage();
    // time stands still, so the loader is there to be read however slow the machine
    await loaderPage.clock.install();
    await loaderPage.clock.pauseAt(new Date());
    await loaderPage.goto(home);
    const firstFact = await fact(loaderPage);
    assert.equal(firstFact.trim().split(/\s+/).length, 10);
    // the wave is a compositor animation, so it keeps moving while the page parses
    assert(await loaderPage.locator('#vload.waving').count(), 'voice waveform animates');
    assert.equal(await loaderPage.locator('#vloadWave i').first().evaluate(n => getComputedStyle(n).animationName), 'vwave');
    assert.deepEqual(await loaderPage.locator('#vload').locator('a, button').allInnerTexts(), ['View résumé'], 'the loader offers the résumé and nothing else');
    const seenFacts = new Set([firstFact]);
    for (let i = 0; i < 8; i++) {
      await loaderPage.reload();
      const next = await fact(loaderPage);
      assert(!seenFacts.has(next), 'loader facts never repeat during the session');
      assert.equal(next.trim().split(/\s+/).length, 10);
      seenFacts.add(next);
    }
    const siblingPage = await loaderContext.newPage();
    await siblingPage.goto(home);
    assert(!seenFacts.has(await fact(siblingPage)), 'new tabs share session fact history');
    await loaderContext.close();
    const cookieBlocked = await browser.newContext({ reducedMotion: 'reduce' });
    await cookieBlocked.addInitScript(() => Object.defineProperty(document, 'cookie', { get: () => '', set: () => {}, configurable: true }));
    const blockedPage = await cookieBlocked.newPage();
    const blockedFacts = new Set();
    for (let i = 0; i < 8; i++) {
      await blockedPage.goto(home);
      const next = await fact(blockedPage);
      assert(!blockedFacts.has(next), 'blocked cookies retain tab-session non-repetition');
      blockedFacts.add(next);
    }
    await cookieBlocked.close();
    const simultaneous = await browser.newContext({ reducedMotion: 'reduce' });
    await simultaneous.addInitScript(() => { Math.random = () => 0; });
    const tabs = await Promise.all(Array.from({ length: 6 }, () => simultaneous.newPage()));
    await Promise.all(tabs.map(tab => tab.goto(home)));
    const simultaneousFacts = await Promise.all(tabs.map(async tab => { await tab.locator('#vloadFact:not(:empty)').waitFor(); return fact(tab); }));
    assert.equal(new Set(simultaneousFacts).size, tabs.length, 'simultaneous fresh tabs claim distinct session quotes');
    await simultaneous.close();
    console.log('PASS ten-word lines that never repeat in a session, the wave, and only the résumé to press');

    // a page whose program is slow, or never comes
    const min = 2600, max = 15000;
    const stalled = await browser.newContext({ viewport: { width: 393, height: 851 }, reducedMotion: 'reduce' });
    const stalledPage = await stalled.newPage();
    await stalledPage.route(PROGRAM, route => route.abort());
    await stalledPage.clock.install();
    await stalledPage.clock.pauseAt(new Date());
    await stalledPage.goto(home);
    const stalledFact = await fact(stalledPage);
    const staticWave = await stalledPage.locator('#vloadWave').innerHTML();
    await stalledPage.clock.runFor(min + 200);
    assert(await stalledPage.locator('#vload').isVisible(), 'the loader waits for the board');
    await stalledPage.clock.runFor(1800);
    assert.notEqual(await fact(stalledPage), stalledFact, 'slow loads rotate facts');
    assert.equal(await stalledPage.locator('#vloadWave').innerHTML(), staticWave, 'reduced motion keeps waveform static');
    assert.equal(await stalledPage.locator('#vload.waving').count(), 0, 'reduced motion does not start the wave');
    await stalledPage.clock.runFor(max);
    assert.equal(await stalledPage.locator('#vload').count(), 0, 'stalled main script cannot trap visitors');
    await stalled.close();
    const quick = await browser.newContext({ reducedMotion: 'reduce' });
    const quickPage = await quick.newPage();
    await quickPage.goto(home);
    const shownAt = Date.now();
    await quickPage.waitForSelector('body.kb-flat', { state: 'attached' });
    await quickPage.waitForTimeout(700);
    assert(await quickPage.locator('#vload').isVisible(), 'a fast load still leaves reading time');
    await quickPage.locator('#vload').waitFor({ state: 'detached' });
    assert(Date.now() - shownAt < min + 2500, 'a ready page clears the loader soon after the minimum');
    await quick.close();
    for (const slow of [false, true]) {
      const context = await browser.newContext({ viewport: { width: 393, height: 851 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      if (slow) await page.route(PROGRAM, route => setTimeout(() => route.continue().catch(() => {}), 2500));
      await page.goto(home, { waitUntil: 'commit' });
      await page.locator('.vload-actions a').waitFor({ state: 'visible' });
      if (slow) assert.equal(await page.locator('#view h1').count(), 0, 'main script has not arrived yet');
      await assertDriveClick(page, '.vload-actions a');
      await context.close();
    }
    console.log('PASS slow-load rotation, reading time, a stalled page, and the résumé from the loader');

    // the page holds still behind the loader; the first scroll dismisses it
    for (const how of ['wheel', 'flick', 'key', 'tab']) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto(home, { waitUntil: 'commit' });
      await page.locator('#vload.on').waitFor();
      await page.waitForSelector('body.kb-flat', { state: 'attached' });
      await page.mouse.move(640, 400);
      if (how === 'wheel') {
        const t0 = Date.now();
        for (let i = 0; i < 3; i++) await page.mouse.wheel(0, 120);
        await page.locator('#vload').waitFor({ state: 'detached', timeout: 1500 });
        assert(Date.now() - t0 < 1500, 'wheel input dismisses the loader promptly');
      } else if (how === 'flick') {
        for (let i = 0, d = 160; i < 30; i++, d *= 0.9) { await page.mouse.wheel(0, Math.max(4, Math.round(d))); await page.waitForTimeout(50); }
      } else if (how === 'key') await page.keyboard.press('Space');
      else {
        await page.keyboard.press('Tab');
        assert(await page.evaluate(() => document.activeElement.matches('.vload-actions a')), 'Tab reaches the résumé on the loader');
      }
      await page.locator('#vload').waitFor({ state: 'detached' });
      await page.waitForTimeout(400);
      assert.equal(await page.evaluate(() => scrollY), 0, how + ' on the loader leaves the page at its start');
      await page.mouse.wheel(0, 300);
      await page.waitForFunction(() => scrollY > 100);
      await context.close();
    }
    // a page linked to is never behind the loader
    const deep = await browser.newPage({ reducedMotion: 'reduce' });
    await deep.goto(home + '#/work');
    await deep.locator('.work-item').first().waitFor();
    assert.equal(await deep.locator('#vload').count(), 0);
    await deep.close();
    console.log('PASS the page holds still behind the loader, and a linked page has none');
  },

  async chat(browser, base) {
    const home = base + PAGES.READ;
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(home + '#/');
    let mode = 'failure';
    const requests = [];
    await page.route('**/api/chat', route => {
      if (route.request().method() === 'POST') requests.push(route.request().postDataJSON());
      if (mode === 'hang') return;
      const headers = { 'Access-Control-Allow-Origin': '*' };
      if (mode === 'failure') return route.fulfill({ status: 503, contentType: 'application/json', headers, body: '{"error":"upstream unavailable"}' });
      if (mode === 'malformed') return route.fulfill({ status: 200, contentType: 'application/json', headers, body: 'invalid JSON' });
      if (mode === 'badSources') return route.fulfill({ status: 200, contentType: 'application/json', headers, body: '{"answer":"An answer with no valid sources.","sources":{"bad":true}}' });
      return route.fulfill({ status: 200, contentType: 'application/json', headers, body: JSON.stringify({ answer: 'Chat360 Voice AI ownership.', sources: [{ title: 'Contact', route: '#/contact' }, { title: 'Chat360', route: '#/work/chat360' }] }) });
    });
    await page.locator('[data-ask]').first().evaluate(n => n.click());
    await page.locator('[data-chat-retry]').waitFor();
    assert(await page.locator('#chatLog a[href="#/work"]').count(), 'failure offers a useful independent route');
    mode = 'success';
    await page.locator('[data-chat-retry]').click();
    await page.waitForFunction(() => document.getElementById('chatLog').innerText.includes('Chat360 Voice AI ownership.'));
    assert.equal(await page.locator('.msg-src a').last().getAttribute('href'), '#/contact');
    await page.locator('#chatInput').fill('Tell me about Nosh House');
    await page.locator('#chatForm').evaluate(form => form.requestSubmit());
    await page.waitForFunction(() => !document.getElementById('chatSend').disabled);
    await page.locator('[data-chat-retry]').first().click();
    await page.waitForFunction(() => !document.getElementById('chatSend').disabled);
    assert.equal(await page.locator('.msg-you').count(), 3, 'retrying an older question creates an explicit new user turn');
    assert.equal(requests.at(-1).history.at(-1).role, 'model', 'retry history preserves the newer answer');
    await page.locator('#chatClear').focus();
    await page.keyboard.press('Shift+Tab');
    assert(await page.evaluate(() => !!document.activeElement.closest('.chat')), 'chat traps keyboard focus');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#chatScrim').isVisible(), false);
    await page.locator('[data-ask]').first().evaluate(n => n.click());
    await page.waitForFunction(() => document.getElementById('chatLog').innerText.includes('Chat360 Voice AI ownership.'));
    await page.locator('#chatClear').click();
    mode = 'malformed';
    await page.locator('#chatInput').fill('What did Avinash build?');
    await page.locator('#chatForm').evaluate(form => form.requestSubmit());
    await page.locator('[data-chat-retry]').waitFor();
    assert(!(await page.locator('#chatLog').innerText()).includes('SyntaxError'));
    await page.locator('#chatClear').click();
    mode = 'badSources';
    await page.locator('#chatInput').fill('What did Avinash build?');
    await page.locator('#chatForm').evaluate(form => form.requestSubmit());
    await page.waitForFunction(() => document.getElementById('chatLog').innerText.includes('An answer with no valid sources.'));
    assert.equal(await page.locator('.msg-src a').count(), 0);
    await page.locator('#chatClear').click();
    await context.setOffline(true);
    await page.locator('#chatInput').fill('Offline question');
    await page.locator('#chatForm').evaluate(form => form.requestSubmit());
    assert((await page.locator('#chatLog').innerText()).includes('offline'));
    await context.setOffline(false);
    await page.locator('#chatClear').click();
    mode = 'hang';
    await page.clock.install();
    await page.locator('#chatInput').fill('Slow question');
    await page.locator('#chatForm').evaluate(form => form.requestSubmit());
    await page.waitForFunction(() => document.getElementById('chatLog').innerText.includes('reading the site'));
    await page.clock.fastForward(26000);
    await page.locator('[data-chat-retry]').waitFor();
    assert((await page.locator('#chatLog').innerText()).includes('too long'));
    await page.locator('#chatClear').click();
    await page.locator('#chatInput').fill('Cancel this question');
    await page.locator('#chatForm').evaluate(form => form.requestSubmit());
    await page.locator('#chatClear').click();
    await page.clock.fastForward(26000);
    assert.equal(await page.locator('#chatLog .msg').count(), 0, 'cancelled requests do not append stale answers');
    // an answer's source opens its page, in this tab
    mode = 'success';
    await page.locator('#chatInput').fill('What did Avinash build?');
    await page.locator('#chatForm').evaluate(form => form.requestSubmit());
    await page.locator('.msg-src a[href="#/work/chat360"]').click();
    await page.waitForFunction(() => location.hash === '#/work/chat360');
    assert.equal(await page.locator('#chatScrim').isVisible(), false, 'the chat steps aside for the page');
    await context.close();
    const storage = await browser.newContext({ reducedMotion: 'reduce' });
    await storage.addInitScript(() => {
      Storage.prototype.getItem = () => { throw new Error('storage blocked'); };
      Storage.prototype.setItem = () => { throw new Error('storage blocked'); };
    });
    for (const file of [PAGES.READ, PAGES.KEYBOARD]) {
      const nojs = await browser.newContext({ javaScriptEnabled: false });
      const plain = await nojs.newPage();
      await plain.goto(base + file);
      assert(await plain.locator('.offline-profile a[href^="mailto:"]').isVisible());
      await nojs.close();
      const safe = await storage.newPage();
      await safe.route(isLibrary, route => route.abort());
      await safe.goto(base + file + '#/work');
      await safe.locator('#view h1').waitFor();
      assert.equal(await safe.locator('#view h1').count(), 1);
      assert.equal(await safe.locator('#view .rcard').count(), 5);
    }
    await storage.close();
    console.log('PASS assistant success, failure, retry, source validation, malformed responses, offline, timeout, cancellation, keyboard focus, blocked storage, missing libraries and no-JavaScript recovery');
  },

  async parts(browser, base) {
    const home = base + PAGES.READ;
    // products open in a new tab; the video asks YouTube for nothing until play
    const links = await browser.newContext({ reducedMotion: 'reduce' });
    const from = await links.newPage();
    await from.goto(home + '#/');
    const external = from.locator('.live-rows a').first();
    const destination = new URL(await external.getAttribute('href')).href;
    await links.route(destination, route => route.fulfill({ contentType: 'text/html', body: '<h1>External destination intercepted for QA</h1>' }));
    const [popup] = await Promise.all([links.waitForEvent('page'), external.click()]);
    await popup.waitForLoadState('domcontentloaded');
    assert.equal(popup.url(), destination);
    assert.equal(await popup.evaluate(() => window.opener), null, 'the new page has no opener access');
    assert.equal(await from.evaluate(() => location.hash), '#/');
    const video = await links.newPage();
    await video.route(/youtube|ytimg/, route => route.fulfill({ contentType: 'text/html', body: '' }));
    await video.goto(base + PAGES.KEYBOARD + '#/youtube');
    await video.locator('#ytPlay').waitFor();
    assert.equal(await video.locator('#ytBox iframe').count(), 0, 'no YouTube player before a click');
    await video.locator('#ytPlay').click();
    assert.match(await video.locator('#ytBox iframe').getAttribute('src'), /youtube-nocookie\.com\/embed\/dUThArL9RoY\?autoplay=1/);
    await links.close();
    console.log('PASS products open in a new tab, and YouTube loads only on play');

    // the footer ride: hold to rev, let go to rate; past 5 the bike wheelies
    // across the frame and stays whole inside it at the top of the lift
    for (const width of [390, 1280]) {
      const ride = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await ride.newPage();
      const errors = [], sent = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/api/feedback', route => { sent.push(route.request().postData()); route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"ok":true}' }); });
      await page.goto(home + '#/');
      await page.locator('.hero-new').waitFor();
      await page.locator('#rideStage').scrollIntoViewIfNeeded();
      assert.equal(await page.locator('#rideHow li').count(), 3, 'the ride explains itself in three steps');
      const t = await page.locator('#rideThrottle').boundingBox();
      assert(t.height >= 44, 'throttle is a comfortable target');
      await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2);
      await page.mouse.down(); await page.waitForTimeout(1500); await page.mouse.up();
      const rated = await page.locator('#rideLevel').innerText();
      assert.match(rated, /^[1-5] · /, `revving gives a rating (${rated})`);
      await page.waitForFunction(() => document.getElementById('rideForm') && !document.getElementById('rideForm').hidden, null, { timeout: 5000 }).catch(() => {});
      await page.locator('#rideAgain').click();
      await page.locator('.ride-pick[data-rate="6"]').click();
      await page.waitForTimeout(2200);
      const fit = await page.evaluate(() => {
        const s = document.getElementById('rideStage').getBoundingClientRect(), b = document.getElementById('rbBike').getBoundingClientRect();
        return { inside: b.left >= s.left - 3 && b.right <= s.right + 3 && b.top >= s.top - 3 && b.bottom <= s.bottom + 3, b: [b.left, b.top, b.right, b.bottom].map(Math.round), s: [s.left, s.top, s.right, s.bottom].map(Math.round) };
      });
      assert(fit.inside, `the whole bike stays in frame mid-wheelie at ${width}px (${JSON.stringify(fit)})`);
      await page.locator('#rideThanks').waitFor({ state: 'visible', timeout: 4000 });
      assert.deepEqual(errors, []);
      await ride.close();
    }
    console.log('PASS footer ride: rev to rate, and a wheelie that stays whole in frame');

    // joined grids stay whole while the page moves, the email wraps at the @,
    // captions sit on a dark scrim, and the experience labels fit their cards
    for (const width of [390, 1440]) {
      const polish = await browser.newContext({ viewport: { width, height: 844 }, isMobile: width < 700, hasTouch: width < 700 });
      const page = await polish.newPage();
      await page.goto(home + '#/contact');
      for (const route of ['#/contact', '#/story']) {
        await page.evaluate(h => { location.hash = h; }, route);
        await page.waitForTimeout(600);
        const height = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < height; y += 280) {
          await page.evaluate(v => window.scrollTo(0, v), y);
          await page.waitForTimeout(60);
          const escape = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('.rel, .contact-grid')].flatMap(grid => {
            const g = grid.getBoundingClientRect();
            return [...grid.children].map(cell => { const c = cell.getBoundingClientRect(); return Math.max(c.bottom - g.bottom, g.top - c.top); });
          })));
          assert(escape <= 1, `joined grid cells stay inside their frame on ${route} at ${width}px, y=${y} (${escape}px out)`);
        }
      }
      assert.equal(await page.locator('.photo-plate figcaption').first().evaluate(n => getComputedStyle(n).color), 'rgb(244, 246, 242)', 'photo captions are light on a dark scrim');
      await page.evaluate(() => { location.hash = '#/contact'; });
      await page.waitForTimeout(600);
      assert.match(await page.locator('.contact-cell .cv').first().innerHTML(), /<wbr>@/, 'the email can wrap before the @');
      await page.evaluate(() => { location.hash = '#/experience'; });
      await page.waitForTimeout(800);
      const clipped = await page.$$eval('.hs-name', names => names.filter(n => n.scrollWidth > n.clientWidth + 1).length);
      assert.equal(clipped, 0, `experience track labels fit their cards at ${width}px`);
      await page.evaluate(() => { location.hash = '#/work'; });
      await page.waitForTimeout(600);
      assert.doesNotMatch(await page.locator('section', { hasText: 'What each project used' }).first().innerText(), /click|\. or /i, 'the map\'s hint is device-neutral');
      await polish.close();
    }
    console.log('PASS whole grids, email wrap, caption scrim, track labels, device-neutral copy');
  }
};

const only = process.env.QA_PART;
assert.ok(!only || PARTS[only], 'QA_PART is one of ' + Object.keys(PARTS).join(', '));
(async () => {
  const { server, base } = await serveDocs();
  const browser = await launchBrowser();
  try { for (const name of Object.keys(PARTS)) if (!only || only === name) await PARTS[name](browser, base); }
  finally { await browser.close(); if (server) server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
