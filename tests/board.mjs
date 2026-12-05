// v0.21.0: the leaderboard's Players view (best score per player, the default) and Runs view.
// Serves the game at a pretend web address with a stand-in Firebase full of runs, opens the board,
// and checks what it shows. Usage: node tests/board.mjs [dir] [screenshot-folder]
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

let chromium;
try { ({ chromium } = await import('playwright')); }
catch (e) { ({ chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs')); }

const ROOT = resolve(process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..'));
const SHOTS = process.argv[3] ? resolve(process.argv[3]) : '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const HOST = 'https://speeder-game.test/';
const results = [];
const ok = (name, cond, extra) => { results.push([cond ? 'PASS' : 'FAIL', name, extra || '']); };

const FAKE_APP = 'export function initializeApp(c, n) { return { c, n }; }';
const FAKE_FS = `
const W = window;
// (a list the stand-in doesn't have answers as the real database does before its rules are published)
function tab(name) { if (!W.__FS[name]) throw Object.assign(new Error('denied'), { code: 'permission-denied' }); return W.__FS[name]; }
export function getFirestore() { return {}; }
export function collection(db, name) { return { name }; }
export function doc(db, name, id) { return { name, id }; }
export function orderBy(f, dir) { return { dir: dir || 'asc' }; }
export function limit(n) { return { limit: n }; }
export function startAfter(d) { return { after: d }; }
export function where(f, op, v) { return { op, v }; }
export function query(c, ...parts) { const q = { name: c.name }; for (const p of parts) if (p) Object.assign(q, p); return q; }
export function serverTimestamp() { return 'TS'; }
export async function setDoc(ref, data) { tab(ref.name)[ref.id] = data; (W.__FS.writes = W.__FS.writes || []).push({ col: ref.name, id: ref.id, data }); }
function rows(q) {
  let r = Object.entries(tab(q.name)).map(([id, d]) => ({ id, d })).sort((a, b) => b.d.score - a.d.score || (a.id < b.id ? 1 : -1));
  if (q.op === '>') r = r.filter((x) => x.d.score > q.v);
  if (q.op === '<') r = r.filter((x) => x.d.score < q.v);
  if (q.dir === 'asc') r.reverse();
  if (q.after != null) r = typeof q.after === 'object' ? r.slice(r.findIndex((x) => x.id === q.after.id) + 1) : r.filter((x) => x.d.score < q.after);
  return r;
}
export async function getDocs(q) {
  const r = rows(q).slice(0, q.limit || 999);
  W.__FS.reads = (W.__FS.reads || 0) + r.length;
  (W.__FS.log = W.__FS.log || []).push(q.name + (q.after != null ? ' after ' : ' ') + q.limit + ':' + r.length);
  return { docs: r.map((x) => ({ id: x.id, data: () => x.d })) };
}
export async function getCount(q) { const n = rows(q).length; W.__FS.reads = (W.__FS.reads || 0) + 1; W.__FS.counts = (W.__FS.counts || 0) + 1; return { data: () => ({ count: n }) }; }
`;

const W_MIN = (readFileSync(join(ROOT, 'index.html'), 'utf8').match(/const W_BOARD_MIN_V = '([^']+)'/) || [])[1];
const ME = 'pmeeeeeeeeeeeeeeeeeee';
const pid = (n) => 'p' + String(n).padStart(19, '0');
const NAMES = ['ACE', 'NOVA', 'BLAZE', 'ZED', 'KIRA', 'JAX', 'RIO', 'MAX', 'ECHO', 'VEX', 'LUNA', 'TANK', 'PIXEL', 'DASH', 'ORION'];
// 70 players. The first 5 are "grinders" with 30 runs each, so the top 50 runs hold very few players.
function seed(nPlayers, grinders, grind = 30) {
  const warp = {};
  for (let p = 0; p < nPlayers; p++) {
    const runs = p < grinders ? grind : 1 + (p % 3);
    for (let k = 0; k < runs; k++) {
      const score = Math.round(5000000 / (p + 1) - k * 1000 - p * 7);
      warp[pid(p) + '_r' + k] = { name: NAMES[p % NAMES.length] + (p >= NAMES.length ? p : ''), score, dist: 40000 + score / 50, kills: 10, loop: 1 + (score > 1000000 ? 2 : 0), v: '0.20.1' };
    }
  }
  warp[ME + '_mine1'] = { name: 'ADRIAN', score: 900000, dist: 60000, kills: 10, loop: 2, v: '0.20.1' };
  warp[ME + '_mine2'] = { name: 'ADRIAN', score: 850000, dist: 58000, kills: 10, loop: 2, v: '0.20.1' };
  return { speeder_scores: {}, speeder_warp_scores: warp };
}

// v0.28.0: the Players board as the database would hold it: each player's best run, under their ID
function withPlayers(fs) {
  const pl = {};
  for (const [id, d] of Object.entries(fs.speeder_warp_scores)) {
    const p = id.split('_')[0];
    if (!pl[p] || pl[p].score < d.score) pl[p] = { name: d.name, score: d.score, dist: d.dist, kills: d.kills, loop: d.loop, run: id, v: d.v };
  }
  return Object.assign({}, fs, { speeder_players: {}, speeder_warp_players: pl });
}

async function openGame(fs, viewport, extraStorage) {
  const browser = await chromium.launch({ args: ['--no-sandbox'], executablePath: existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined });
  const ctx = await browser.newContext({ viewport: viewport || { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === 'www.gstatic.com' && url.pathname.endsWith('firebase-app.js')) return route.fulfill({ contentType: 'text/javascript', body: FAKE_APP });
    if (url.hostname === 'www.gstatic.com' && url.pathname.endsWith('firebase-firestore-lite.js')) return route.fulfill({ contentType: 'text/javascript', body: FAKE_FS });
    if (url.hostname === 'speeder-game.test') {
      let p = url.pathname === '/' ? '/index.html' : url.pathname;
      if (p === '/sw.js' || p === '/moderation.txt') return route.fulfill({ status: 404, body: '' });
      const f = join(ROOT, p);
      if (!existsSync(f)) return route.fulfill({ status: 404, body: '' });
      const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
      return route.fulfill({ body: readFileSync(f), contentType: types[extname(f)] || 'application/octet-stream' });
    }
    return route.fulfill({ status: 404, body: '' });
  });
  await page.addInitScript(([fsSeed, me, W_MIN, extra]) => {
    window.__FS = fsSeed;
    if (!sessionStorage.getItem('__seeded')) {
      localStorage.setItem('speeder.pid', me);
      localStorage.setItem('speeder.settings', JSON.stringify({ name: 'ADRIAN', mode: 'warp', sound: false }));
      localStorage.setItem('speeder.w.live', '1');
      localStorage.setItem('speeder.w.boardV', W_MIN);
      localStorage.setItem('speeder.tutOffer', '1');
      localStorage.setItem('speeder.seen', '1');
      localStorage.setItem('speeder.w.local', JSON.stringify([{ name: 'ADRIAN', score: 900000, dist: 60000, loop: 2, t: 1 }]));
      for (const [k, v] of Object.entries(extra || {})) localStorage.setItem(k, v);
      sessionStorage.setItem('__seeded', '1');
    }
  }, [fs, ME, W_MIN, extraStorage]);
  await page.goto(HOST + 'index.html');
  await page.waitForTimeout(1200);
  await page.waitForFunction(() => localStorage.getItem('speeder.w.worldTopAt'), null, { timeout: 5000 }).catch(() => {});   // (the start-up download for the ladder)
  return { browser, page, errors };
}
const board = (page) => page.evaluate(() => ({
  rows: [...document.querySelectorAll('#boardList li')].filter((li) => li.querySelector('.nm')).map((li) => ({ rank: li.querySelector('.rank').textContent, name: li.querySelector('.nm').textContent, score: li.querySelector('.sc').firstChild.textContent, me: li.classList.contains('me') })),
  gap: !!document.querySelector('#boardList li.gap'),
  more: !!document.querySelector('#boardMore'),
  meVisible: (() => { const m = document.querySelector('#boardList li.me'); if (!m) return false; const a = m.getBoundingClientRect(), l = document.getElementById('boardList').getBoundingClientRect(); return a.top >= l.top - 1 && a.bottom <= l.bottom + 1; })(),
  status: document.getElementById('boardStatus').textContent,
  reads: window.__FS.reads || 0,
  listTop: document.getElementById('boardList').getBoundingClientRect().top,
  listH: document.getElementById('boardList').getBoundingClientRect().height,
}));
const tap = async (page, sel) => { await page.click(sel); await page.waitForTimeout(600); };

const old = !existsSync(join(ROOT, 'index.html')) || !readFileSync(join(ROOT, 'index.html'), 'utf8').includes('tabPlayers');

// 1-2b: before the v0.28 Players board rules are published (the stand-in has no Players lists, so the
// database says no): the Players view works players out from runs, as in v0.21.
// 1. Players is the default, one row per player, best score each
{
  const { browser, page, errors } = await openGame(seed(70, 5));
  await page.evaluate(() => { window.__FS.reads = 0; });
  await tap(page, '#titleBoardBtn');
  await page.waitForTimeout(600);
  const b = await board(page);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, (old ? 'before' : 'after') + '-players.png') });
  if (!old) {
    const names = b.rows.map((r) => r.name);
    ok('players: 50 rows', b.rows.length === 50, String(b.rows.length));
    ok('players: no player twice', new Set(names).size === names.length, names.join(','));
    ok('players: #1 is the best score', b.rows[0] && b.rows[0].name === 'ACE' && b.rows[0].score === '5,000,000', JSON.stringify(b.rows[0]));
    const me = b.rows.filter((r) => r.me);
    ok('players: you appear once, with your best', me.length === 1 && me[0].score === '900,000', JSON.stringify(me));
    ok('players: status says players', /players/.test(b.status) && /You’re #\d+/.test(b.status), b.status);
    ok('players: reads stay bounded (≤ 300)', b.reads <= 300, b.reads + ' ' + await page.evaluate(() => window.__FS.log.join(' | ')));
    const roomy = await page.evaluate(() => [...document.querySelectorAll('#board .seg-group button')].every((x) => x.scrollWidth <= x.clientWidth + 1));
    ok('players: filter labels fit their buttons', roomy);
    const oneLine = await page.evaluate(() => { const g = document.querySelectorAll('#board .seg-group'); return g[0].getBoundingClientRect().top === g[1].getBoundingClientRect().top; });
    ok('players: both filters on one line', oneLine);
    ok('players: list starts high on the screen (≤ 210 px)', b.listTop <= 210, String(Math.round(b.listTop)));
    // Runs view: one player can hold several spots
    await tap(page, '#tabRuns');
    const r = await board(page);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, 'after-runs.png') });
    ok('runs: 50 rows', r.rows.length === 50, String(r.rows.length));
    ok('runs: one player holds several spots', r.rows.filter((x) => x.name === 'ACE').length > 1);
    ok('runs: status says runs', /runs in the world/.test(r.status), r.status);
    await tap(page, '#tabLocal');
    const l = await board(page);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, 'after-mine.png') });
    ok('this device: shows local runs', l.rows.length === 1 && /this device/.test(l.status), l.status);
    // reopening the board keeps the cached players list (no new reads)
    await tap(page, '#tabPlayers');
    await page.evaluate(() => { window.__FS.reads = 0; });
    await tap(page, '#tabRuns'); await tap(page, '#tabPlayers');
    const again = await board(page);
    ok('players: cached, no new reads on switching back', again.reads === 0, String(again.reads));
  }
  ok('no script errors', errors.length === 0, errors.join(' | '));
  await browser.close();
}

