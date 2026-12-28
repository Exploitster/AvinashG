/* What the redesign does that the current site does not: the strongest work
 * first, a first screen that says why to stay, keys that work on the quick
 * read, and the parts of the old site it must keep. The rest is shared with
 * the current pages, and checked there. */
const { launchBrowser, serveDocs } = require("./lib/browser.cjs");
const { PAGES } = require("./lib/site.cjs");
const assert = require("node:assert/strict");

async function open(browser, url, options) {
  const context = await browser.newContext(Object.assign({ viewport: { width: 1366, height: 768 } }, options));
  await context.route("**/api/feedback**", r => r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }));
  // the loader is gone before a check could read it, so the page keeps notes
  await context.addInitScript(() => {
    const notes = window.__loader = { lines: [], bars: 0, ready: false };
    new MutationObserver(() => {
      const node = document.getElementById("vload"), line = node && document.getElementById("vloadFact");
      if (!node) return;
      notes.bars = document.querySelectorAll("#vloadWave i").length;
      notes.ready = document.body.classList.contains("kb-ready");
      if (line && line.textContent && !notes.lines.includes(line.textContent)) notes.lines.push(line.textContent);
    }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  });
  const page = await context.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
  await page.goto(url);
  return { context, page, errors };
}
const hash = page => page.evaluate(() => location.hash);
const seen = (page, sel) => page.waitForFunction(s => { const n = document.querySelector(s); return n && getComputedStyle(n).visibility === "visible" && +getComputedStyle(n).opacity > .95; }, sel, { timeout: 30000 });

