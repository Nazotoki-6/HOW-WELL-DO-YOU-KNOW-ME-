/* Original HOW WELL lounge -- scoped offline cache */
const PREFIX = 'how-well-lounge:' + self.registration.scope + ':';
const CACHE = PREFIX + 'v6';
const INDEX = new URL('./index.html', self.registration.scope).href;
const ASSETS = [
  './index.html', './manifest.webmanifest',
  './icons/icon-64.png', './icons/icon-180.png',
  './icons/icon-192.png', './icons/icon-512.png'
].map(path => new URL(path, self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
  if(req.mode==='navigate'&&(url.pathname===new URL(self.registration.scope).pathname||url.pathname===new URL(INDEX).pathname)){
    event.respondWith(fetch(req).then(response=>{
      if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(INDEX,copy)));}
      return response;
    }).catch(()=>caches.match(INDEX).then(response=>response||Response.error())));
  } else if(ASSETS.includes(url.href)){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(req).then(hit=>hit||fetch(req))));
  }
});
