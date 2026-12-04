const CACHE = "wortpaare-v8";
const FILES = ["./", "index.html", "lists.json", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "fonts/inter-latin-wght-normal.woff2", "fonts/inter-cyrillic-wght-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())) });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const key = e.request.mode === "navigate" ? "index.html" : e.request;
  if (url.pathname.endsWith("/lists.json")) {   // lists: network first, cache when offline
    e.respondWith(fetch(e.request).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put("lists.json", c)) } return res }).catch(() => caches.match("lists.json")));
    return;
  }
  // Cache first (works offline), refresh the cache in the background when online.
  e.respondWith(caches.match(key, {ignoreSearch: true}).then(hit => {
    const net = fetch(e.request).then(res => { if (res.ok) caches.open(CACHE).then(c => c.put(key, res.clone())); return res }).catch(() => hit);
    return hit || net;
  }));
});