(async () => {
  const { server, base } = await serveDocs();
  const browser = await launchBrowser({ args: ["--enable-unsafe-swiftshader"] });
  const quick = base + PAGES.NEW_READ, board = base + PAGES.NEW;
  try {
    await Promise.all([
      (async () => {
        const { context, page, errors } = await open(browser, quick);
        await page.waitForSelector(".hero-new");
        await page.click("[data-to=work]");
        await page.waitForFunction(() => Math.abs(document.getElementById("work").getBoundingClientRect().top) < 140);
        assert.equal(await page.evaluate(() => document.querySelector(".work-item .work-meta").firstChild.textContent), "Chat360");
        for (const [key, page_] of [["v", "#/work/chat360"], ["n", "#/work/nosh-house"], ["c", "#/work/cordelia-cruises"]]) {
          await page.evaluate(() => { location.hash = "#/"; });
          await page.waitForSelector(".hero-new");
          await page.keyboard.press(key);
          await page.waitForFunction(h => location.hash === h, page_);
        }
        await page.evaluate(() => { location.hash = "#/"; });
        await page.waitForSelector("#askInput");
        await page.fill("#askInput", "");
        await page.type("#askInput", "vnc");
        assert.equal(await hash(page), "#/", "typing a question opens nothing");
        assert.equal(await page.evaluate(() => [...document.querySelectorAll('#view a[href^="#/"]')].filter(a => a.target === "_blank").length), 0, "the site's own pages stay in this tab");
        await page.keyboard.press("Escape");
        await page.evaluate(() => document.activeElement.blur());
        await page.keyboard.press("m");
        await page.waitForSelector(".mu-project");
        assert.equal(await hash(page), "#/masters-union");
        assert.equal(await page.locator(".mu-project .drawing").count(), 6, "every project has a drawing");
        assert.ok(!/Chat360|Cordelia|AIESEC|Yapita/.test(await page.textContent("#view")), "Masters' Union shows only what was done there");
        for (const slug of ["chat360", "cordelia-cruises", "nosh-house", "yapita-health", "events-fusion"]) {
          await page.evaluate(s => { location.hash = "#/work/" + s; }, slug);
          await page.waitForFunction(() => document.querySelectorAll(".draw-sec .d-part").length >= 2);
        }
        await page.evaluate(() => { location.hash = "#/"; });
        await page.waitForSelector(".hero-new");
        await page.click('.tale[href="#/trip"]');
        await page.waitForSelector("#tripStory");
        assert.deepEqual(errors, []);
        console.log("PASS the quick read: See my work, the V, N and C keys, typing in Ask, and the trip on its own page");
        await context.close();
      })(),
      (async () => {
        const { context, page, errors } = await open(browser, board);
        await page.waitForSelector("#vload", { state: "detached", timeout: 40000 });
        const loader = await page.evaluate(() => window.__loader);
        assert.ok(loader.lines.length && loader.lines.every(l => l.length > 30), "the loader has lines to read: " + JSON.stringify(loader));
        assert.equal(loader.bars, 25);
        assert.ok(loader.ready, "the loader stays until the board is up");
        console.log("PASS the voice-wave loader shows a line until the keyboard is up");
        await seen(page, ".open-cta");
        const boxes = await page.evaluate(() => { const r = document.querySelector(".open-cta").getBoundingClientRect(); return { left: r.left, right: r.right, vw: innerWidth }; });
        assert.ok(boxes.left >= 0 && boxes.right < boxes.vw * .36, "the words stay clear of the monitor: " + JSON.stringify(boxes));
        await page.waitForSelector("body.kb-ready", { state: "attached", timeout: 60000 });
        await page.waitForTimeout(500);
        await page.click("#kbCue");
        await seen(page, ".board-hint");
        assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".open-cta")).visibility), "hidden");
        await page.waitForTimeout(1500);
        await page.keyboard.press("PageDown");
        await page.waitForFunction(() => document.getElementById("kbCard").getAttribute("data-id") === "chat360", null, { timeout: 30000 });
        assert.match(await page.textContent("#kbProgressN"), /^1 \/ 19 · Chat360/);
        await page.click("#kbParty");
        assert.ok(await page.evaluate(() => document.body.classList.contains("kb-party")), "party mode still works");
        await page.click("#kbParty");
        await page.keyboard.press("Escape");
        await seen(page, ".open-cta");
        await page.click(".open-cta a");
        await page.waitForSelector("#panelBar:not([hidden])");
        assert.equal(await hash(page), "#/work");
        assert.equal(await page.locator(".work-item").count(), 3);
        await page.click("#panelClose");
        await page.waitForFunction(() => document.body.classList.contains("kb-at-home"));
        assert.deepEqual(errors, []);
        console.log("PASS the keyboard: proof on the first screen, a hint on the second, Chat360 on the third; party mode; See my work and back");
        await context.close();
      })(),
      (async () => {
        const { context, page, errors } = await open(browser, board, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
        await seen(page, ".open-cta");
        const fit = await page.evaluate(() => { const a = document.querySelector(".open-cta").getBoundingClientRect(), b = document.getElementById("kbDock").getBoundingClientRect(); return { bottom: a.bottom, dock: b.top, top: a.top, h: innerHeight }; });
        assert.ok(fit.bottom < fit.dock && fit.top > fit.h * .55, "on a phone the words sit between the desk and the dock: " + JSON.stringify(fit));
        await page.waitForSelector("#vload", { state: "detached", timeout: 40000 });
        assert.match(await page.evaluate(() => document.getElementById("kbCue").innerText), /Swipe up to explore/);
        await page.tap(".open-cta a");
        await page.waitForFunction(() => location.hash === "#/work");
        assert.deepEqual(errors, []);
        console.log("PASS on a phone, the words and See my work fit under the desk");
        await context.close();
      })(),
      (async () => {
        const { context, page, errors } = await open(browser, board, { reducedMotion: "reduce" });
        await page.waitForSelector("body.kb-flat");
        assert.equal(await page.locator("#kbDom .kbd-key:visible").count(), 29);
        const start = await page.evaluate(() => fetch(document.querySelector('link[rel=preload][as=font]').href).then(r => r.ok));
        assert.ok(start, "the typeface is there");
        assert.deepEqual(errors, []);
        console.log("PASS with reduced motion, the keyboard is a page of readable keys");
        await context.close();
      })()
    ]);
  } finally { await browser.close(); if (server) server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
