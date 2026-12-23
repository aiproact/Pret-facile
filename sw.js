const CACHE = 'pret-facile-v1';
const FICHIERS = ['./', 'index.html', 'gestion.html', 'confidentialite.html', 'css/styles.css', 'js/config.js', 'js/commun.js', 'js/app.js', 'js/gestion.js',
  'manifest.webmanifest', 'assets/icons/icone.svg', 'assets/icons/icone-192.png', 'assets/images/accueil.jpg', 'assets/images/imprevu.jpg', 'assets/images/etudiants.jpg', 'assets/images/entraide.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// Réseau d'abord (mises à jour immédiates), cache si hors ligne. Les appels à l'API ne sont jamais mis en cache.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