// 2. Fewer than 50 players in total: shows them all, stops reading at the end of the list
if (!old) {
  const { browser, page, errors } = await openGame(seed(8, 2));
  await page.evaluate(() => { window.__FS.reads = 0; });
  await tap(page, '#titleBoardBtn');
  await page.waitForTimeout(600);
  const b = await board(page);
  ok('few players: all 9 shown once', b.rows.length === 9 && new Set(b.rows.map((r) => r.name)).size === 9, String(b.rows.length));
  const total = Object.keys(seed(8, 2).speeder_warp_scores).length;
  ok('few players: read the whole list, no more', b.reads === total, b.reads + ' of ' + total);
  ok('few players: no script errors', errors.length === 0, errors.join(' | '));
  await browser.close();
}

// 2b. A few players with lots of runs each: stops at PLAYERS_MAX_READ and shows who it found
if (!old) {
  const { browser, page, errors } = await openGame(seed(60, 20, 40));
  await page.evaluate(() => { window.__FS.reads = 0; });
  await tap(page, '#titleBoardBtn');
  await page.waitForTimeout(600);
  const b = await board(page);
  ok('read cap: stops at 300 runs', b.reads === 300, String(b.reads));
  ok('read cap: still shows each player once', b.rows.length >= 8 && new Set(b.rows.map((r) => r.name)).size === b.rows.length, String(b.rows.length));
  ok('read cap: no script errors', errors.length === 0, errors.join(' | '));
  await browser.close();
}

