const CACHE = "mjc-mobile-v12";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./daily-verse.js",
  "./quiz-feedback.js",
  "./quiz-stats.js",
  "./app-config.js",
  "./firebase-client.js",
  "./bible-fr.json",
  "./manifest.webmanifest",
  "./mjc-logo-new.png",
  "./pwa-icon-180.png",
  "./pwa-icon-192.png",
  "./pwa-icon-512.png"
];

self.addEventListener("install", (event) => {
  const requests = ASSETS.map((asset) =>
    new Request(new URL(asset, self.registration.scope), { cache: "reload" })
  );
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(requests))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const request = url.origin === self.location.origin && /\.(?:html|js|css)$/.test(url.pathname)
    ? new Request(event.request, { cache: "no-cache" })
    : event.request;
  event.respondWith(
    fetch(request).catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
  );
});
