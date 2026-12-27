/**
 * Photographs keys of the 3D keyboard for the redesigned pages: each main
 * case study is shown with its own key, lit, as it stands on the board.
 *
 *   node scripts/build-site.mjs && node scripts/render-keycaps.cjs && node scripts/build-site.mjs
 *
 * Run it again after a change to the keys, their logos or the lights.
 */
const { launchBrowser, serveDocs } = require("./lib/browser.cjs");
const fs = require("node:fs");
const path = require("node:path");

const OUT = path.resolve(__dirname, "../assets/images/keys");
const KEYS = ["chat360", "nosh", "cordelia"];
const W = 1200, H = 900, TIMES = 4;

/* the scene stops drawing once nothing moves */
const still = page => page.waitForFunction(() => { const n = __kb.frames(), was = window.__was; window.__was = n; return n === was; }, null, { polling: 2000, timeout: 200000 });

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { server, base } = await serveDocs();
  const browser = await launchBrowser({ args: ["--enable-unsafe-swiftshader"] });
  try {
    await Promise.all(KEYS.map(async id => {
      const page = await browser.newPage({ viewport: { width: W, height: H } });
      await page.goto(base);
      await page.waitForSelector("body.kb-ready", { state: "attached", timeout: 120000 });
      await page.addStyleTag({ content: "body > *:not(#kbStage), #kbStage > *:not(canvas) { display: none !important; }" });
      await page.evaluate(id => { __kb.focus(id); __kb.setActive(id); window.__was = -1; }, id);
      await still(page);
      await page.evaluate(([id, times]) => __kb.closeUp(id, times), [id, TIMES]);
      await still(page);
      const png = (await page.screenshot({ timeout: 120000 })).toString("base64");
      const webp = await page.evaluate(async b64 => {
        const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        c.getContext("2d").drawImage(img, 0, 0);
        return c.toDataURL("image/webp", 0.82).split(",")[1];
      }, png);
      const file = path.join(OUT, `${id}.webp`);
      fs.writeFileSync(file, Buffer.from(webp, "base64"));
      console.log(`${path.basename(file)} ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
      await page.close();
    }));
  } finally { await browser.close(); if (server) server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
