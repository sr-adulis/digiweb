// DigiWeb: guarda a casca da página para abrir mesmo sem rede; o cofre.json vem sempre da rede primeiro.
const CACHE = "digiweb-v4";
const CASCA = ["./", "index.html", "manifest.webmanifest", "icone.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CASCA)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== "GET") return;   // ntfy e o resto: direto à rede
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {   // no-cache: confere com o GitHub (as cópias duram 10 min)
    const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r;
  }).catch(() => caches.match(e.request)));
});
