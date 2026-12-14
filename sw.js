const VERSION='10.2.1';
const scope=self.registration.scope;
const prefix='cape-nav:'+scope+':';
const CACHE=prefix+VERSION;
const CORE=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','chart-worker.js','leaflet.css','leaflet.js','sqlite-api.js','sqlite-constants.js','VFS.js','wa-sqlite.js','wa-sqlite.wasm'];
const absolute=file=>new URL(file,scope).href;
const assets=new Set(CORE.map(absolute));
const index=absolute('index.html');

self.addEventListener('install',event=>event.waitUntil((async()=>{
 // Leave the previous release active if the host is still publishing files.
 const cache=await caches.open(CACHE);
 await cache.addAll(CORE.map(file=>new Request(absolute(file),{cache:'reload'})));
 const html=await (await cache.match(index)).text();
 const worker=await (await cache.match(absolute('chart-worker.js'))).text();
 const manifest=await (await cache.match(absolute('manifest.webmanifest'))).json();
 if(!worker.includes('async function tileBytes(')||!html.includes('<title>Cape Nav '+VERSION+'</title>')||manifest.short_name!=='Cape Nav'||manifest.start_url!=='./index.html?cape-nav=979'){
   await caches.delete(CACHE);
   throw Error('Cape Nav release incomplete');
 }
 await self.skipWaiting();
})()));

self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys()){
   if(key!==CACHE&&(key.startsWith(prefix)||/^westcoast-plotter-v[0-9-]+$/.test(key)))await caches.delete(key);
 }
})()));

self.addEventListener('message',event=>{
 if(event.data==='cape-nav-version')event.source?.postMessage({type:'cape-nav-version',version:VERSION});
});

self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 url.search='';url.hash='';
 // Home screen, QR codes and direct links use one validated offline page.
 const key=url.href===scope?index:url.href;
 if(!assets.has(key))return;
 event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   return (await cache.match(key))||fetch(req,{cache:'reload'});
 })());
});
