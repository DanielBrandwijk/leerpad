// Zorgt dat de app installeerbaar is en ook zonder internet opent. Bij elke update de versie ophogen.
const CACHE = 'leerpad-v1';
const LETTERTYPE = 'leerpad-lettertype';
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap';
const BESTANDEN = [
  './', './index.html', './styles.css', './config.js', './manifest.webmanifest',
  './js/app.js', './js/beeld.js', './js/fsrs.js', './js/geluid.js', './js/hulp.js', './js/kaart.js', './js/oefenen.js',
  './js/opnemen.js', './js/opslag.js', './js/reis.js', './js/schrijven.js', './js/sessie.js', './js/spel.js', './js/stickers.js', './js/sync.js',
  './js/cursus/index.js', './js/cursus/thais.js', './js/cursus/thais-weken.js', './js/cursus/thais-schrift.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'
];

async function bewaarLettertype() {
  const cache = await caches.open(LETTERTYPE);
  if (await cache.match(FONT_CSS, { ignoreVary: true })) return;
  const res = await fetch(FONT_CSS);
  const css = await res.clone().text();
  const urls = [...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]);
  await cache.addAll(urls);
  await cache.put(FONT_CSS, res);
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(BESTANDEN.map((b) => new Request(b, { cache: 'reload' })));
    await bewaarLettertype().catch(() => { /* lukt later alsnog via fetch */ });
    await self.skipWaiting();
  })());
});

// Alleen eigen oude versies opruimen: andere apps op hetzelfde adres hebben hun eigen opslag.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((k) => Promise.all(k.filter((n) => n.startsWith('leerpad-v') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const host = new URL(req.url).hostname;
  if (host === 'fonts.googleapis.com' || host === 'fonts.gstatic.com') {
    e.respondWith((async () => {
      const cache = await caches.open(LETTERTYPE);
      const oud = await cache.match(req, { ignoreVary: true });
      if (oud) return oud;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }
  if (new URL(req.url).origin !== self.location.origin) return;
  // Eerst het netwerk, zodat updates direct doorkomen; na 3 seconden of offline de bewaarde versie.
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
    net.catch(() => {});
    try {
      const res = await Promise.race([net, new Promise((r) => setTimeout(r, 3000))]);
      if (res) return res;
    } catch (err) { /* offline */ }
    return (await cache.match(req, { ignoreSearch: true }))
      || (req.mode === 'navigate' ? await cache.match('./index.html') : null)
      || net;
  })());
});

// De dagelijkse herinnering.
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { /* lege melding */ }
  e.waitUntil(self.registration.showNotification(d.titel || 'Tijd voor je les', { body: d.tekst || '', icon: './icons/icon-192.png', tag: d.tag || 'les', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const doel = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const v = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find((c) => c.url.startsWith(self.registration.scope));
    return v ? v.focus() : self.clients.openWindow(doel);
  })());
});
