/**
 * Renders the keyboard page's opening pictures: the desk, from the camera the
 * page opens on, with the monitor not yet lit. The page shows one at once and
 * the live 3D fades in over it, so they must match: run this again after any
 * change to the desk, its lights or the opening camera.
 *
 *   node scripts/build-site.mjs && node scripts/render-kb-poster.cjs && node scripts/build-site.mjs
 *
 * The redesign's board is made differently, so it has pictures of its own:
 * QA_PAGE=new.html takes them, as new-*.webp.
 *
 * Three shapes, one per camera the scene uses (deskPose in kb-scene.mjs):
 * tall for phones and portrait tablets, mid for landscape tablets, wide for
 * the rest; each in dark and light. The page picks one with media queries.
 */
const { launchBrowser, serveDocs } = require("./lib/browser.cjs");
const fs = require("node:fs");
const path = require("node:path");

const OUT = path.resolve(__dirname, "../assets/images/desk");
const PAGE = process.env.QA_PAGE || "", PREFIX = PAGE === "new.html" ? "new-" : "";
const SHAPES = { tall: [1128, 1200], mid: [1440, 1080], wide: [2400, 1000] };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { server, base } = await serveDocs();
  const browser = await launchBrowser({ args: ["--enable-unsafe-swiftshader"] });
  try {
    await Promise.all(Object.entries(SHAPES).map(async ([shape, [width, height]]) => {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(base + PAGE);
      await page.waitForSelector("body.kb-ready", { state: "attached", timeout: 120000 });
      await page.waitForSelector("#vload", { state: "detached", timeout: 60000 });
      await page.addStyleTag({ content: "body > *:not(#kbStage), #kbStage > *:not(canvas) { display: none !important; }" });
      for (const theme of ["dark", "light"]) {
        await page.evaluate(light => { __kb.theme(light); __kb.setScreen({ off: true }); }, theme === "light");
        // the scene stops drawing once nothing moves
        await page.waitForFunction(() => { const n = __kb.frames(), was = window.__was; window.__was = n; return n === was; }, null, { polling: 1500, timeout: 120000 });
        const png = (await page.screenshot({ timeout: 120000 })).toString("base64");
        const webp = await page.evaluate(async b64 => {
          const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
          const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
          c.getContext("2d").drawImage(img, 0, 0);
          return c.toDataURL("image/webp", 0.8).split(",")[1];
        }, png);
        const file = path.join(OUT, `${PREFIX}${shape}-${theme}.webp`);
        fs.writeFileSync(file, Buffer.from(webp, "base64"));
        console.log(`${path.basename(file)} ${width}x${height} ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
      }
      await page.close();
    }));
  } finally { await browser.close(); if (server) server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
