/**
 * The laptop version (/v2.html): its 3D keyboard career walk and the
 * first-person bike ride, tested in a real browser over HTTP, so the hand
 * models and the scene bundle load as they do for visitors.
 *
 * Headless Chromium draws WebGL in software (SwiftShader), so every wait is on
 * the page's own signals (#kb.is-ready, window.__kb, #rideStage.is-3d), never a
 * fixed sleep, and the camera is given time to come to rest before pointing at
 * a key.
 *
 *   node scripts/build-site.mjs && node scripts/qa-v2.cjs
 */
const { launchBrowser, serveDocs } = require("./lib/browser.cjs");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const SRC = fs.readFileSync(path.resolve(__dirname, "../design/v2/avinash-laptop.html"), "utf8");
const ROLES = eval(/var KB_ROLES = (\[[\s\S]*?\n {2}\]);/.exec(SRC)[1]);
const PAGE = "v2.html";

/* Counts the WebGL contexts the page creates, and how many are still live. */
function countContexts() {
  const made = [];
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind) {
    const ctx = orig.apply(this, arguments);
    if (ctx && /webgl/.test(kind) && made.indexOf(ctx) < 0) made.push(ctx);
    return ctx;
  };
  window.__glLive = () => made.filter(c => !c.isContextLost()).length;
  window.__glMade = () => made.length;
  // every draw call, to tell whether a scene is still rendering
  let draws = 0;
  for (const P of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (!P) continue;
    for (const fn of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) {
      const o = P.prototype[fn]; if (!o) continue;
      P.prototype[fn] = function () { draws++; return o.apply(this, arguments); };
    }
  }
  window.__glDraws = () => draws;
}
function noWebGL() {
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind) { return /webgl/.test(kind) ? null : orig.apply(this, arguments); };
}

async function open(browser, base, opts) {
  const context = await browser.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opts.context || {}));
  await context.addInitScript(opts.init || countContexts);
  // ratings go to a stub, never the live store
  await context.route("**/api/feedback**", r => r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }));
  const page = await context.newPage();
  const errors = [], warnings = [], requests = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (/Too many active WebGL contexts/.test(m.text())) warnings.push(m.text()); });
  page.on("request", r => requests.push(r.url()));
  await page.goto(base + PAGE + (opts.hash || ""));
  await page.locator("#vload").waitFor({ state: "hidden", timeout: 30000 });
  return { context, page, errors, warnings, requests };
}

async function kbBounds(page) {
  return page.evaluate(() => { const t = ScrollTrigger.getById("kb"); return { start: t.start, end: t.end }; });
}

/* Scroll into the board and wait for the camera to stop moving. */
async function settleOn(page, frac, probe) {
  const st = await kbBounds(page);
  await page.evaluate(([s, e, f]) => scrollTo(0, s + (e - s) * f), [st.start, st.end, frac]);
  let last = "";
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(400);
    const now = JSON.stringify(await page.evaluate(id => { const q = __kb.screenOf(id); return [Math.round(q.x), Math.round(q.y)]; }, probe));
    if (now === last) return;
    last = now;
  }
}
async function keyPoint(page, id) {
  return page.evaluate(k => { const r = document.getElementById("kbCanvas").getBoundingClientRect(); const q = __kb.screenOf(k); return { x: r.left + q.x, y: r.top + q.y }; }, id);
}
const onStep = page => page.evaluate(() => { const b = document.querySelector(".kb-step.on"); return b && b.getAttribute("data-kb"); });
async function scrollRest(page) {
  for (let i = 0, last = -1; i < 40; i++) { const y = await page.evaluate(() => Math.round(scrollY)); if (y === last) return; last = y; await page.waitForTimeout(250); }
}
const waitStep = (page, id) => page.waitForFunction(k => { const b = document.querySelector(".kb-step.on"); return b && b.getAttribute("data-kb") === k; }, id, { timeout: 15000 });

