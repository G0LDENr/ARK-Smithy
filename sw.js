const CACHE = 'ark-smithy-v1.0.9';
const ASSETS = [
  './',
  './index.html',
  './css/index.css',
  './css/estructuras.css',
  './css/calculadora.css',
  './css/herramientas.css',
  './css/fabricacion.css',
  './js/app.js',
  './manifest.json',
  './icons/icon.png',
  './views/estructuras.html',
  './views/herramientas.html',
  './views/fabricacion.html',
  './views/calculadora.html',
  './views/configuracion.html',
  './views/informacion.html',
  './database/estructuras.js',
  './database/herramientas.js',
  './database/fabricacion.js',
  './database/recursos.js',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});