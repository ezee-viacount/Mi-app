/* Nuestro Rincón · service worker (offline básico, sin costo) */
const V = 'nr-v27';
const ASSET_FILES = [
  "backgrounds/arbol_dulce.png",
  "backgrounds/arbol_jardin.png",
  "backgrounds/farol_noche.png",
  "backgrounds/fondo_dulces_cielo.png",
  "backgrounds/fondo_dulces_frente.png",
  "backgrounds/fondo_dulces_medio.png",
  "backgrounds/fondo_jardin_cielo.png",
  "backgrounds/fondo_jardin_frente.png",
  "backgrounds/fondo_jardin_medio.png",
  "backgrounds/fondo_noche_cielo.png",
  "backgrounds/fondo_noche_frente.png",
  "backgrounds/fondo_noche_medio.png",
  "backgrounds/macizo_flores.png",
  "backgrounds/pino_noche.png",
  "backgrounds/portal_secreto.png",
  "bosses/rey_tormenta_ataque.png",
  "bosses/rey_tormenta_caminar.png",
  "bosses/rey_tormenta_danio.png",
  "bosses/rey_tormenta_idle.png",
  "bosses/rey_tormenta_muerte.png",
  "characters/nube_aterrizaje.png",
  "characters/nube_base_64.png",
  "characters/nube_caida.png",
  "characters/nube_caminar.png",
  "characters/nube_celebrar.png",
  "characters/nube_correr.png",
  "characters/nube_doble_salto.png",
  "characters/nube_idle.png",
  "characters/nube_master.png",
  "characters/nube_morir.png",
  "characters/nube_recibir_danio.png",
  "characters/nube_salto.png",
  "characters/nube_transformacion.png",
  "characters/nube_victoria.png",
  "effects/fx_aterrizaje.png",
  "effects/fx_checkpoint.png",
  "effects/fx_danio.png",
  "effects/fx_disparo_flor.png",
  "effects/fx_doble_salto.png",
  "effects/fx_explosion.png",
  "effects/fx_recoleccion.png",
  "effects/fx_salto.png",
  "enemies/enemigo_abeja_danio.png",
  "enemies/enemigo_abeja_idle.png",
  "enemies/enemigo_abeja_muerte.png",
  "enemies/enemigo_abeja_volar.png",
  "enemies/enemigo_nube_caminar.png",
  "enemies/enemigo_nube_danio.png",
  "enemies/enemigo_nube_idle.png",
  "enemies/enemigo_nube_muerte.png",
  "enemies/enemigo_pinchos_danio.png",
  "enemies/enemigo_pinchos_idle.png",
  "enemies/enemigo_pinchos_muerte.png",
  "items/corazon.png",
  "items/estrella_magica.png",
  "items/flor_poder.png",
  "items/hongo_crecimiento.png",
  "items/hongo_vida_extra.png",
  "items/moneda.png",
  "tiles/plataforma_nube_movil.png",
  "tiles/tile_dulces_destructible.png",
  "tiles/tile_dulces_escalon.png",
  "tiles/tile_dulces_muro.png",
  "tiles/tile_dulces_sorpresa.png",
  "tiles/tile_dulces_suelo.png",
  "tiles/tile_dulces_usado.png",
  "tiles/tile_jardin_destructible.png",
  "tiles/tile_jardin_escalon.png",
  "tiles/tile_jardin_muro.png",
  "tiles/tile_jardin_sorpresa.png",
  "tiles/tile_jardin_suelo.png",
  "tiles/tile_jardin_usado.png",
  "tiles/tile_noche_destructible.png",
  "tiles/tile_noche_escalon.png",
  "tiles/tile_noche_muro.png",
  "tiles/tile_noche_sorpresa.png",
  "tiles/tile_noche_suelo.png",
  "tiles/tile_noche_usado.png",
  "tiles/tuberia_dulces.png",
  "tiles/tuberia_jardin.png",
  "tiles/tuberia_noche.png",
  "ui/ui_derecha.png",
  "ui/ui_estrella.png",
  "ui/ui_flor.png",
  "ui/ui_izquierda.png",
  "ui/ui_saltar.png",
  "ui/ui_tuberia.png",
  "ui/ui_vida.png"
];
const SHELL = ['./', './index.html', './styles.css', './app.js', './aventura3.js', './manifest.json', './icon-192.png', './icon-512.png', ...ASSET_FILES.map(p => './NUBE_ASSETS/' + p)];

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
