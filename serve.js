// A tiny local server with no dependencies: http://localhost:3000
const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'public');
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.txt':'text/plain','.xml':'application/xml','.ico':'image/x-icon','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.pdf':'application/pdf','.woff2':'font/woff2'};
// Rebuild when content.json was saved after the last build, so a refresh shows the edit. A broken file keeps the last good page.
const at=f=>{try{return fs.statSync(f).mtimeMs}catch{return 0}};
const fresh=()=>{if(at(path.join(__dirname,'content.json'))<=at(path.join(root,'index.html')))return;try{require('child_process').execFileSync(process.execPath,[path.join(__dirname,'build.js')],{stdio:'pipe'});console.log('Rebuilt from content.json')}catch(e){console.error('content.json was not applied: '+((String(e.stderr).match(/^\w*Error:.*$/m)||[])[0]||e.message))}};
const port=process.env.PORT||3000;
http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch{r.writeHead(400);return r.end()}if(p==='/')p='/index.html';if(p==='/index.html')fresh();const f=path.join(root,path.normalize(p));if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end('Not found')}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(port,'127.0.0.1',()=>console.log('Open http://localhost:'+port));
