/* Story mode: the header launcher and the video player.
 *
 * The film is one video (assets/images/story/film.mp4) with a WebVTT caption
 * track, rendered in film/ with Remotion (film/README.md). This checks the files,
 * that the homepage downloads none of them, and that the player behaves like
 * any video site's: play, scrub, skip ten seconds, speed, captions, chapters,
 * keys, touch, errors and the end of the film.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { launchBrowser, serveDocs } = require("./lib/browser.cjs");
const { SOURCE, PAGES, storyFilm } = require("./lib/site.cjs");

const WIDTHS = [320, 390, 768, 1024, 1041, 1280, 1440, 1920];
const root = path.resolve(__dirname, "..");
const SRC = fs.readFileSync(SOURCE, "utf8");
const STORY = eval(SRC.match(/var STORY = (\[[\s\S]*?\n\s*\]);/)[1]);
const FILM = storyFilm(SRC);
const MEDIA = /\/images\/story\/|\.mp3$|\.vtt$/;

function readVtt(text) {
  assert.match(text, /^WEBVTT\n/, "captions start with a WEBVTT header");
  const sec = s => s.split(":").reverse().reduce((a, p, i) => a + parseFloat(p) * 60 ** i, 0);
  return text.split("\n\n").slice(1).filter(b => b.includes("-->")).map(b => {
    const rows = b.trim().split("\n"), at = rows.findIndex(r => r.includes("-->"));
    const [a, z] = rows[at].split(" --> ");
    return { start: sec(a), end: sec(z), text: rows.slice(at + 1).join(" ") };
  });
}

async function openStory(page, base, hash) {
  await page.goto(base + (hash || "#/experience"));
  await page.waitForTimeout(600);
  await page.getByText("Skip intro").click().catch(() => {});
  await page.waitForTimeout(900);
  await page.locator("#storyLaunch").click();
  await page.locator("#storyScrim").waitFor({ state: "visible" });
}
const now = page => page.evaluate(() => document.getElementById("svVideo").currentTime);
const playing = page => page.waitForFunction(() => {
  const v = document.getElementById("svVideo");
  return !v.paused && v.currentTime > 0.3;
}, null, { timeout: 15000 });

(async () => {
  // the files themselves
  const story = path.join(root, "assets/images/story");
  const mb = fs.statSync(path.join(story, "film.mp4")).size / 1048576;
  assert.ok(mb <= 15, `the film is 15 MB or less (${mb.toFixed(1)} MB)`);
  assert.ok(fs.existsSync(path.join(story, "film-poster.webp")), "the poster exists");
  const cues = readVtt(fs.readFileSync(path.join(story, "film.en.vtt"), "utf8"));
  const script = STORY.map(c => c.lines.map(l => typeof l === "string" ? l : l.t).join(" ")).join(" ").replace(/\s+/g, " ");
  cues.forEach((c, i) => {
    assert.ok(c.end > c.start, `caption ${i + 1} has a length`);
    if (i) assert.ok(c.start >= cues[i - 1].end - 0.001, `caption ${i + 1} starts after the one before ends`);
    assert.ok(script.includes(c.text), `caption ${i + 1} is the script's own wording: "${c.text}"`);
  });
  assert.equal(FILM.ch.length, STORY.length, "a start time for every chapter");
  FILM.ch.forEach((t, i) => { if (i) assert.ok(t > FILM.ch[i - 1], "chapter starts ascend"); });
  console.log(`PASS film files: ${mb.toFixed(1)} MB, ${cues.length} captions in the script's words, ${FILM.ch.length} chapters`);

  const { server, base: site } = await serveDocs();
  const base = site + PAGES.DESK; // its header has the launcher; the normal version keeps it in the menu
  const browser = await launchBrowser();
  try {
    // the normal version, as visitors get it: the story opens from the menu
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(site + PAGES.NORMAL + "#/");
      assert.equal(await page.locator("#storyLaunch").isVisible(), false);
      await page.locator("#navToggle").click();
      await page.locator("#drawerStory").click();
      await page.locator("#storyScrim").waitFor({ state: "visible" });
      await page.locator("#svBig").click();
      await playing(page);
      await page.close();
    }
    console.log("PASS the normal version opens and plays the story from its menu, on a phone and a desktop");

    for (const width of WIDTHS) {
      const page = await browser.newPage({ viewport: { width, height: width < 700 ? 780 : 900 } });
      const errors = [], fetched = [];
      page.on("pageerror", e => errors.push(e.message));
      page.on("request", r => { if (MEDIA.test(r.url())) fetched.push(r.url().split("?")[0].split("/").pop()); });
      await page.goto(base + "#/experience");
      await page.waitForTimeout(600);
      await page.getByText("Skip intro").click().catch(() => {});
      await page.waitForTimeout(1200);
      assert.deepEqual(fetched, [], `the page downloads no story media before the story opens at ${width}px`);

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

      if (width === 320 || width === 390 || width === 1440) {
        await launch.click();
        await page.locator("#storyScrim").waitFor({ state: "visible" });
        await page.waitForTimeout(400);
        assert.ok(!fetched.includes("film.mp4"), "opening the story does not download the video");
        assert.ok(fetched.includes("film-poster.webp") && fetched.includes("film.en.vtt"), "opening attaches the poster and captions");
        assert.equal(await page.evaluate(() => document.activeElement.id), "svBig", "focus moves to the play button");
        assert.match(await page.locator("#storyMinutes").innerText(), /About [4-9] min/, "running time comes from the film");
        assert.equal(await page.locator("#storyScript li").count(), 13, "thirteen chapters");

        // every control fits and is a full-size target
        const bar = await page.evaluate(() => {
          const out = [];
          document.querySelectorAll(".sv-bar button, .sv-seek").forEach(n => {
            if (!n.getClientRects().length || n.closest("[hidden]")) return;
            const r = n.getBoundingClientRect();
            out.push({ name: n.getAttribute("aria-label") || n.textContent.trim(), h: r.height, right: r.right, left: r.left });
          });
          return { out, over: document.querySelector(".story").scrollWidth - document.querySelector(".story").clientWidth };
        });
        assert.equal(bar.over, 0, `the player does not overflow at ${width}px`);
        for (const c of bar.out) {
          assert.ok(c.left >= 0 && c.right <= width, `${c.name} inside the viewport at ${width}px`);
          if (c.name !== "Seek") assert.ok(Math.round(c.h) >= 44, `${c.name} is 44px tall at ${width}px (${c.h})`);
        }
        const pic = await page.locator(".sv-pic").boundingBox(), cap = await page.locator("#svCap").boundingBox();
        assert.ok(cap.y >= pic.y + pic.height - 1, "captions sit under the picture, never over the film's titles or cards");
        assert.equal(await page.locator(".sv-pic a").count(), 0, "the film carries no links");

        await page.keyboard.press("Escape");
        await page.locator("#storyScrim").waitFor({ state: "hidden" });
        assert.equal(await page.evaluate(() => document.activeElement.id), "storyLaunch", "focus returns to the launcher");
        assert.equal(await page.evaluate(() => document.body.classList.contains("menu-open")), false, "page scroll restored");
      }
      assert.deepEqual(errors, [], `no page errors at ${width}px`);
      await page.close();
      console.log(`PASS story launcher${width === 320 || width === 390 || width === 1440 ? " and player layout" : ""} at ${width}px`);
    }

    // Playback, on a desktop
    {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      // start from no saved choices, once: a reload later must keep them
      await page.addInitScript(() => { if (!sessionStorage.getItem("qa-cleared")) { localStorage.clear(); sessionStorage.setItem("qa-cleared", "1"); } });
      await openStory(page, base);
      await page.locator("#svBig").click();
      await playing(page);
      const dur = await page.evaluate(() => document.getElementById("svVideo").duration);
      assert.ok(Math.abs(dur - FILM.dur) < 0.5, `the video is as long as STORY_FILM says (${dur} vs ${FILM.dur})`);
      await page.waitForTimeout(1200);
      assert.notEqual(await page.locator("#svCur").innerText(), "0:00", "elapsed time runs");
      assert.ok(await page.evaluate(() => /scaleX\(0\.\d*[1-9]/.test(document.getElementById("svFill").style.transform)), "the scrubber moves");

      // drag the scrubber to the middle
      const rail = await page.locator("#svRail").boundingBox();
      await page.mouse.move(rail.x + rail.width * 0.2, rail.y + rail.height / 2);
      await page.mouse.down();
      await page.mouse.move(rail.x + rail.width * 0.35, rail.y + rail.height / 2, { steps: 4 });
      assert.match(await page.locator("#svTip").innerText(), /\d:\d\d · /, "a tip names the time and chapter while dragging");
      await page.mouse.move(rail.x + rail.width * 0.5, rail.y + rail.height / 2, { steps: 4 });
      await page.mouse.up();
      await page.waitForTimeout(700);
      const mid = await now(page);
      assert.ok(Math.abs(mid - dur / 2) < 1.5, `dragging to the middle seeks to half way (${mid.toFixed(1)} of ${dur.toFixed(1)})`);
      await page.waitForFunction(() => {
        const t = document.getElementById("svVideo").textTracks[0], c = t.activeCues;
        return c && c.length && document.getElementById("svCap").textContent.indexOf(c[0].text) === 0;
      }, null, { timeout: 6000 });
      const spoken = cues.find(c => c.start <= mid + 0.6 && c.end >= mid - 0.6);
      assert.ok(spoken, "a caption is due half way through");
      console.log("PASS play and scrub: half way at " + mid.toFixed(1) + " s, caption follows");

      // dragging past the end of the rail and back must not end the film
      await page.mouse.move(rail.x + rail.width * 0.5, rail.y + rail.height / 2);
      await page.mouse.down();
      await page.mouse.move(rail.x + rail.width + 40, rail.y + rail.height / 2, { steps: 4 });
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(() => document.getElementById("svVideo").ended), false, "a drag past the end stops short of it");
      await page.mouse.move(rail.x + rail.width * 0.5, rail.y + rail.height / 2, { steps: 4 });
      await page.mouse.up();
      await page.waitForTimeout(700);
      assert.equal(await page.evaluate(() => document.getElementById("svVideo").paused), false, "the film still plays after dragging past the end and back");
      assert.ok(Math.abs(await now(page) - dur / 2) < 1.5, "and it plays from where the drag let go");
      console.log("PASS drag past the end and back keeps playing");

      // skip ten seconds, by button and by key
      await page.locator("#svPlay").click();
      await page.waitForTimeout(200);
      let t = await now(page);
      await page.locator('[data-act="fwd"]').click();
      await page.waitForTimeout(300);
      assert.ok(Math.abs(await now(page) - t - 10) < 0.6, "forward 10 adds ten seconds");
      t = await now(page);
      await page.locator('[data-act="back"]').click();
      await page.waitForTimeout(300);
      assert.ok(Math.abs(t - 10 - await now(page)) < 0.6, "back 10 takes ten seconds off");
      t = await now(page);
      await page.keyboard.press("l");
      await page.waitForTimeout(300);
      assert.ok(Math.abs(await now(page) - t - 10) < 0.6, "L skips forward ten seconds");
      await page.keyboard.press("j");
      await page.waitForTimeout(300);
      assert.ok(Math.abs(await now(page) - t) < 0.6, "J skips back ten seconds");
      await page.keyboard.press("0");
      await page.waitForTimeout(200);
      await page.locator('[data-act="back"]').click();
      await page.waitForTimeout(300);
      assert.ok(await now(page) < 0.3, "back 10 stops at the start");
      await page.keyboard.press("5");
      await page.waitForTimeout(300);
      assert.ok(Math.abs(await now(page) - dur / 2) < 1, "5 jumps half way");

      // the scrubber is a slider with a value a screen reader can say
      const seek = page.locator("#svSeek");
      assert.equal(await seek.getAttribute("role"), "slider");
      assert.match(await seek.getAttribute("aria-valuetext"), /^\d+:\d\d of \d+:\d\d, chapter \d+, /, "the slider says where it is");
      await seek.focus();
      t = await now(page);
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(300);
      assert.ok(Math.abs(await now(page) - t - 5) < 0.6, "an arrow on the slider steps five seconds, once");

      // speed
      await page.locator("#svRateBtn").click();
      assert.ok(await page.locator("#svRates").isVisible(), "the speed menu opens");
      assert.equal(await page.locator("#svRateBtn").getAttribute("aria-expanded"), "true");
      await page.locator('#svRates [data-rate="1.5"]').click();
      assert.equal(await page.evaluate(() => document.getElementById("svVideo").playbackRate), 1.5, "1.5x is applied");
      assert.ok(!(await page.locator("#svRates").isVisible()), "choosing a speed closes the menu");
      await page.locator("#svRateBtn").click();
      await page.keyboard.press("Escape");
      assert.ok(!(await page.locator("#svRates").isVisible()), "Esc closes the speed menu");
      assert.equal(await page.evaluate(() => document.activeElement.id), "svRateBtn", "and returns focus to its button");
      assert.ok(await page.locator("#storyScrim").isVisible(), "without closing the story");
      await page.keyboard.press(">");
      assert.equal(await page.evaluate(() => document.getElementById("svVideo").playbackRate), 1.75, "Shift+> speeds up");

      // captions: button, key, and Space on a focused button stays with it
      await page.locator("#svCc").focus();
      const wasPaused = await page.evaluate(() => document.getElementById("svVideo").paused);
      await page.keyboard.press(" ");
      assert.ok(await page.evaluate(() => document.getElementById("sv").classList.contains("cc-off")), "Space on the captions button turns captions off");
      assert.equal(await page.evaluate(() => document.getElementById("svVideo").paused), wasPaused, "and does not also play or pause");
      assert.equal(await page.locator("#svCap").evaluate(n => getComputedStyle(n).visibility), "hidden", "captions hide");
      await page.keyboard.press("c");
      assert.ok(!(await page.evaluate(() => document.getElementById("sv").classList.contains("cc-off"))), "C turns them back on");
      await page.keyboard.press("c");

      // chapters
      await page.locator(".sv-chap").click();
      assert.ok(await page.locator("#storyScript").isVisible(), "the chapter list opens");
      await page.locator('#storyScript [data-jump="6"]').click();
      await page.waitForTimeout(500);
      assert.ok(Math.abs(await now(page) - FILM.ch[6]) < 1, "chapter 7 starts where STORY_FILM says");
      assert.equal(await page.locator('#storyScript [data-jump="6"]').getAttribute("aria-current"), "step", "and is marked current");

      // the choices outlive the dialog and the page
      await page.keyboard.press("Escape");
      assert.ok(await page.evaluate(() => document.getElementById("svVideo").paused), "closing pauses the film");
      await page.locator("#storyLaunch").click();
      assert.equal(await page.evaluate(() => document.getElementById("svVideo").playbackRate), 1.75, "speed survives closing and reopening");
      await page.reload();
      await openStory(page, base);
      assert.equal(await page.evaluate(() => document.getElementById("svVideo").playbackRate), 1.75, "speed survives a reload");
      assert.ok(await page.evaluate(() => document.getElementById("sv").classList.contains("cc-off")), "captions-off survives a reload");

      // the end, and watching again
      await page.keyboard.press("c");
      await page.evaluate(() => { const v = document.getElementById("svVideo"); v.playbackRate = 2; });
      await page.locator("#svBig").click();
      await playing(page);
      await page.evaluate(d => { document.getElementById("svVideo").currentTime = d - 1; }, dur);
      await page.locator(".sv-again").waitFor({ state: "visible", timeout: 8000 });
      await page.locator(".sv-again").click();
      await playing(page);
      assert.ok(await now(page) < 3, "watch again starts from the top");

      // iOS full screen shows the browser's own captions from the same track
      await page.evaluate(() => document.getElementById("svVideo").dispatchEvent(new Event("webkitbeginfullscreen")));
      assert.equal(await page.evaluate(() => document.getElementById("svVideo").textTracks[0].mode), "showing", "captions show in iOS full screen");
      await page.evaluate(() => document.getElementById("svVideo").dispatchEvent(new Event("webkitendfullscreen")));
      assert.equal(await page.evaluate(() => document.getElementById("svVideo").textTracks[0].mode), "hidden", "and hand back on exit");
      assert.deepEqual(errors, [], "no page errors during playback");
      await page.close();
      console.log("PASS skip, keys, speed, captions, chapters, memory, ending and replay");
    }

    // A video that fails to load
    {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      await page.route(/\/film\.mp4(\?|$)/, r => r.abort());
      await openStory(page, base);
      await page.locator("#svBig").click();
      await page.locator(".sv-err").waitFor({ state: "visible", timeout: 8000 });
      assert.ok(await page.locator('.sv-err [data-act="retry"]').isVisible(), "a Retry button shows");
      await page.locator(".sv-chap").click();
      assert.ok(await page.locator("#storyScript").isVisible(), "the chapter list still opens");
      assert.match(await page.locator("#storyScript").innerText(), /Fourteen thousand feet/, "and the script is readable");
      await page.unroute(/\/film\.mp4(\?|$)/);
      await page.locator('.sv-err [data-act="retry"]').click();
      await playing(page);
      await page.close();
      console.log("PASS a failed load shows Retry, keeps the script, and recovers");
    }

    // Touch, on a phone
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      const page = await ctx.newPage();
      await openStory(page, base);
      const narrow = await page.evaluate(() => getComputedStyle(document.querySelector(".sv-full")).display);
      assert.equal(narrow, "none", "narrow screens tuck full screen, mute and chapters into More");
      await page.locator('[data-act="more"]').click();
      assert.ok(await page.locator("#svMoreMenu").isVisible(), "More opens");
      await page.locator('#svMoreMenu [data-act="chapters"]').click();
      assert.ok(await page.locator("#storyScript").isVisible(), "chapters open from More");
      await page.locator("#svBig").tap();
      await playing(page);
      const hit = await page.locator("#svHit").boundingBox();
      const y = hit.y + hit.height / 2;
      let t = await now(page);
      await page.touchscreen.tap(hit.x + hit.width * 0.85, y);
      await page.waitForTimeout(90);
      await page.touchscreen.tap(hit.x + hit.width * 0.85, y);
      await page.waitForTimeout(500);
      assert.ok(Math.abs(await now(page) - t - 10.5) < 1.2, "a double tap on the right skips ten seconds");
      assert.equal(await page.evaluate(() => document.getElementById("svVideo").paused), false, "without pausing");
      await page.touchscreen.tap(hit.x + hit.width / 2, y);
      await page.waitForTimeout(450);
      assert.equal(await page.evaluate(() => document.getElementById("svVideo").paused), true, "a single tap pauses");
      await ctx.close();
      console.log("PASS touch: More menu, double-tap skip, tap to pause");
    }
  } finally {
    await browser.close();
    if (server) server.close();
  }
})().catch(err => { console.error(err); process.exit(1); });
