import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { site, rules } from '../site/content.mjs';
import { capitalsSite, capitalsReading } from '../site/capitals-content.mjs';
import { practiceSite, practiceReading } from '../site/practice-content.mjs';
import { archiveSite, archiveIntro, archiveReading, archivePicker } from '../site/archive-content.mjs';
import { gameCards } from '../site/game-cards.mjs';
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const production = process.argv.includes('--production');
const out = path.join(root, production ? 'build' : 'public');
const escape = text => String(text).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const distanceModule = {exports: {}};
const compiled = ts.transpileModule(fs.readFileSync(path.join(root,'src/util/distance.ts'),'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS}}).outputText;
new Function('require','exports',compiled)(require,distanceModule.exports);
const countries = JSON.parse(fs.readFileSync(path.join(root,'src/data/country_data.json'),'utf8')).features;
const target = countries.find(c => c.properties.NAME === 'Peru');
const example = ['China','Portugal','Colombia','Peru'].map(name => {
 const country = countries.find(c => c.properties.NAME === name);
 const meters = distanceModule.exports.polygonDistance(country,target);
 return {name,className:name==='Peru'?'demo-correct':meters > 10000000?'demo-far':meters > 5000000?'demo-mid':'demo-close',distance:name==='Peru'?'Correct answer':meters<10000?'&lt; 10 km':`~${(Math.round(meters/10000)*10).toLocaleString('en-US')} km`};
});
fs.mkdirSync(path.join(root,'docs/research'),{recursive:true});
fs.writeFileSync(path.join(root,'docs/research/worked-example.json'),JSON.stringify({target:'Peru',theme:'default day',note:'Independent demonstration; not a daily clue',guesses:example},null,2)+'\n');
const symbols = JSON.parse(fs.readFileSync(path.join(root, 'src/data/symbol_svgs.json'), 'utf8'));
const icon = name => `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="${symbols.find(item => item.name === name).path}"></path></svg>`;
function exploreMore(gameIds) {
 const cards = gameIds.map(id => {
  const { title, description, href, thumbnail, thumbnailAlt } = gameCards[id];
  const titleId = `game-card-title-${id}`;
  return `
   <li><a class="game-card" href="${escape(href)}" aria-labelledby="${titleId}">
    <img class="game-card-thumbnail" src="${escape(thumbnail)}" width="48" height="48" alt="${escape(thumbnailAlt)}" loading="lazy" decoding="async">
    <span class="game-card-copy">
     <strong id="${titleId}">${escape(title)}</strong>
     <span>${escape(description)}</span>
    </span>
    <span class="game-card-arrow" aria-hidden="true"></span>
   </a></li>`;
 }).join('');
 return `
  <nav class="explore-more" aria-labelledby="explore-more-title">
   <p class="explore-more-label" id="explore-more-title">Explore More</p>
   <ul class="game-card-grid" role="list">${cards}</ul>
  </nav>`;
}
function navigation(game, gameName, archive) {
 const brand = gameName ? escape(gameName) : `<a href="/" aria-label="Globle Unlimited home">Globle Unlimited</a>`;
 const heading = archive ? `<span>${brand}</span><span class="visually-hidden">: Past Puzzles and Answers</span>` : brand;
 return `<header class="site-header${archive ? ' site-header-archive' : ''}"><a class="header-control" href="${gameName ? "#how-to-play" : "/#how-to-play"}" aria-label="How to play" title="How to play">${icon('help')}</a>${game?`<h1 class="wordmark">${heading}</h1>`:`<div class="wordmark">${brand}</div>`}<nav aria-label="Game navigation">${game?`${archive ? '' : `<button class="header-control" data-game-action="statistics" aria-label="Stats" title="Statistics" disabled>${icon('stats')}</button>`}<button class="header-control" data-game-action="settings" aria-label="Settings" title="Settings" disabled>${icon('settings')}</button>`:`<a class="header-control" href="/#statistics" aria-label="Stats" title="Statistics">${icon('stats')}</a><a class="header-control" href="/#settings" aria-label="Settings" title="Settings">${icon('settings')}</a>`}</nav></header>`;
}
const footer = `<footer class="site-footer"><p>© 2026 ${escape(site.name)}</p></footer>`;
const schema = JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:site.name,url:site.url+'/',inLanguage:'en'}).replace(/</g,'\\u003c');
const archiveSchema = JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:archiveSite.title,url:site.url+archiveSite.route,description:archiveSite.description,inLanguage:'en'}).replace(/</g,'\\u003c');
function page({title, description, route, content, game=false, notFound=false, gameName, archive=false,
 image='/images/share.png', imageAlt='Globle Unlimited daily country game', assets='', structuredData=''}) {
 const canonical=site.url+route;
 const schemaMarkup = structuredData || (game && !archive ? schema : '');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f5f8fc"><title>${escape(title)}</title><meta name="description" content="${escape(description)}">${notFound?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${canonical}">`}<meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${canonical}"><meta property="og:site_name" content="${archive ? gameName : site.name}"><meta property="og:image" content="${site.url}${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${escape(gameName ? imageAlt : "Globle Unlimited: a daily country game with unlimited guesses")}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${site.url}${image}"><meta name="twitter:image:alt" content="${escape(imageAlt)}"><link rel="icon" href="/favicon/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="96x96" href="/favicon/favicon-96x96.png"><link rel="icon" type="image/svg+xml" sizes="any" href="/favicon/favicon.svg"><link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png"><link rel="manifest" href="/favicon/site.webmanifest"><link rel="stylesheet" href="/site.css">${schemaMarkup ? `<script type="application/ld+json">${schemaMarkup}</script>`:''}${assets}</head><body><a class="skip-link" href="#main">Skip to content</a>${navigation(game, gameName, archive)}<main id="main">${content}</main>${archive ? `<footer class="site-footer"><p>© 2026 ${escape(gameName)}</p></footer>` : footer}</body></html>`;
}
const home=page({title:site.title,description:site.description,route:'/',game:true,content:`<section class="game-section" aria-label="Daily country puzzle"><p class="new-player-hint">Need help? <a href="#how-to-play">How to play</a> <a class="mode-link" href="/globle-practice/">Practice mode</a></p><div id="root"><p class="globe-loading" role="status">Loading the game… You can read the rules below.</p></div><noscript><p>This interactive game needs JavaScript and WebGL. You can read all rules below without JavaScript.</p></noscript></section>${exploreMore(['capitals', 'practice', 'archive'])}<div class="reading-content"><p class="site-intro">${site.intro}</p>${rules(example)}</div>`});
let assets = '<script defer src="/static/js/bundle.js"></script>';
if (production) {
 const built = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
 const manifest = JSON.parse(fs.readFileSync(path.join(out, 'asset-manifest.json'), 'utf8'));
 if (!built.includes('id="root"') || !manifest.entrypoints.some(file => file.endsWith('.js'))) {
  throw new Error('Missing compiled homepage/assets; refusing stale output');
 }
 assets = manifest.entrypoints.map(file => file.endsWith('.js')
  ? `<script defer src="/${file}"></script>` : `<link rel="stylesheet" href="/${file}">`).join('');
} else fs.writeFileSync(path.join(out, 'index.html'), home);

