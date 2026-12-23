# IMPLEMENTACION.md — estado de la integración

## Punto de entrada
`index.html` carga `aventura3.js`. El archivo integrado carga los recursos desde `./NUBE_ASSETS/`. No hace falta cambiar `index.html`, `app.js`, `styles.css` ni `manifest.json`.

## Coordenadas y colisiones
- Canvas 2D; `T=32`, `ROWS=12`, altura lógica `H=384`.
- Hitbox de Nube: 22×28; al crecer: 22×40.
- Enemigos existentes: 28×28. Jefe: 64×64.
- Los PNG de Nube/enemigos (64×64 por celda) se dibujan aproximadamente a 38×38 para Nube y 36×36 para enemigos; el jefe (128×128 por celda) se dibuja a 82×82. Esto cambia únicamente el dibujo, no las hitboxes.

## Carga y animación
El cargador `imageAsset()` crea cada `Image` una sola vez y la conserva en `imageCache`. `preloadGameAssets()` precarga hojas de animación, efectos, fondos, tiles, objetos y controles al inicializar el juego. `drawSheet()` recorta cada frame horizontal con `sx = frame * frameWidth`, usando el tiempo del juego y los FPS indicados en `ANIMACIONES.md`. `drawEffect()` hace lo mismo con celdas de 32×32.

Si una imagen todavía no terminó de cargar o falla, los renderizadores anteriores (`nubeFallback`, `foeFallback` y el dibujo procedural de `tile`) siguen disponibles.

## Estados conectados
- Nube: idle, caminar, correr, salto, caída, aterrizaje, doble salto, daño, transformación, muerte y victoria.
- Enemigo nube: caminar y muerte; abeja: vuelo y muerte; pinchos: idle. Los estados de daño quedan definidos para uso cuando la lógica lo permita.
- Jefe Rey Tormenta: idle, caminar, daño y muerte. El frame de ataque se conserva como recurso opcional hasta implementar una rutina de ataque real.

## Fondos y escenario
Los fondos `cielo`, `medio` y `frente` se dibujan como capas parallax por mundo. Los tiles `G/W/B/?/U/S` usan PNG temáticos a escala lógica 32×32 con fallback procedural. Las tuberías se dibujan a 52×73. Las plataformas nube son de 76×14 y tienen colisión superior de una sola dirección; el jugador acompaña el movimiento vertical mientras permanece sobre ellas.

## Mecánicas añadidas en esta integración
- Doble salto: segunda pulsación en el aire si todavía no se consumió el salto aéreo; aterrizar o pisar un enemigo recupera el salto.
- Plataformas de nube móviles: se colocan sobre algunos huecos existentes de cada mundo.
- Los objetos actuales mantienen la lógica existente: corazón, hongo de crecimiento, hongo de vida extra y flor de poder.

## Service worker y offline
El `sw.js` incluido actualiza la versión a `nr-v27` y añade los 88 PNG a `SHELL`, para precargarlos durante la instalación/activación del service worker. Después de publicar, hay que abrir la app con internet una vez y reiniciarla para que se active la nueva caché.

## Rendimiento
Las imágenes se cachean en memoria y no se crean objetos `Image` dentro del bucle. Los fondos se dibujan como imágenes por capas; los tiles y entidades solo se pintan en el área visible. El service worker permite uso offline después de precargar los archivos. No se midieron FPS reales en un Android físico en este entorno.
