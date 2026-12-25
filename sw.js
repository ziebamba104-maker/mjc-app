const CACHE = "mjc-mobile-v29";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./daily-verse.js",
  "./quiz-feedback.js",
  "./quiz-stats.js",
  "./welcome-intro.js?v=1",
  "./ai-assistant.js",
  "./ai-assistant-runtime.mjs",
  "./ai-assistant-worker.js",
  "./app-config.js",
  "./firebase-client.js",
  "./bible-fr.json",
  "./christmas-tree-gospel.jpg",
  "./christmas-tree-stars.jpg",
  "./snowball-photo.jpg",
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

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const appWindow = windows.find((client) => new URL(client.url).origin === self.location.origin);
    if (appWindow) {
      appWindow.postMessage({ type: "mjc-notification-opened" });
      await appWindow.focus();
      return;
    }
    await self.clients.openWindow(event.notification.data?.url || "./");
  })());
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
