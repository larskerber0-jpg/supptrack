const C = "supptrack-9";
const DATEIEN = ["./", "index.html", "app.css?v=9", "daten.js?v=9", "app.js?v=9", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(DATEIEN))); });
self.addEventListener("activate", e => self.clients.claim());
// erst Netz (Updates kommen an), ohne Netz aus dem Speicher
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { const k = r.clone(); if (r.ok) caches.open(C).then(c => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