// 3. Small phone (iPhone SE size): filters fit, list gets the room
if (!old) {
  const { browser, page, errors } = await openGame(seed(70, 5), { width: 320, height: 568 });
  await tap(page, '#titleBoardBtn');
  await page.waitForTimeout(600);
  const b = await board(page);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, 'after-small.png') });
  const fit = await page.evaluate(() => [...document.querySelectorAll('#board .seg-group button')].every((x) => x.scrollWidth <= x.clientWidth + 1));
  ok('small phone: filter labels fit their buttons', fit);
  ok('small phone: list shows at least 5 rows', b.listH >= 5 * 40, String(Math.round(b.listH)));
  ok('small phone: no script errors', errors.length === 0, errors.join(' | '));
  await browser.close();
}

const newer = !old && readFileSync(join(ROOT, 'index.html'), 'utf8').includes('W_PLAYERS');
const runsMe = (score, extra) => JSON.stringify([Object.assign({ id: ME + '_r', score, dist: 60000, kills: 10, loop: 2 }, extra || {})]);

// 4. v0.28.0, the Players board switched on: one entry per player, read straight from it, no limit
if (newer) {
  const fs = withPlayers(seed(70, 5));
  const expect = Object.values(fs.speeder_warp_players).filter((r) => r.score > 900000).length + 1;
  const { browser, page, errors } = await openGame(fs, null, { 'speeder.w.plBest': '900000', 'speeder.w.myRuns': runsMe(900000) });
  await page.evaluate(() => { window.__FS.reads = 0; window.__FS.log = []; });
  await tap(page, '#titleBoardBtn');
  await page.waitForTimeout(600);
  const b = await board(page);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, 'v28-players.png') });
  const log = await page.evaluate(() => window.__FS.log.join(' | '));
  ok('v28 players: 50 rows', b.rows.length === 50, String(b.rows.length));
  ok('v28 players: no player twice', new Set(b.rows.map((r) => r.name)).size === 50);
  ok('v28 players: #1 is the best score', b.rows[0] && b.rows[0].name === 'ACE' && b.rows[0].score === '5,000,000', JSON.stringify(b.rows[0]));
  const me = b.rows.filter((r) => r.me);
  ok('v28 players: you once, with your best and place', me.length === 1 && me[0].score === '900,000' && me[0].rank === String(expect), JSON.stringify(me));
  ok('v28 players: status counts every player and your top %', /71 Warp Run players in the world\. You’re #6 · top 9%\./.test(b.status), b.status);
  ok('v28 players: Show more is offered', b.more);
  ok('v28 players: read from the Players board, not the runs', /speeder_warp_players/.test(log) && !/speeder_warp_scores [0-9]+:/.test(log.replace(/speeder_warp_scores 5[0-9]:5[0-9]/, '')), log);
  ok('v28 players: reads stay small (≤ 60)', b.reads <= 60, String(b.reads));
  await tap(page, '#boardMore');
  const m = await board(page);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, 'v28-more.png') });
  ok('v28 more: everyone, 71 rows', m.rows.length === 71, String(m.rows.length));
  ok('v28 more: ranks run 1..71', m.rows.every((r, i) => r.rank === String(i + 1)), m.rows.map((r) => r.rank).join(','));
  ok('v28 more: no player twice', new Set(m.rows.map((r) => r.name)).size === 71);
  ok('v28 more: end of the list, no more button', !m.more);
  // runs view still the top 50 runs
  await tap(page, '#tabRuns');
  const r = await board(page);
  ok('v28 runs: still the top 50 runs', r.rows.length === 50 && r.rows.filter((x) => x.name === 'ACE').length > 1, String(r.rows.length));
  ok('v28: no script errors', errors.length === 0, errors.join(' | '));
  await browser.close();
}

