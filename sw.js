// Keeps the whole game on the iPad so it works with no internet.
// Change VERSION whenever index.html is updated.
const VERSION = "v1";
const CACHE = "veliavu-knyga-" + VERSION;
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const page = e.request.mode === "navigate";
  e.respondWith(page
    // the page: try the internet first (to pick up updates), fall back to the saved copy
    ? fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put("./index.html", copy)); return r; }).catch(() => caches.match("./index.html"))
    // everything else: the saved copy first
    : caches.match(e.request).then((r) => r || fetch(e.request)));
});
