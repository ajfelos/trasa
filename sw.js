// Jednoduchý service worker: appka funguje i bez signálu (mapa/trasy potřebují síť).
const C = 'trasa-v10';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon.svg',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const own = u.origin === location.origin;
  const shell = own || u.hostname === 'unpkg.com';
  const tile = u.hostname.endsWith('tile.openstreetmap.org');
  if (!shell && !tile) return; // API dotazy vždy živě
  // vlastní soubory vždy ověřit u serveru (obejít HTTP cache), ať je hned nejnovější verze
  if (e.request.method !== 'GET') return;
  e.respondWith((own ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(r => {
    if (r.ok) { const cl = r.clone(); caches.open(C).then(c => c.put(e.request, cl)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
