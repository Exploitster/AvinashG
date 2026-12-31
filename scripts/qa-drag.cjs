/* Moving the redesign's board by hand: a mouse drags it, a finger does so by
 * the Move button, and only zoomed in on a key. The board keeps up with the
 * pointer, the view keeps its height and angle and rests where it is left
 * with the nearest key's card; swipes, taps and the wheel do what they did. QA_PART=mouse, touch or tablet runs one. */
const { launchBrowser, serveDocs } = require("./lib/browser.cjs");
const { PAGES } = require("./lib/site.cjs");
const assert = require("node:assert/strict");

const view = page => page.evaluate(() => __kb.viewInfo());
/* the camera's height, and where it is from what it looks at: what a drag must not change */
const stance = v => [v.pos[1], v.pos[0] - v.look[0], v.pos[2] - v.look[2], ...v.up];
const same = (a, b, what) => stance(a).forEach((n, i) => assert.ok(Math.abs(n - stance(b)[i]) < 1e-3, what + ": " + JSON.stringify([stance(a), stance(b)])));
/* the camera has not gone anywhere, but for the end of its own easing */
const put = (a, b, what) => { assert.equal(a.free, b.free, what); a.pos.forEach((n, i) => assert.ok(Math.abs(n - b.pos[i]) < 1e-4, what + ": " + JSON.stringify([a.pos, b.pos]))); };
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

