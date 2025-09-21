// simple service worker: cache shell and serve offline
const CACHE_NAME = 'esmalteria-shell-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/ui.js',
  '/ui/flow.js',
  '/ui/menu.js',
  '/data.js',
  '/storage.js',
  '/utils.js',
  '/manifest.json'
];

self.addEventListener('install', (e)=> {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(c=> c.addAll(ASSETS)));
});

self.addEventListener('activate', (e)=> {
  e.waitUntil(clients.claim());
});

self.addEventListener('fetch', (e)=> {
  const req = e.request;
  if(req.method !== 'GET') return;
  e.respondWith(
    caches.match(req).then(r => r || fetch(req).then(res => {
      // cache fetched responses for navigation/static assets
      if(res && res.status === 200 && req.url.startsWith(self.location.origin)){
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, copy));
      }
      return res;
    }).catch(()=> caches.match('/')))
  );
});