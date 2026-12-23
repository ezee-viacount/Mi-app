# IMPLEMENTACION_REALIZADA.md

## Recursos conectados
- Nube: idle, caminar, correr, salto, caída, aterrizaje, doble salto, daño, transformación, celebración, muerte y victoria.
- Enemigos: animaciones para criatura-nube, abeja y pinchos.
- Jefe: Rey Tormenta idle, caminar, daño y muerte. El ataque queda sin activar hasta que exista lógica de ataque.
- Fondos parallax, tiles temáticos por mundo, tubos, decoración, objetos, corazones, efectos y controles táctiles PNG.
- Fallback Canvas conservado si no se puede cargar un recurso.

## Mecánicas agregadas
- Doble salto una vez por tiempo en el aire, recuperado al aterrizar o derrotar a un enemigo por pisotón.
- Plataformas nube móviles con colisión superior unidireccional. La corrección de soporte mantiene a Nube acompañando la plataforma tanto al subir como al bajar, y la suelta al saltar o salir del borde.

## Recursos todavía opcionales
- Moneda: sin contador/reglas de puntuación persistente.
- Portal: no hay escenas independientes/retorno de sala.
- Ataque de jefe: falta rutina de ataque, señal y colisión.
- Estrella mágica: no se activa poder nuevo.

## Integración técnica
- Mantiene hitboxes lógicos del script original.
- Rutas relativas desde `./NUBE_ASSETS/`.
- `sw.js` usa `nr-v27` e incluye los 88 PNG en precaché.
- Los archivos de los demás juegos y la estructura general de la app no se modifican.

## Verificación
- Sintaxis de `aventura3.js` y `sw.js` comprobada con Node.js.
- Las dimensiones de spritesheets coinciden con el manifiesto.
- Pendiente validar visualmente en Android real: offsets de cada sprite, colisiones con plataformas y FPS en el dispositivo.
