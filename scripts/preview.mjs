import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(process.env.PREVIEW_BUILD_DIR || 'build');
const port=Number(process.env.PORT||4173);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.ico':'image/x-icon','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
const redirects={'/game':'/','/settings':'/#settings'};
http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');let pathname;
 try{pathname=decodeURIComponent(url.pathname);}catch{res.writeHead(400);res.end('Bad request');return;}
 const gameAlias = pathname.match(/^\/(globle-capitals|globle-practice|globle-archive)(?:\/index\.html)?$/);
 if (gameAlias) {
  res.writeHead(301, { Location: `/${gameAlias[1]}/${url.search}` });res.end();return;
 }
 if(redirects[pathname]) {res.writeHead(301,{Location:redirects[pathname]});res.end();return;}
 let file=path.resolve(root,'.'+pathname);
 if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return;}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 let status=200;
 if(!fs.existsSync(file)||!fs.statSync(file).isFile()){status=404;file=path.join(root,'404.html');}
 if(!fs.existsSync(file)){res.writeHead(503);res.end('Run npm run build first.');return;}
 res.writeHead(status,{'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control':'no-store'});
 if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log(`Local production preview: http://127.0.0.1:${port}`));
