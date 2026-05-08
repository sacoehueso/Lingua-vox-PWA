const CACHE = 'linguavox-v1';
const ASSETS = [
  './lingua-proto.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
];

// Instalar — cachear archivos estáticos
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activar — limpiar caches viejos
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch — network first, fallback a cache
self.addEventListener('fetch', (e) => {
  // No interceptar requests a Google Fonts ni APIs externas
  if (e.request.url.includes('fonts.googleapis') ||
      e.request.url.includes('fonts.gstatic')) {
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE).then((cache) => cache.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
