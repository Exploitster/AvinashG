/**
 * The keyboard, the site's start page: the whole site on one 3D desktop keyboard,
 * tested in a real browser over HTTP, so the hand model and the scene bundle
 * load as they do for visitors.
 *
 * Headless Chromium draws WebGL in software (SwiftShader), slowly, so every
 * wait is on the page's own signals (body.kb-ready, window.__kb, the route,
 * the hand going away), never a fixed sleep standing in for an animation.
 *
 *   node scripts/build-site.mjs && node scripts/qa-keyboard.cjs
 */
const { launchBrowser, serveDocs } = require("./lib/browser.cjs");
const assert = require("node:assert/strict");

const { PAGES } = require("./lib/site.cjs");
const PAGE = PAGES.KEYBOARD;

/* Counts the WebGL contexts the page creates, how many are live, and draws. */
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
  window.__glOf = canvas => made.find(c => c.canvas === canvas);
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
  // the loader holds the wheel and the keys while it is up
  await page.waitForSelector("#vload", { state: "detached", timeout: 60000 });
  return { context, page, errors, warnings, requests };
}

const hash = page => page.evaluate(() => location.hash.replace(/^#?\/?$/, ""));
const atHome = page => page.waitForFunction(() => /^#?\/?$/.test(location.hash) && document.body.classList.contains("kb-at-home"), null, { timeout: 30000 });
/* the hash changes before the page renders it, so wait for the panel too:
   a key pressed in between would land on the old view */
const routeIs = (page, h) => page.waitForFunction(x => location.hash === x && document.body.classList.contains(x === "#/" ? "kb-at-home" : "kb-panel"), h, { timeout: 30000 });
/* a press has finished once the hand has gone again */
async function pressDone(page) {
  await page.waitForTimeout(120);
  await page.waitForFunction(() => !window.__kb || !window.__kb.handVisible(), null, { timeout: 30000 });
}
/* the scroll position of checkpoint i: the page's own runway stop */
const stopY = (page, i) => page.evaluate(n => document.querySelectorAll("#kbRunway .kbh-stop")[n + 2].offsetTop, i);
async function toCheckpoint(page, i) {
  const y = await stopY(page, i);
  await page.evaluate(v => scrollTo({ top: v, behavior: "instant" }), y);
  const want = (await page.evaluate(() => __kbMap.order))[i];
  await page.waitForFunction(id => document.getElementById("kbCard").getAttribute("data-id") === id, want, { timeout: 15000 }).catch(async e => {
    const st = await page.evaluate(() => ({ y: scrollY, card: document.getElementById("kbCard").getAttribute("data-id"), focus: document.activeElement && (document.activeElement.id || document.activeElement.getAttribute("data-kb")), body: document.body.className }));
    throw new Error("checkpoint " + i + " (" + want + ") never showed: " + JSON.stringify(st) + "\n" + e.message);
  });
}
/* wait for the camera to stop moving, measured on a key's place on screen */
async function camRest(page, probe) {
  let last = "";
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(350);
    const now = JSON.stringify(await page.evaluate(id => { const q = __kb.screenOf(id); return [Math.round(q.x), Math.round(q.y)]; }, probe));
    if (now === last) return;
    last = now;
  }
}
async function keyPoint(page, id) {
  return page.evaluate(k => { const r = document.getElementById("kbCanvas").getBoundingClientRect(); const q = __kb.screenOf(k); return { x: r.left + q.x, y: r.top + q.y, w: q.w }; }, id);
}
async function idleDraws(page) {
  let idle = -1;
  for (let i = 0; i < 20 && idle !== 0; i++) idle = await page.evaluate(() => new Promise(res => { const t0 = __glDraws(); setTimeout(() => res(__glDraws() - t0), 2000); }));
  return idle;
}

/* the contrast inside a key's face, from the pixels on screen: the logo's
   brightest tenth against the keycap's darkest */
async function faceContrast(page, id) {
  const q = await keyPoint(page, id), r = Math.max(6, Math.round(q.w * 0.3));
  const buf = await page.screenshot({ clip: { x: q.x - r, y: q.y - r, width: 2 * r, height: 2 * r } });
  return page.evaluate(async (b64) => {
    const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, L = [];
    const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    for (let i = 0; i < d.length; i += 4) L.push(0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]));
    L.sort((a, b) => a - b);
    const at = p => L[Math.floor(p * (L.length - 1))];
    return { hi: at(0.95), lo: at(0.1), ratio: (at(0.95) + 0.05) / (at(0.1) + 0.05) };
  }, buf.toString("base64"));
}
/* the smallest type on the monitor, in CSS pixels on screen */
const screenFloor = page => page.evaluate(() => { const s = __kb.screenInfo(); return { layout: s.layout, px: s.minFont / s.canvasH * s.projH }; });

/* QA_PART=opening, desktop, phone or choices runs that part alone. They do not
   depend on each other, so they can run side by side. */
const PARTS = ["opening", "desktop", "phone", "choices"], only = process.env.QA_PART;
assert.ok(!only || PARTS.includes(only), "QA_PART is one of " + PARTS.join(", "));
const part = name => !only || only === name;

