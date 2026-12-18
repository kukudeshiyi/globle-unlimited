const assert = require('node:assert/strict');
const playwright = process.env.PLAYWRIGHT_MODULE || 'playwright';
const { chromium } = require(playwright);
const { webkit } = require(process.env.PLAYWRIGHT_WEBKIT_MODULE || playwright);
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const archive = `${base}/globle-archive/`;
const day = '2026-12-17', latest = '2026-12-16', oldest = '1970-01-01';
const countries = require('../src/data/country_data.json').features.slice().sort((a, b) => a.properties.FLAG[1].localeCompare(b.properties.FLAG[1]));
const capitals = require('../src/data/capital_data.json');
const shuffleKey = process.env.REACT_APP_SHUFFLE_KEY || '1';
const answer = date => {
 const shuffleAdjust = date < '2022-08-01' ? '5' : '6';
 const index = Math.floor(Date.parse(`${date}T00:00:00Z`) / parseInt(shuffleKey + shuffleAdjust, 10)) % countries.length;
 return countries[index].properties.NAME;
};
const wrong = date => ['France', 'Brazil'].find(n => n !== answer(date));
const click = (p, name) => p.getByRole('button', { name, exact: true }).click();
const key = date => `archiveGuesses:${date}`;
const read = (p, field) => p.evaluate(field => JSON.parse(localStorage.getItem(field)), field);
const input = p => p.locator('#archive-date');
const play = (p, date, list = 'recent') => p.locator(`#archive-${list}-${date}-play`);
const open = async (p, url) => { await p.goto(url, { waitUntil: 'domcontentloaded' }); };
const listReady = (p, args) => input(p).waitFor({ state: 'visible', ...args });
async function guess(p, name, capital = false) {
 await p.locator(capital ? '#capital-guess' : '#country-guess').fill(name);
 await p.locator('.guess-fields button').click();
}
async function withPage(browser, options, test) {
 const { time = '2026-12-17T23:59:00Z', ...contextOptions } = options;
 const ctx = await browser.newContext({ timezoneId: 'UTC', ...contextOptions });
 try {
  if (contextOptions.javaScriptEnabled !== false) await ctx.addInitScript(time => {
   const D = Date;
   window.__clock = time;
   window.Date = class extends D {
    constructor(...args) { super(...(args.length ? args : [sessionStorage.getItem('archive-test-clock') || window.__clock])); }
    static now() { return new D(sessionStorage.getItem('archive-test-clock') || window.__clock).getTime(); }
   };
  }, time);
  const p = await ctx.newPage(); const errors = [];
  p.setDefaultTimeout(30000);
  p.on('pageerror', e => errors.push(e.message));
  await test(p, ctx);
  assert.deepEqual(errors, []);
 } finally { await ctx.close(); }
}
async function updateClock(p, time) {
 await p.evaluate(time => { sessionStorage.setItem('archive-test-clock', time); window.dispatchEvent(new Event('focus')); }, time);
}
async function practiceSave(p) {
 return p.evaluate(() => new Promise((resolve, reject) => {
  const request = indexedDB.open('globle-practice-storage', 1);
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
   const db = request.result;
   const entry = db.transaction('records').objectStore('records').get('practiceProgress');
   entry.onsuccess = () => { db.close(); resolve(entry.result); };
   entry.onerror = () => reject(entry.error);
  };
 }));
}
(async () => {
 const b = await chromium.launch({ channel: 'chrome', args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 try {
  await withPage(b, { viewport: { width: 1440, height: 900 } }, async p => {
   await open(p, base);
   await p.locator('#country-guess').waitFor();
   await p.locator('.globe canvas').waitFor();
   const homeGlobe = await p.locator('.globe-stage').boundingBox();
   await guess(p, wrong(day));
   await p.locator('.guess-list li').waitFor();
   await p.waitForFunction(() => JSON.parse(localStorage.getItem('guesses'))?.countries.length === 1);
   const daily = await read(p, 'guesses');
   await click(p, 'Settings');
   await p.getByLabel('Country suggestions').check();
   await p.keyboard.press('Escape');
   assert.equal(await p.locator('nav.explore-more a').count(), 3);
   await p.getByRole('link', { name: 'Globle Archive', exact: true }).click();
   await listReady(p);
   assert.equal(await p.locator('h1').textContent(), 'Globle Archive: Past Puzzles and Answers');
   assert.equal(await p.locator('h1 span').first().textContent(), 'Globle Archive');
   assert.equal(await p.locator('.archive-days li').count(), 7);
   assert.equal(await p.locator('.archive-days time').first().getAttribute('datetime'), latest);
   assert.equal(await p.locator('.archive-days time').last().getAttribute('datetime'), '2026-12-10');
   assert.equal(await p.locator('#country-guess, .archive-row strong').count(), 0);
   assert.equal(await p.getByRole('button', { name: 'Stats', exact: true }).count(), 0);
   await click(p, 'Find puzzle');
   assert.equal(await p.locator('#archive-feedback').textContent(), 'Enter a valid date.');
   await input(p).fill(oldest);
   await input(p).press('Enter');
   await play(p, oldest, 'result').waitFor();
   assert.equal(await p.locator('.archive-days li').count(), 7);
   await p.locator('.archive-form + #archive-feedback + .archive-row').getByRole('button', { name: 'Show answer' }).click();
   assert.equal(await p.locator(`#archive-result-${oldest}-answer`).textContent(), `Answer: ${answer(oldest)}`);
   assert.equal(await read(p, key(oldest)), null);
   await input(p).fill(day);
   await click(p, 'Find puzzle');
   assert.match(await p.locator('#archive-feedback').textContent(), /^Choose a date from January 1, 1970/);
   assert.equal(await play(p, oldest, 'result').count(), 0);
   await play(p, latest).focus();
   await p.keyboard.press('Enter');
   assert.equal(p.url(), `${archive}?date=${latest}`);
   await p.locator('.globe canvas').waitFor();
   const archiveGlobe = await p.locator('.globe-stage').boundingBox();
   assert.equal(archiveGlobe.width, homeGlobe.width);
   assert.equal(archiveGlobe.height, homeGlobe.height);
   assert(await p.getByRole('button', { name: 'Zoom in' }).isVisible());
   assert(await p.getByRole('button', { name: 'Zoom out' }).isVisible());
   await click(p, 'Show hint');
   assert.equal(await p.locator('#puzzle-hint strong').textContent(), answer(latest)[0]);
   await click(p, 'Show answer');
   assert.equal(await read(p, key(latest)), null);
   await guess(p, wrong(latest));
   assert.deepEqual((await read(p, key(latest))).countries, [wrong(latest)]);
   await p.reload();
   await p.locator('.guess-list li').waitFor();
   assert.equal(await p.locator('.guess-list li').count(), 1);
   await click(p, 'Back to archive');
   await listReady(p);
   assert.equal(await p.evaluate(() => document.activeElement.id), 'archive-date');
   const second = '2026-12-15';
   await play(p, second).click();
   await guess(p, answer(second));
   await click(p, 'Play again');
   assert.equal(await p.locator('.guess-list li').count(), 0);
   assert.equal(await p.evaluate(() => document.activeElement.id), 'country-guess');
   assert.deepEqual((await read(p, key(second))).countries, []);
   await guess(p, answer(second));
   await p.goBack();
   await listReady(p);
   assert.equal(await p.evaluate(() => document.activeElement.id), `archive-recent-${second}-play`);
   await p.goForward();
   await p.getByRole('button', { name: 'Play again', exact: true }).waitFor();
   await click(p, 'Back to archive');
   await listReady(p);
   await play(p, latest).click();
   await updateClock(p, '2026-12-18T00:01:00Z');
   assert.equal(await p.locator('.archive-context time').getAttribute('datetime'), latest);
   assert.deepEqual((await read(p, key(latest))).countries, [wrong(latest)]);
   await click(p, 'Settings');
   assert(await p.getByLabel('Country suggestions').isChecked());
   for (const label of ['Dark theme', 'Rainbow colors', 'Colour Blind Mode']) await p.getByLabel(label).check();
   await p.keyboard.press('Escape');
   assert.equal(await p.locator('html').getAttribute('data-theme'), 'dark');
   assert.equal(await p.locator('html').getAttribute('data-clue-mode'), 'highContrast');
   await click(p, 'Back to archive');
   await listReady(p);
   assert.equal(await p.locator('.archive-days time').first().getAttribute('datetime'), day);
   assert.deepEqual(await read(p, 'guesses'), daily);
   assert.equal(await read(p, 'statistics'), null);
   await p.getByRole('link', { name: 'Daily challenge', exact: true }).click();
   await p.locator('#country-guess').waitFor();
   await p.waitForFunction(() => JSON.parse(localStorage.getItem('guesses'))?.day === '2026-12-18');
   assert.equal(await p.locator('.guess-list li').count(), 0);
   await guess(p, answer('2026-12-18'));
   await p.getByRole('button', { name: 'View statistics & share' }).waitFor();
   await p.waitForFunction(() => JSON.parse(localStorage.getItem('statistics'))?.gamesWon === 1);
   console.log('PASS Archive desktop: discovery, date filters, reveal, shared globe, keyboard focus, history, reload, separate saves, repeat wins, midnight, settings and Country regression');
  });
  await withPage(b, {}, async p => {
   await open(p, `${base}/globle-practice/`);
   await p.locator('#country-guess').waitFor();
   const initial = await practiceSave(p);
   await guess(p, initial.round.answerId);
   await p.getByRole('button', { name: 'View statistics', exact: true }).waitFor();
   await click(p, 'New round');
   await p.waitForFunction(() => !document.querySelector('#country-guess')?.disabled);
   const existing = await practiceSave(p);
   assert.notEqual(initial.round.answerId, existing.round.answerId);
   assert.equal(existing.roundsWon, 1);
   await p.getByRole('link', { name: 'Globle Archive', exact: true }).click();
   await play(p, latest).click();
   await guess(p, answer(latest));
   await click(p, 'Play again');
   assert.deepEqual(await practiceSave(p), existing);
   await p.getByRole('link', { name: 'Globle Capitals', exact: true }).click();
   await p.locator('#capital-guess').waitFor();
   await click(p, 'Settings');
   assert.equal(await p.getByLabel('Colour Blind Mode').count(), 0);
   assert.equal(await p.getByLabel('Rainbow colors').count(), 0);
   assert.equal(await p.getByLabel('Capital suggestions').count(), 1);
   await p.keyboard.press('Escape');
   const cap = capitals[(Date.parse(day) / 86400000) % capitals.length];
   await guess(p, cap.city_ascii, true);
   await p.locator('.win-card').waitFor();
   await p.reload();
   await p.locator('.win-card').waitFor();
   await click(p, 'Stats');
   assert(await p.getByText('Your statistics', { exact: true }).isVisible());
   console.log('PASS Practice and Capitals: win, stats, Practice next round and unchanged save after Archive replay, Capitals reload and mode-specific settings');
  });
  await withPage(b, { time: '1970-01-02T12:00:00Z' }, async p => {
   await open(p, archive);
   await listReady(p);
   assert.equal(await p.locator('.archive-days li').count(), 1);
   assert.equal(await p.locator('.archive-days time').first().getAttribute('datetime'), oldest);
   assert.equal(await input(p).getAttribute('min'), oldest);
   assert.equal(await input(p).getAttribute('max'), oldest);
   assert.equal(await input(p).isDisabled(), false);
   await open(p, `${archive}?date=1969-12-31`);
   await listReady(p);
   assert.match(await p.locator('#archive-feedback').textContent(), /^Choose a date from January 1, 1970/);
   await open(p, `${archive}?date=1970-01-32`);
   await listReady(p);
   assert.equal(await p.locator('#archive-feedback').textContent(), 'Enter a valid date.');
   console.log('PASS Archive 1970 lower bound and invalid deep links');
  });
  await withPage(b, {}, async (p, ctx) => {
   await ctx.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage denied'); } }));
   await open(p, `${archive}?date=${latest}`);
   await p.getByText(/Browser storage is unavailable/).waitFor();
   await guess(p, wrong(latest));
   await click(p, 'Back to archive');
   await play(p, latest).click();
   assert.equal(await p.locator('.guess-list li').count(), 1);
   console.log('PASS Archive plays and preserves guesses within the session when local storage is denied');
  });
  await withPage(b, { javaScriptEnabled: false, viewport: { width: 320, height: 720 } }, async p => {
   await open(p, archive);
   assert(await p.getByLabel('Puzzle date').isVisible());
   const notice = p.locator('noscript > p');
   assert(await notice.isVisible());
   assert.equal(await notice.textContent(), 'Enable JavaScript to look up or play an archived puzzle.');
   assert(await p.getByRole('heading', { name: 'Can I find Globle answers by date?' }).isVisible());
   assert.equal(await p.locator('nav.explore-more a').count(), 3);
   console.log('PASS Archive static content and internal links without JavaScript');
  });
  await mobile(b, 'Chrome');
 } finally { await b.close(); }
 const w = await webkit.launch({ headless: true });
 try { await mobile(w, 'WebKit'); } finally { await w.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

async function mobile(browser, name) {
 await withPage(browser, { viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true }, async p => {
  const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  const stage = p.locator('.globe-stage');
  await open(p, base);
  await stage.waitFor();
  const homeGlobe = await stage.boundingBox();
  await open(p, archive);
  await listReady(p);
  assert(await fits());
  await play(p, latest).tap();
  await stage.waitFor();
  const archiveGlobe = await stage.boundingBox();
  assert.equal(archiveGlobe.width, homeGlobe.width);
  assert.equal(archiveGlobe.height, homeGlobe.height);
  assert(await fits());
  await guess(p, wrong(latest));
  await p.getByRole('button', { name: 'Back to archive' }).tap();
  await play(p, latest).tap();
  await p.locator('.guess-list li').waitFor();
  assert.equal(await p.locator('.guess-list li').count(), 1);
  assert(await fits());
  console.log(`PASS Mobile ${name} (320px touch): shared Country globe dimensions, date list, touch navigation and saved guesses`);
 });
}
