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
        assert.match(first, /Fourteen thousand feet/, "the story opens cold, on its hook");
        await page.waitForFunction(f => document.getElementById("storyCaption").innerText !== f, first, { timeout: 9000 });

        await page.locator("#storyNext").click();
        assert.equal(await page.locator("#storyCount").innerText(), "2 / 13", "next chapter");
        await page.locator("#storyPrev").click();
        assert.equal(await page.locator("#storyCount").innerText(), "1 / 13", "previous chapter");

        await page.locator("#storyScriptBtn").click();
        assert.ok(await page.locator("#storyScript").isVisible(), "script opens");
        await page.locator('#storyScript [data-jump="12"]').click();
        assert.equal(await page.locator("#storyCount").innerText(), "13 / 13", "jump from the script");
        assert.equal(await page.locator('#storyStage a, #storyStage button').count(), 0, "the film itself carries no calls to action");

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
    // Delivery: with a voice present, lines are spoken a sentence at a time
    // with varied pace and pitch, the best neural voice is chosen, and a held
    // "…" suspends instead of ending the sentence.
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript(() => {
      window.__said = [];
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      const voices = [{ name: "Fred", lang: "en-US" }, { name: "Microsoft Andrew Online (Natural) - English (United States)", lang: "en-US" }];
      Object.defineProperty(window, "speechSynthesis", { value: {
        getVoices: () => voices, cancel() {}, addEventListener() {},
        speak(u) {
          window.__said.push({ t: u.text, r: u.rate, p: u.pitch, v: u.voice && u.voice.name });
          setTimeout(() => u.onend && u.onend({}), 30);
        }
      } });
    });
    // with the recordings unavailable, the player falls back to speech
    await page.route("**/*.mp3", r => r.abort());
    await page.goto(base + "#/experience");
    await page.waitForTimeout(600);
    await page.getByText("Skip intro").click().catch(() => {});
    await page.waitForTimeout(900);
    await page.locator("#storyLaunch").click();
    await page.waitForFunction(() => document.getElementById("storyCount").innerText.startsWith("2 /"), null, { timeout: 30000 });
    const said = await page.evaluate(() => window.__said);
    assert.match(said[0].v, /Natural/, "the neural voice is preferred");
    assert.ok(said.length >= 6, "the opening is spoken beat by beat");
    assert.ok(new Set(said.map(s => s.p.toFixed(2))).size >= 3, "pitch moves between beats");
    assert.ok(new Set(said.map(s => s.r.toFixed(2))).size >= 2, "pace moves between beats");
    assert.ok(said.every(s => !/…/.test(s.t)), "held beats are not read out as punctuation");
    await page.close();
    console.log(`PASS narrated delivery: ${said.length} beats, voice "${said[0].v}"`);

    // Recorded narration: lines play from images/story in order, the
    // captions follow them, and every chapter draws a moving scene.
    const rec = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const played = [];
    rec.on("request", r => { if (r.url().endsWith(".mp3")) played.push(r.url().split("/").pop()); });
    await rec.goto(base + "#/experience");
    await rec.waitForTimeout(600);
    await rec.getByText("Skip intro").click().catch(() => {});
    await rec.waitForTimeout(900);
    await rec.locator("#storyLaunch").click();
    await rec.waitForFunction(() => /The air is thin/.test(document.getElementById("storyCaption").innerText), null, { timeout: 15000 });
    assert.deepEqual(played.slice(0, 2), ["open-1.mp3", "open-2.mp3"], "recordings play line by line");
    assert.match(await rec.locator("#storyMinutes").innerText(), /About [4-9] min/, "running time comes from the recordings");
    for (let i = 0; i < 13; i++) {
      await rec.evaluate(n => document.querySelectorAll("#storyScript [data-jump]")[n].click(), i);
      await rec.waitForTimeout(450);
      const ink = await rec.evaluate(() => {
        const cv = document.querySelector("#storyStage > .sf:last-child .sf-canvas");
        if (!cv) return -1;
        const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
        const seen = new Set();
        for (let k = 0; k < d.length; k += 4 * 97) seen.add((d[k] >> 4) + "," + (d[k + 1] >> 4) + "," + (d[k + 2] >> 4));
        return seen.size;
      });
      assert.ok(ink > 12, `chapter ${i + 1} draws a scene (${ink} tones)`);
    }
    await rec.keyboard.press("Escape");
    await rec.close();
    console.log(`PASS recorded narration and scenes for all 13 chapters`);
  } finally {
    await browser.close();
    if (server) server.close();
  }
})().catch(err => { console.error(err); process.exit(1); });
