const assert = require('assert/strict');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const countries = require('../src/data/country_data.json').features.slice().sort((a,b) => a.properties.FLAG[1].localeCompare(b.properties.FLAG[1]));
const answer = day => countries[Math.floor(Date.parse(day+'T00:00:00Z') / 16) % countries.length].properties.NAME;
const cases = [
 ['Asia/Shanghai', '2026-12-31T23:59:00+08:00', '2027-01-01T00:01:00+08:00', '2026-12-31', '2027-01-01'],
 ['America/Los_Angeles', '2026-11-29T23:59:00-08:00', '2026-11-30T00:01:00-08:00', '2026-11-29', '2026-11-30'],
 ['America/New_York', '2026-03-08T00:01:00-05:00', '2026-03-09T00:01:00-04:00', '2026-03-08', '2026-03-09'],
 ['America/New_York', '2026-11-01T00:01:00-04:00', '2026-11-02T00:01:00-05:00', '2026-11-01', '2026-11-02']
];
(async()=>{
 const browser = await chromium.launch({channel:'chrome',headless:true});
 const results=[];
 try {
 for(const [zone,start,end,day,nextDay] of cases) {
  const c=await browser.newContext({timezoneId:zone});
  await c.addInitScript(start=>{const D=Date;window.__clock=start;window.Date=class extends D{constructor(...args){super(...(args.length?args:[sessionStorage.getItem('test-time')||window.__clock]));}static now(){return new D(sessionStorage.getItem('test-time')||window.__clock).getTime();}};},start);
  // The globe is irrelevant to calendar state; avoid software WebGL cost in this focused test.
  await c.route('**/static/js/*.chunk.js',r=>r.abort());
  const p=await c.newPage();await p.goto('http://127.0.0.1:4173');await p.locator('#country-guess').waitFor();
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('guesses')));
  const stats=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('statistics')));
  const guess=async name=>{await p.locator('#country-guess').fill(name);await p.locator('.guess-fields button').click();};
  const wrong=['France','Brazil'].find(n=>n!==answer(day));
  await guess(wrong);await p.waitForFunction(()=>JSON.parse(localStorage.getItem('guesses'))?.countries.length===1);assert.equal((await saved()).day,day);
  await p.reload();await p.locator('#country-guess').waitFor();assert.deepEqual((await saved()).countries,[wrong]);
  await p.evaluate(end=>{sessionStorage.setItem('test-time',end);window.dispatchEvent(new Event('focus'));},end);
  await guess(answer(day));await p.getByRole('button',{name:'View statistics & share'}).waitFor();await p.waitForFunction(day=>JSON.parse(localStorage.getItem('statistics'))?.lastWin===day,day);assert.equal((await saved()).day,day);assert.equal((await stats()).lastWin,day);assert.equal((await stats()).gamesWon,1);
  await p.getByRole('button',{name:'View statistics & share'}).click();await p.evaluate(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:undefined});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__shared=text;}}});});await p.getByRole('button',{name:'Share result',exact:true}).click();const share=await p.evaluate(()=>window.__shared);assert(share.includes(day));assert(!share.includes('UTC'));assert(!share.includes(answer(day)));await p.keyboard.press('Escape');
  await p.reload();await p.locator('#country-guess').waitFor();await p.waitForFunction(day=>JSON.parse(localStorage.getItem('guesses'))?.day===day,nextDay);assert.deepEqual(await saved(),{day:nextDay,countries:[]});assert.equal((await stats()).gamesWon,1);
  await guess(answer(nextDay));await p.getByRole('button',{name:'View statistics & share'}).waitFor();await p.waitForFunction(()=>JSON.parse(localStorage.getItem('statistics'))?.gamesWon===2);assert.equal((await stats()).gamesWon,2);assert.equal((await stats()).currentStreak,2);assert.equal((await stats()).lastWin,nextDay);
  await p.reload();await p.getByRole('button',{name:'View statistics & share'}).waitFor();assert.equal((await stats()).gamesWon,2);
  results.push({zone,start,end,day,nextDay,hoursBetween:(Date.parse(end)-Date.parse(start))/3600000,result:'PASS'});console.log('PASS',zone,day,nextDay);await c.close();
 }
 } finally {await browser.close();fs.writeFileSync('docs/research/local-validation/local-date-regression.json',JSON.stringify({time:new Date().toISOString(),scope:'Date/answer/save/win/share/streak integration; globe chunks deliberately blocked',results},null,2)+'\n');}
})().catch(e=>{console.error(e);process.exitCode=1;});