// 5. Far down the board: your own spot, with the players just around you, and Show more joins up
if (newer) {
  const fs = withPlayers(seed(300, 0));
  delete fs.speeder_warp_scores[ME + '_mine1']; delete fs.speeder_warp_scores[ME + '_mine2'];
  fs.speeder_warp_scores[ME + '_low'] = { name: 'ADRIAN', score: 20000, dist: 9000, kills: 3, loop: 1, v: '0.20.1' };
  fs.speeder_warp_players[ME] = { name: 'ADRIAN', score: 20000, dist: 9000, kills: 3, loop: 1, run: ME + '_low', v: '0.20.1' };
  const expect = Object.values(fs.speeder_warp_players).filter((x) => x.score > 20000).length + 1;
  const { browser, page, errors } = await openGame(fs, null, { 'speeder.w.plBest': '20000', 'speeder.w.onlineBest': '20000', 'speeder.w.myRuns': runsMe(20000, { id: ME + '_low', dist: 9000, loop: 1 }) });
  await page.evaluate(() => { window.__FS.reads = 0; });
  await tap(page, '#titleBoardBtn');
  await page.waitForTimeout(800);
  const b = await board(page);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, 'v28-far.png') });
  const me = b.rows.filter((r) => r.me);
  ok('v28 far: top 50, a gap, then 5 around you', b.rows.length === 55 && b.gap && b.more, b.rows.length + ' gap ' + b.gap);
  ok('v28 far: your place is counted right (#' + expect + ')', me.length === 1 && me[0].rank === String(expect), JSON.stringify(me));
  ok('v28 far: the players around you are numbered in order', b.rows.slice(50).map((r) => r.rank).join(',') === [expect - 2, expect - 1, expect, expect + 1, expect + 2].join(','), b.rows.slice(50).map((r) => r.rank).join(','));
  ok('v28 far: scrolled to your row', b.meVisible);
  ok('v28 far: status says your place', b.status.includes('#' + expect + '.') && /301 Warp Run players/.test(b.status), b.status);
  ok('v28 far: reads stay small (≤ 70)', b.reads <= 70, String(b.reads));
  let m = b;
  for (let i = 0; i < 8 && m.gap; i++) { await tap(page, '#boardMore'); m = await board(page); }
  if (SHOTS) await page.screenshot({ path: join(SHOTS, 'v28-joined.png') });
  const me2 = m.rows.filter((r) => r.me);
  ok('v28 far: Show more reaches you and the gap closes', !m.gap && me2.length === 1 && me2[0].rank === String(expect), m.rows.length + ' ' + JSON.stringify(me2));
  ok('v28 far: ranks run in order after joining', m.rows.every((r, i) => r.rank === String(i + 1)));
  ok('v28 far: no script errors', errors.length === 0, errors.join(' | '));
  await browser.close();
}

