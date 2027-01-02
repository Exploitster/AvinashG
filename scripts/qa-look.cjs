/* What gives the site its look and its order: the strongest work first, a
 * first screen that says why to stay, the voice-wave loader, keys that work on
 * the quick read, the company colours and the drawings. */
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
      notes.controls = [...node.querySelectorAll("a, button")].map(n => n.textContent);
      notes.bars = document.querySelectorAll("#vloadWave i").length;
      notes.ready = document.body.classList.contains("kb-ready");
      notes.first = notes.first || performance.now();
      notes.stayed = performance.now() - notes.first;
      notes.max = +node.getAttribute("data-max");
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
  const quick = base + PAGES.READ, board = base + PAGES.KEYBOARD;
  try {
    await Promise.all([
      (async () => {
        const { context, page, errors } = await open(browser, quick);
        await page.waitForSelector(".hero-new");
        await page.click("[data-to=work]");
        await page.waitForFunction(() => Math.abs(document.getElementById("work").getBoundingClientRect().top) < 140);
        assert.equal(await page.evaluate(() => document.querySelector(".work-item .work-meta").firstChild.textContent), "Chat360");
        for (const [key, page_] of [["5", "#/work/chat360"], ["6", "#/work/nosh-house"], ["4", "#/work/cordelia-cruises"]]) {
          await page.evaluate(() => { location.hash = "#/"; });
          await page.waitForSelector(".hero-new");
          await page.keyboard.press(key);
          await page.waitForFunction(h => location.hash === h, page_);
        }
        await page.evaluate(() => { location.hash = "#/"; });
        await page.waitForSelector("#askInput");
        await page.fill("#askInput", "");
        await page.type("#askInput", "564");
        assert.equal(await hash(page), "#/", "typing a question opens nothing");
        assert.equal(await page.evaluate(() => [...document.querySelectorAll('#view a[href^="#/"]')].filter(a => a.target === "_blank").length), 0, "the site's own pages stay in this tab");
        await page.keyboard.press("Escape");
        await page.evaluate(() => document.activeElement.blur());
        await page.keyboard.press("v");
        assert.equal(await hash(page), "#/", "a letter is only a letter");
        await page.keyboard.press("8");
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
        await page.click(".tale[data-story]");
        await page.waitForSelector("#storyScrim:not([hidden])");
        await page.keyboard.press("Escape");
        assert.ok(await page.evaluate(() => document.activeElement.matches(".tale[data-story]")), "closing the film gives the focus back");
        await page.click('.tale[href="#/trip"]');
        await page.waitForSelector("#tripStory");
        // ?api= points a tab at another Worker: the owner's own, and no one else's
        for (const [asked, taken] of [["https://evil.example/api/chat", false], ["https://avinashdevg09.workers.dev.evil.example/api/chat", false], ["https://trial.avinashdevg09.workers.dev/api/chat", true]]) {
          const other = await browser.newContext(), tab = await other.newPage(), asks = [];
          await other.route("https://avinashg.example/**", async r => { const f = await fetch(base + new URL(r.request().url()).pathname.slice(1)); r.fulfill({ status: f.status, contentType: f.headers.get("content-type"), body: Buffer.from(await f.arrayBuffer()) }); });
          await other.route("**/api/chat", r => { asks.push(r.request().url()); r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: '{"answer":"ok","sources":[]}' }); });
          await tab.goto("https://avinashg.example/" + PAGES.READ + "?api=" + encodeURIComponent(asked) + "#/");
          await tab.fill("#askInput", "hello");
          await tab.keyboard.press("Enter");
          await tab.waitForSelector(".msg-bot");
          await tab.waitForTimeout(300);
          assert.equal(asks.includes(asked), taken, asked);
          assert.equal(asks.length, 1);
          await other.close();
        }
        assert.deepEqual(errors, []);
        console.log("PASS the quick read: See my work, the 5, 6 and 4 keys, typing in Ask, the film, and the trip on its own page");
        await context.close();
      })(),
      (async () => {
        const { context, page, errors } = await open(browser, board);
        await page.waitForSelector("#vload", { state: "detached", timeout: 40000 });
        const loader = await page.evaluate(() => window.__loader);
        assert.ok(loader.lines.length && loader.lines.every(l => l.length > 30), "the loader has lines to read: " + JSON.stringify(loader));
        assert.equal(loader.bars, 25);
        // a machine drawing the 3D in software can need longer than the loader ever stays
        assert.ok(loader.ready || loader.stayed >= loader.max - 500, "the loader stays until the board is up, or as long as it may: " + JSON.stringify(loader));
        assert.deepEqual(loader.controls, ["View résumé"], "the résumé is all the loader offers");
        console.log("PASS the voice-wave loader shows a line until the keyboard is up");
        await seen(page, ".open-cta");
        const boxes = await page.evaluate(() => { const r = document.querySelector(".open-cta").getBoundingClientRect(); return { left: r.left, right: r.right, vw: innerWidth }; });
        assert.ok(boxes.left >= 0 && boxes.right < boxes.vw * .36, "the words stay clear of the monitor: " + JSON.stringify(boxes));
        // a computer scrolls, in a window of any width
        for (const width of [700, 1366]) {
          await page.setViewportSize({ width, height: 768 });
          assert.equal(await page.evaluate(() => document.getElementById("kbCue").innerText.trim()), "Scroll down to explore", "at " + width);
          assert.equal(await page.evaluate(() => [...document.querySelectorAll(".for-touch")].filter(n => getComputedStyle(n).display !== "none").length), 0, "nothing tells a mouse to swipe or tap");
        }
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
        // the visitor's own keys do what is printed on the board
        const back = async () => { await page.click("#panelClose"); await page.waitForFunction(() => document.body.classList.contains("kb-at-home") && !__kb.handVisible()); await page.evaluate(() => document.activeElement.blur()); };
        await page.waitForTimeout(400);
        await page.evaluate(() => document.activeElement.blur());
        for (const [key, brand, route] of [["Digit5", "chat360", "#/work/chat360"], ["Digit4", "cordelia", "#/work/cordelia-cruises"], ["Digit1", "", "#/role/college-fest"], ["Enter", "", "#/contact"]]) {
          await page.keyboard.press(key);
          await page.waitForFunction(r => location.hash === r, route, { timeout: 20000 });
          const now = await page.evaluate(() => ({ brand: document.body.getAttribute("data-brand"), signal: getComputedStyle(document.getElementById("view")).getPropertyValue("--signal").trim(), site: getComputedStyle(document.documentElement).getPropertyValue("--signal").trim() }));
          assert.equal(now.brand, brand, key);
          assert.equal(now.signal !== now.site, !!brand, "only the two main jobs wear their company's colours: " + key);
          await back();
        }
        for (const key of ["KeyV", "F1", "Tab"]) assert.ok(!(await page.evaluate(code => __kbMap.keys.some(k => k.code === code), key)), key + " is a plain key");
        await page.keyboard.press("Space");
        await page.waitForFunction(() => document.activeElement.id === "askInput", null, { timeout: 20000 });
        assert.deepEqual(errors, []);
        console.log("PASS the number row, Enter and the space bar; Chat360 and Cordelia in their own colours");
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
        assert.equal(await page.locator("#kbDom .kbd-key svg").count(), 0, "every key has a filled picture, a logo or a name");
        assert.ok(await page.evaluate(() => Promise.all([...document.querySelectorAll("#kbDom img, .kbs-dock img, .kbs-tools img")].map(i => i.decode())).then(() => true)), "every picture loads");
        const start = await page.evaluate(() => fetch(document.querySelector('link[rel=preload][as=font]').href).then(r => r.ok));
        assert.ok(start, "the typeface is there");
        assert.deepEqual(errors, []);
        console.log("PASS with reduced motion, the keyboard is a page of readable keys");
        await context.close();
      })()
    ]);
  } finally { await browser.close(); if (server) server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