(async () => {
  const { server, base } = await serveDocs();
  const browser = await launchBrowser({ args: ["--enable-unsafe-swiftshader"] });
  try {
    /* ---- under the loader is the desk: a picture of it until the 3D is up,
       in the same place, with no page of text ---- */
    if (part("opening")) await Promise.all([[1440, 900, "dark"], [1024, 768, "light"], [800, 1280, "dark"], [393, 851, "light"]].map(async ([w, h, theme]) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      await ctx.addInitScript(t => localStorage.setItem("site-theme", t), theme);
      const page = await ctx.newPage();
      let release; const held = new Promise(r => { release = r; });
      await page.route("**/vendor/kb-scene-*.js", async r => { await held; await r.continue(); });
      await page.goto(base + PAGE, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("body.kb-at-home", { state: "attached" });
      const first = await page.evaluate(() => {
        const intro = document.getElementById("kbIntro").getBoundingClientRect(), poster = getComputedStyle(document.querySelector(".kbs-poster"));
        return { loader: !!document.getElementById("vload"), text: intro.width * intro.height, h1: document.querySelector("#kbIntro h1").textContent, opacity: poster.opacity, image: /url\("([^"]+)"/.exec(poster.backgroundImage)[1] };
      });
      assert.equal(first.loader, true, "the voice-wave loader is over it");
      assert.ok(first.text <= 1, "the intro text is for screen readers only");
      assert.equal(first.h1, "Avinash");
      assert.equal(first.opacity, "1");
      assert.match(first.image, new RegExp(theme + "\\.webp$"), "the picture follows the theme");
      // the same pixels with the picture and with the live scene, monitor dark in both
      await page.addStyleTag({ content: "body > *:not(#kbStage), #kbStage > *:not(canvas):not(.kbs-poster) { display: none !important; } .kbs-poster { transition: none !important; }" });
      await page.evaluate(src => { const i = new Image(); i.src = src; return i.decode(); }, first.image);
      const still = await page.screenshot();
      release();
      await page.waitForSelector("body.kb-ready", { state: "attached", timeout: 90000 });
      await page.evaluate(() => __kb.setScreen({ off: true }));
      await page.waitForFunction(() => { const n = __kb.frames(), was = window.__was; window.__was = n; return n === was; }, null, { polling: 1500, timeout: 90000 });
      const live = await page.screenshot();
      const diff = await page.evaluate(async shots => {
        const [a, b] = await Promise.all(shots.map(async b64 => {
          const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
          const c = document.createElement("canvas"); c.width = 160; c.height = Math.round(160 * img.height / img.width);
          const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height).data;
        }));
        let sum = 0; for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
        return sum / (a.length * 0.75);
      }, [still.toString("base64"), live.toString("base64")]);
      assert.ok(diff < 5, "the opening picture matches the live desk at " + w + "x" + h + " " + theme + " (mean difference " + diff.toFixed(1) + " of 255): run scripts/render-kb-poster.cjs");
      console.log("PASS opens straight on the desk at " + w + "x" + h + " " + theme + "; picture and 3D differ by " + diff.toFixed(1) + " of 255");
      await ctx.close();
    }));
    if (part("opening")) {
      // earlier addresses open the page that took their place, on the same section
      const page = await browser.newPage();
      for (const [old, now] of [["v2.html#/about", "#/about"], ["new.html#/lab/1", "#/lab/1"], ["normal.html#/work", PAGES.READ + "#/work"], ["desk.html#/trip", PAGES.READ + "#/trip"], ["new-read.html#/work/chat360", PAGES.READ + "#/work/chat360"], ["?view=normal#/work", PAGES.READ + "#/work"]]) {
        await page.goto(base + old);
        await page.waitForURL(base + now);
        await page.waitForSelector("#view h1");
      }
      await page.close();
      console.log("PASS every earlier address opens the page that took its place, on the same section");
    }

    /* ---- desktop: the 3D keyboard ---- */
    if (part("desktop")) {
      const { context, page, errors, warnings } = await open(browser, base, {});
      await page.waitForSelector("body.kb-ready", { timeout: 90000 });
      const map = await page.evaluate(() => __kbMap);
      const act = id => map.keys.find(k => k.id === id).act;
      assert.equal(map.order.length, 19, "nineteen checkpoints");
      assert.deepEqual(map.order.slice(0, 2), ["chat360", "nosh"]);
      assert.deepEqual(map.order.slice(-2), ["fest", "connect"]);
      assert.ok(!map.keys.some(k => k.id === "resume" || k.code === "Numpad0" || k.code === "CapsLock"), "the résumé is not a key");
      assert.equal(await page.evaluate(() => document.querySelectorAll("#kbRunway .kbh-stop").length), 21, "a stop for the desk, the top view and each checkpoint");
      assert.ok(await page.evaluate(() => document.documentElement.classList.contains("lenis") && !document.documentElement.classList.contains("kb-snap")), "the home route glides stop to stop with Lenis, not CSS snap");
      console.log("PASS the desk opens the page, then the top view and 19 checkpoints, each a stop the scroll glides to");

      for (let i = 0; i < map.order.length; i++) await toCheckpoint(page, i);
      console.log("PASS scrolling reaches every checkpoint in the site's order, each with its card");

      // one gesture is one stop: a coasting trackpad flick, or a burst of
      // mouse-wheel notches, moves exactly one checkpoint. The events are
      // fired in the page at real timing. Drawing is frozen meanwhile: a
      // software-rendered frame of the scene holds the page's thread for a
      // second or more, which would bunch the events into separate gestures
      // that no real wheel sends. The scroll and its glides run as usual
      {
        await page.evaluate(() => __kb.freeze(true));
        const nearest = () => page.evaluate(() => { const st = [...document.querySelectorAll("#kbRunway .kbh-stop")].map(e => e.offsetTop); let b = 0; st.forEach((y, i) => { if (Math.abs(y - scrollY) < Math.abs(st[b] - scrollY)) b = i; }); return b; });
        const play = seq => page.evaluate(seq => new Promise(res => { let i = 0, at = 0; const t0 = performance.now(), times = seq.map(s => (at += s[0])); (function tick() { const now = performance.now() - t0; while (i < seq.length && times[i] <= now) { window.dispatchEvent(new WheelEvent("wheel", { deltaY: seq[i][1], cancelable: true, bubbles: true })); i++; } if (i < seq.length) requestAnimationFrame(tick); else res(); })(); }), seq);
        const settle = async to => page.waitForFunction(y => Math.abs(scrollY - y) < 3, await page.evaluate(n => document.querySelectorAll("#kbRunway .kbh-stop")[n].offsetTop, to), { timeout: 20000 });
        await toCheckpoint(page, 3);
        const from = await nearest();
        await play(Array.from({ length: 80 }, (_, i) => [16, Math.max(1, Math.round(70 * Math.pow(0.95, i)))]));
        await settle(from + 1);
        await page.waitForTimeout(600);
        assert.equal(await nearest(), from + 1, "a trackpad flick moves one stop");
        await play([[0, 100], [50, 100], [50, 100], [50, 100]]);
        await settle(from + 2);
        await page.waitForTimeout(600);
        assert.equal(await nearest(), from + 2, "four quick wheel notches move one stop");
        await play([[0, -100]]);
        await settle(from + 1);
        await page.waitForTimeout(600); // let the glide end, or its last frames undo the next jump
        assert.equal(await nearest(), from + 1, "a notch up moves one stop back");
        await page.evaluate(() => __kb.freeze(false));
        console.log("PASS one wheel gesture, a flick or a burst of notches, moves exactly one checkpoint");
      }

      // the crisp keys: every face texture is mipmapped at the GPU's best anisotropy
      const tex = await page.evaluate(() => __kb.textureInfo());
      assert.ok(tex.length >= map.keys.length - 1, "a face texture per key but the story LED screen: " + tex.length);
      for (const t of tex) assert.ok(t.mipmaps && t.anisotropy === t.max && t.w >= 512, "face " + t.id + ": " + JSON.stringify(t));
      console.log("PASS every content key face is 512px a unit or more, mipmapped, at full anisotropy");

      // hover a key: its card; the story LED screen offers the film
      await toCheckpoint(page, map.order.indexOf("fest"));
      await camRest(page, "fest");
      for (const id of ["fest", "aiesec", "yapita"]) {
        const q = await keyPoint(page, id);
        await page.mouse.move(q.x, q.y);
        await page.waitForFunction(k => document.getElementById("kbCard").getAttribute("data-id") === k, id, { timeout: 15000 });
      }
      await page.mouse.move(4, 450);
      await toCheckpoint(page, map.order.indexOf("story"));
      assert.match(await page.locator("#kbCard .kb-card-go").textContent(), /Hear my story/);
      console.log("PASS hovering a key shows its card; the LED screen's card offers Hear my story");

      // AE1: click a key, the hand presses it, the panel opens; Esc lands back on that key
      const i = map.order.indexOf("chat360");
      await toCheckpoint(page, i);
      await camRest(page, "chat360");
      const y0 = await page.evaluate(() => Math.round(scrollY));
      const q = await keyPoint(page, "chat360");
      await page.mouse.move(q.x, q.y);
      await page.mouse.down(); await page.mouse.up();
      await page.waitForFunction(() => __kb.handVisible(), null, { timeout: 15000 });
      await routeIs(page, act("chat360"));
      await pressDone(page);
      assert.ok(await page.evaluate(() => document.body.classList.contains("kb-panel") && !document.getElementById("panelBar").hidden));
      assert.ok(await page.evaluate(() => getComputedStyle(document.querySelector(".kbs-veil")).visibility === "visible"), "the keyboard dims behind the panel");
      await page.keyboard.press("Escape");
      await atHome(page);
      await page.waitForFunction(() => document.activeElement && document.activeElement.getAttribute("data-kb") === "chat360", null, { timeout: 10000 });
      assert.equal(await page.evaluate(() => Math.round(scrollY)), y0, "back on the same key");
      console.log("PASS a click brings the hand, which presses the key and opens its panel; Esc returns to that key with its focus");

      // the visitor's own keys
      await page.mouse.move(4, 450);
      const press = async (keys, expect) => {
        for (const k of keys) await page.keyboard.press(k);
        if (expect) await routeIs(page, expect);
        await pressDone(page);
        if (expect) { await page.keyboard.press("Escape"); await atHome(page); await page.waitForTimeout(650); }
      };
      // every physical key, against literal pages (not the key table itself)
      const codes = map.keys.map(k => k.code);
      assert.equal(new Set(codes).size, codes.length, "each key has its own code");
      const literal = {
        Digit1: "#/role/college-fest", Digit2: "#/role/aiesec", Digit3: "#/work/yapita-health", Digit4: "#/work/cordelia-cruises",
        Digit5: "#/work/chat360", Digit6: "#/work/nosh-house", Digit7: "#/work/events-fusion", Digit8: "#/masters-union",
        Numpad1: "#/trip", Numpad2: "#/youtube", Numpad3: "#/story", Numpad4: "#/lab", Numpad5: "#/thinking",
        Numpad6: "#/beyond", Numpad7: "#/about", Numpad8: "#/experience", NumpadDecimal: "#/contact", NumpadEnter: "#/contact", Enter: "#/contact"
      };
      for (const [code, route] of Object.entries(literal)) { await page.evaluate(() => document.activeElement.blur()); await press([code], route); }
      console.log("PASS every number-row and number-pad key, and Enter, opens its own page");

      // the arrows hold the projects, and still move along the board; plain keys open nothing
      await page.evaluate(() => document.activeElement.blur());
      await toCheckpoint(page, 3);
      await page.keyboard.press("ArrowDown");
      await page.waitForFunction(id => document.getElementById("kbCard").getAttribute("data-id") === id, map.order[4], { timeout: 20000 });
      await page.keyboard.press("ArrowUp");
      await page.waitForFunction(id => document.getElementById("kbCard").getAttribute("data-id") === id, map.order[3], { timeout: 20000 });
      for (const k of ["KeyV", "F1", "Tab", "CapsLock", "Numpad0", "Digit9"]) { await page.keyboard.press(k); await page.waitForTimeout(500); assert.equal(await hash(page), "", k + " opens nothing"); }
      await page.keyboard.down("Shift"); await page.keyboard.up("Shift"); await page.waitForTimeout(500);
      assert.equal(await hash(page), "", "Shift opens nothing");
      await page.evaluate(() => document.activeElement.blur());
      console.log("PASS the arrow keys step along the board; letters, F1, Tab, Caps, Shift and spare digits open nothing");

      // a key that is not a checkpoint keeps the camera when its page closes
      await press(["Numpad9"], "#/work");
      await page.waitForFunction(() => document.getElementById("kbCard").getAttribute("data-id") === "work", null, { timeout: 10000 });
      console.log("PASS closing a page opened from Numpad 9 lands back on Numpad 9");

      // AE3: a modifier used for something else is not a shortcut
      await page.keyboard.down("Shift"); await page.keyboard.press("Digit5"); await page.keyboard.up("Shift");
      await page.waitForTimeout(800);
      assert.equal(await hash(page), "", "Shift+5 opens nothing");
      await page.keyboard.down("Control"); await page.mouse.wheel(0, 120); await page.keyboard.up("Control");
      await page.waitForTimeout(600);
      assert.notEqual(await page.locator("#kbCard").getAttribute("data-id"), "linkedin", "Ctrl with the wheel is a zoom, not a key");
      await page.keyboard.down("Control"); await page.keyboard.up("Control");
      await page.waitForFunction(() => document.getElementById("kbCard").getAttribute("data-id") === "linkedin", null, { timeout: 10000 });
      assert.match(await page.locator("#kbCard .kb-card-go").getAttribute("href"), /linkedin\.com/);
      assert.equal(await hash(page), "", "Ctrl alone shows LinkedIn and leaves the route");
      await pressDone(page);
      console.log("PASS Shift+5 and Ctrl+wheel open nothing; Ctrl alone shows the LinkedIn link");

      await page.keyboard.down("Alt"); await page.keyboard.up("Alt");
      await routeIs(page, "#/rate"); await pressDone(page);
      await page.waitForSelector("#rideStage.is-3d", { timeout: 90000 });
      await page.keyboard.press("Escape"); await atHome(page); await page.waitForTimeout(650);
      await page.keyboard.press("Numpad7"); await routeIs(page, "#/about"); await pressDone(page);
      // in a panel only Esc and the panel answer
      await page.keyboard.press("Digit5");
      await page.waitForTimeout(800);
      assert.equal(await hash(page), "#/about", "the board's keys do nothing over a panel");
      await page.keyboard.press("Escape"); await atHome(page);
      console.log("PASS Alt opens the ride, and the board's keys stand down while a panel is open");

      // the dock: the résumé on the left, Top view on the right, from a panel too
      const res = page.locator("#kbDock #kbResume");
      assert.match(await res.getAttribute("href"), /drive\.google\.com/);
      assert.equal(await res.getAttribute("target"), "_blank");
      await page.waitForTimeout(650);
      await page.keyboard.press("Numpad6"); await routeIs(page, "#/beyond"); await pressDone(page);
      await page.locator("#kbDock #kbTopBtn").click();
      await atHome(page);
      const topY = await stopY(page, -1);
      await page.waitForFunction(t => Math.abs(scrollY - t) < 4, topY, { timeout: 30000 });
      console.log("PASS the dock opens the résumé in a new tab, and Top view goes from a panel to the keyboard's top view");

      // view options: Quick read opens in this tab, party mode and the theme toggle and stick
      const quick = page.locator("#kbTools #kbQuick");
      assert.match(await quick.getAttribute("href"), /^quick-read\.html#\/$/);
      // the click runs the page's link handling, then is stopped before it navigates
      await page.evaluate(() => { window.addEventListener("click", (e) => e.preventDefault(), { once: true }); document.getElementById("kbQuick").click(); });
      assert.notEqual(await quick.getAttribute("target"), "_blank", "Quick read replaces this page, not a new tab");
      const party = page.locator("#kbTools #kbParty");
      await party.click();
      assert.equal(await party.getAttribute("role"), "switch");
      assert.equal(await party.getAttribute("aria-checked"), "true");
      assert.ok(await page.evaluate(() => document.body.classList.contains("kb-party")), "party mode is on");
      await party.click();
      assert.equal(await party.getAttribute("aria-checked"), "false");
      await page.locator("#kbTools #kbTheme").click();
      assert.equal(await page.evaluate(() => document.documentElement.getAttribute("data-theme")), "light");
      assert.equal(await page.locator("#kbTools #kbTheme").getAttribute("aria-checked"), "true", "the theme switch reads on");
      assert.equal(await page.evaluate(() => localStorage.getItem("site-theme")), "light", "the theme is remembered for both versions");
      assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), "rgb(244, 240, 233)", "light mode is a soft paper, not white");
      await page.locator("#kbTools #kbTheme").click();
      assert.equal(await page.evaluate(() => document.documentElement.getAttribute("data-theme")), null);
      console.log("PASS Quick read opens in this tab; party mode and the light theme switch on and off");

      await page.keyboard.press("Slash");
      await page.waitForFunction(() => document.activeElement && document.activeElement.id === "askInput", null, { timeout: 15000 });
      await page.keyboard.type("xm");
      await page.waitForTimeout(600);
      assert.equal(await page.inputValue("#askInput"), "xm");
      assert.equal(await hash(page), "", "typing in the Ask bar presses no keys");
      await page.evaluate(() => { const a = document.getElementById("askInput"); a.value = ""; a.blur(); });
      assert.ok(await page.locator("#kbDock #askForm").isVisible(), "the Ask bar is docked");
      console.log("PASS / focuses the fixed Ask bar, and typing there presses no keys");

      // Esc on the keyboard goes back to the desk, but not straight after a close
      await toCheckpoint(page, 4);
      await page.keyboard.press("Numpad7"); await routeIs(page, "#/about"); await pressDone(page);
      // both at once, before the page has had time to close
      await page.evaluate(() => { for (let i = 0; i < 2; i++) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true })); });
      await atHome(page); await page.waitForTimeout(900);
      assert.ok(await page.evaluate(() => scrollY) > 100, "a second Esc right after closing stays put");
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => scrollY < 5, null, { timeout: 30000 });
      await pressDone(page);
      console.log("PASS Esc returns to the desk, with a guard straight after a panel closes");

      // the story film from the LED screen, and its keys are its own
      await page.locator('#kbDom [data-kb="story"]').evaluate(b => b.click());
      await page.waitForFunction(() => !document.getElementById("storyScrim").hidden, null, { timeout: 30000 });
      await pressDone(page);
      await page.keyboard.press("Digit5");
      await page.waitForTimeout(800);
      assert.equal(await hash(page), "", "keys pressed in the story player leave the page alone");
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => document.getElementById("storyScrim").hidden);
      console.log("PASS the LED screen plays the story film, whose keys are its own");

      // the keyboard sleeps when nothing moves, and wakes on scroll
      await toCheckpoint(page, 3);
      await page.mouse.move(4, 450);
      assert.equal(await idleDraws(page), 0, "draw calls while idle");
      const d0 = await page.evaluate(() => __glDraws());
      await toCheckpoint(page, 4);
      assert.ok(await page.evaluate(() => __glDraws()) > d0);
      console.log("PASS the keyboard draws nothing while idle and wakes on scroll");

      // panels open and close without piling up WebGL contexts; the ride is made once
      const before = await page.evaluate(() => __glMade());
      for (let n = 0; n < 12; n++) {
        await page.evaluate(r => { location.hash = r; }, n % 3 ? "#/work" : "#/rate");
        await page.waitForFunction(() => document.body.classList.contains("kb-panel"));
        await page.keyboard.press("Escape"); await atHome(page);
      }
      await page.evaluate(() => { location.hash = "#/rate"; });
      await page.waitForSelector("#rideStage.is-3d", { timeout: 90000 });
      assert.ok(await page.evaluate(() => !!window.__ride), "the ride reopens");
      const live = await page.evaluate(() => ({ live: __glLive(), made: __glMade() }));
      assert.ok(live.made === before && live.live <= 2, "contexts after 12 panels: " + JSON.stringify(live) + ", before " + before);
      assert.deepEqual(warnings, [], "the browser never had to drop a context");
      await page.locator('.ride-pick[data-rate="6"]').click();
      await page.waitForFunction(() => !document.getElementById("rideThanks").hidden, null, { timeout: 90000 });
      assert.equal(await page.locator("#rideLevel").textContent(), "Loved it");
      console.log("PASS 12 panels leave " + live.live + " live WebGL contexts; the ride reopens and takes a rating");

      // the trip's pinned horizontal journey still runs inside its panel
      await page.evaluate(() => { location.hash = "#/trip"; });
      await page.waitForSelector(".jr-track", { timeout: 30000 });
      const x0 = await page.evaluate(() => document.querySelector(".jr-track").getBoundingClientRect().left);
      const top = await page.evaluate(() => document.querySelector(".jr-track").getBoundingClientRect().top + scrollY);
      await page.evaluate(t => scrollTo({ top: t + innerHeight * 1.2, behavior: "instant" }), top);
      await page.waitForTimeout(1200);
      const x1 = await page.evaluate(() => document.querySelector(".jr-track").getBoundingClientRect().left);
      assert.ok(x1 < x0 - 50, "the trip moves sideways as the page scrolls: " + x0 + " -> " + x1);
      await page.keyboard.press("Escape"); await atHome(page);
      console.log("PASS the trip's horizontal journey pins and moves inside its panel");

      // a lost context drops to the flat keyboard
      await page.evaluate(() => __glOf(document.getElementById("kbCanvas")).getExtension("WEBGL_lose_context").loseContext());
      await page.waitForSelector("body.kb-flat", { timeout: 15000 });
      assert.ok(await page.locator('#kbDom [data-kb="about"]').isVisible());
      console.log("PASS a lost WebGL context falls back to the flat keyboard");

      assert.deepEqual(errors, []);
      await context.close();
    }

    /* ---- phone: the same keyboard, zoomed to one area at a time ---- */
    if (part("phone")) {
      const { context, page, errors } = await open(browser, base, { context: { viewport: { width: 393, height: 851 }, hasTouch: true, isMobile: true } });
      await page.waitForSelector("body.kb-ready", { timeout: 90000 });
      const map = await page.evaluate(() => __kbMap);
      const i = map.order.indexOf("yapita");
      await toCheckpoint(page, i);
      // one swipe is one stop, whatever its length
      {
        const stopTop = n => page.evaluate(n => document.querySelectorAll("#kbRunway .kbh-stop")[n].offsetTop, n);
        const swipe = dy => page.evaluate(dy => new Promise(res => {
          const mk = y => new Touch({ identifier: 1, target: document.body, clientX: 200, clientY: y });
          const fire = (type, y, down) => window.dispatchEvent(new TouchEvent(type, { cancelable: true, bubbles: true, touches: down ? [mk(y)] : [], targetTouches: down ? [mk(y)] : [], changedTouches: [mk(y)] }));
          fire("touchstart", 600, true); let n = 0;
          (function tick() { n++; fire("touchmove", 600 - dy * n / 10, true); if (n < 10) requestAnimationFrame(tick); else { fire("touchend", 600 - dy, false); res(); } })();
        }), dy);
        await swipe(520);
        await page.waitForFunction(y => Math.abs(scrollY - y) < 3, await stopTop(i + 3), { timeout: 20000 });
        await swipe(-140);
        await page.waitForFunction(y => Math.abs(scrollY - y) < 3, await stopTop(i + 2), { timeout: 20000 });
        console.log("PASS on a phone, one swipe, long or short, moves exactly one checkpoint");
      }
      await camRest(page, "yapita");
      const q = await keyPoint(page, "yapita");
      assert.ok(q.w >= 44, "the key is a 44px target: " + q.w);
      const hit = await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return !!el && el.id === "kbCanvas"; }, [q.x, q.y]);
      assert.ok(hit, "nothing covers the key");
      await page.touchscreen.tap(q.x, q.y);
      await routeIs(page, map.keys.find(k => k.id === "yapita").act);
      await pressDone(page);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, "no sideways scroll");
      // the sheet's header: the page's name on the left, Close on the right, the page's width
      const bar = await page.evaluate(() => { const b = document.getElementById("panelBar"), x = document.getElementById("panelClose").getBoundingClientRect(), v = document.getElementById("view").getBoundingClientRect(); return { dir: getComputedStyle(b).flexDirection, h: b.getBoundingClientRect().height, x: x.right, w: b.getBoundingClientRect().width, vw: v.width }; });
      assert.ok(bar.dir === "row" && bar.h <= 64 && bar.x > 393 - 40 && Math.abs(bar.w - bar.vw) < 2, "the sheet header: " + JSON.stringify(bar));
      await page.locator("#panelClose").tap();
      await atHome(page);
      assert.deepEqual(errors, []);
      console.log("PASS on a phone, the zoomed key is " + Math.round(q.w) + "px wide and a tap opens it");
      await context.close();
    }

    /* ---- the checkpoint is marked by its backlight; the room changes with the theme ---- */
    if (part("phone")) {
      const { context, page, errors } = await open(browser, base, {});
      await page.waitForSelector("body.kb-ready", { timeout: 90000 });
      const map = await page.evaluate(() => __kbMap);
      const f = await screenFloor(page);
      assert.ok(f.layout === "desktop" && f.px >= 11.5, "the monitor's smallest type at 1440x900: " + JSON.stringify(f));
      const i = map.order.indexOf("cordelia"), other = map.order[i + 1];
      const w0 = (await page.evaluate(() => __kb.mouseInfo())).wheel;
      await toCheckpoint(page, i - 1);
      await camRest(page, map.order[i - 1]);
      const off = await page.evaluate(id => __kb.glowInfo(id), "cordelia"), offOther = await page.evaluate(id => __kb.glowInfo(id), other);
      await toCheckpoint(page, i);
      await camRest(page, "cordelia");
      const on = await page.evaluate(id => __kb.glowInfo(id), "cordelia");
      assert.equal(on.face, off.face, "the key's face glows no brighter when it is the checkpoint: " + JSON.stringify([on, off]));
      assert.ok(on.ring > off.ring + 0.3, "the checkpoint key's backlight is brighter: " + JSON.stringify([on, off]));
      const mouse = await page.evaluate(() => __kb.mouseInfo());
      assert.ok(mouse.wheel < w0, "the mouse wheel turned as the page stepped: " + w0 + " -> " + mouse.wheel);
      assert.ok(Math.abs(mouse.min[1] - mouse.mat.y) < 0.001 && mouse.size[2] > 0.11 && mouse.size[2] < 0.14 && mouse.size[1] > 0.03 && mouse.size[1] < 0.045, "a mouse the size of a real one, resting on the mat: " + JSON.stringify(mouse));
      await toCheckpoint(page, i - 1);
      const back = (await page.evaluate(() => __kb.mouseInfo())).wheel;
      assert.ok(back > mouse.wheel, "stepping back rolls the wheel the other way: " + mouse.wheel + " -> " + back);
      await toCheckpoint(page, i);
      await camRest(page, "cordelia");
      const dark = await faceContrast(page, "chat360");
      const room0 = await page.evaluate(() => __kb.roomInfo());
      await page.locator("#kbTools #kbTheme").click();
      await page.waitForTimeout(1500);
      const room1 = await page.evaluate(() => __kb.roomInfo());
      assert.equal(room1.desk, room0.desk, "the walnut stays walnut in light mode");
      assert.ok(room1.felt && room1.mat === room0.mat, "the felt mat keeps its colour");
      assert.ok(room1.bg !== room0.bg && room1.bloom < room0.bloom, "light mode changes the room and lowers the bloom: " + JSON.stringify([room0, room1]));
      const onLight = await page.evaluate(id => __kb.glowInfo(id), "cordelia");
      assert.ok(onLight.face === on.face && onLight.ring > 0.95, "light mode leaves the keys' own glow alone: " + JSON.stringify([on, onLight]));
      const light = await faceContrast(page, "chat360");
      assert.ok(dark.ratio >= 3 && light.ratio >= 3, "the logo stands out from its keycap in both themes: " + JSON.stringify({ dark, light }));
      await page.locator("#kbTools #kbTheme").click();
      await page.waitForTimeout(800);
      assert.deepEqual(await page.evaluate(() => __kb.roomInfo()), room0, "back to dark restores the room exactly");
      await page.locator("#kbTools #kbParty").click();
      await page.waitForTimeout(600);
      assert.equal((await page.evaluate(id => __kb.glowInfo(id), other)).face, offOther.face, "party mode colours the backlight, not the logos");
      await page.locator("#kbTools #kbParty").click();
      // desktop cards show everything, with no See more
      assert.equal(await page.locator(".kb-card-more-btn").isVisible().catch(() => false), false, "no See more on a desktop card");
      assert.ok(await page.locator("#kbCardMore > ul").isVisible(), "the highlights show in full on a desktop card");
      assert.deepEqual(errors, []);
      console.log("PASS the checkpoint key lights from below only (face " + on.face + ", ring " + on.ring.toFixed(2) + " vs " + off.ring.toFixed(2) + "); logo contrast " + dark.ratio.toFixed(1) + " dark, " + light.ratio.toFixed(1) + " light; the mouse wheel turns a notch per stop");
      await context.close();
    }

    /* ---- phones: a short card with See more, and a legible monitor ---- */
    if (part("phone")) for (const [w, h] of [[390, 844], [768, 1024]]) {
      const { context, page, errors } = await open(browser, base, { context: { viewport: { width: w, height: h }, hasTouch: true, isMobile: true } });
      await page.waitForSelector("body.kb-ready", { timeout: 90000 });
      const f = await screenFloor(page);
      assert.ok(f.layout === "compact" && f.px >= 11.5, "the monitor at " + w + "x" + h + " uses the larger layout: " + JSON.stringify(f));
      if (w === 390) {
        const map = await page.evaluate(() => __kbMap);
        const tall = [];
        for (let n = 0; n < map.order.length; n++) {
          await toCheckpoint(page, n);
          await page.waitForTimeout(250);
          const ch = await page.evaluate(() => document.getElementById("kbCard").getBoundingClientRect().height);
          if (ch > h * 0.4) tall.push(map.order[n] + " " + Math.round(ch));
        }
        assert.deepEqual(tall, [], "every checkpoint's card leaves most of the screen to scroll on");
        const i = map.order.indexOf("chat360");
        await toCheckpoint(page, i);
        const btn = page.locator(".kb-card-more-btn");
        assert.ok(await btn.isVisible(), "See more is offered");
        assert.equal(await page.locator("#kbCardMore").isVisible(), false, "the details start folded");
        await btn.tap();
        assert.equal(await btn.getAttribute("aria-expanded"), "true");
        assert.ok(await page.locator("#kbCardMore").isVisible(), "See more opens the details");
        assert.equal(await btn.textContent(), "See less");
        await btn.tap();
        assert.equal(await page.locator("#kbCardMore").isVisible(), false, "See less folds them again");
        await page.locator(".kb-card-go").tap();
        await routeIs(page, map.keys.find(k => k.id === "chat360").act);
        console.log("PASS at 390x844 every card is under 40% of the screen, See more and See less work, and the card's link opens the page");
      }
      assert.deepEqual(errors, []);
      console.log("PASS the monitor's smallest type is " + f.px.toFixed(1) + "px at " + w + "x" + h + " (" + f.layout + ")");
      await context.close();
    }

    /* ---- one theme for both versions; switching versions stays in this tab ---- */
    if (part("choices")) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage();
      await page.goto(base + PAGES.READ + "#/");
      const sw = page.locator("#themeToggle");
      assert.ok(await sw.isVisible(), "the quick read's header has the light switch");
      assert.equal(await sw.getAttribute("role"), "switch");
      await sw.click();
      assert.equal(await page.evaluate(() => document.documentElement.getAttribute("data-theme")), "light");
      assert.equal(await page.evaluate(() => localStorage.getItem("site-theme")), "light");
      assert.equal(await page.locator("#toInteractive").getAttribute("target"), null, "Explore opens in this tab");
      await Promise.all([page.waitForURL(u => /^\/(index\.html)?$/.test(u.pathname)), page.locator("#toInteractive").click()]);
      assert.equal(ctx.pages().length, 1, "no new tab");
      assert.equal(await page.evaluate(() => document.documentElement.getAttribute("data-theme")), "light", "the keyboard version opens in light mode too");
      assert.equal(await page.locator("#kbTools #kbTheme").getAttribute("aria-checked"), "true");
      await ctx.close();
      // a visitor who chose light on the old key keeps it
      const old = await browser.newContext();
      await old.addInitScript(() => { if (!sessionStorage.getItem("seeded")) { sessionStorage.setItem("seeded", "1"); localStorage.clear(); localStorage.setItem("v2-theme", "light"); } });
      const p2 = await old.newPage();
      await p2.goto(base + PAGES.READ + "#/");
      assert.equal(await p2.evaluate(() => document.documentElement.getAttribute("data-theme")), "light", "the old v2 choice carries over");
      assert.equal(await p2.evaluate(() => localStorage.getItem("site-theme")), "light");
      await old.close();
      // storage blocked: dark, and nothing breaks
      const blocked = await browser.newContext();
      await blocked.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); });
      const p3 = await blocked.newPage(); const errs = []; p3.on("pageerror", e => errs.push(e.message));
      await p3.goto(base + PAGES.READ + "#/");
      assert.equal(await p3.evaluate(() => document.documentElement.getAttribute("data-theme")), null, "blocked storage means dark");
      await p3.locator("#themeToggle").click();
      assert.equal(await p3.evaluate(() => document.documentElement.getAttribute("data-theme")), "light", "the switch still works for this visit");
      assert.deepEqual(errs, []);
      await blocked.close();
      console.log("PASS one light/dark choice across both versions, kept from the old v2 setting, safe with storage blocked; Explore opens in this tab");
    }

    /* ---- AE2 fallbacks: reduced motion, and no WebGL ---- */
    if (part("choices")) for (const [name, opts] of [["reduced motion", { context: { reducedMotion: "reduce" } }], ["no WebGL", { init: noWebGL }]]) {
      const { context, page, errors, requests } = await open(browser, base, opts);
      await page.waitForSelector("body.kb-flat");
      const map = await page.evaluate(() => __kbMap);
      const shown = await page.evaluate(() => [...document.querySelectorAll("#kbDom .kbd-key")].filter(b => b.offsetHeight >= 44).length);
      assert.equal(shown, map.keys.length, "every key is a tile");
      await page.locator('#kbDom [data-kb="about"]').click();
      await routeIs(page, "#/about");
      await page.keyboard.press("Escape");
      await atHome(page);
      await page.waitForFunction(() => document.activeElement && document.activeElement.getAttribute("data-kb") === "about");
      await page.evaluate(() => { location.hash = "#/rate"; });
      await page.waitForTimeout(1500);
      assert.equal(await page.evaluate(() => document.getElementById("rideStage").classList.contains("is-3d")), false, "the drawn ride stays");
      assert.equal(requests.some(u => /vendor\/(kb|ride)-scene|\.glb/.test(u)), false, "the 3D files are never fetched");
      assert.deepEqual(errors, []);
      console.log("PASS " + name + ": every key as a tile that opens its page, the drawn ride, no 3D download");
      await context.close();
    }
  } finally {
    await browser.close();
    if (server) server.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
