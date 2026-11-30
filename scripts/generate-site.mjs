import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';
import { site, rules } from '../site/content.mjs';
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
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
function navigation(game) {
 const brand = `<a href="/" aria-label="Globle Unlimited home">Globle Unlimited</a>`;
 return `<header class="site-header"><a class="header-control" href="/#how-to-play" aria-label="How to play" title="How to play">${icon('help')}</a>${game?`<h1 class="wordmark">${brand}</h1>`:`<div class="wordmark">${brand}</div>`}<nav aria-label="Game navigation">${game?`<button class="header-control" data-game-action="statistics" aria-label="Stats" title="Statistics" disabled>${icon('stats')}</button><button class="header-control" data-game-action="settings" aria-label="Settings" title="Settings" disabled>${icon('settings')}</button>`:`<a class="header-control" href="/#statistics" aria-label="Stats" title="Statistics">${icon('stats')}</a><a class="header-control" href="/#settings" aria-label="Settings" title="Settings">${icon('settings')}</a>`}</nav></header>`;
}
const footer = `<footer class="site-footer"><p>© 2026 ${escape(site.name)}</p></footer>`;
const schema = JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:site.name,url:site.url+'/',inLanguage:'en'}).replace(/</g,'\\u003c');
function page({title, description, route, content, game=false, notFound=false}) {
 const canonical=site.url+route;
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f5f8fc"><title>${escape(title)}</title><meta name="description" content="${escape(description)}">${notFound?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${canonical}">`}<meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${canonical}"><meta property="og:site_name" content="Globle Unlimited"><meta property="og:image" content="${site.url}/images/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Globle Unlimited: a daily country game with unlimited guesses"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${site.url}/images/share.png"><meta name="twitter:image:alt" content="Globle Unlimited daily country game"><link rel="icon" href="/favicon/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="96x96" href="/favicon/favicon-96x96.png"><link rel="icon" type="image/svg+xml" sizes="any" href="/favicon/favicon.svg"><link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png"><link rel="manifest" href="/favicon/site.webmanifest"><link rel="stylesheet" href="/site.css">${game?`<script type="application/ld+json">${schema}</script>`:''}</head><body><a class="skip-link" href="#main">Skip to content</a>${navigation(game)}<main id="main">${content}</main>${footer}</body></html>`;
}
const home=page({title:site.title,description:site.description,route:'/',game:true,content:`<section class="game-section" aria-label="Daily country puzzle"><p class="new-player-hint">Need help? <a href="#how-to-play">How to play</a></p><div id="root"><p class="globe-loading" role="status">Loading the game… You can read the rules below.</p></div><noscript><p>This interactive game needs JavaScript and WebGL. You can read all rules below without JavaScript.</p></noscript></section><div class="reading-content"><p class="site-intro">${site.intro}</p>${rules(example)}</div>`});
let built;
if(production) {
 built=fs.readFileSync(path.join(out,'index.html'),'utf8');
 if(!built.includes('id="root"') || !built.includes('/static/js/')) throw new Error('Missing compiled homepage/assets; refusing stale output');
} else fs.writeFileSync(path.join(out,'index.html'),home);
// About and Privacy are deferred. Their drafts stay in site/content.mjs.
fs.writeFileSync(path.join(out,'404.html'),page({title:'Page not found — Globle Unlimited',description:'This page could not be found. Return to the daily country puzzle.',route:'/404',notFound:true,content:'<div class="reading-content auxiliary"><h1>That country is still on the map. This page isn’t.</h1><p>The address may have changed.</p><a class="primary-button" href="/">Play Globle Unlimited</a></div>'}));
fs.writeFileSync(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site.url}/</loc></url></urlset>\n`);
const license = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8');
fs.writeFileSync(path.join(out, 'license.txt'), `Globle Unlimited adapts Globle by The Abe Train (https://globle-game.com/).\n\n${license}`);
console.log(`Generated ${production?'production':'development'} static files.`);
