/* Nuestro Rincón · service worker (offline básico, sin costo) */
const V = 'nr-v26';
const SHELL = ['./', './index.html', './styles.css', './app.js', './aventura3.js', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V)
      .then(c => Promise.allSettled(SHELL.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);

  // Librerías de Firebase (versión fija): primero caché
  if (u.hostname === 'www.gstatic.com') {
    e.respondWith(
      caches.open(V).then(async c => {
        const hit = await c.match(r);
        if (hit) return hit;
        const res = await fetch(r);
        if (res && res.ok) c.put(r, res.clone());
        return res;
      })
    );
    return;
  }

  // Archivos de la app: primero red (para ver las actualizaciones), caché si no hay internet
  if (u.origin === location.origin) {
    e.respondWith(
      caches.open(V).then(async c => {
        const net = fetch(r.url, { cache: 'no-cache' });
        try {
          const res = await Promise.race([
            net,
            new Promise((_, rej) => setTimeout(rej, 4000))
          ]);
          if (res && res.ok) c.put(r, res.clone());
          return res;
        } catch (err) {
          const hit = (await c.match(r, { ignoreSearch: true })) ||
                      (r.mode === 'navigate' && await c.match('./index.html'));
          return hit || net.catch(() => Response.error());
        }
      })
    );
  }
});

// Al tocar un aviso: abre la app (o la trae al frente) y va a la pestaña que corresponde
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const tab = (e.notification.data && e.notification.data.tab) || '';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if ('focus' in c) { c.postMessage({ type: 'goTab', tab }); return c.focus(); }
      }
      if (self.clients.openWindow) return self.clients.openWindow('./');
    })
  );
});
