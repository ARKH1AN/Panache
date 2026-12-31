/* Cache hors ligne. Changer CACHE à chaque nouvelle version de l'application. */
const CACHE = 'carnet-1.2.1';
const FICHIERS = ['./', 'index.html', 'css/app.css', 'css/clair.css', 'fonts/pochoir.woff2', 'fonts/titres.woff2', 'js/core.js', 'js/exemples.js', 'js/demo.js', 'js/coq.js', 'js/carte.js', 'js/db.js', 'js/app.js', 'manifest.webmanifest', 'icons/icone-180.png', 'icons/icone-192.png', 'icons/icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('carnet-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request).catch(err => { if (e.request.mode === 'navigate') return caches.match('index.html'); throw err; })));
});
