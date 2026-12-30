/* Dragging the redesign's board, with a mouse and with a finger: the board
 * keeps up with the pointer, the view keeps its height and angle, it rests
 * where it is left with the nearest key's card, and taps, swipes and the
 * wheel still do what they did. QA_PART=mouse, touch or tablet runs one. */
const { launchBrowser, serveDocs } = require("./lib/browser.cjs");
const { PAGES } = require("./lib/site.cjs");
const assert = require("node:assert/strict");

const view = page => page.evaluate(() => __kb.viewInfo());
/* the camera's height, and where it is from what it looks at: what a drag must not change */
const stance = v => [v.pos[1], v.pos[0] - v.look[0], v.pos[2] - v.look[2], ...v.up];
const same = (a, b, what) => stance(a).forEach((n, i) => assert.ok(Math.abs(n - stance(b)[i]) < 1e-4, what + ": " + JSON.stringify([stance(a), stance(b)])));
const card = page => page.evaluate(() => { const c = document.getElementById("kbCard"); return c.classList.contains("on") ? c.getAttribute("data-id") : null; });
const at = (page, id) => page.evaluate(i => { const s = __kb.screenOf(i); return [s.x, s.y]; }, id);
const rested = page => page.waitForFunction(() => __kb.viewInfo().free && __kb.viewInfo().resting && !document.body.classList.contains("kb-dragging"), null, { timeout: 30000 });
/* the camera has arrived and stays */
const still = page => page.waitForFunction(() => { const v = JSON.stringify(__kb.viewInfo().pos.map(n => n.toFixed(4))), was = window.__still; window.__still = v; return v === was; }, null, { polling: 500, timeout: 40000 });

async function open(browser, base, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(base + PAGES.NEW);
  await page.waitForSelector("body.kb-ready", { state: "attached", timeout: 60000 });
  await page.waitForSelector("#vload", { state: "detached", timeout: 40000 });
  return { context, page, errors };
}
/* the pointer moves on, and the board with it: every key by the same distance */
async function follows(page, move, id, dx, dy, what) {
  const from = await at(page, id), before = await view(page);
  await move();
  await page.waitForTimeout(250);
  const to = await at(page, id);
  assert.ok(Math.abs(to[0] - from[0] - dx) < 4 && Math.abs(to[1] - from[1] - dy) < 4, what + " keeps the board under the pointer: " + JSON.stringify({ from, to, dx, dy }));
  same(await view(page), before, what + " keeps the height and the angle");
}
/* a finger that keeps its own time: this machine draws the scene slowly, and
   each event would otherwise carry the moment it got through */
function finger(cdp) {
  let clock = 0;
  const send = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, timestamp: clock, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  return {
    down: (x, y) => { clock = Date.now() / 1000; return send("touchStart", x, y); },
    wait: ms => { clock += ms / 1000; }, up: () => send("touchEnd"),
    async glide(x0, y0, x1, y1, n, ms) { for (let i = 1; i <= n; i++) { clock += ms / 1000; await send("touchMove", x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); } }
  };
}

