// The build prefixes the cache version. This worker is confined to /install/.
const scopeURL = new URL(self.registration.scope);
const key = `legato-offline-${scopeURL.pathname}-`;
const cacheName = key + BUILD_VERSION;
const entries = ["./", "./manifest.webmanifest", "./mark192.png", "./mark512.png"].map(
  (file) => new URL(file, scopeURL).href,
);
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.addAll(entries))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((s) => s.startsWith(key) && s !== cacheName).map((s) => caches.delete(s))),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const path = new URL(req.url);
  path.hash = "";
  if (req.mode === "navigate" && path.pathname === scopeURL.pathname + "index.html")
    path.pathname = scopeURL.pathname;
  if (req.method !== "GET" || !entries.includes(path.href)) return;
  event.respondWith(
    caches.open(cacheName).then(async (cache) => (await cache.match(path.href)) || fetch(req)),
  );
});
