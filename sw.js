/* Comptoir Boss : garde l'appli du patron sur le téléphone et affiche les notifications */
const V = 'boss-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './badge-96.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('boss-') && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Réseau d'abord, copie si hors ligne. Les données (Supabase) passent toujours en direct. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith('/boss/')) return;
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});

/* Une notification arrive (nouvelle inscription, paiement à valider, test) */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'Comptoir Boss';
  const opts = {
    body: d.body || 'Il y a du nouveau sur Comptoir.',
    tag: d.tag || 'boss',
    icon: 'icon-192.png',
    badge: 'badge-96.png',
    data: { url: d.url || './' },
    renotify: true,
    vibrate: [80, 40, 80],
  };
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, opts),
    (typeof d.badge === 'number' && self.navigator && self.navigator.setAppBadge)
      ? (d.badge ? self.navigator.setAppBadge(d.badge) : self.navigator.clearAppBadge()).catch(() => {}) : Promise.resolve(),
    self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ type: 'boss-push' }))),
  ]));
});

/* On touche la notification : on ouvre l'appli au bon endroit */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) {
      if (c.url.startsWith(self.registration.scope)) {
        return c.focus().then(w => (w && w.navigate ? w.navigate(target) : w)).catch(() => self.clients.openWindow(target));
      }
    }
    return self.clients.openWindow(target);
  }));
});
