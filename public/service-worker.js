/* ICC Portal Service Worker */
const SW_VERSION = 'icc-sw-v1-2025-08-13-00-18';
const APP_SHELL_CACHE = `icc-app-shell-${SW_VERSION}`;
const RUNTIME_CACHE = 'icc-runtime';
const IMAGES_CACHE = 'icc-images';

const APP_SHELL = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/lovable-uploads/f079b9f9-9f8e-471d-9331-dec8a6292f21.png',
  '/placeholder.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(APP_SHELL_CACHE);
      await cache.addAll(APP_SHELL);
    } catch (e) {
      // Fail-open
      console.warn('[SW] install cache error', e);
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      // Cleanup old caches
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k.startsWith('icc-') && k !== APP_SHELL_CACHE)
            .map((k) => caches.delete(k))
      );
      // Enable navigation preload if supported
      if ('navigationPreload' in self.registration) {
        await self.registration.navigationPreload.enable();
      }
      await self.clients.claim();
    } catch (e) {
      console.warn('[SW] activate error', e);
    }
  })());
});

self.addEventListener('message', (event) => {
  if (event?.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Helper to decide if a request is an auth-sensitive endpoint
function isAuthSensitive(url) {
  return /\/auth\b|token|session/i.test(url);
}

async function cleanImageCache() {
  try {
    const cache = await caches.open(IMAGES_CACHE);
    const keys = await cache.keys();
    // Simple cap
    if (keys.length <= 100) return;
    // Delete oldest extras
    const extras = keys.length - 100;
    for (let i = 0; i < extras; i++) {
      await cache.delete(keys[i]);
    }
  } catch (e) {
    // ignore
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Only handle http(s)
  if (!url.protocol.startsWith('http')) return;

  // Navigation requests: network-first with offline fallback
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const preload = await event.preloadResponse;
        if (preload) return preload;
        const net = await fetch(req);
        return net;
      } catch (e) {
        const cache = await caches.open(APP_SHELL_CACHE);
        const offline = await cache.match('/offline.html');
        return offline || Response.error();
      }
    })());
    return;
  }

  // Images: cache-first with cap
  if (req.destination === 'image') {
    event.respondWith((async () => {
      try {
        const cache = await caches.open(IMAGES_CACHE);
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) {
          cache.put(req, res.clone());
          cleanImageCache();
        }
        return res;
      } catch (e) {
        // Fallback tiny placeholder
        const shell = await caches.open(APP_SHELL_CACHE);
        return (await shell.match('/placeholder.svg')) || Response.error();
      }
    })());
    return;
  }

  // Same-origin static assets (js/css/fonts) -> stale-while-revalidate
  const sameOrigin = url.origin === self.location.origin;
  const isStatic = ['script','style','font','worker'].includes(req.destination);

  // API reads: stale-while-revalidate (avoid auth)
  const isGET = req.method === 'GET';
  const looksLikeAPI = /\/rest\//i.test(url.pathname) || /\/api\//i.test(url.pathname) || /supabase/i.test(url.host);

  if ((sameOrigin && isStatic) || (isGET && looksLikeAPI && !isAuthSensitive(url.href))) {
    event.respondWith((async () => {
      try {
        const cache = await caches.open(RUNTIME_CACHE);
        const cached = await cache.match(req);
        const networkPromise = fetch(req).then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => undefined);
        return cached || (await networkPromise) || fetch(req);
      } catch (e) {
        return fetch(req);
      }
    })());
    return;
  }

  // Default: try network
  event.respondWith((async () => {
    try {
      return await fetch(req);
    } catch (e) {
      const cached = await caches.match(req);
      return cached || Response.error();
    }
  })());
});
