/* Run against the built site: node scripts/qa-portfolio-refinements.cjs (serves docs/ itself; QA_BASE_URL overrides) */
const { launchBrowser, serveDocs } = require('./lib/browser.cjs');
const { RESUME_URL, PAGES, isLibrary } = require('./lib/site.cjs');
const assert = require('node:assert/strict');
(async () => {
  const { server, base: root } = await serveDocs();
  const base = root + PAGES.DESK; // the normal version, opening included
  const browser = await launchBrowser();
  try {
    for (const width of [320, 393, 600, 768, 1024, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base);
      
      await page.locator('#vload').waitFor({ state: 'hidden' });
      const disclosures = page.locator('.skill-disclosure');
      assert.equal(await disclosures.count(), 2, 'both skill groups are independently collapsible');
      for (const disclosure of await disclosures.all()) {
        const allSkills = await disclosure.locator('li').count();
        const previewCount = await disclosure.locator('li:visible').count();
        assert(previewCount > 0, 'collapsed skill groups retain a visible first row');
        const tops = await disclosure.locator('li:visible').evaluateAll(nodes => nodes.map(n => Math.round(n.getBoundingClientRect().top)));
        assert.equal(new Set(tops).size, 1, 'preview shows exactly one complete row');
        const toggle = disclosure.locator('button');
        if (previewCount === allSkills) {
          assert.equal(await toggle.isVisible(), false, 'no redundant toggle when every skill fits in one row');
          continue;
        }
        assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
        assert.match(await toggle.innerText(), /View more/);
        await toggle.scrollIntoViewIfNeeded();
        await toggle.focus();
        await page.keyboard.press('Enter');
        assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
        assert.equal(await disclosure.locator('li:visible').count(), allSkills, 'all skills remain accessible');
        assert.match(await toggle.innerText(), /View less/);
        await page.keyboard.press('Space');
        assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
        assert.equal(await disclosure.locator('li:visible').count(), previewCount);
      }
      if (width === 393) {
        const tools = disclosures.first();
        const narrowCount = await tools.locator('li:visible').count();
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.waitForFunction(count => document.querySelectorAll('.skill-icons li:not([hidden])').length > count, narrowCount);
        await tools.locator('button').click();
        await page.setViewportSize({ width, height: 900 });
        assert.equal(await tools.locator('li:visible').count(), await tools.locator('li').count(), 'expanded state survives resizing');
        await tools.locator('button').click();
        assert.equal(await tools.locator('li:visible').count(), narrowCount, 'collapse uses the new viewport width');
      }
      await page.locator('#navToggle').click();
      const menuResume = page.locator('#menuResume');
      assert(await menuResume.isVisible());
      assert.equal(await menuResume.getAttribute('target'), '_blank');
      assert.equal(await menuResume.getAttribute('href'), RESUME_URL);
      await page.locator('#navClose').click();
      const geometry = await page.locator('#outcomeRail').evaluate(rail => {
        const cards = [...rail.children].map(n => n.getBoundingClientRect());
        const bounds = rail.getBoundingClientRect();
        return { display: getComputedStyle(rail).display, count: cards.length,
          fraction: (bounds.right - cards[2].left) / cards[2].width,
          firstX: cards[0].left, secondX: cards[1].left };
      });
      assert.equal(geometry.count, 6);
      assert.equal(geometry.display, width <= 600 ? 'flex' : 'grid');
      if (width <= 600) {
        assert(Math.abs(geometry.fraction - 0.5) < 0.03, `${width}: two full outcomes plus half a third`);
        await page.locator('[data-rail="outcomeRail"][data-direction="1"]').scrollIntoViewIfNeeded();
        await page.locator('[data-rail="outcomeRail"][data-direction="1"]').click();
        await page.waitForFunction(() => document.querySelector('#outcomeRail').scrollLeft > 0);
        const caseGeometry = await page.locator('#selectedResults').evaluate(n => ({ display: getComputedStyle(n).display, scrollable: n.scrollWidth > n.clientWidth }));
        assert.equal(caseGeometry.display, 'flex');
        assert(caseGeometry.scrollable);
        await page.locator('#mapNext').scrollIntoViewIfNeeded();
        await page.locator('#mapNext').click();
        assert.equal(await page.locator('.sysnode[aria-pressed="true"]').count(), 1);
        await page.evaluate(() => {
          const first = document.querySelector('.sysnode[data-p="chat360"]');
          if (first.getAttribute('aria-pressed') === 'true') first.click();
          first.click();
          document.querySelector('#mapNext').click();
        });
        await page.waitForTimeout(300);
        assert.equal(await page.locator('.sysnode[aria-pressed="true"]').getAttribute('data-p'), 'cordelia-cruises', 'rapid selection then Next remains on the next project');
      } else {
        assert.equal(await page.locator('.outcome-controls').isVisible(), false);
        assert.equal(await page.locator('#mapNext').isVisible(), false);
        assert.equal(await page.locator('#selectedResults').evaluate(n => getComputedStyle(n).display), 'grid');
      }
      // "What I've been up to" is the solo trip as a journey: stop cards with
      // photos, the legs between them (trains, the truck, the bus; never a
      // bike or a flight), and what each lesson changed at work.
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
      assert.equal(await page.locator('#view article.rec').count(), 0, 'no other recent cards remain');
      // Case-study cards flip: the front shows only the numbers; a click turns
      // it to what I did and the case-study link, and Escape turns it back.
      const flip = page.locator('#selectedResults .rcard.flip').first();
      await flip.scrollIntoViewIfNeeded();
      assert.equal(await flip.locator('.flip-back').getAttribute('aria-hidden'), 'true', 'details start hidden');
      assert(await flip.locator('.flip-back').evaluate(n => n.inert), 'hidden details take no focus');
      const heights = () => page.locator('#selectedResults .rcard.flip').evaluateAll(cs => cs.map(c => Math.round(c.getBoundingClientRect().height)));
      // The resting card fits its front: no band of empty space above the
      // button (the hidden back must not set the height).
      const slack = await flip.locator('.flip-front').evaluate(f => {
        const fig = f.querySelector('.rcard-figs').getBoundingClientRect(), cta = f.querySelector('.flip-cta').getBoundingClientRect();
        return Math.round(cta.top - fig.bottom);
      });
      assert(slack < 90, `${width}: ${slack}px of empty space between the numbers and the flip button`);
      const resting = await heights();
      await flip.locator('.flip-cta').click();
      await page.waitForFunction(() => document.querySelector('#selectedResults .rcard.flip').classList.contains('is-flipped'));
      assert.equal(await flip.locator('.flip-cta').getAttribute('aria-expanded'), 'true');
      assert.equal(await flip.locator('.flip-open').getAttribute('href'), '#/work/chat360');
      assert(await flip.locator('.flip-open').evaluate(n => n === document.activeElement), 'focus moves to the case-study link');
      await page.waitForTimeout(800);
      const open = await heights();
      assert.deepEqual(open.slice(1), resting.slice(1), 'neighbours keep their resting height while a card is turned');
      assert(await flip.locator('.flip-back').evaluate(b => b.querySelector('.flip-actions').getBoundingClientRect().bottom <= b.getBoundingClientRect().bottom + 1), 'the turned card grows to fit its back');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('#selectedResults .rcard.flip').classList.contains('is-flipped'));
      assert(await flip.locator('.flip-cta').evaluate(n => n === document.activeElement), 'focus returns to the flip button');
      await page.waitForTimeout(900);
      assert.deepEqual(await heights(), resting, 'every card returns to its resting height');
      assert.match(await page.locator('.sysnode-name').first().innerText(), /Chat360 - Voice AI/);
      for (const route of ['#/about', '#/contact', '#/work/chat360']) {
        await page.evaluate(hash => { location.hash = hash; }, route);
        await page.waitForFunction(hash => location.hash === hash, route);
        // the Normal / Interactive switch is marked to stay in this tab on purpose
        const bad = await page.locator('a[href]:not([data-same-tab])').evaluateAll(nodes => nodes.filter(a => {
          const href = a.getAttribute('href');
          return /^https?:/.test(a.href) && (!href.startsWith('#') || href.startsWith('#/')) && (a.target !== '_blank' || !a.rel.includes('noopener'));
        }).map(a => a.href));
        assert.deepEqual(bad, [], 'all page destinations open safe new tabs');
        if (route === '#/about') {
          assert.equal(await page.locator('.foundation-heading').count(), 2);
          assert.equal(await page.locator('#view .portrait-motion').getAttribute('width'), '960');
          assert.equal(await page.locator('#view .portrait-motion').getAttribute('height'), '1278');
        }
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      }
      assert.deepEqual(errors, []);
      console.log(`PASS requested layouts, carousel interaction, labels, headings and link policy at ${width}px`);
      await context.close();
    }
    const context = await browser.newContext({ viewport: { width: 393, height: 851 } });
    const page = await context.newPage();
    await page.goto(base);
    await page.locator('#vload').waitFor({ state: 'hidden' });
    const before = await page.locator('#scrText').textContent();
    const boxes = await page.evaluate(() => ({
      cue: document.querySelector('#scrollCue').getBoundingClientRect().toJSON(),
      resume: document.querySelector('.intro-resume').getBoundingClientRect().toJSON(),
      monitor: document.querySelector('#scrArea').getBoundingClientRect().toJSON()
    }));
    assert(boxes.cue.bottom + 16 <= boxes.monitor.top, 'intro actions have monitor clearance');
    assert(boxes.cue.right + 4 <= boxes.resume.left, 'intro actions do not collide');
    for (const y of [100, 300, 600]) {
      await page.evaluate(top => window.scrollTo(0, top), y);
      await page.waitForTimeout(250);
      assert.equal(await page.locator('#scrText').textContent(), before, 'PC text does not change on scroll');
    }
    assert.match(await page.locator('#scrollCue').textContent(), /Scroll to know more/);
    // once scrolled, the first-screen buttons leave together and stop taking taps
    const acts = await page.evaluate(() => { const a = getComputedStyle(document.querySelector('.intro-actions')); return { o: +a.opacity, v: a.visibility, pe: a.pointerEvents }; });
    assert(acts.o < 0.05 && acts.v === 'hidden' && acts.pe === 'none', 'intro actions disappear on scroll: ' + JSON.stringify(acts));
    await page.evaluate(() => window.scrollTo(0, document.querySelector('#spacer').offsetHeight + 900));
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#stage')).visibility === 'hidden');
    const landing = await page.locator('#view .hero h1').boundingBox();
    assert(landing.y >= 50 && landing.y < 260, 'a fast intro flick lands on the first hero heading');
    const landedY = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, 400);
    await page.waitForFunction(y => scrollY > y + 100, landedY);
    assert.equal(await page.locator('#stage').evaluate(n => getComputedStyle(n).visibility), 'hidden', 'normal scrolling continues after landing');
    await context.close();
    console.log('PASS normal-motion intro text, button spacing and zoom scroll');
    for (const [width, missingLibraries] of [[320, false], [768, false], [1440, false], [393, true]]) {
      const flickContext = await browser.newContext({ viewport: { width, height: 900 } });
      if (missingLibraries) await flickContext.route(isLibrary, route => route.abort());
      const flickPage = await flickContext.newPage();
      await flickPage.goto(base);
      await flickPage.reload(); // persisted history entries must still land at the hero
      await flickPage.locator('#vload').waitFor({ state: 'hidden' });
      await flickPage.mouse.wheel(0, 2500);
      await flickPage.waitForFunction(() => getComputedStyle(document.querySelector('#stage')).visibility === 'hidden');
      const hero = await flickPage.locator('#view .hero').boundingBox();
      const heading = await flickPage.locator('#view .hero h1').boundingBox();
      const barHeight = await flickPage.locator('#topbar').evaluate(n => n.offsetHeight);
      assert(Math.abs(hero.y - barHeight) <= 2 && heading.y >= barHeight && heading.y + heading.height < 900, `${width}px: wheel flick lands at the start of the hero, missingLibraries=${missingLibraries}`);
      const startY = await flickPage.evaluate(() => scrollY);
      await flickPage.mouse.wheel(0, 500);
      await flickPage.waitForFunction(y => scrollY > y + 200, startY);
      await flickContext.close();
    }
    console.log('PASS fast wheel handoff and continued scrolling on mobile, tablet, desktop and missing-library fallback');
    const touchContext = await browser.newContext({ viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true });
    const touchPage = await touchContext.newPage();
    await touchPage.goto(base);
    await touchPage.locator('#vload').waitFor({ state: 'hidden' });
    await touchPage.evaluate(() => scrollTo(0, 400));
    await touchPage.waitForTimeout(400);
    const touchSession = await touchContext.newCDPSession(touchPage);
    async function swipe() {
      await touchSession.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 190, y: 770 }] });
      for (let y = 700; y >= 20; y -= 60) {
        await touchSession.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 190, y }] });
        await touchPage.waitForTimeout(5);
      }
      await touchSession.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    await swipe();
    await touchPage.waitForFunction(() => getComputedStyle(document.querySelector('#stage')).visibility === 'hidden');
    await touchPage.waitForTimeout(300);
    assert(Math.abs(await touchPage.locator('.hero').evaluate(n => n.getBoundingClientRect().top) - await touchPage.locator('#topbar').evaluate(n => n.offsetHeight)) <= 2, 'native mobile swipe settles at the hero');
    const touchLandingY = await touchPage.evaluate(() => scrollY);
    await swipe();
    await touchPage.waitForFunction(y => scrollY > y + 200, touchLandingY);
    await touchContext.close();
    console.log('PASS native touch swipe handoff');
    // The page must not move behind the loader: scrolling there used to run
    // the monitor intro unseen, so the visitor landed past it.
    async function loaderPage(hash) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const p = await ctx.newPage();
      await p.goto(base + (hash || ''), { waitUntil: 'commit' });
      await p.locator('#vload.on').waitFor();
      await p.mouse.move(640, 400);
      return { ctx, p };
    }
    const atIntro = p => p.evaluate(() => ({ y: scrollY, stage: getComputedStyle(document.querySelector('#stage')).visibility }));
    {
      const { ctx, p } = await loaderPage();
      const t0 = Date.now();
      for (let i = 0; i < 3; i++) await p.mouse.wheel(0, 120);
      await p.locator('#vload.out').waitFor({ timeout: 300 });
      await p.locator('#vload').waitFor({ state: 'detached', timeout: 800 });
      assert(Date.now() - t0 < 1200, 'wheel input dismisses the loader promptly');
      await p.waitForTimeout(400);
      const s = await atIntro(p);
      assert(s.y === 0 && s.stage !== 'hidden', 'three wheel notches on the loader leave the intro at its start: ' + JSON.stringify(s));
      // and the intro still scrolls once the gesture is over
      await p.mouse.wheel(0, 300);
      await p.waitForFunction(() => scrollY > 100);
      await ctx.close();
    }
    {
      // a trackpad flick keeps sending wheel events after the loader has gone
      const { ctx, p } = await loaderPage();
      for (let i = 0, d = 160; i < 30; i++, d *= 0.9) { await p.mouse.wheel(0, Math.max(4, Math.round(d))); await p.waitForTimeout(50); }
      await p.locator('#vload').waitFor({ state: 'detached' });
      await p.waitForTimeout(400);
      const s = await atIntro(p);
      assert(s.y === 0 && s.stage !== 'hidden', 'a decaying flick across the loader does not carry into the intro: ' + JSON.stringify(s));
      await ctx.close();
    }
    {
      // Space on the page, and a reload after scrolling (the browser restores
      // the old position), both used to land past the monitor
      for (const how of ['space', 'reload']) {
        const { ctx, p } = await loaderPage();
        if (how === 'space') await p.keyboard.press('Space');
        else {
          await p.locator('#vload').waitFor({ state: 'detached' });
          await p.evaluate(() => scrollTo(0, 1500));
          await p.waitForTimeout(400);
          await p.reload({ waitUntil: 'commit' });
        }
        await p.locator('#vload').waitFor({ state: 'detached' });
        await p.waitForTimeout(400);
        const s = await atIntro(p);
        assert(s.y === 0 && s.stage !== 'hidden', how + ' leaves the intro at its start: ' + JSON.stringify(s));
        await ctx.close();
      }
    }
    {
      // keyboard: the résumé is the one thing on the loader, and Tab reaches it;
      // the scroll cue then goes past the intro
      const { ctx, p } = await loaderPage();
      assert.equal(await p.locator('#vload button').count(), 0, 'the loader has no skip');
      await p.keyboard.press('Tab');
      assert(await p.evaluate(() => document.activeElement.matches('.vload-actions a')), 'Tab reaches the résumé on the loader');
      await p.locator('#vload').waitFor({ state: 'detached' });
      await p.locator('#scrollCue').click();
      await p.waitForFunction(() => getComputedStyle(document.querySelector('#stage')).visibility === 'hidden');
      assert(await p.locator('#view .hero h1').isVisible(), 'the scroll cue goes to the portfolio');
      await ctx.close();
    }
    }
    {
      // a deep link is not pinned to the top, and scrolls normally after the loader
      const { ctx, p } = await loaderPage('#/work');
      await p.locator('#vload').waitFor({ state: 'detached' });
      await p.waitForTimeout(300);
      const y = await p.evaluate(() => scrollY);
      await p.mouse.wheel(0, 400);
      await p.waitForFunction(start => scrollY > start + 100, y);
      await ctx.close();
    }
    console.log('PASS the page holds still behind the loader; wheel, flick and keys leave the intro at its start');
    for (const scenario of ['normal', 'blocked-gif', 'reduced-motion']) {
      const portraitContext = await browser.newContext({ viewport: { width: 393, height: 851 }, reducedMotion: scenario === 'reduced-motion' ? 'reduce' : 'no-preference' });
      const portraitPage = await portraitContext.newPage();
      if (scenario === 'blocked-gif') await portraitContext.route('**/images/avinash-portrait-glitch-*.webp', route => route.abort());
      await portraitPage.goto(base);
      await portraitPage.locator('#vload').waitFor({ state: 'hidden' });
      await portraitPage.locator('#scrollCue').click();
      for (const route of ['#/', '#/about']) {
        if (route !== '#/') await portraitPage.evaluate(hash => { location.hash = hash; }, route);
        await portraitPage.waitForFunction(() => {
          const poster = document.querySelector('.portrait-still');
          return poster && poster.complete && poster.naturalWidth > 0;
        });
        assert(await portraitPage.locator('.portrait-still').isVisible(), `${scenario}: portrait remains visible on ${route}`);
        const bounds = await portraitPage.locator('.portrait').boundingBox();
        assert(bounds.width > 100 && bounds.height > 100);
        if (scenario === 'normal') {
          await portraitPage.locator('.portrait-motion.ready').waitFor();
          assert(await portraitPage.locator('.portrait-motion').isVisible(), 'normal mode retains the animated GIF');
        } else {
          await portraitPage.locator('.portrait-motion').waitFor({ state: 'hidden' });
        }
      }
      await portraitContext.close();
    }
    console.log('PASS Home and About portrait in normal, failed-animation and reduced-motion modes');
    const links = await browser.newContext({ reducedMotion: 'reduce' });
    const sourcePage = await links.newPage();
    await sourcePage.route('**/api/chat', route => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ answer: 'Voice AI at Chat360.', sources: [{ title: 'Chat360', route: '#/work/chat360' }] }) }));
    await sourcePage.goto(base);
    await sourcePage.locator('#vload').waitFor({ state: 'hidden' });
    await sourcePage.locator('[data-ask]').first().click();
    await sourcePage.locator('.msg-src a').waitFor();
    const sourcePopupPromise = links.waitForEvent('page');
    await sourcePage.locator('.msg-src a').first().click();
    const sourcePopup = await sourcePopupPromise;
    await sourcePopup.waitForLoadState('domcontentloaded');
    assert.equal(new URL(sourcePopup.url()).hash, '#/work/chat360');
    assert.equal(await sourcePage.evaluate(() => location.hash), '');
    await sourcePopup.close();
    const external = sourcePage.locator('#view a[href^="https://"]:not([href*="drive.google.com"])').first();
    const destination = new URL(await external.getAttribute('href')).href;
    await links.route(destination, route => route.fulfill({ contentType: 'text/html', body: '<h1>External destination intercepted for QA</h1>' }));
    const externalPopupPromise = links.waitForEvent('page');
    await external.click();
    const externalPopup = await externalPopupPromise;
    await externalPopup.waitForLoadState('domcontentloaded');
    assert.equal(externalPopup.url(), destination);
    assert.equal(await sourcePage.evaluate(() => location.hash), '');
    await links.close();
    console.log('PASS dynamic assistant citation and external product new-tab destinations');

    // the story video: right after the ask bar, YouTube's player only once clicked
    const yt = await browser.newContext({ reducedMotion: 'reduce' });
    const ytPage = await yt.newPage();
    await ytPage.route(/youtube|ytimg/, route => route.fulfill({ contentType: 'text/html', body: '' }));
    await ytPage.goto(base);
    await ytPage.locator('#vload').waitFor({ state: 'hidden' });
    assert.ok(await ytPage.evaluate(() => {
      const ask = document.querySelector('#view .ask');
      return ask && ask.nextElementSibling && ask.nextElementSibling.classList.contains('yt-sec');
    }), 'the video section follows the ask bar');
    assert.equal(await ytPage.locator('#ytBox iframe').count(), 0, 'no YouTube player before a click');
    await ytPage.locator('#ytPlay').click();
    assert.match(await ytPage.locator('#ytBox iframe').getAttribute('src'), /youtube-nocookie\.com\/embed\/dUThArL9RoY\?autoplay=1/);
    await yt.close();
    console.log('PASS story video follows the ask bar and loads YouTube only on play');

    // the footer ride: hold to rev, let go to rate; past 5 the bike wheelies
    // across the frame and stays whole inside it at the top of the lift
    for (const width of [390, 1280]) {
      const ride = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await ride.newPage();
      const errors = [], sent = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/api/feedback', route => { sent.push(route.request().postData()); route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"ok":true}' }); });
      await page.goto(base);
      await page.locator('#vload').waitFor({ state: 'detached' });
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

    // mobile polish: joined grids stay whole while the page moves, the email
    // wraps at the @, captions sit on a dark scrim, the experience track's
    // labels fit their cards, and phone copy never says "click"
    for (const width of [390, 1440]) {
      const polish = await browser.newContext({ viewport: { width, height: 844 }, isMobile: width < 700, hasTouch: width < 700 });
      const page = await polish.newPage();
      await page.goto(base + '#/contact');
      await page.locator('#vload').waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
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
      await page.evaluate(() => { location.hash = '#/'; });
      await page.waitForTimeout(600);
      assert.doesNotMatch(await page.locator('section', { hasText: 'One thread runs through every project' }).first().innerText(), /click|\. or /i, 'capability hint is device-neutral');
      await polish.close();
    }
    console.log('PASS mobile polish: whole grids, email wrap, caption scrim, track labels, device-neutral copy');

  } finally { await browser.close(); if (server) server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