// 6. A real run, in real time: the standing card on the game-over screen
async function playRun(page) {
  await page.keyboard.press('Enter');
  let state = '';
  for (let i = 0; i < 40 && state !== 'over'; i++) {
    await page.clock.runFor(5000);
    state = await page.evaluate(() => (document.getElementById('over').classList.contains('hidden') ? 'play' : 'over'));
  }
  for (let i = 0; i < 8; i++) { await page.clock.runFor(1000); await page.waitForTimeout(150); }
  return page.evaluate(() => ({
    state: document.getElementById('over').classList.contains('hidden') ? 'play' : 'over',
    shown: !document.getElementById('standing').classList.contains('hidden'),
    label: document.getElementById('stLabel').textContent, rank: document.getElementById('stRank').textContent,
    of: document.getElementById('stOf').textContent, note: document.getElementById('stNote').textContent,
    status: document.getElementById('saveStatus').textContent, writes: window.__FS.writes || [],
  }));
}
if (newer) {
  const fs = withPlayers(seed(70, 5));
  delete fs.speeder_warp_scores[ME + '_mine1']; delete fs.speeder_warp_scores[ME + '_mine2'];
  const { browser, page, errors } = await openGame(fs, null, { 'speeder.w.local': '[]' });
  await page.clock.install();
  await page.reload(); await page.waitForTimeout(500);
  const r = await playRun(page);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, 'v28-gameover-joined.png') });
  ok('v28 run: ended', r.state === 'over', r.state);
  ok('v28 run: standing card shown', r.shown && r.label === 'YOUR PLACE · WARP RUN', JSON.stringify(r));
  ok('v28 run: first entry welcomed, placed last of 71', r.rank === '#71' && /OF 71 PLAYERS/.test(r.of) && /Welcome/.test(r.note), r.rank + ' ' + r.of + ' ' + r.note);
  const pw = r.writes.filter((w) => w.col === 'speeder_warp_players');
  ok('v28 run: one Players entry, under your player ID', pw.length === 1 && pw[0].id === ME, JSON.stringify(pw));
  ok('v28 run: only the fields the rules allow', pw[0] && Object.keys(pw[0].data).sort().join(',') === 'dist,kills,loop,name,run,score,ts,v', pw[0] && Object.keys(pw[0].data).join(','));
  ok('v28 run: the run was saved too', r.writes.some((w) => w.col === 'speeder_warp_scores') && /Saved as ADRIAN/.test(r.status), r.status);
  // a second run: the card again (a new best moves you up; otherwise it says what this run beat)
  await page.click('#againBtn');
  const r2 = await playRun(page);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, 'v28-gameover-again.png') });
  ok('v28 run 2: standing card shown again', r2.state === 'over' && r2.shown && /^#\d+$/.test(r2.rank) && r2.note.length > 0, JSON.stringify(r2).slice(0, 300));
  ok('v28 run: no script errors', errors.length === 0, errors.join(' | '));
  await browser.close();
}
if (newer) {   // no name yet: where the run would land, nothing written
  const fs = withPlayers(seed(70, 5));
  const { browser, page, errors } = await openGame(fs, { width: 320, height: 568 }, { 'speeder.settings': JSON.stringify({ name: '', mode: 'warp', sound: false }), 'speeder.w.local': '[]' });
  await page.clock.install();
  await page.reload(); await page.waitForTimeout(500);
  const r = await playRun(page);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, 'v28-gameover-noname.png') });
  ok('v28 no name: says where the run would be, once', r.shown && r.label === 'THIS RUN WOULD BE' && /OF 72 PLAYERS/.test(r.of) && /Add your name/.test(r.note) && !r.status, JSON.stringify(r));
  ok('v28 no name: nothing written', !r.writes.length, JSON.stringify(r.writes));
  const overlap = await page.evaluate(() => {   // (small phone: nothing on the game-over screen runs into the next thing)
    const els = [...document.getElementById('over').children].filter((e) => e.offsetParent && e.getBoundingClientRect().height > 0);
    const bad = [];
    for (let i = 1; i < els.length; i++) if (els[i].getBoundingClientRect().top < els[i - 1].getBoundingClientRect().bottom - 1) bad.push(els[i - 1].id + '/' + els[i].id);
    return bad;
  });
  ok('v28 small phone: game-over screen has no overlaps', !overlap.length, overlap.join(' '));
  ok('v28 no name: no script errors', errors.length === 0, errors.join(' | '));
  await browser.close();
}

for (const [s, n, x] of results) console.log(s, n, x ? '(' + x + ')' : '');
const fails = results.filter((r) => r[0] === 'FAIL').length;
console.log(fails ? fails + ' FAILED' : 'All ' + results.length + ' board checks passed');
process.exit(fails ? 1 : 0);
