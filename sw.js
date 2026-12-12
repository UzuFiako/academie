/* Académie Mathias : marche hors ligne et se met à jour toute seule.
   Réseau d'abord, sans copie périmée (toujours la dernière version mise sur GitHub), copie locale si pas de réseau. */
const CACHE = "academie-v2";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache:"reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url), same = u.origin === location.origin, fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!same && !fonts) return;
  const page = r.mode === "navigate" || (same && /\/(index\.html)?$/.test(u.pathname));
  const net = page ? fetch(u.href.split("#")[0], { cache:"no-cache", credentials:"same-origin" }) : fetch(r);
  e.respondWith(net.then(res => { if (res && (res.ok || res.type === "opaque")){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(page ? "./index.html" : r, cp)); } return res; })
    .catch(() => caches.match(page ? "./index.html" : r).then(m => m || caches.match("./index.html"))));
});
