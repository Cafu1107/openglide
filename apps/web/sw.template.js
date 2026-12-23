// Filled in by serviceWorker.ts at build time.
const VERSION = '__VERSION__';
const FILES = ['__FILES__'];

const APP = `openglide-app-${VERSION}`;
const FONTS = 'openglide-fonts';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(APP)
      // "reload" skips the HTTP cache, so a deploy never mixes old and new files.
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith('openglide-app-') && n !== APP).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

/** Newest page while online, the saved one otherwise. */
async function page(request) {
  try {
    return await fetch(request);
  } catch (error) {
    const saved = await caches.match('index.html', { cacheName: APP });
    if (saved) return saved;
    throw error;
  }
}

// ignoreVary: module scripts carry an Origin header the precached copies were saved without.
async function cacheFirst(request, cacheName, save) {
  const saved = await caches.match(request, { cacheName, ignoreVary: true });
  if (saved) return saved;
  const response = await fetch(request);
  if (save && (response.ok || response.type === 'opaque')) {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (FONT_HOSTS.includes(url.hostname)) event.respondWith(cacheFirst(request, FONTS, true));
  else if (url.origin !== self.location.origin) return;
  else if (request.mode === 'navigate') event.respondWith(page(request));
  else event.respondWith(cacheFirst(request, APP, false));
});
