/* Service worker Target Club
   Setiap kali Anda mengubah file aplikasi, NAIKKAN angka VERSION di bawah
   supaya semua pengguna otomatis mendapat versi terbaru. */
const VERSION = 'v1.1.1';
const CACHE = 'target-club-' + VERSION;

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './xlsx.full.min.js',
  './chart.umd.min.js',
  './jspdf.umd.min.js',
  './jspdf.plugin.autotable.min.js',
  './icon-192.png',
  './icon-512.png',
  './maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => Promise.allSettled(ASSETS.map(a => cache.add(a)))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('target-club-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isCdn = url.hostname === 'cdnjs.cloudflare.com';
  if (url.origin !== self.location.origin && !isCdn) return;

  // Halaman utama: coba ambil versi terbaru dulu, kalau offline pakai cache.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // File lain (library, ikon): pakai cache, ambil dari jaringan kalau belum ada.
  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
