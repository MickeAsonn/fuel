
const CACHE_NAME = 'tankningsapp-v4-gh';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './app.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-192.png',
  './icons/maskable-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(APP_SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => k!==CACHE_NAME? caches.delete(k): null))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if(req.method !== 'GET') return;
  if(req.mode === 'navigate'){
    event.respondWith(
      fetch(req).then(res => {
        const copy = res.clone(); caches.open(CACHE_NAME).then(c=>c.put(req, copy)); return res;
      }).catch(()=> caches.match('./index.html'))
    );
    return;
  }
  event.respondWith(
    caches.match(req).then(cached => {
      const fetchP = fetch(req).then(res => { const copy=res.clone(); caches.open(CACHE_NAME).then(c=>c.put(req, copy)); return res; }).catch(()=>cached);
      return cached || fetchP;
    })
  );
});