const PARTS = {
  async mouse(browser, base) {
    const { context, page, errors } = await open(browser, base, { viewport: { width: 1200, height: 680 } });
    const { mouse } = page;
    // the desk is not dragged: the board has to be under the camera first
    await mouse.move(900, 500); await mouse.down(); await mouse.move(700, 500); await mouse.up();
    assert.equal((await view(page)).free, false, "the desk stays put");

    await page.click("#kbTopBtn"); await still(page);
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("kbCanvas")).cursor), "grab");
    await mouse.move(700, 540); await mouse.down(); await mouse.move(690, 540);
    await follows(page, () => mouse.move(610, 510), "about", -80, -30, "the whole board");
    await mouse.up(); await rested(page);
    assert.equal(await card(page), null, "no card over the whole board");
    console.log("PASS mouse: the whole board drags, and rests where it is left");

    await page.keyboard.press("PageDown");
    await page.waitForFunction(() => document.getElementById("kbCard").getAttribute("data-id") === "chat360", null, { timeout: 30000 });
    await still(page);
    await mouse.move(1000, 560); await mouse.down(); await mouse.move(985, 560);
    await follows(page, () => mouse.move(700, 520, { steps: 2 }), "mu", -285, -40, "a key's view");
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("kbCard")).visibility), "hidden", "the card steps aside");
    await page.waitForTimeout(300);
    const held = await view(page);
    await mouse.up(); await rested(page);
    same(await view(page), held, "letting go");
    const near = await card(page);
    assert.ok(near && near !== "chat360", "the key in view has its card: " + near);
    assert.doesNotMatch(await page.textContent("#kbProgressN"), /Chat360/, "the counter goes with it");
    const left = await view(page);
    await page.waitForTimeout(1500);
    assert.deepEqual((await view(page)).pos, left.pos, "the view stays where it was left");
    console.log("PASS mouse: a key's view drags at one height and angle, and the nearest key, " + near + ", shows its card");

    // a throw at the edge comes back to the board
    for (let i = 0; i < 3; i++) { await mouse.move(1150, 560); await mouse.down(); await mouse.move(1100, 560); await mouse.move(100, 560); await mouse.up(); }
    await rested(page);
    assert.ok(["experience", "work", "beyond", "storypage", "youtube", "thinking", "contact", "connect", "story"].includes(await card(page)), "the right edge holds: " + await card(page));

    // a key in the dragged view opens where it is, and closing it lands on the same view
    const kept = await view(page), [x, y] = await at(page, "beyond");
    await mouse.click(x, y);
    await page.waitForFunction(() => location.hash === "#/beyond", null, { timeout: 20000 });
    await page.click("#panelClose");
    await page.waitForFunction(() => document.body.classList.contains("kb-at-home"));
    await page.waitForTimeout(1200);
    const back = await view(page);
    assert.ok(back.free && Math.abs(back.pos[0] - kept.pos[0]) < 1e-4, "closing a page lands on the view it was opened from");
    assert.equal(await card(page), "beyond");
    // and the wheel goes on from there
    const next = await page.evaluate(() => __kbMap.order[__kbMap.order.indexOf("beyond") + 1]);
    await page.waitForTimeout(400);
    await mouse.move(700, 600); await mouse.wheel(0, 120);
    await page.waitForFunction(id => document.getElementById("kbCard").getAttribute("data-id") === id, next, { timeout: 30000 });
    assert.equal((await view(page)).free, false, "scrolling takes the view back");
    assert.deepEqual(errors, []);
    console.log("PASS mouse: a click opens a key in the dragged view, closing returns to it, and the wheel goes on to " + next);
    await context.close();
  },

  async touch(browser, base) {
    const { context, page, errors } = await open(browser, base, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const f = finger(await context.newCDPSession(page));
    await page.tap("#kbTopBtn"); await still(page);
    const from = await at(page, "about");
    await f.down(300, 420); await f.glide(300, 420, 160, 430, 4, 16); f.wait(250); await f.up();
    await rested(page);
    const moved = await at(page, "about");
    assert.ok(Math.abs(moved[0] - from[0] + 140) < 14, "the board went with the finger: " + JSON.stringify([from, moved]));
    assert.ok(moved[0] < 390, "the number pad came into view");
    // a tap opens what was out of sight before
    await page.touchscreen.tap(...await at(page, "work"));
    await page.waitForFunction(() => location.hash === "#/work", null, { timeout: 20000 });
    await page.tap("#panelClose");
    await page.waitForFunction(() => document.body.classList.contains("kb-at-home"));
    console.log("PASS touch: a finger drags the board sideways, and a tap opens what it brought into view");

    await page.waitForTimeout(600);
    await page.tap("#kbTopBtn"); await still(page);
    // a quick finger up is one step, as before
    await f.down(200, 520); await f.glide(200, 520, 206, 380, 4, 12); await f.up();
    await page.waitForFunction(() => document.getElementById("kbCard").getAttribute("data-id") === "chat360" && document.getElementById("kbCard").classList.contains("on"), null, { timeout: 30000 });
    assert.equal((await view(page)).free, false, "a swipe is no drag");
    await still(page);
    const before = await view(page);
    await f.down(320, 260); await f.glide(320, 260, 90, 250, 4, 16); f.wait(250); await f.up();
    await rested(page);
    same(await view(page), before, "a finger's drag");
    const near = await card(page);
    assert.ok(near && near !== "chat360", "the card follows: " + near);
    // held a moment, the finger may go up and down as well
    const low = await view(page);
    await f.down(200, 250); f.wait(400); await f.glide(200, 250, 200, 330, 3, 16); f.wait(250); await f.up();
    await rested(page);
    assert.ok((await view(page)).pos[2] < low.pos[2] - 0.005, "a held finger drags the board down");
    assert.deepEqual(errors, []);
    console.log("PASS touch: a quick swipe still steps, a drag moves to " + near + " at the same height and angle, and a held finger goes any way");
    await context.close();
  },

  async tablet(browser, base) {
    const { context, page, errors } = await open(browser, base, { viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true });
    const f = finger(await context.newCDPSession(page));
    await page.tap("#kbTopBtn"); await still(page);
    await f.down(600, 700); await f.glide(600, 700, 606, 540, 4, 12); await f.up();
    await page.waitForFunction(() => document.getElementById("kbCard").getAttribute("data-id") === "chat360", null, { timeout: 30000 });
    await still(page);
    const before = await view(page);
    // let go at speed: it coasts on, and still comes to rest on the board
    await f.down(1000, 600); await f.glide(1000, 600, 500, 590, 4, 16); await f.up();
    await rested(page);
    const after = await view(page);
    same(after, before, "coasting");
    assert.ok(after.pos[0] > before.pos[0] + 0.1, "it went across the board");
    assert.ok(await card(page));
    // the card, the view options, the counter and the dock keep off one another, whichever way the screen is held
    for (const [width, height] of [[1180, 820], [820, 1180], [900, 700], [844, 390], [667, 375]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(900);
      const met = await page.evaluate(() => {
        const box = s => { const n = document.querySelector(s), r = n.getBoundingClientRect(); return { s, l: r.left, t: r.top, r: r.right, b: r.bottom, on: getComputedStyle(n).visibility !== "hidden" && r.width > 0 }; };
        const all = ["#kbCard", "#kbTools", "#kbProgress", "#kbDock"].map(box).filter(x => x.on), out = [];
        all.forEach((a, i) => all.slice(i + 1).forEach(b => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1) out.push(a.s + " meets " + b.s); }));
        const go = document.querySelector(".kb-card-go").getBoundingClientRect(), card = document.getElementById("kbCard").getBoundingClientRect();
        if (go.bottom > card.bottom + 1) out.push("the card hides its button");
        return out;
      });
      assert.deepEqual(met, [], width + "x" + height);
    }
    console.log("PASS tablet: nothing overlaps on a tablet or a phone, upright or on its side");
    assert.deepEqual(errors, []);
    console.log("PASS tablet: a flick sideways coasts to " + await card(page) + " at the same height and angle");
    await context.close();
  }
};

(async () => {
  const { server, base } = await serveDocs();
  const browser = await launchBrowser({ args: ["--enable-unsafe-swiftshader"] });
  try {
    const only = process.env.QA_PART;
    await Promise.all(Object.keys(PARTS).filter(p => !only || p === only).map(p => PARTS[p](browser, base)));
  } finally { await browser.close(); if (server) server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
