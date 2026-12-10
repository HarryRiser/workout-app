// Offline support. The page itself is fetched fresh when there's signal (falls back to the
// saved copy when offline); fonts and icons come from the saved copy. Bump VERSION on every change.
const VERSION = 'workout-v12';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-512.png',
  './fonts/InterDisplay-Medium.woff2', './fonts/InterDisplay-Bold.woff2', './fonts/JetBrainsMono-Medium.woff2'];

self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's HTTP cache so a new version never stores old files
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const isPage = req => req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (isPage(req)) {
    // Network first with a short timeout, so updates show up as soon as you open the app with signal
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fallback = () => caches.match('./index.html').then(r => { if (!done) { done = true; resolve(r); } });
      const timer = setTimeout(fallback, 3000);
      fetch(req, { cache: 'no-cache' }).then(res => {
        clearTimeout(timer);
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); }
        if (!done) { done = true; resolve(res); }
      }).catch(() => { clearTimeout(timer); fallback(); });
    }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});
