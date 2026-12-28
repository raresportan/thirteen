const scope = new URL(self.registration.scope);
const cachePrefix = `astra-offline:${scope.href}:`;
const cacheName = cachePrefix + __OFFLINE_VERSION__;
const assets = new Set(__OFFLINE_ASSETS__.map((path) => new URL(path, scope).href));
const index = new URL("index.html", scope).href;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assets].map((url) => new Request(url, { cache: "reload" })));
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  url.search = "";
  const asset = request.mode === "navigate" && url.href === scope.href ? index : url.href;
  if (!assets.has(asset)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(asset);
    return cached || fetch(request);
  })());
});
