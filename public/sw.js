const CACHE_PREFIX = 'arenagg-pwa-';
const CACHE_NAME = 'arenagg-pwa-v3';
const OFFLINE_URL = '/offline.html';
const APP_SHELL = [OFFLINE_URL, '/pwa-icon-192.png', '/pwa-icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Navigation preload lets Chrome start the network request before the
    // service worker finishes booting, reducing false offline fallbacks.
    if (self.registration.navigationPreload) {
      await self.registration.navigationPreload.enable();
    }

    const keys = await caches.keys();
    await Promise.all(
      keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept private, transactional, or API requests.
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/admin') ||
    url.pathname.startsWith('/register/') ||
    url.pathname.startsWith('/registration/') ||
    url.pathname.startsWith('/track/') ||
    url.pathname.startsWith('/privacy-request/')
  ) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        // Prefer Chrome's preloaded network response when available.
        const preloaded = await event.preloadResponse;
        if (preloaded) return preloaded;
        return await fetch(request);
      } catch (error) {
        // Only navigation failures reach this fallback. Do not cache HTML
        // pages or registration data; always retry the live site first.
        const offlinePage = await caches.match(OFFLINE_URL);
        if (offlinePage) return offlinePage;
        return new Response(
          '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ARENAGG connection issue</title><body><h1>Unable to connect</h1><p>Check your connection and reload ARENAGG.</p><p><a href="/">Try again</a></p></body></html>',
          { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
        );
      }
    })());
  }
});
