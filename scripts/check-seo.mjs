import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { gameCards } from '../site/game-cards.mjs';
import { practiceSite } from '../site/practice-content.mjs';
import { archiveSite, archiveIntro, archiveSteps, archiveHowToPlay, archiveFaq } from '../site/archive-content.mjs';
import * as capitals from '../site/capitals-content.mjs';
const results=[];
const file=path.join('build','index.html');
const home=fs.readFileSync(file,'utf8');

function checkExploreMore(html, expectedCards) {
 const afterGame = /<section class="game-section(?: [^"]+)?"[^>]*>[\s\S]*?<\/section>\s*<nav class="explore-more" aria-labelledby="explore-more-title">([\s\S]*?)<\/nav>\s*<div class="reading-content">/;
 const block = html.match(afterGame)?.[1];
 assert(block, 'Explore More must sit between the game and the reading content');
 assert(block.includes('<p class="explore-more-label" id="explore-more-title">Explore More</p>'));
 assert(!/<h[1-6](?:\s|>)/i.test(block), 'Explore More is navigation and must not add headings');
 const links = [...block.matchAll(/<a class="game-card" href="([^"]+)" aria-labelledby="([^"]+)">([\s\S]*?)<\/a>/g)];
 assert.equal(links.length, expectedCards.length, 'Wrong number of game cards');
 for (const [index, id] of expectedCards.entries()) {
  const [, href, label, anchor] = links[index];
  const { href: destination, title, thumbnail, thumbnailAlt, description } = gameCards[id];
  assert.equal(href, destination);
  assert(anchor.includes(`<strong id="${label}">${title}</strong>`), `Missing descriptive link text: ${title}`);
  assert(anchor.includes(description.replace(/&/g, '&amp;').replace(/"/g, '&quot;')));
  assert(anchor.includes(`src="${thumbnail}" width="48" height="48" alt="${thumbnailAlt}" loading="lazy" decoding="async"`));
  assert(fs.existsSync(path.join('build', destination, 'index.html')), `Missing destination page: ${destination}`);
  assert(fs.existsSync(path.join('build', thumbnail)), `Missing thumbnail: ${thumbnail}`);
 }
}

{
 const html=home;const head=html.split('</head>')[0];
 for(const [label,regex] of [['title',/<title>/g],['description',/<meta name="description"/g],['canonical',/<link rel="canonical"/g],['H1',/<h1(?: |>)/g]]) assert.equal((html.match(regex)||[]).length,1,`${file}: one ${label}`);
 assert(/width=device-width,\s*initial-scale=1/.test(head));
 assert(html.startsWith('<!doctype html>')||html.startsWith('<!DOCTYPE html>'));
 assert(/<html lang="en">/.test(html));
 assert(!/noindex|nofollow|nosnippet|max-snippet:0|meta[^>]+refresh|user-scalable=no|maximum-scale=1/i.test(html));
 const canonical='https://globleunlimited.app/';assert(head.includes(`href="${canonical}"`),canonical);
 assert(!/snack|btloader|twitter:creator|plurality|mailto:|github\.com/i.test(html));
 let last=0;for(const [,value] of html.matchAll(/<h([1-6])(?:\s|>)/g)){const level=Number(value);assert(level<=last+1,`${file}: heading skip`);last=level;}
 for(const [,href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
   if(!href||href==='/')continue;
   const target=path.join('build',href);
   assert(fs.existsSync(target),`${file}: missing ${href}`);
 }
 checkExploreMore(html, ['capitals', 'practice', 'archive']);
 assert(html.includes('<a class="mode-link" href="/globle-practice/">Practice mode</a>'));
 assert(html.includes('For more rounds, play <a href="/globle-practice/">Globle Practice</a> and start a new round anytime.'));
 results.push({page:'/',initialHTML:'pass',uniqueHeadingAndMetadata:'pass',linksAndAssets:'pass',exploreMore:'pass'});
}
for(const text of ['How to play Globle Unlimited','A worked example','Frequently asked questions','midnight in your local time','unlimited guesses'])assert(home.includes(text),text);
for(const match of home.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)){const json=JSON.parse(match[1]);assert.equal(json.name,'Globle Unlimited');assert(!json.aggregateRating);}
{
 const file = 'build/globle-capitals/index.html';
 const html = fs.readFileSync(file, 'utf8');
 const [head, body] = html.split('</head>');
 const { title, description, route, image, imageAlt } = capitals.capitalsSite;
 const canonical = 'https://globleunlimited.app' + route;
 for (const markup of [
  '<html lang="en">', '<meta name="viewport" content="width=device-width, initial-scale=1">',
  `<title>${title}</title>`, `<meta name="description" content="${description}">`, `<link rel="canonical" href="${canonical}">`,
  '<meta property="og:type" content="website">', '<meta property="og:site_name" content="Globle Unlimited">',
  `<meta property="og:url" content="${canonical}">`, '<meta name="twitter:card" content="summary_large_image">',
  '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
  ...Object.entries({ title, description, image: 'https://globleunlimited.app' + image, 'image:alt': imageAlt }).flatMap(([field, value]) => [
   `<meta property="og:${field}" content="${value}">`, `<meta name="twitter:${field}" content="${value}">`,
  ]),
 ]) assert(head.includes(markup), `Missing Capitals markup: ${markup}`);
 for (const pattern of [/<title>/g, /<meta name="description"/g, /<link rel="canonical"/g, /<h1(?: |>)/g]) {
  assert.equal((html.match(pattern) || []).length, 1, `Capitals must have one ${pattern}`);
 }
 assert(body.includes('<h1 class="wordmark">Globle Capitals</h1>'));
 assert(!/noindex|nofollow|nosnippet|max-snippet:0|meta[^>]+refresh|user-scalable=no|maximum-scale=1/i.test(head));
 assert(!/unlimited globle|globe unlimited|globle unblocked|globe org/i.test(html));
 const strip = str => str.replace(/<[^>]+>/g, '');
 const reading = body.split('<div class="reading-content">')[1].split('</main>')[0];
 const text = strip(reading);
 for (const term of ['globle capitals', 'globle hint', 'globle hint today', 'globle game answer', 'todays globle answer',
  'daily globle answer', 'globle answer yesterday', 'what is the globe today', 'what is the globe of the day',
  'what is todays global', 'globe game unlimited']) {
  assert(text.toLowerCase().includes(term), `Missing exact phrase in visible Capitals copy: ${term}`);
 }
 assert(!/\bcountry game\b/i.test(text), 'Capitals copy should stand on its own');
 for (const copy of [capitals.capitalsIntro, ...capitals.capitalsSteps.map(strip), ...capitals.capitalsClueCopy,
  capitals.capitalsExample, ...capitals.capitalsDailyCopy]) assert(text.includes(copy), copy);
 const linkedCopy = answer => answer.replace(/\[([^\]]+)\]\((#[^)]+)\)/g, '<a href="$2">$1</a>');
 const sectionCopy = (id, heading, pairs, count) => {
  const headingMarkup = `<h2 id="${id}">${heading}</h2>`;
  assert(reading.includes(headingMarkup), `Missing Capitals heading: ${heading}`);
  const section = reading.split(headingMarkup)[1].split('</section>')[0];
  assert.equal((section.match(/<h3(?:\s|>)/g) || []).length, count, `Capitals ${id} H3 count`);
  for (const [question, answer] of pairs) {
   assert(section.includes(`<h3>${question}</h3><p>${linkedCopy(answer)}</p>`), question);
  }
  return section;
 };
 const hints = sectionCopy('hints-and-answers', 'Globle Capitals Hints and Answers', capitals.capitalsHints, 3);
 assert(hints.includes(`<p>${capitals.capitalsRevealNote}</p>`));
 assert.deepEqual([...hints.matchAll(/href="#([^"]+)"/g)].map(([,id]) => id), ['show-hint', 'reveal-today', 'reveal-yesterday']);
 for (const id of ['show-hint', 'reveal-today', 'reveal-yesterday']) {
  assert(body.includes(`<button id="${id}"`), `Missing Capitals reveal button: ${id}`);
 }
 sectionCopy('faq', 'Frequently asked questions', capitals.capitalsFaq, 2);
 let previous = 0;
 for (const [, level] of html.matchAll(/<h([1-6])(?:\s|>)/g)) {
  assert(Number(level) <= previous + 1, `Heading skips a level in ${file}`);
  previous = Number(level);
 }
 for (const [, anchor] of body.matchAll(/href="#([^"]+)"/g)) {
  assert.equal(body.split(`id="${anchor}"`).length - 1, 1, `Missing or duplicate anchor ${anchor}`);
 }
 for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
  assert(fs.existsSync(path.join('build', href)), `Missing Capitals asset ${href}`);
 }
 checkExploreMore(body, ['country', 'practice', 'archive']);
 const png = fs.readFileSync(path.join('build', image));
 assert.equal(png.subarray(1, 4).toString(), 'PNG');
 assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
 results.push({ page: route, initialHTML: 'pass', exactCopyAndMetadata: 'pass', linksAndAssets: 'pass', exploreMore: 'pass' });
}
{
 const { route, title, description, intro, image, imageAlt } = practiceSite;
 const html = fs.readFileSync(path.join('build', route, 'index.html'), 'utf8');
 const [head, body] = html.split('</head>');
 const canonical = 'https://globleunlimited.app' + route;
 for (const pattern of [/<title>/g, /<meta name="description"/g, /<link rel="canonical"/g, /<h1(?: |>)/g]) {
  assert.equal((html.match(pattern) || []).length, 1);
 }
 assert(!/noindex|nofollow|user-scalable=no|maximum-scale=1/i.test(head));
 assert(title.length >= 50 && title.length <= 60);
 assert(description.length >= 120 && description.length <= 160);
 for (const markup of [
  '<html lang="en">', '<meta name="viewport" content="width=device-width, initial-scale=1">',
  `<title>${title}</title>`, `<meta name="description" content="${description}">`, `<link rel="canonical" href="${canonical}">`,
  `<meta property="og:url" content="${canonical}">`, '<meta name="twitter:card" content="summary_large_image">',
  '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
  ...Object.entries({ title, description, image: 'https://globleunlimited.app' + image, 'image:alt': imageAlt }).flatMap(([field, value]) => [
   `<meta property="og:${field}" content="${value}">`, `<meta name="twitter:${field}" content="${value}">`,
  ]),
 ]) assert(head.includes(markup), `Missing Practice metadata: ${markup}`);
 assert(body.includes('<h1 class="wordmark">Globle Practice</h1>'));
 assert(body.includes('<a class="mode-link" href="/">Daily challenge</a>'));
 const practiceInstructions = body.match(/<section id="how-to-play"[^>]*>([\s\S]*?)<\/section>/);
 assert(practiceInstructions?.[1].includes(`<p>${intro}</p>`));
 assert(practiceInstructions.index > body.indexOf('id="root"'));
 assert.deepEqual([...body.matchAll(/<h[23][^>]*>([^<]+)<\/h[23]>/g)].map(match => match[1]), [
  'How to play Globle Practice', 'Hints, answers, and new rounds', 'Frequently asked questions',
  'Does my practice round reset at midnight?', 'How are practice statistics counted?',
 ]);
 assert.equal(body.match(/<ol class="steps">([\s\S]*?)<\/ol>/)?.[1].match(/<li>/g)?.length, 3);
 const schema = JSON.parse(head.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
 assert.equal(schema['@type'], 'WebSite');
 assert.equal(schema.name, 'Globle Unlimited');
 assert.equal(schema.url, 'https://globleunlimited.app/');
 checkExploreMore(html, ['country', 'capitals', 'archive']);
 for (const [, anchor] of body.matchAll(/href="#([^"]+)"/g)) {
  assert.equal(body.split(`id="${anchor}"`).length - 1, 1, `Missing or duplicate Practice anchor ${anchor}`);
 }
 for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
  assert(fs.existsSync(path.join('build', href)), `Missing Practice asset ${href}`);
 }
 const png = fs.readFileSync(path.join('build', image));
 assert.equal(png.subarray(1, 4).toString(), 'PNG');
 assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
 const thumbnail = fs.readFileSync(path.join('build', gameCards.practice.thumbnail));
 assert.equal(thumbnail.subarray(8, 12).toString(), 'WEBP');
 assert(thumbnail.length < 100_000);
 results.push({ page: route, initialHTML: 'pass', exactCopyAndMetadata: 'pass', linksAndAssets: 'pass', exploreMore: 'pass' });
}
{
 const { title, description, route, image, imageAlt } = archiveSite;
 const origin = 'https://globleunlimited.app';
 const html = fs.readFileSync(path.join('build', route, 'index.html'), 'utf8');
 const [head, body] = html.split('</head>');
 const config = JSON.parse(fs.readFileSync('src/data/archive-config.json'));
 for (const regex of [/<title>/g, /<meta name="description"/g, /<link rel="canonical"/g, /<h1(?: |>)/g]) assert.equal([...html.matchAll(regex)].length, 1);
 for (const value of [
  '<html lang="en">', '<meta name="viewport" content="width=device-width, initial-scale=1">',
  `<title>${title}</title>`, `<meta name="description" content="${description}">`, `<link rel="canonical" href="${origin}${route}">`,
  '<meta property="og:site_name" content="Globle Archive">', '<meta property="og:type" content="website">',
  '<meta name="twitter:card" content="summary_large_image">', `<meta property="og:url" content="${origin}${route}">`,
  ...Object.entries({ title, description, image: origin + image, 'image:alt': imageAlt }).flatMap(([field, value]) => [
   `<meta property="og:${field}" content="${value}">`, `<meta name="twitter:${field}" content="${value}">`,
  ]),
 ]) assert(head.includes(value), value);
 assert(!/noindex|nofollow|Globle Unlimited/.test(html));
 const schema = JSON.parse(head.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
 assert.equal(schema['@type'], 'CollectionPage');
 assert.equal(schema.name, title);
 assert.equal(schema.url, `${origin}${route}`);
 assert(body.includes('<h1 class="wordmark"><span>Globle Archive</span><span class="visually-hidden">: Past Puzzles and Answers</span></h1>'));
 const headings = [...body.matchAll(/<h([1-6])(?:\s|>)/g)].map(([, level]) => Number(level));
 assert.deepEqual(headings, [1, 2, 2, 2, 2, 3, 3, 3]);
 for (const text of [archiveIntro, archiveHowToPlay, ...archiveSteps, ...archiveFaq.flat(), config.findHeading, config.dateLabel, config.findButton,
  config.recentHeading, config.recentDescription, config.noScript, '© 2026 Globle Archive', 'How to Play Past Globle Puzzles']) assert(body.includes(text), text);
 for (const [pattern, text] of [/globle archive/i, /globle archive by date/i, /play past globle puzzles/i, /globle answers by date/i].map((pattern, n) => [pattern, [title, description, body, body][n]])) assert(pattern.test(text));
 assert(!/data-game-action="statistics"|\?date=/.test(body));
 checkExploreMore(html, ['dailyChallenge', 'practice', 'capitals']);
 for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) assert(fs.existsSync(path.join('build', href)), href);
 for (const [, anchor] of body.matchAll(/href="#([^"]+)"/g)) assert.equal(body.split(`id="${anchor}"`).length - 1, 1);
 const png = fs.readFileSync(path.join('build', image));
 assert.equal(png.subarray(1, 4).toString(), 'PNG');
 assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
 assert(png.length < 250_000);
 results.push({ page: route, initialHTML: 'pass', exactCopyAndMetadata: 'pass', linksAndAssets: 'pass', exploreMore: 'pass' });
}
assert(fs.existsSync('build/404.html'));
const sitemap=fs.readFileSync('build/sitemap.xml','utf8');assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([,url])=>url),['https://globleunlimited.app/', 'https://globleunlimited.app/globle-capitals/', 'https://globleunlimited.app/globle-practice/', 'https://globleunlimited.app/globle-archive/']);assert(!sitemap.includes('lastmod'));
const robots=fs.readFileSync('build/robots.txt','utf8');assert(robots.includes('Sitemap: https://globleunlimited.app/sitemap.xml'));assert(!robots.includes('Disallow: /\n'));
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())walk(file);else assert(!/\.map$|^ads\.txt$|^\.env|^AGENTS\.md$/.test(entry.name),`Unexpected publish file ${file}`);}}
walk('build');
fs.mkdirSync('docs/verification',{recursive:true});fs.writeFileSync('docs/verification/seo-local.json',JSON.stringify({time:new Date().toISOString(),scope:'Local build files only; remote checks pending',results},null,2)+'\n');
console.log('Static SEO checks passed:',results.length,'pages. Remote headers, crawlability and indexing remain pending.');
