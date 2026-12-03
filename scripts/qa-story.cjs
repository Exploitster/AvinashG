/* Story mode: the header launcher and the narrated player.
 *
 * Headless Chromium has no installed voices, so this exercises the path a
 * visitor gets on a device without speech: captions advancing at reading
 * pace. That is also the path every visitor gets with "Sound off".
 */
const assert = require("node:assert/strict");
const { launchBrowser, serveDocs } = require("./lib/browser.cjs");

const WIDTHS = [320, 390, 768, 1024, 1041, 1280, 1440, 1920];

(async () => {
  const { server, base } = await serveDocs();
  const browser = await launchBrowser();
  try {
    for (const width of WIDTHS) {
      const page = await browser.newPage({ viewport: { width, height: width < 700 ? 780 : 900 } });
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.goto(base + "#/experience");
      await page.waitForTimeout(600);
      await page.getByText("Skip intro").click().catch(() => {});
      await page.waitForTimeout(1200);

      const launch = page.locator("#storyLaunch");
      assert.ok(await launch.isVisible(), `launcher visible at ${width}px`);
      const box = await launch.boundingBox();
      assert.ok(box.width >= 40 && box.height >= 40, `launcher is a 40px+ target at ${width}px`);
      assert.ok(box.x + box.width <= width, `launcher inside the viewport at ${width}px`);
      assert.match(await launch.evaluate(n => n.textContent.replace(/\s+/g, " ")), /Hear my story/, "accessible name");
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `no overflow at ${width}px`);
      const navWraps = await page.evaluate(() => [...document.querySelectorAll(".nav a")]
        .filter(a => a.getClientRects().length && a.getBoundingClientRect().height > 48).length);
      assert.equal(navWraps, 0, `nav links stay on one line at ${width}px`);

      if (width === 390 || width === 1440) {
        await launch.click();
        const scrim = page.locator("#storyScrim");
        await scrim.waitFor({ state: "visible" });
        assert.equal(await page.evaluate(() => document.activeElement.id), "storyPlay", "focus moves into the player");
        assert.equal(await page.locator("#storyScript li").count(), 13, "thirteen chapters in the script");
        assert.equal(await page.locator("#storyCount").innerText(), "1 / 13");

        const first = await page.locator("#storyCaption").innerText();
        assert.match(first, /Most portfolios ask you to scroll/, "the story opens on its hook");
        await page.waitForFunction(f => document.getElementById("storyCaption").innerText !== f, first, { timeout: 9000 });

        await page.locator("#storyNext").click();
        assert.equal(await page.locator("#storyCount").innerText(), "2 / 13", "next chapter");
        await page.locator("#storyPrev").click();
        assert.equal(await page.locator("#storyCount").innerText(), "1 / 13", "previous chapter");

        await page.locator("#storyScriptBtn").click();
        assert.ok(await page.locator("#storyScript").isVisible(), "script opens");
        await page.locator('#storyScript [data-jump="12"]').click();
        assert.equal(await page.locator("#storyCount").innerText(), "13 / 13", "jump from the script");
        assert.ok(await page.locator('#storyStage a[href="#/contact"]').isVisible(), "the last frame offers contact");

        // every frame renders without leaking undefined values
        for (let i = 0; i < 13; i++) {
          await page.locator(`#storyScript [data-jump="${i}"]`).click();
          const text = await page.locator("#storyStage").innerText();
          assert.ok(!/undefined|NaN|\[object/.test(text), `frame ${i + 1} renders cleanly`);
        }

        await page.keyboard.press("Escape");
        await scrim.waitFor({ state: "hidden" });
        assert.equal(await page.evaluate(() => document.activeElement.id), "storyLaunch", "focus returns to the launcher");
        assert.equal(await page.evaluate(() => document.body.classList.contains("menu-open")), false, "page scroll restored");
      }
      assert.deepEqual(errors, [], `no page errors at ${width}px`);
      await page.close();
      console.log(`PASS story launcher${width === 390 || width === 1440 ? " and player" : ""} at ${width}px`);
    }
  } finally {
    await browser.close();
    if (server) server.close();
  }
})().catch(err => { console.error(err); process.exit(1); });
