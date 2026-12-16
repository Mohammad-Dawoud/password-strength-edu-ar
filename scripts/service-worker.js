/* global BUILD, PRECACHE */
const prefix = 'password-lab-pwa-';
const cacheName = prefix + BUILD;
const files = new Map(PRECACHE);
const matchOptions = { ignoreVary: true };

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      for (let index = 0; index < PRECACHE.length; index += 6) {
        // Wait for the entire batch before deleting a failed cache.
        const batch = await Promise.allSettled(PRECACHE.slice(index, index + 6).map(async ([path, expected]) => {
          const url = new URL(path, self.location.origin);
          const response = await fetch(url, { cache: 'reload', redirect: 'error' });
          if (!response.ok || response.type !== 'basic') throw new Error(`Unavailable: ${path}`);
          const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
          const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
          if (actual !== expected) throw new Error(`Build mismatch: ${path}`);
          await cache.put(url, response);
        }));
        const failure = batch.find(result => result.status === 'rejected');
        if (failure) throw failure.reason;
      }
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
  })());
  // Let existing tabs finish on their current build before this one activates.
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    // CacheStorage lists caches in creation order. A newer worker may already
    // be preparing its own cache, so clean up only builds older than this one.
    const previous = names.slice(0, Math.max(0, names.indexOf(cacheName)));
    await Promise.all(previous.filter(name => name.startsWith(prefix))
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const path = url.pathname === '/' ? '/index.html' : url.pathname;
  if (!files.has(path)) {
    if (path.startsWith('/_next/static/')) event.respondWith(Response.error());
    return;
  }
  // Never fill this cache at runtime or fall back to assets from a different build.
  event.respondWith(caches.open(cacheName).then(async cache => {
    const response = await cache.match(new URL(path, self.location.origin), matchOptions);
    if (!response) return Response.error();
    // A response with its own URL replaces the worker's URL and drops the
    // fragment Turbopack uses to pass its local bootstrap configuration.
    if (event.request.destination === 'worker') {
      return new Response(response.body, { headers: response.headers });
    }
    return response;
  }));
});

self.addEventListener('message', (event) => {
  if (event.data !== 'password-lab:check-offline' || !event.ports[0]) return;
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const cached = new Set((await cache.keys()).map(request => new URL(request.url).pathname));
    event.ports[0].postMessage(PRECACHE.every(([path]) => cached.has(path)));
  })());
});
