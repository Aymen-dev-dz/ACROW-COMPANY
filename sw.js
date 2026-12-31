/**
 * ACROW DZ — Service Worker (Network-First App Shell)
 * Safe for iPhone Safari PWA:
 * - Never intercepts video (.mp4) or byte-range requests
 * - Never intercepts POST/form submissions or cross-origin requests
 * - Always fetches latest HTML/CSS/JS when online, falls back to cache offline
 */
const CACHE_NAME = 'acrow-dz-v2';
const APP_SHELL = [
  './',
  './index.html',
  './devis.html',
  './projets-en-cours.html',
  './manifest.json',
  './css/acrow-theme.css',
  './js/acrow-i18n.js',
  './assets/vendor/bootstrap-icons/bootstrap-icons.css',
  './assets/images/icons/apple-touch-icon.png',
  './assets/images/icons/icon-192.png',
  './assets/images/icons/icon-512.png',
  './assets/images/logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.headers.has('range')) return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin')) return;
  if (url.pathname.endsWith('.mp4') || url.pathname.includes('/assets/videos/')) return;

  // Network-first for all same-origin pages/assets so updates appear immediately
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
