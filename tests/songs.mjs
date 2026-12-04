// The song preview page (songs/, v0.25.0) and the Lab's own songs (audio/songs/*.js on audio/jukebox.js, v0.26.0), in headless
// Chrome with audio: each song loads only when played, makes sound, follows the ride (stages, tempo
// range), jumping to a stage works, votes stay on the phone until Submit. No script errors.
// node tests/songs.mjs "$PWD"
import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
let chromium;
try { ({ chromium } = await import('playwright')); }
catch (e) { ({ chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs')); }
const dir = process.argv[2] || process.cwd();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
const fetched = [];
const server = http.createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  fetched.push(path);
  const p = join(dir, path);
  const f = existsSync(p) && statSync(p).isDirectory() ? join(p, 'index.html') : p;
  if (!existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, ok));
const base = 'http://localhost:' + server.address().port;
const results = [];
const ok = (name, cond, extra) => results.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  [' + JSON.stringify(extra) + ']' : ''));
const exe = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const browser = await chromium.launch(Object.assign({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }, existsSync(exe) ? { executablePath: exe } : {}));
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g/i.test(m.text())) errors.push('console: ' + m.text()); });
await page.goto(base + '/songs/');
await page.waitForFunction(() => !!window.SONGPAGE);
ok('page: twelve songs listed (Redline and eleven new)', await page.evaluate(() => document.querySelectorAll('.card').length === 12));
ok('page: no genre tags on the cards', await page.evaluate(() => !document.querySelector('.vibe')));
ok('page: no engine or song file downloaded before Play', !fetched.some((f) => /redline\.js|jukebox\.js|\/songs\/.+\.js/.test(f)), fetched.filter((f) => f.endsWith('.js')));
const rms = (ms) => page.evaluate(async (ms) => {
  const A = window.SONGPAGE.A;
  if (!A.an) { A.an = A.ctx.createAnalyser(); A.an.fftSize = 2048; A.out.connect(A.an); }
  const buf = new Float32Array(2048); let sum = 0, n = 0; const t0 = performance.now();
  while (performance.now() - t0 < ms) { await new Promise((r) => setTimeout(r, 40)); A.an.getFloatTimeDomainData(buf); for (const x of buf) { sum += x * x; n++; } }
  return 10 * Math.log10(sum / n + 1e-12);
}, ms);
const RANGE = { redline: [96, 128], 'night-bloom': [100, 114], coastline: [92, 110], fogline: [84, 100], slipstream: [160, 174], mirrorball: [108, 124], 'paper-lanterns': [76, 90], furnace: [124, 140], canopy: [114, 124], 'insert-coin': [140, 164], 'live-wire': [116, 138], 'low-tide': [114, 124] };
for (const id of Object.keys(RANGE)) {
  const before = fetched.length;
  await page.click('#c-' + id + ' .play');
  await page.waitForFunction((id) => { const P = window.SONGPAGE.A.players[id]; return P && P.playing; }, id, { timeout: 20000 }).catch(() => {});
  const r1 = await rms(2500);
  const s1 = await page.evaluate((id) => { const P = window.SONGPAGE.A.players[id]; return { style: P.style || 'redline', bpm: P.bpm, lvl: P.sec && P.sec.lvl }; }, id);
  const files = fetched.slice(before).filter((f) => f.endsWith('.js'));
  ok(id + ': loads only its own file (and its engine the first time)', id === 'redline' ? files.every((f) => !/\/songs\/|jukebox/.test(f)) : files.filter((f) => f.includes('/audio/songs/')).length === 1 && files.some((f) => f.endsWith('/audio/songs/' + id + '.js')) && !files.some((f) => f.includes('redline')), files);
  ok(id + ': plays world 1 quietly at its starting tempo', s1.style === id && s1.lvl === 1 && Math.abs(s1.bpm - RANGE[id][0]) < 3 && r1 > -50 && r1 < -16, Object.assign(s1, { rms: r1.toFixed(1) }));
  // jump to the Warden
  await page.click('#c-' + id + ' .chip[data-i="5"]');
  await page.waitForFunction((id) => { const P = window.SONGPAGE.A.players[id]; return P.sec && P.sec.lvl === 6; }, id, { timeout: 9000 }).catch(() => {});
  const r2 = await rms(2500);
  const lv = await page.evaluate((id) => window.SONGPAGE.A.players[id].sec.lvl, id);
  // (a short live window catches world 1's opening swell; offline, every song builds ~8 dB from world 1 to the Warden)
  ok(id + ': jumping to the Warden goes all in (level 6, louder)', lv === 6 && r2 > r1 + 2, { lvl: lv, w1: r1.toFixed(1), warden: r2.toFixed(1) });
  // top speed: loop 5 after a handoff, tempo heads to the top of its range and never past it
  await page.click('#c-' + id + ' .chip[data-i="8"]');
  await page.waitForFunction((id) => window.SONGPAGE.A.players[id].loopNow === 5, id, { timeout: 12000 }).catch(() => {});
  const s3 = await page.evaluate((id) => { const P = window.SONGPAGE.A.players[id]; return { loop: P.loopNow, key: P.key, bpm: P.bpm }; }, id);
  ok(id + ': top speed hands off to loop 5 and the tempo stays in range', s3.loop === 5 && s3.bpm <= RANGE[id][1] + 1e-9, s3);
}
// rendering a song's sounds happens in small slices: the page (and the game) never freezes for long
const stall = await page.evaluate(async () => {
  const J = await import('/audio/jukebox.js'), S = (await import('/audio/songs/slipstream.js')).default;
  const P = new J.Jukebox(window.SONGPAGE.A.ctx, window.SONGPAGE.A.out, 0.4, false, S);
  let last = performance.now(), worst = 0;
  const iv = setInterval(() => { const t = performance.now(); worst = Math.max(worst, t - last); last = t; }, 4);
  const t0 = performance.now();
  await P.prepare(2);
  clearInterval(iv);
  return { worst: Math.round(worst), total: Math.round(performance.now() - t0) };
});
ok('rendering a song never blocks the page for more than ~20 ms at a time', stall.worst < 25, stall);
ok('only one song plays at a time', await page.evaluate(() => Object.values(window.SONGPAGE.A.players).filter((P) => P.playing).length === 1));
await page.click('#c-low-tide .play');
await page.waitForTimeout(600);
ok('stop: nothing playing', await page.evaluate(() => Object.values(window.SONGPAGE.A.players).every((P) => !P.playing)));
// votes
await page.click('#c-slipstream .thumb.up');
await page.click('#c-furnace .thumb.down');
await page.click('#c-redline .thumb.up');
await page.click('#c-redline .thumb.up');   // tap again: vote removed
const v = await page.evaluate(() => ({ store: JSON.parse(localStorage.getItem('speeder.songs.votes')), ev: window.SONGPAGE.events().map((e) => e[0]), submit: !document.getElementById('submit').disabled }));
ok('votes: kept on the phone, toggling off works, Submit ready', JSON.stringify(v.store) === JSON.stringify({ slipstream: 'up', furnace: 'down' }) && v.submit, v);
ok('votes: nothing sent before Submit', !fetched.some((f) => /goatcounter|count/.test(f)));
ok('no script errors', errors.length === 0, errors.slice(0, 4));
console.log(results.join('\n'));
const fails = results.filter((r) => r.startsWith('FAIL')).length;
console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
await browser.close(); server.close();
process.exit(fails ? 1 : 0);