const capitalsExampleData = JSON.parse(fs.readFileSync(path.join(root, 'src/data/capital_data.json'), 'utf8'));
const loadSource = (file, imported = {}) => {
 const exports = {};
 const source = fs.readFileSync(path.join(root, file), 'utf8');
 const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
 new Function('require', 'exports', output)(name => imported[name] ?? require(name), exports);
 return exports;
};
const capitalsMath = loadSource('src/util/capitals.ts', {
 '../data/capital_data.json': capitalsExampleData,
 './dates': loadSource('src/util/dates.tsx'),
});
const { cityDistanceKm } = capitalsMath;
const { capitalColor } = loadSource('src/util/capitalColour.ts', {
 './capitals': capitalsMath,
 'd3-scale-chromatic': await import('d3-scale-chromatic'),
});
const getCity = name => capitalsExampleData.find(city => city.city_ascii === name);
const capitalsDemo = ['Tokyo', 'London'].map(city => {
 const guess = getCity(city), answer = getCity('Paris');
 const km = cityDistanceKm(guess, answer);
 return { city, color: capitalColor(guess, answer), distance: `~${(Math.round(km / 10) * 10).toLocaleString('en-US')} km` };
});
const staticReveals = `<div class="puzzle-reveal-actions" role="group" aria-label="Hints and answers">${[
 ['show-hint', 'Show hint'], ['reveal-today', 'Reveal today’s answer'], ['reveal-yesterday', 'Reveal yesterday’s answer'],
].map(([id, label]) => `<button id="${id}" class="text-button" type="button" disabled>${label}</button>`).join('')}</div>`;
const capitals = page({ ...capitalsSite, game: true, gameName: gameCards.capitals.title, assets, content: `
 <section class="game-section" aria-label="Daily capital city puzzle">
  <p class="new-player-hint">Need help? <a href="#how-to-play">How to play</a></p>
  <div id="root"><div class="globe-loading" role="status">Loading the game… You can read the rules below.</div>${staticReveals}</div>
  <noscript><p>Enable JavaScript to play the game and open hints and answers.</p></noscript>
 </section>${exploreMore(['country', 'practice', 'archive'])}${capitalsReading(capitalsDemo)}` });
