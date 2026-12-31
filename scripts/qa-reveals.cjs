/* Everything that slides or fades in on scroll must come to rest where the
 * layout puts it, fully visible. Scrolls each page of both versions from top
 * to bottom, with motion on, and measures every reveal once it has finished.
 */
const { launchBrowser, serveDocs } = require('./lib/browser.cjs');
const { PAGES } = require('./lib/site.cjs');

const ROUTES = ['#/', '#/work', '#/work/chat360', '#/experience', '#/story', '#/about', '#/thinking', '#/lab', '#/beyond', '#/resume', '#/contact', '#/masters-union'];

async function unsettled(page, route) {
  await page.evaluate(hash => { location.hash = hash; }, route);
  await page.waitForTimeout(300);
  return page.evaluate(async () => {
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.7) {
      scrollTo(0, y);
      await wait(70);
    }
    scrollTo(0, document.documentElement.scrollHeight);
    const reveals = [...document.querySelectorAll('#view .rv')];
    const measure = () => reveals.map(n => {
      const style = getComputedStyle(n);
      const at = new DOMMatrix(style.transform === 'none' ? '' : style.transform);
      if (+style.opacity > 0.99 && Math.abs(at.e) < 0.5 && Math.abs(at.f) < 0.5) return '';
      return `${n.className} "${n.textContent.trim().slice(0, 30)}" opacity ${(+style.opacity).toFixed(2)}, off by ${at.e.toFixed(1)}, ${at.f.toFixed(1)}`;
    }).filter(Boolean);
    // Counted in frames, not seconds: on a slow machine GSAP plays at most
    // 33 ms of motion a frame, and the longest reveal is 0.85 s with its delay.
    for (let i = 0; i < 60; i++) await new Promise(requestAnimationFrame);
    const moved = measure();
    return { count: reveals.length, moved };
  });
}

(async () => {
  const { server, base } = await serveDocs();
  const browser = await launchBrowser({ args: ['--enable-unsafe-swiftshader'] });
  const failures = [];
  // the current site, then the redesign: more pages at once would starve each other
  const sets = [
    [[PAGES.NORMAL, 390, 844], [PAGES.NORMAL, 1280, 800], [PAGES.KEYBOARD, 1280, 800]],
    [[PAGES.NEW_READ, 390, 844], [PAGES.NEW_READ, 1280, 800], [PAGES.NEW, 1280, 800]]
  ].filter((_, i) => !process.env.QA_SET || +process.env.QA_SET === i + 1);
  try { for (const set of sets) await Promise.all(set.map(async ([file, width, height]) => {
    const page = await browser.newPage({ viewport: { width, height } });
    // the keyboard is opened on a page, so its 3D board stays asleep
    const routes = file === PAGES.KEYBOARD || file === PAGES.NEW ? ROUTES.slice(1) : ROUTES;
    await page.goto(base + file + routes[0]);
    await page.waitForSelector('body.gsap', { state: 'attached' });
    let count = 0;
    for (const route of routes) {
      const result = await unsettled(page, route);
      count += result.count;
      result.moved.forEach(line => failures.push(`${file || 'start page'} ${width}px ${route}: ${line}`));
    }
    if (!count) failures.push(`${file || 'start page'} ${width}px: no reveals were found`);
    console.log(`checked ${count} reveals on ${file || 'the start page'} at ${width}px`);
    await page.close();
  })); } finally {
    await browser.close();
    if (server) server.close();
  }
  failures.forEach(line => console.log('FAIL ' + line));
  if (failures.length) process.exitCode = 1;
  else console.log('PASS every reveal settles in place, fully visible');
})().catch(error => { console.error(error); process.exitCode = 1; });
