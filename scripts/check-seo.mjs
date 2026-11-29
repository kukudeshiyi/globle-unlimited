import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const results=[];
const file=path.join('build','index.html');
const home=fs.readFileSync(file,'utf8');
{
 const html=home;const head=html.split('</head>')[0];
 for(const [label,regex] of [['title',/<title>/g],['description',/<meta name="description"/g],['canonical',/<link rel="canonical"/g],['H1',/<h1(?: |>)/g]]) assert.equal((html.match(regex)||[]).length,1,`${file}: one ${label}`);
 assert(/width=device-width,\s*initial-scale=1/.test(head));
 assert(html.startsWith('<!doctype html>')||html.startsWith('<!DOCTYPE html>'));
 assert(/<html lang="en">/.test(html));
 assert(!/noindex|nofollow|nosnippet|max-snippet:0|meta[^>]+refresh|user-scalable=no|maximum-scale=1/i.test(html));
 const canonical='https://globleunlimited.app/';assert(head.includes(`href="${canonical}"`),canonical);
 assert(!/snack|btloader|twitter:creator|plurality|globle-capitals|mailto:|github\.com/i.test(html));
 let last=0;for(const [,value] of html.matchAll(/<h([1-6])(?:\s|>)/g)){const level=Number(value);assert(level<=last+1,`${file}: heading skip`);last=level;}
 for(const [,href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
   if(!href||href==='/')continue;
   const target=path.join('build',href);
   assert(fs.existsSync(target),`${file}: missing ${href}`);
 }
 results.push({page:'/',initialHTML:'pass',uniqueHeadingAndMetadata:'pass',linksAndAssets:'pass'});
}
for(const text of ['How to play Globle Unlimited','A worked example','Frequently asked questions','midnight in your local time','unlimited guesses'])assert(home.includes(text),text);
for(const match of home.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)){const json=JSON.parse(match[1]);assert.equal(json.name,'Globle Unlimited');assert(!json.aggregateRating);}
assert(fs.existsSync('build/404.html'));
const sitemap=fs.readFileSync('build/sitemap.xml','utf8');assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([,url])=>url),['https://globleunlimited.app/']);assert(!sitemap.includes('lastmod'));
const robots=fs.readFileSync('build/robots.txt','utf8');assert(robots.includes('Sitemap: https://globleunlimited.app/sitemap.xml'));assert(!robots.includes('Disallow: /\n'));
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())walk(file);else assert(!/\.map$|^ads\.txt$|^\.env|^AGENTS\.md$/.test(entry.name),`Unexpected publish file ${file}`);}}
walk('build');
fs.mkdirSync('docs/verification',{recursive:true});fs.writeFileSync('docs/verification/seo-local.json',JSON.stringify({time:new Date().toISOString(),scope:'Local build files only; remote checks pending',results},null,2)+'\n');
console.log('Static SEO checks passed:',results.length,'pages. Remote headers, crawlability and indexing remain pending.');
