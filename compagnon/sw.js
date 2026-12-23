// Kūbe Compagnon web : cache hors ligne de la page (pas d'arrière-plan : ce fichier ne parle jamais à la montre).
// Fichiers de la page : cache d'abord, mis à jour en arrière-plan à chaque visite. config.json et le magasin passent
// par le réseau (le magasin n'est jamais mis en cache ici : la page vérifie sa signature à chaque lecture).
const CACHE = "kube-compagnon-cbc93cd7af33";
const FILES = [
  "./", "index.html", "style.css", "app.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png",
  "apple-touch-icon.png", "lib/ble.js", "lib/crypto.js", "lib/ed25519.js", "lib/i18n.js", "lib/pack_transfer.js",
  "lib/platform.js", "lib/protocol.js", "lib/session.js", "lib/store.js", "lib/themes.js", "lib/weather.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/config.json")) {
    e.respondWith(fetch(e.request).then((r) => {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => {
    const net = fetch(e.request).then((r) => {
      if (r.ok) {
        const copy = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return r;
    });
    if (hit) {
      e.waitUntil(net.catch(() => {}));
      return hit;
    }
    return net;
  }));
});
