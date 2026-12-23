# INFORME_COMPATIBILIDAD.md — paquete integrado

## Archivos que se reemplazan/suben
- `aventura3.js`: actualizado con spritesheets, assets, fondos, tiles, UI y mecánicas de doble salto/plataformas móviles.
- `sw.js`: versión `nr-v27`, precarga los 88 PNG.
- Carpeta completa `NUBE_ASSETS/`: todos los recursos y documentación.

No reemplazar `app.js`, `index.html`, `styles.css`, `manifest.json` ni otros juegos de Nuestro Rincón.

## Compatibilidad del código base
- `index.html` debe seguir cargando `aventura3.js` desde la raíz.
- Los PNG se cargan mediante rutas relativas `./NUBE_ASSETS/...`; mantener exactamente ese nombre y ubicación.
- Se conserva Canvas 2D y el sistema lógico de 32 px por tile.
- Se mantienen las hitboxes originales para Nube, enemigos y jefe; los recursos solo cambian el dibujo.
- Si falla una carga de spritesheet, Nube, enemigos y tiles conservan renderizadores de respaldo.
- El juego no se bloquea en vertical; el bloqueo horizontal sigue siendo una petición del navegador y no se presupone que todos los dispositivos la acepten.

## Validación de recursos
Los spritesheets se contrastaron con `asset_manifest.json`: cuadros horizontales uniformes y dimensiones coincidentes. Las rutas utilizadas en `aventura3.js` existen dentro de `NUBE_ASSETS/`.

## Límites no ocultos
La moneda, la sala portal independiente y el ataque del jefe quedan como recursos futuros, porque el código entregado no contiene reglas completas para esas mecánicas. La presencia de su PNG no significa que la función esté activa.

## Estado de pruebas
Se validó sintaxis de JavaScript con `node --check`, presencia de los 88 PNG dentro del paquete, y coincidencia de dimensiones del manifiesto. No se pudo ejecutar el juego dentro de un navegador Android real aquí; faltan pruebas físicas de encuadre, colisiones y rendimiento.