(async () => {
  const { server, base } = await serveDocs();
  const browser = await launchBrowser({ args: ["--enable-unsafe-swiftshader"] });
  try {
    /* ---- desktop: the 3D keyboard ---- */
    {
      const { context, page, errors, warnings } = await open(browser, base, {});
      await page.waitForSelector("#kb.is-ready", { timeout: 90000 });
      await settleOn(page, 0.2, "chat360");

      for (const r of ROLES) {
        const p = await keyPoint(page, r.id);
        await page.mouse.move(p.x, p.y);
        await page.waitForFunction(id => document.getElementById("kbCard").getAttribute("data-id") === id, r.id, { timeout: 10000 });
      }
      console.log("PASS every career key lights its card on hover (" + ROLES.length + " keys)");

      const c = await keyPoint(page, "chat360");
      await page.mouse.move(c.x, c.y);
      await page.mouse.down(); await page.mouse.up();
      await waitStep(page, "chat360");
      const go = await page.locator("#kbCard .kb-card-go").getAttribute("href");
      assert.match(go, /^#\/(work\/|experience)/, "the checkpoint card links to the details");
      console.log("PASS a key click goes to its checkpoint, whose card opens the case study");

      await page.mouse.move(4, 450);
      await page.keyboard.press("KeyM");
      await waitStep(page, "mu");
      console.log("PASS the visitor's own M key jumps to the Masters' Union checkpoint");

      // the story player is open over the keyboard: its keys are its own
      await scrollRest(page);
      const before = await page.evaluate(() => ({ y: Math.round(scrollY), hash: location.hash }));
      await page.evaluate(() => document.getElementById("storyLaunch").click());
      await page.waitForFunction(() => !document.getElementById("storyScrim").hidden);
      await page.keyboard.press("KeyA"); await page.keyboard.press("Digit2");
      await page.waitForTimeout(1200);
      const during = await page.evaluate(() => ({ y: Math.round(scrollY), hash: location.hash }));
      assert.deepEqual(during, before, "keys pressed in the story player leave the page alone");
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => document.getElementById("storyScrim").hidden);
      assert.equal(await onStep(page), "mu");
      console.log("PASS keyboard shortcuts stand down while the story player is open");

      await page.locator("#askInput").click();
      await page.keyboard.type("xm");
      await page.waitForTimeout(600);
      assert.equal(await page.inputValue("#askInput"), "xm");
      assert.equal(await onStep(page), "mu");
      console.log("PASS typing in the ask bar does not press keys");

      // skip link: past the keyboard, not to the not-found page
      await page.evaluate(() => { document.getElementById("askInput").value = ""; scrollTo(0, ScrollTrigger.getById("kb").start + 40); });
      await page.locator("#kbSkip").focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.activeElement && document.activeElement.id === "kbAfter", null, { timeout: 5000 });
      const after = await page.evaluate(() => ({ hash: location.hash, h1: document.querySelector("#view h1") && document.querySelector("#view h1").textContent, y: scrollY, end: ScrollTrigger.getById("kb").end }));
      assert.ok(after.hash === "" || after.hash === "#/", "the route is unchanged: " + after.hash);
      assert.ok(!/Nothing at that address/.test(after.h1 || ""), "the home page is still showing");
      assert.ok(after.y >= after.end - 2, "the page is scrolled past the keyboard");
      console.log("PASS skip link moves past the keyboard without changing the route");

      // leaving home and coming back must not pile up WebGL contexts
      for (let i = 0; i < 12; i++) {
        await page.evaluate(() => { location.hash = "#/work"; });
        await page.waitForFunction(() => !document.getElementById("kb"));
        await page.evaluate(() => { location.hash = "#/"; });
        await page.waitForSelector("#kb.is-ready", { timeout: 90000 });
      }
      const live = await page.evaluate(() => ({ live: __glLive(), made: __glMade() }));
      assert.ok(live.live <= 3, "live WebGL contexts after 12 round trips: " + JSON.stringify(live));
      assert.deepEqual(warnings, [], "the browser never had to drop a context");
      console.log("PASS 12 round trips leave " + live.live + " live WebGL contexts (" + live.made + " made)");

      // the keyboard stops drawing once nothing moves, and wakes on hover
      await settleOn(page, 0.2, "chat360");
      await page.mouse.move(4, 450);
      // software rendering is slow, so the hand may take a while to arrive;
      // once everything is at rest a two-second window must draw nothing
      let idle = -1;
      for (let i = 0; i < 20 && idle !== 0; i++) idle = await page.evaluate(() => new Promise(res => { const t0 = __glDraws(); setTimeout(() => res(__glDraws() - t0), 2000); }));
      assert.equal(idle, 0, "draw calls while idle");
      const d0 = await page.evaluate(() => __glDraws());
      const y = await keyPoint(page, "yapita");
      await page.mouse.move(y.x, y.y);
      await page.waitForFunction(() => document.getElementById("kbCard").getAttribute("data-id") === "yapita", null, { timeout: 10000 });
      assert.ok(await page.evaluate(() => __glDraws()) > d0);
      console.log("PASS the keyboard sleeps when idle and wakes on hover");

      /* ---- the ride ---- */
      await page.evaluate(() => document.getElementById("ride").scrollIntoView());
      await page.waitForSelector("#rideStage.is-3d", { timeout: 90000 });
      assert.ok(await page.evaluate(() => !!window.__ride));
      await page.locator('.ride-pick[data-rate="6"]').click();
      await page.waitForFunction(() => !document.getElementById("rideThanks").hidden, null, { timeout: 90000 });
      assert.equal(await page.locator("#rideLevel").textContent(), "Loved it");
      console.log("PASS the 3D ride mounts near the screen and a top rating rides the wheelie through");

      assert.deepEqual(errors, []);
      await context.close();
    }

    /* ---- phone: tap the keys and the steps ---- */
    {
      const { context, page, errors } = await open(browser, base, { context: { viewport: { width: 393, height: 851 }, hasTouch: true, isMobile: true } });
      await page.waitForSelector("#kb.is-ready", { timeout: 90000 });
      await settleOn(page, 0.2, "chat360");
      await page.locator('.kb-step[data-kb="yapita"]').tap();
      await waitStep(page, "yapita");
      await settleOn(page, 0.2, "chat360");
      // tap a key other than the current step's, so a dead touch path fails here
      const here = await onStep(page);
      let target = null, p = null;
      for (const { id } of ROLES) {
        if (id === here) continue;
        const q = await keyPoint(page, id);
        const hit = await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return !!el && el.id === "kbCanvas"; }, [q.x, q.y]);
        if (hit) { target = id; p = q; break; }
      }
      assert.ok(target, "a key other than the current step's is tappable on the phone");
      await page.touchscreen.tap(p.x, p.y);
      await waitStep(page, target);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, "no sideways scroll");
      assert.deepEqual(errors, []);
      console.log("PASS on a phone, steps and keys answer taps");
      await context.close();
    }

    /* ---- fallbacks: reduced motion, and no WebGL ---- */
    for (const [name, opts] of [["reduced motion", { context: { reducedMotion: "reduce" } }], ["no WebGL", { init: noWebGL }]]) {
      const { context, page, errors, requests } = await open(browser, base, opts);
      await page.waitForSelector("#kb.is-static");
      const shown = await page.evaluate(() => [...document.querySelectorAll(".kb-static-card")].filter(c => !c.hidden && c.offsetHeight).length);
      assert.equal(shown, ROLES.length, "every role is listed");
      await page.evaluate(() => document.getElementById("ride").scrollIntoView());
      await page.waitForTimeout(1500);
      assert.equal(await page.evaluate(() => document.getElementById("rideStage").classList.contains("is-3d")), false, "the drawn ride stays");
      assert.equal(requests.some(u => /v2-scene\.js|\.glb/.test(u)), false, "the 3D files are never fetched");
      assert.deepEqual(errors, []);
      console.log("PASS " + name + ": every role as a list, the drawn ride, no 3D download");
      await context.close();
    }
  } finally {
    await browser.close();
    if (server) server.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
