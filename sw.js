const CACHE = "mission-v3";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // Only clean up this app's own old caches (other apps share this site).
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("mission-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  // winter/ and math61/ are separate apps with their own saved copies.
  if (/^(winter|math61)(\/|$)/.test(new URL(req.url).href.replace(self.registration.scope, ""))) return;
  if (req.mode === "navigate") {
    // The app page: internet first so updates show up, saved copy when offline.
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put("index.html", c)); return r; })
      .catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
    return r;
  })));
});
