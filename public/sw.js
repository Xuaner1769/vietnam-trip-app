// Service worker: open instantly from the cached app shell, refresh it in the background.
// Free Render sleeps when idle and takes ~1 min to wake; network-first would show a blank
// screen that long. API calls always go to the network (the app keeps its own data cache).
const CACHE = 'trip-shell-v4';
const SHELL = ['/', '/index.html', '/style.css', '/app.js', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api')) return;
  // stale-while-revalidate: answer from cache right away, update the cache in the background
  const key = e.request.mode === 'navigate' ? '/index.html' : e.request;
  const fresh = fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); } // never cache 502/503 while waking
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(key).then((hit) => hit || fresh.catch(() => caches.match('/index.html'))));
});
