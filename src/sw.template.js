// Service worker (gerado por build.sh). Mantém apenas os arquivos desta instalação no cache.
const prefix='ecos-aurora:'+self.registration.scope+':';
const cacheName=prefix+'__VERSION__';
const files=['./','./index.html','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png'].map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(key=>(key.startsWith(prefix)&&key!==cacheName||/^ecos-aurora-/.test(key))).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);url.search='';
 if(!files.includes(url.href))return;
 event.respondWith((async()=>{
 const cache=await caches.open(cacheName);
 try{
  const response=await fetch(event.request);
  if(!response.ok)return await cache.match(url.href)||response;
  if(!response.redirected&&!new URL(event.request.url).search){
   try{await cache.put(url.href,response.clone())}catch{}
  }
  return response
 }catch{return await cache.match(url.href)||Response.error()}
 })())
})