const practice = page({ ...practiceSite, game: true, gameName: gameCards.practice.title, assets, content: `
 <section class="game-section practice-section" aria-label="Country practice game">
  <p class="new-player-hint">Need help? <a href="#how-to-play">How to play</a> <a class="mode-link" href="/">Daily challenge</a></p>
  <div id="root"><div class="globe-loading practice-loading" role="status">Loading the game… You can read the rules below.</div></div>
  <noscript><p>This interactive game needs JavaScript. You can read all rules below without JavaScript.</p></noscript>
 </section>${exploreMore(['country', 'capitals', 'archive'])}${practiceReading}` });
fs.mkdirSync(path.join(out, 'globle-practice'), { recursive: true });
fs.writeFileSync(path.join(out, 'globle-practice', 'index.html'), practice);
fs.mkdirSync(path.join(out, 'globle-capitals'), { recursive: true });
fs.writeFileSync(path.join(out, 'globle-capitals', 'index.html'), capitals);
const archive = page({ ...archiveSite, game: true, archive: true, gameName: gameCards.archive.title, assets, structuredData: archiveSchema, content: `
 <section class="game-section archive-section" aria-label="Globle Archive puzzles">
  <p class="archive-intro">${archiveIntro}</p>
  ${archivePicker}<div id="root"></div>
 </section>${exploreMore(['dailyChallenge', 'practice', 'capitals'])}${archiveReading}` });
fs.mkdirSync(path.join(out, 'globle-archive'), { recursive: true });
fs.writeFileSync(path.join(out, 'globle-archive', 'index.html'), archive);
// About and Privacy are deferred. Their drafts stay in site/content.mjs.
fs.writeFileSync(path.join(out,'404.html'),page({title:'Page not found — Globle Unlimited',description:'This page could not be found. Return to the daily country puzzle.',route:'/404',notFound:true,content:'<div class="reading-content auxiliary"><h1>That country is still on the map. This page isn’t.</h1><p>The address may have changed.</p><a class="primary-button" href="/">Play Globle Unlimited</a></div>'}));
fs.writeFileSync(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site.url}/</loc></url><url><loc>${site.url}${capitalsSite.route}</loc></url><url><loc>${site.url}${practiceSite.route}</loc></url><url><loc>${site.url}${archiveSite.route}</loc></url></urlset>\n`);
const license = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8');
fs.writeFileSync(path.join(out, 'license.txt'), `Globle Unlimited adapts Globle by The Abe Train (https://globle-game.com/).\n\n${license}`);
console.log(`Generated ${production?'production':'development'} static files.`);