const keyOn = (page, id) => page.waitForFunction(i => { const c = document.getElementById("kbCard"); return c.classList.contains("on") && c.getAttribute("data-id") === i; }, id, { timeout: 30000 });
const moveAt = page => page.evaluate(() => { const r = document.getElementById("kbMove").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
const moveSeen = page => page.evaluate(() => getComputedStyle(document.querySelector(".kbs-move")).visibility === "visible");

const PARTS = {
  async mouse(browser, base) {
    const { context, page, errors } = await open(browser, base, { viewport: { width: 1200, height: 680 } });
    const { mouse } = page;
    // neither the desk nor the whole board is dragged
    await mouse.move(900, 500); await mouse.down(); await mouse.move(700, 500); await mouse.up();
    assert.equal((await view(page)).free, false, "the desk stays put");
    await page.click("#kbTopBtn"); await still(page);
    const top = await view(page);
    assert.equal(await moveSeen(page), false, "no Move button over the whole board");
    await mouse.move(700, 540); await mouse.down(); await mouse.move(500, 500); await mouse.up();
    await page.waitForTimeout(500);
    put(await view(page), top, "the top view stays put");
    console.log("PASS mouse: the desk and the top view are not dragged");

    await page.evaluate(() => document.activeElement.blur());
    await page.keyboard.press("PageDown"); await keyOn(page, "chat360"); await still(page);
    assert.equal(await moveSeen(page), true, "zoomed in, the Move button is there");
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("kbCanvas")).cursor), "grab");
    await mouse.move(1000, 560); await mouse.down(); await mouse.move(985, 560);
    await follows(page, () => mouse.move(700, 520, { steps: 2 }), "mu", -285, -40, "a key's view");
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("kbCard")).visibility), "hidden", "the card steps aside");
    const held = await view(page);
    await page.waitForTimeout(300); await mouse.up(); await rested(page);
    same(await view(page), held, "letting go");
    const near = await card(page);
    assert.ok(near && near !== "chat360", "the key in view has its card: " + near);
    assert.doesNotMatch(await page.textContent("#kbProgressN"), /Chat360/, "the counter goes with it");
    const left = await view(page);
    await page.waitForTimeout(1500);
    put(await view(page), left, "the view stays where it was left");
    console.log("PASS mouse: a key's view drags at one height and angle, and the nearest key, " + near + ", shows its card");

    // the button brings the board with it, and goes home when it is let go
    const [bx, by] = await moveAt(page);
    await mouse.move(bx, by); await mouse.down(); await mouse.move(bx - 10, by);
    await follows(page, () => mouse.move(bx - 260, by - 20, { steps: 2 }), "mu", -250, -20, "the Move button");
    const [hx, hy] = await moveAt(page);
    assert.ok(Math.abs(hx - bx + 260) < 3 && Math.abs(hy - by + 20) < 3, "the button is under the pointer");
    await page.waitForTimeout(300); await mouse.up(); await rested(page); await page.waitForTimeout(500);
    assert.deepEqual(await moveAt(page), [bx, by], "and home again");
    assert.equal(await page.evaluate(() => document.body.classList.contains("kb-moving")), false, "a drag is not a tap");
    // the arrow keys, for anyone without a pointer
    await page.focus("#kbMove");
    const beforeKeys = await view(page);
    await page.keyboard.press("ArrowRight"); await rested(page);
    assert.ok((await view(page)).pos[0] > beforeKeys.pos[0] + 0.005, "the right arrow looks to the right");
    console.log("PASS mouse: the Move button takes the board along, and the arrow keys move it too");

    // a throw at the edge comes back to the board
    for (let i = 0; i < 2; i++) { await mouse.move(1150, 560); await mouse.down(); await mouse.move(1100, 560); await mouse.move(100, 560); await mouse.up(); }
    await rested(page);
    assert.ok(["experience", "work", "beyond", "storypage", "youtube", "thinking", "contact", "connect", "story"].includes(await card(page)), "the right edge holds: " + await card(page));

    // a key in the moved view opens where it is, and closing it lands on the same view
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
    await keyOn(page, next);
    assert.equal((await view(page)).free, false, "scrolling takes the view back");
    assert.deepEqual(errors, []);
    console.log("PASS mouse: a click opens a key in the moved view, closing returns to it, and the wheel goes on to " + next);
    await context.close();
  },

  async touch(browser, base) {
    const { context, page, errors } = await open(browser, base, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const f = finger(await context.newCDPSession(page));
    await page.tap("#kbTopBtn"); await still(page);
    const top = await view(page);
    await f.down(300, 420); await f.glide(300, 420, 100, 425, 4, 16); f.wait(250); await f.up();
    await page.waitForTimeout(600);
    put(await view(page), top, "a finger does not drag the top view");
    // swipes at an angle: always a step, never a drag
    const order = await page.evaluate(() => __kbMap.order);
    await f.down(200, 520); await f.glide(200, 520, 300, 400, 4, 12); await f.up();
    await keyOn(page, order[0]); await still(page);
    await f.down(120, 420); await f.glide(120, 420, 290, 330, 4, 40); f.wait(200); await f.up();
    await keyOn(page, order[1]); await still(page);
    assert.equal((await view(page)).free, false, "a slow, slanted swipe is no drag");
    await f.down(300, 300); await f.glide(300, 300, 160, 400, 4, 12); await f.up();
    await keyOn(page, order[0]); await still(page);
    console.log("PASS touch: swipes at any angle step from key to key, and nothing slides sideways");

    // the button, dragged
    const before = await view(page), [bx, by] = await moveAt(page);
    await f.down(bx, by); await f.glide(bx, by, bx - 150, by - 30, 4, 16); f.wait(250); await f.up();
    await rested(page);
    same(await view(page), before, "the Move button's drag");
    assert.ok((await view(page)).pos[0] > before.pos[0] + 0.02, "the board came with the button");
    const near = await card(page);
    assert.ok(near && near !== order[0], "the card follows: " + near);
    console.log("PASS touch: dragging Move takes the board to " + near);

    // the button, tapped: the finger drags anywhere, up and down too, until Done
    await page.waitForTimeout(500);
    await page.tap("#kbMove");
    assert.equal(await page.textContent("#kbMove"), "Done");
    const low = await view(page);
    await f.down(200, 240); await f.glide(200, 240, 215, 330, 3, 16); f.wait(250); await f.up();
    await rested(page);
    assert.ok((await view(page)).pos[2] < low.pos[2] - 0.005, "a finger drags the board down");
    await page.tap("#kbMove");
    assert.equal(await page.textContent("#kbMove"), "Move");
    const stop = await page.evaluate(() => __kbMap.order[Math.round((scrollY / innerHeight - 1) / 0.85) - 1]);
    await f.down(120, 340); await f.glide(120, 340, 190, 220, 4, 12); await f.up();
    await keyOn(page, order[order.indexOf(stop) + 1]);
    assert.equal((await view(page)).free, false, "swiping is back");
    // a thumb that lands on the button and flicks up still means the next key
    await still(page);
    const [tx, ty] = await moveAt(page);
    await f.down(tx, ty); await f.glide(tx, ty, tx + 30, ty - 120, 4, 12); await f.up();
    await keyOn(page, order[order.indexOf(stop) + 2]);
    assert.equal((await view(page)).free, false, "a flick from the button is no drag");
    // a tap still opens a key
    await still(page);
    await page.touchscreen.tap(...await at(page, order[order.indexOf(stop) + 2]));
    await page.waitForFunction(() => document.body.classList.contains("kb-panel"), null, { timeout: 20000 });
    assert.deepEqual(errors, []);
    console.log("PASS touch: tapping Move lets a finger drag anywhere, and Done gives the swipe back");
    await context.close();
  },

  async tablet(browser, base) {
    const { context, page, errors } = await open(browser, base, { viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true });
    const f = finger(await context.newCDPSession(page));
    await page.tap("#kbTopBtn"); await still(page);
    await f.down(600, 700); await f.glide(600, 700, 720, 540, 4, 12); await f.up();
    await keyOn(page, "chat360"); await still(page);
    const before = await view(page);
    await page.tap("#kbMove");
    // let go at speed: it coasts on, and still comes to rest on the board
    await f.down(1000, 400); await f.glide(1000, 400, 500, 390, 4, 16); await f.up();
    await rested(page);
    const after = await view(page);
    same(after, before, "coasting");
    assert.ok(after.pos[0] > before.pos[0] + 0.1, "it went across the board");
    console.log("PASS tablet: a flick in Move coasts to " + await card(page) + " at the same height and angle");
    // the card, the options, the counter, the button and the dock keep off one another, whichever way the screen is held
    await page.evaluate(() => document.querySelector('[data-kb-step="-1"]').click());
    for (const [width, height] of [[1180, 820], [820, 1180], [900, 700], [844, 390], [667, 375], [390, 844], [320, 568], [1366, 768], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(900);
      const met = await page.evaluate(() => {
        const box = s => { const n = document.querySelector(s), r = n.getBoundingClientRect(); return { s, l: r.left, t: r.top, r: r.right, b: r.bottom, on: getComputedStyle(n).visibility !== "hidden" && r.width > 0 }; };
        const all = ["#kbCard", "#kbTools", "#kbProgress", "#kbMove", "#kbDock"].map(box).filter(x => x.on), out = [];
        all.forEach((a, i) => { if (a.l < 0 || a.r > innerWidth + 1 || a.t < 0 || a.b > innerHeight + 1) out.push(a.s + " leaves the screen"); all.slice(i + 1).forEach(b => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1) out.push(a.s + " meets " + b.s); }); });
        if (all.length < 5) out.push("only " + all.map(a => a.s));
        const go = document.querySelector(".kb-card-go").getBoundingClientRect(), card = document.getElementById("kbCard").getBoundingClientRect();
        if (go.bottom > card.bottom + 1) out.push("the card hides its button");
        return out;
      });
      assert.deepEqual(met, [], width + "x" + height);
    }
    assert.deepEqual(errors, []);
    console.log("PASS tablet: nothing overlaps from 320 to 1920 px, upright or on its side");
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
