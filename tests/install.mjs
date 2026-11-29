// The Home Screen card on the game-over screen (v0.24.0) and where-they-came-from tracking.
// iPhone: card with the Share steps from the 2nd run, once a day, gone after 3 "Not now"s.
// Android: only when the browser has an install prompt ready; Install opens it.
// Usage: node tests/install.mjs "$PWD"
let chromium;
try { ({ chromium } = await import('playwright')); }
catch (e) { ({ chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs')); }
const dir = process.argv[2];
const launch = { args: ['--no-sandbox', '--allow-file-access-from-files'] };
try { (await import('node:fs')).accessSync('/usr/bin/google-chrome'); launch.executablePath = '/usr/bin/google-chrome'; } catch (e) {}
const browser = await chromium.launch(launch);
const out = [];
const errors = [];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36';

async function phone(ua, query, init) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: ua });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { localStorage.setItem('speeder.settings', JSON.stringify({ name: 'TESTER' })); localStorage.setItem('speeder.tutOffer', '1'); });
  if (init) await page.addInitScript(init);
  await page.goto('file://' + dir + '/index.html?dev' + (query || ''));
  await page.waitForFunction(() => !!window.SPEEDER);
  return { ctx, page };
}
async function run(page) {
  await page.evaluate(() => { const S = window.SPEEDER; S.closePanels && S.closePanels(); S.setMode('warp'); S.startGame(); S.die(); });
  await page.waitForFunction(() => !document.getElementById('over').classList.contains('hidden'), null, { timeout: 8000 });
  await wait(150);
  return page.evaluate(() => ({
    card: !document.getElementById('installCard').classList.contains('hidden'),
    steps: !document.getElementById('icSteps').classList.contains('hidden'),
    install: !document.getElementById('icInstall').classList.contains('hidden'),
  }));
}

// ---- iPhone ----
{
  const { ctx, page } = await phone(IOS);
  let r = await run(page);
  out.push(['iPhone: no card after the first run', !r.card]);
  r = await run(page);
  out.push(['iPhone: card with Share steps after the second run', r.card && r.steps && !r.install]);
  await page.screenshot({ path: '/tmp/install-iphone.png' });
  await page.click('#icLater');
  out.push(['iPhone: Not now hides it', await page.evaluate(() => document.getElementById('installCard').classList.contains('hidden'))]);
  r = await run(page);
  out.push(['iPhone: not again the same day', !r.card]);
  // pretend it's been days, with 2 Not nows so far: shows once more, then never after the 3rd
  await page.evaluate(() => localStorage.setItem('speeder.installAsk', JSON.stringify({ day: '2000-01-01', later: 2 })));
  r = await run(page);
  out.push(['iPhone: shows again another day', r.card]);
  await page.click('#icLater');
  await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('speeder.installAsk')); a.day = '2000-01-01'; localStorage.setItem('speeder.installAsk', JSON.stringify(a)); });
  r = await run(page);
  out.push(['iPhone: never after three Not nows', !r.card]);
  await ctx.close();
}
// ---- iPhone, already on the home screen ----
{
  const { ctx, page } = await phone(IOS, '', () => { Object.defineProperty(navigator, 'standalone', { value: true }); });
  await run(page); const r = await run(page);
  out.push(['Home-screen app: never shows the card', !r.card]);
  await ctx.close();
}
// ---- iPhone, name box showing ----
{
  const { ctx, page } = await phone(IOS, '', () => { localStorage.setItem('speeder.settings', JSON.stringify({})); });
  await run(page);
  const r = await page.evaluate(() => {
    const S = window.SPEEDER; S.closePanels && S.closePanels(); S.setMode('warp'); S.startGame(); S.inside(() => { G.score = 500; }); S.die();
  }).then(() => page.waitForFunction(() => !document.getElementById('over').classList.contains('hidden'))).then(() => wait(150)).then(() => page.evaluate(() => ({
    card: !document.getElementById('installCard').classList.contains('hidden'),
    name: !document.getElementById('nameBox').classList.contains('hidden'),
  })));
  out.push(['Not shown while the name box asks for a name', r.name && !r.card]);
  await ctx.close();
}
// ---- Android with an install prompt ----
{
  const { ctx, page } = await phone(ANDROID);
  r0: {
    let r = await run(page);
    out.push(['Android without a prompt: no card', !r.card]);
  }
  await page.evaluate(() => {
    const e = new Event('beforeinstallprompt');
    e.prompt = () => { window.__prompted = true; };
    e.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(e);
  });
  const r = await run(page);
  out.push(['Android with a prompt: card with an Install button', r.card && r.install && !r.steps]);
  await page.screenshot({ path: '/tmp/install-android.png' });
  await page.click('#icInstall');
  await wait(100);
  const after = await page.evaluate(() => ({ prompted: !!window.__prompted, hidden: document.getElementById('installCard').classList.contains('hidden') }));
  out.push(['Android: Install opens the browser prompt and closes the card', after.prompted && after.hidden]);
  await ctx.close();
}
// ---- where they came from ----
{
  const { ctx, page } = await phone(IOS, '&ref=Reddit WebGames');
  const src = await page.evaluate(() => localStorage.getItem('speeder.src'));
  out.push(['?ref= tag is kept as the source ("' + src + '")', src === 'reddit-webgames']);
  await ctx.close();
}
{
  const { ctx, page } = await phone(IOS, '&c=12345&n=BOB');
  const src = await page.evaluate(() => localStorage.getItem('speeder.src'));
  out.push(['Challenge link source ("' + src + '")', src === 'challenge']);
  await ctx.close();
}

for (const [n, ok] of out) console.log((ok ? 'PASS ' : 'FAIL ') + n);
await browser.close();
if (out.some(([, ok]) => !ok) || errors.length) { console.log('FAILED', JSON.stringify(errors)); process.exit(1); } else console.log('ALL PASSED');
